import type { AirQualityData, AirQualityPoint } from '../types';
import { useSettingsStore } from '../store/settingsStore';
import { useAPIKeyStore } from '../store/apiKeyStore';

// OpenWeather Air Pollution API
const AIR_POLLUTION_URL = 'https://api.openweathermap.org/data/2.5/air_pollution';

/**
 * Air Quality Index levels
 */
export const AQI_LEVELS = {
    1: { label: 'Good', color: '#00e400', description: 'Air quality is satisfactory' },
    2: { label: 'Fair', color: '#ffff00', description: 'Acceptable for most people' },
    3: { label: 'Moderate', color: '#ff7e00', description: 'Unhealthy for sensitive groups' },
    4: { label: 'Poor', color: '#ff0000', description: 'Unhealthy for everyone' },
    5: { label: 'Very Poor', color: '#8f3f97', description: 'Health alert: serious effects' },
} as const;

/**
 * Fetch air quality data for a single point
 */
export async function fetchAirQuality(lat: number, lon: number): Promise<AirQualityData | null> {
    const { getEffectiveKey, setCooldown, clearCooldown } = useAPIKeyStore.getState();
    const apiKey = getEffectiveKey('openWeather');

    // If no key (shouldn't happen as we have a default) or cooldown, return null
    // We do NOT failover to mock data.
    if (!apiKey) return null;

    try {
        const url = `${AIR_POLLUTION_URL}?lat=${lat}&lon=${lon}&appid=${apiKey}`;
        const response = await fetch(url);

        if (response.status === 429) {
            console.warn('[AirQualityService] Rate limit hit for OpenWeather');
            setCooldown('openWeather', 429, 'Rate limit exceeded');
            return null;
        }

        if (!response.ok) {
            throw new Error(`Air Quality API error: ${response.status}`);
        }

        // Lift cooldown if successful
        clearCooldown('openWeather');

        const data = await response.json();

        if (data.list && data.list.length > 0) {
            const item = data.list[0];
            return {
                aqi: item.main.aqi,
                components: item.components,
                timestamp: new Date(item.dt * 1000),
            };
        }
        return null;
    } catch (error) {
        console.error('[AirQualityService] Failed to fetch air quality:', error);
        return null;
    }
}

/**
 * Fetch air quality for multiple grid points across the coverage area
 */
export async function fetchAirQualityGrid(): Promise<AirQualityPoint[]> {
    const settings = useSettingsStore.getState();
    const { west, south, east, north } = settings.coverageArea;

    console.log('[AirQualityService] Fetching REAL grid data...');

    const points: AirQualityPoint[] = [];

    // Create a grid of points (5x5 for reasonable coverage)
    const latStep = (north - south) / 4;
    const lonStep = (east - west) / 4;

    for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 5; j++) {
            const lat = south + latStep * i;
            const lon = west + lonStep * j;

            const data = await fetchAirQuality(lat, lon);
            if (data) {
                points.push({
                    id: `aq-${i}-${j}`,
                    latitude: lat,
                    longitude: lon,
                    ...data,
                });
            }

            // Small delay to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 100));
        }
    }

    return points;
}

/**
 * Get color for AQI level
 */
export function getAQIColor(aqi: 1 | 2 | 3 | 4 | 5): string {
    return AQI_LEVELS[aqi].color;
}

/**
 * Get label for AQI level
 */
export function getAQILabel(aqi: 1 | 2 | 3 | 4 | 5): string {
    return AQI_LEVELS[aqi].label;
}

/**
 * Format pollutant value with unit
 */
export function formatPollutant(name: string, value: number): string {
    const units: Record<string, string> = {
        co: 'μg/m³',
        no: 'μg/m³',
        no2: 'μg/m³',
        o3: 'μg/m³',
        so2: 'μg/m³',
        pm2_5: 'μg/m³',
        pm10: 'μg/m³',
        nh3: 'μg/m³',
    };

    const labels: Record<string, string> = {
        co: 'CO',
        no: 'NO',
        no2: 'NO₂',
        o3: 'O₃',
        so2: 'SO₂',
        pm2_5: 'PM2.5',
        pm10: 'PM10',
        nh3: 'NH₃',
    };

    return `${labels[name] || name}: ${value.toFixed(1)} ${units[name] || ''}`;
}
