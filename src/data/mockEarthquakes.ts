import type { Earthquake } from '../types';

/**
 * Mock earthquake data for Permian Basin region
 * Used for development and demo
 */
export const mockEarthquakes: Earthquake[] = [
    {
        id: 'mock-quake-001',
        magnitude: 3.2,
        location: [-102.3456, 31.8234],
        depth: 5.2,
        time: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
        place: '12km NW of Midland, Texas',
        felt: 45,
        tsunami: false,
        url: 'https://earthquake.usgs.gov/earthquakes/eventpage/mock-quake-001',
    },
    {
        id: 'mock-quake-002',
        magnitude: 2.8,
        location: [-102.1234, 32.0567],
        depth: 4.8,
        time: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
        place: '8km E of Odessa, Texas',
        felt: 12,
        tsunami: false,
        url: 'https://earthquake.usgs.gov/earthquakes/eventpage/mock-quake-002',
    },
    {
        id: 'mock-quake-003',
        magnitude: 4.1,
        location: [-102.6789, 31.6543],
        depth: 6.1,
        time: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
        place: '25km SW of Midland, Texas',
        felt: 234,
        tsunami: false,
        url: 'https://earthquake.usgs.gov/earthquakes/eventpage/mock-quake-003',
    },
    {
        id: 'mock-quake-004',
        magnitude: 2.5,
        location: [-101.8765, 32.2345],
        depth: 3.9,
        time: new Date(Date.now() - 14 * 60 * 60 * 1000), // 14 hours ago
        place: '15km NE of Big Spring, Texas',
        felt: 5,
        tsunami: false,
        url: 'https://earthquake.usgs.gov/earthquakes/eventpage/mock-quake-004',
    },
    {
        id: 'mock-quake-005',
        magnitude: 3.7,
        location: [-102.4567, 31.9876],
        depth: 5.5,
        time: new Date(Date.now() - 20 * 60 * 60 * 1000), // 20 hours ago
        place: '10km W of Midland, Texas',
        felt: 89,
        tsunami: false,
        url: 'https://earthquake.usgs.gov/earthquakes/eventpage/mock-quake-005',
    },
    {
        id: 'mock-quake-006',
        magnitude: 2.6,
        location: [-102.9012, 31.7654],
        depth: 4.2,
        time: new Date(Date.now() - 23 * 60 * 60 * 1000), // 23 hours ago
        place: '30km SW of Odessa, Texas',
        felt: 8,
        tsunami: false,
        url: 'https://earthquake.usgs.gov/earthquakes/eventpage/mock-quake-006',
    },
];
