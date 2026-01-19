import type { FlarePoint } from '../types';

/**
 * Mock flare data for West Texas / Permian Basin region
 * Used for development and demo when NASA FIRMS API is unavailable
 */
export const mockFlares: FlarePoint[] = [
    {
        id: 'mock-flare-001',
        latitude: 31.8523,
        longitude: -102.3678,
        brightness: 342.5,
        scan: 0.39,
        track: 0.36,
        acq_date: '2026-01-18',
        acq_time: '0845',
        satellite: 'NOAA-20',
        confidence: 'high',
        version: '2.0NRT',
        bright_t31: 295.2,
        frp: 18.4,
        daynight: 'D',
    },
    {
        id: 'mock-flare-002',
        latitude: 32.0134,
        longitude: -102.1456,
        brightness: 318.7,
        scan: 0.41,
        track: 0.38,
        acq_date: '2026-01-18',
        acq_time: '0912',
        satellite: 'NOAA-20',
        confidence: 'nominal',
        version: '2.0NRT',
        bright_t31: 290.1,
        frp: 12.7,
        daynight: 'D',
    },
    {
        id: 'mock-flare-003',
        latitude: 31.7645,
        longitude: -102.5234,
        brightness: 356.2,
        scan: 0.37,
        track: 0.35,
        acq_date: '2026-01-18',
        acq_time: '0756',
        satellite: 'NOAA-20',
        confidence: 'high',
        version: '2.0NRT',
        bright_t31: 298.8,
        frp: 24.1,
        daynight: 'D',
    },
    {
        id: 'mock-flare-004',
        latitude: 32.2456,
        longitude: -101.8934,
        brightness: 328.4,
        scan: 0.42,
        track: 0.39,
        acq_date: '2026-01-18',
        acq_time: '1023',
        satellite: 'NOAA-20',
        confidence: 'nominal',
        version: '2.0NRT',
        bright_t31: 292.5,
        frp: 15.3,
        daynight: 'D',
    },
    {
        id: 'mock-flare-005',
        latitude: 31.6234,
        longitude: -102.7123,
        brightness: 412.8,
        scan: 0.35,
        track: 0.33,
        acq_date: '2026-01-18',
        acq_time: '0634',
        satellite: 'NOAA-20',
        confidence: 'high',
        version: '2.0NRT',
        bright_t31: 305.2,
        frp: 42.7,
        daynight: 'N',
    },
    {
        id: 'mock-flare-006',
        latitude: 32.4123,
        longitude: -102.0567,
        brightness: 298.6,
        scan: 0.44,
        track: 0.41,
        acq_date: '2026-01-18',
        acq_time: '1145',
        satellite: 'NOAA-20',
        confidence: 'low',
        version: '2.0NRT',
        bright_t31: 288.3,
        frp: 8.9,
        daynight: 'D',
    },
    {
        id: 'mock-flare-007',
        latitude: 31.9567,
        longitude: -102.8456,
        brightness: 378.9,
        scan: 0.38,
        track: 0.35,
        acq_date: '2026-01-18',
        acq_time: '0523',
        satellite: 'NOAA-20',
        confidence: 'high',
        version: '2.0NRT',
        bright_t31: 301.7,
        frp: 31.5,
        daynight: 'N',
    },
];

/**
 * Mock wind data for demo purposes
 * In production, each flare would fetch real-time wind from Open-Meteo
 */
export const mockWindData: Record<string, { direction: number; speed: number }> = {
    'mock-flare-001': { direction: 225, speed: 18 }, // SW wind, blowing NE
    'mock-flare-002': { direction: 180, speed: 12 }, // S wind, blowing N
    'mock-flare-003': { direction: 270, speed: 22 }, // W wind, blowing E
    'mock-flare-004': { direction: 315, speed: 15 }, // NW wind, blowing SE
    'mock-flare-005': { direction: 90, speed: 25 },  // E wind, blowing W
    'mock-flare-006': { direction: 45, speed: 10 },  // NE wind, blowing SW
    'mock-flare-007': { direction: 135, speed: 20 }, // SE wind, blowing NW
};
