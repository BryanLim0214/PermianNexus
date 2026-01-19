import type { Earthquake } from '../types';
import { useSettingsStore } from '../store/settingsStore';

// USGS Earthquake API
const USGS_ENDPOINT = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary';

/**
 * USGS GeoJSON Feature structure
 */
interface USGSFeature {
    type: 'Feature';
    properties: {
        mag: number;
        place: string;
        time: number;
        updated: number;
        url: string;
        felt: number | null;
        tsunami: number;
        sig: number;
        title: string;
    };
    geometry: {
        type: 'Point';
        coordinates: [number, number, number]; // [lng, lat, depth]
    };
    id: string;
}

interface USGSResponse {
    type: 'FeatureCollection';
    metadata: {
        generated: number;
        url: string;
        title: string;
        count: number;
    };
    features: USGSFeature[];
}

/**
 * Get the appropriate USGS endpoint based on minimum magnitude
 */
function getUSGSEndpoint(minMag: number): string {
    if (minMag >= 4.5) return `${USGS_ENDPOINT}/4.5_week.geojson`;
    if (minMag >= 2.5) return `${USGS_ENDPOINT}/2.5_week.geojson`;
    if (minMag >= 1.0) return `${USGS_ENDPOINT}/1.0_week.geojson`;
    return `${USGS_ENDPOINT}/all_week.geojson`;
}

/**
 * Fetch earthquake data from USGS within the coverage area
 */
export async function fetchEarthquakeData(): Promise<Earthquake[]> {
    const settings = useSettingsStore.getState();
    const { coverageArea, minMagnitude } = settings;

    try {
        const endpoint = getUSGSEndpoint(minMagnitude);
        console.log('[QuakeService] Fetching from USGS:', endpoint);

        const response = await fetch(endpoint);

        if (!response.ok) {
            throw new Error(`USGS API error: ${response.status}`);
        }

        const data: USGSResponse = await response.json();
        const earthquakes = parseUSGSData(data, coverageArea, minMagnitude);

        console.log(`[QuakeService] Fetched ${earthquakes.length} earthquakes in region`);
        return earthquakes;
    } catch (error) {
        console.error('[QuakeService] Failed to fetch USGS data:', error);
        throw error;
    }
}

/**
 * Parse USGS GeoJSON response and filter to coverage area
 */
function parseUSGSData(
    data: USGSResponse,
    bounds: { west: number; south: number; east: number; north: number },
    minMag: number
): Earthquake[] {
    return data.features
        .filter(feature => {
            const [lng, lat] = feature.geometry.coordinates;
            const mag = feature.properties.mag;

            // Filter by magnitude
            if (mag < minMag) return false;

            // Filter by bounds
            return (
                lat >= bounds.south &&
                lat <= bounds.north &&
                lng >= bounds.west &&
                lng <= bounds.east
            );
        })
        .map(feature => ({
            id: feature.id,
            magnitude: feature.properties.mag,
            location: [feature.geometry.coordinates[0], feature.geometry.coordinates[1]] as [number, number],
            depth: feature.geometry.coordinates[2],
            time: new Date(feature.properties.time),
            place: feature.properties.place,
            felt: feature.properties.felt,
            tsunami: feature.properties.tsunami === 1,
            url: feature.properties.url,
        }))
        .sort((a, b) => b.time.getTime() - a.time.getTime()); // Most recent first
}

/**
 * Get earthquake severity description
 */
export function getMagnitudeDescription(magnitude: number): string {
    if (magnitude < 2.0) return 'Micro';
    if (magnitude < 3.0) return 'Minor';
    if (magnitude < 4.0) return 'Light';
    if (magnitude < 5.0) return 'Moderate';
    if (magnitude < 6.0) return 'Strong';
    if (magnitude < 7.0) return 'Major';
    return 'Great';
}

/**
 * Calculate time since earthquake in human-readable format
 */
export function getTimeSince(quakeTime: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - quakeTime.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) {
        return `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago`;
    }
    if (diffHours < 24) {
        return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    }
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
}

/**
 * Validate USGS API connectivity
 */
export async function testUSGSConnection(): Promise<boolean> {
    try {
        const response = await fetch(`${USGS_ENDPOINT}/2.5_day.geojson`);
        return response.ok;
    } catch {
        return false;
    }
}
