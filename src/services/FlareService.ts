import type { FlarePoint, FlareWithWind, WeatherData } from '../types';
import { calculateDangerCone } from '../utils/GeometryUtils';
import { useSettingsStore } from '../store/settingsStore';
import { useAPIKeyStore } from '../store/apiKeyStore';

// NASA FIRMS API configuration
const FIRMS_DEFAULT_KEY = 'ed56da4262e1b625d66d85119dcf16e2';
const FIRMS_BASE_URL = 'https://firms.modaps.eosdis.nasa.gov/api/area/csv';

// Open-Meteo API (no key required)
const OPEN_METEO_URL = 'https://api.open-meteo.com/v1/forecast';

/**
 * Fetch fire data from NASA FIRMS for the specified region
 * Uses the area endpoint for more precise regional data
 */
export async function fetchFlareData(
    bounds?: { west: number; south: number; east: number; north: number }
): Promise<FlarePoint[]> {
    const settings = useSettingsStore.getState();
    const apiKeyStore = useAPIKeyStore.getState();
    const region = bounds || settings.coverageArea;

    // Get effective API key (user key if set, otherwise default)
    const apiKey = apiKeyStore.getEffectiveKey('nasaFirms') || FIRMS_DEFAULT_KEY;

    try {
        // NASA FIRMS area endpoint format:
        // https://firms.modaps.eosdis.nasa.gov/api/area/csv/{key}/{source}/{west},{south},{east},{north}/{days}
        const url = `${FIRMS_BASE_URL}/${apiKey}/VIIRS_NOAA20_NRT/${region.west},${region.south},${region.east},${region.north}/5`;

        console.log('[FlareService] Fetching from NASA FIRMS (5 days):', url);

        const response = await fetch(url);

        if (!response.ok) {
            const text = await response.text();
            // Set cooldown if rate limited
            if (response.status === 429) {
                apiKeyStore.setCooldown('nasaFirms', 429, 'Rate limit exceeded');
            }
            throw new Error(`FIRMS API error ${response.status}: ${text}`);
        }

        const csvText = await response.text();

        // Check if response contains error message
        if (csvText.includes('Invalid') || csvText.includes('Error') || csvText.length < 50) {
            console.warn('[FlareService] API returned error or empty:', csvText);
            return [];
        }

        const flares = parseFireCSV(csvText);
        console.log(`[FlareService] Fetched ${flares.length} flare points`);
        return flares;
    } catch (error) {
        console.error('[FlareService] Failed to fetch FIRMS data:', error);
        throw error;
    }
}

/**
 * Parse NASA FIRMS CSV response into FlarePoint objects
 */
function parseFireCSV(csv: string): FlarePoint[] {
    const lines = csv.trim().split('\n');
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());

    // Find column indices dynamically
    const getIndex = (names: string[]): number => {
        for (const name of names) {
            const idx = headers.indexOf(name);
            if (idx !== -1) return idx;
        }
        return -1;
    };

    const latIdx = getIndex(['latitude', 'lat']);
    const lngIdx = getIndex(['longitude', 'lng', 'lon']);
    const brightIdx = getIndex(['bright_ti4', 'brightness', 'bright_ti5']);
    const dateIdx = getIndex(['acq_date', 'date']);
    const timeIdx = getIndex(['acq_time', 'time']);
    const confIdx = getIndex(['confidence']);
    const frpIdx = getIndex(['frp', 'fire_radiative_power']);
    const dayNightIdx = getIndex(['daynight', 'day_night']);
    const scanIdx = getIndex(['scan']);
    const trackIdx = getIndex(['track']);

    if (latIdx === -1 || lngIdx === -1) {
        console.error('[FlareService] CSV missing required columns. Headers:', headers);
        return [];
    }

    const flares: FlarePoint[] = [];

    // Skip header row
    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        const values = line.split(',');
        if (values.length < Math.max(latIdx, lngIdx) + 1) continue;

        const lat = parseFloat(values[latIdx]);
        const lng = parseFloat(values[lngIdx]);

        // Validate coordinates
        if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            continue;
        }

        const confidenceRaw = values[confIdx]?.toLowerCase() || 'nominal';
        const confidence = confidenceRaw === 'h' || confidenceRaw === 'high'
            ? 'high'
            : confidenceRaw === 'l' || confidenceRaw === 'low'
                ? 'low'
                : 'nominal';

        flares.push({
            id: `firms-${Date.now()}-${i}`,
            latitude: lat,
            longitude: lng,
            brightness: parseFloat(values[brightIdx]) || 300,
            scan: parseFloat(values[scanIdx]) || 0.4,
            track: parseFloat(values[trackIdx]) || 0.37,
            acq_date: values[dateIdx] || new Date().toISOString().split('T')[0],
            acq_time: values[timeIdx] || '0000',
            satellite: 'NOAA-20',
            confidence,
            version: '2.0NRT',
            bright_t31: 290,
            frp: parseFloat(values[frpIdx]) || 10,
            daynight: (values[dayNightIdx]?.toUpperCase() as 'D' | 'N') || 'D',
        });
    }

    return flares;
}

/**
 * Fetch current wind data for a specific location from Open-Meteo
 */
export async function fetchWindData(lat: number, lng: number): Promise<WeatherData['current_weather']> {
    const apiKeyStore = useAPIKeyStore.getState();

    try {
        const url = `${OPEN_METEO_URL}?latitude=${lat}&longitude=${lng}&current_weather=true`;
        const response = await fetch(url);

        if (!response.ok) {
            // Set cooldown if rate limited
            if (response.status === 429) {
                apiKeyStore.setCooldown('openMeteo', 429, 'Hourly rate limit exceeded. Try again in 1 hour.');
            }
            throw new Error(`Open-Meteo API error: ${response.status}`);
        }

        // Clear any previous cooldown on success
        apiKeyStore.clearCooldown('openMeteo');

        const data: WeatherData = await response.json();
        return data.current_weather;
    } catch (error) {
        console.warn('[FlareService] Failed to fetch wind data, using default:', error);
        // Return default wind if API fails
        return {
            temperature: 25,
            windspeed: 15,
            winddirection: 180,
            weathercode: 0,
            is_day: 1,
            time: new Date().toISOString(),
        };
    }
}

// Cache for region wind data (avoid rate limiting)
let cachedRegionWind: {
    data: WeatherData['current_weather'];
    timestamp: number;
    region: string;
} | null = null;

const WIND_CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

/**
 * Fetch wind data for the entire region (single API call, cached)
 * This avoids rate limiting by making one call per region instead of per-point
 */
async function fetchRegionWind(): Promise<WeatherData['current_weather']> {
    const settings = useSettingsStore.getState();
    const { west, south, east, north } = settings.coverageArea;

    // Calculate region center
    const centerLat = (north + south) / 2;
    const centerLng = (east + west) / 2;
    const regionKey = `${centerLat.toFixed(2)},${centerLng.toFixed(2)}`;

    // Check cache
    const now = Date.now();
    if (cachedRegionWind &&
        cachedRegionWind.region === regionKey &&
        (now - cachedRegionWind.timestamp) < WIND_CACHE_DURATION) {
        console.log('[FlareService] Using cached wind data for region');
        return cachedRegionWind.data;
    }

    // Fetch fresh data
    console.log(`[FlareService] Fetching fresh wind data for region center: ${centerLat.toFixed(4)}, ${centerLng.toFixed(4)}`);
    const windData = await fetchWindData(centerLat, centerLng);

    // Cache it
    cachedRegionWind = {
        data: windData,
        timestamp: now,
        region: regionKey,
    };

    return windData;
}

/**
 * Fetch flare data and enrich with wind data + danger cones
 */
export async function fetchFlaresWithWind(): Promise<FlareWithWind[]> {
    const settings = useSettingsStore.getState();
    const flares = await fetchFlareData();

    if (flares.length === 0) {
        return [];
    }

    // Fetch wind data for the region center (single API call, cached)
    const regionWind = await fetchRegionWind();
    console.log(`[FlareService] Wind direction: ${regionWind.winddirection}°, speed: ${regionWind.windspeed} km/h`);

    // Enrich flares with wind data and danger cones
    const flaresWithWind: FlareWithWind[] = flares.map(flare => {
        // Convert user's mile radius to km
        const coneLengthKm = settings.plumeRadiusMiles * 1.60934;

        // Calculate danger cone based on wind
        // Wind direction indicates where wind is coming FROM
        // Plume travels in the direction wind is blowing TO (opposite direction + 180)
        const plumeDirection = (regionWind.winddirection + 180) % 360;

        const dangerCone = calculateDangerCone(
            [flare.longitude, flare.latitude],
            plumeDirection,
            coneLengthKm,
            settings.plumeSpreadAngle
        );

        return {
            ...flare,
            windDirection: regionWind.winddirection,
            windSpeed: regionWind.windspeed,
            dangerCone,
        };
    });

    return flaresWithWind;
}

/**
 * Format flare acquisition time for display (converts UTC to local, 12-hour format)
 */
export function formatFlareTime(acqDate: string, acqTime: string | number): string {
    try {
        // Handle both string and number time formats
        const timeStr = String(acqTime || '0').padStart(4, '0');
        const hours = parseInt(timeStr.slice(0, 2), 10);
        const minutes = parseInt(timeStr.slice(2, 4), 10);

        // Validate parsed values
        if (isNaN(hours) || isNaN(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
            return String(acqDate || 'Unknown');
        }

        // Parse date string
        const dateStr = String(acqDate || '');
        if (!dateStr || dateStr.length < 8) {
            return String(acqDate || 'Unknown');
        }

        // Create UTC date
        const utcDate = new Date(`${dateStr}T${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:00Z`);

        // Check if date is valid
        if (isNaN(utcDate.getTime())) {
            return String(acqDate || 'Unknown');
        }

        // Format in local timezone with 12-hour format
        return utcDate.toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        });
    } catch {
        return String(acqDate || 'Unknown');
    }
}

/**
 * Get confidence level color
 */
export function getConfidenceColor(confidence: 'low' | 'nominal' | 'high'): string {
    switch (confidence) {
        case 'high': return '#ff3366';
        case 'nominal': return '#ff6b35';
        case 'low': return '#ffaa00';
    }
}

/**
 * Validate API connectivity
 */
export async function testAPIConnection(): Promise<{ firms: boolean; weather: boolean; errors: string[] }> {
    const errors: string[] = [];
    let firms = false;
    let weather = false;

    // Get effective API key
    const apiKeyStore = useAPIKeyStore.getState();
    const apiKey = apiKeyStore.getEffectiveKey('nasaFirms') || FIRMS_DEFAULT_KEY;

    // Test FIRMS API
    try {
        const testUrl = `${FIRMS_BASE_URL}/${apiKey}/VIIRS_NOAA20_NRT/-102.5,31.5,-101.5,32.5/1`;
        const response = await fetch(testUrl);
        if (response.ok) {
            const text = await response.text();
            firms = !text.includes('Invalid') && !text.includes('Error');
            if (!firms) errors.push(`FIRMS: ${text.substring(0, 100)}`);
        } else {
            errors.push(`FIRMS: HTTP ${response.status}`);
        }
    } catch (e) {
        errors.push(`FIRMS: ${e instanceof Error ? e.message : 'Unknown error'}`);
    }

    // Test Weather API
    try {
        const response = await fetch(`${OPEN_METEO_URL}?latitude=31.99&longitude=-102.07&current_weather=true`);
        weather = response.ok;
        if (!weather) errors.push(`Weather: HTTP ${response.status}`);
    } catch (e) {
        errors.push(`Weather: ${e instanceof Error ? e.message : 'Unknown error'}`);
    }

    return { firms, weather, errors };
}
