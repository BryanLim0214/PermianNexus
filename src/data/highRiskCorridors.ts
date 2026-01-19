import type { RiskCorridor, GeoJSON } from '../types';

/**
 * High-risk industrial corridors in the Permian Basin
 * These roads are known for heavy industrial traffic (oil trucks, H2S tankers)
 */
export const highRiskCorridors: RiskCorridor[] = [
    {
        id: 'route-285',
        name: 'Highway 285',
        description: 'Known as "Death Highway" - highest concentration of oilfield traffic',
        riskLevel: 'extreme',
        geometry: {
            type: 'LineString',
            coordinates: [
                [-103.8533, 31.3456], // Pecos
                [-103.5234, 31.4567],
                [-103.2123, 31.5678],
                [-102.8901, 31.7234],
                [-102.5678, 31.8567],
                [-102.2345, 31.9890],
                [-101.9012, 32.1234], // Near Odessa
            ],
        },
    },
    {
        id: 'route-302',
        name: 'Highway 302',
        description: 'Major east-west industrial corridor connecting oilfields',
        riskLevel: 'high',
        geometry: {
            type: 'LineString',
            coordinates: [
                [-103.5678, 31.8234], // West of 285 junction
                [-103.2345, 31.8345],
                [-102.9012, 31.8456],
                [-102.5679, 31.8567],
                [-102.2346, 31.8678], // Junction with 385
            ],
        },
    },
    {
        id: 'route-385',
        name: 'Highway 385',
        description: 'North-south route through active drilling areas',
        riskLevel: 'high',
        geometry: {
            type: 'LineString',
            coordinates: [
                [-102.2346, 32.4567], // Andrews
                [-102.2346, 32.1234],
                [-102.2346, 31.8678],
                [-102.2346, 31.5345],
                [-102.2346, 31.2012], // South
            ],
        },
    },
    {
        id: 'route-349',
        name: 'Highway 349',
        description: 'Connects Midland to southern oilfields',
        riskLevel: 'high',
        geometry: {
            type: 'LineString',
            coordinates: [
                [-102.0779, 31.9973], // Midland
                [-102.1234, 31.7654],
                [-102.1567, 31.5432],
                [-102.1890, 31.3210], // Rankin area
            ],
        },
    },
];

/**
 * Convert corridors to GeoJSON FeatureCollection for map rendering
 */
export function getCorridorsGeoJSON(): GeoJSON.FeatureCollection {
    return {
        type: 'FeatureCollection',
        features: highRiskCorridors.map(corridor => ({
            type: 'Feature',
            geometry: corridor.geometry,
            properties: {
                id: corridor.id,
                name: corridor.name,
                description: corridor.description,
                riskLevel: corridor.riskLevel,
            },
        })),
    };
}
