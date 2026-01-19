import type { GeoJSON } from '../types';

/**
 * Convert degrees to radians
 */
export function toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
}

/**
 * Convert radians to degrees
 */
export function toDegrees(radians: number): number {
    return radians * (180 / Math.PI);
}

/**
 * Calculate destination point given start point, bearing, and distance
 * Uses the Haversine formula
 * 
 * @param origin - [longitude, latitude]
 * @param bearing - Bearing in degrees (0 = North, 90 = East)
 * @param distanceKm - Distance in kilometers
 * @returns [longitude, latitude] of destination
 */
export function calculateDestination(
    origin: [number, number],
    bearing: number,
    distanceKm: number
): [number, number] {
    const R = 6371; // Earth's radius in km
    const [lng, lat] = origin;

    const lat1 = toRadians(lat);
    const lng1 = toRadians(lng);
    const bearingRad = toRadians(bearing);
    const angularDistance = distanceKm / R;

    const lat2 = Math.asin(
        Math.sin(lat1) * Math.cos(angularDistance) +
        Math.cos(lat1) * Math.sin(angularDistance) * Math.cos(bearingRad)
    );

    const lng2 = lng1 + Math.atan2(
        Math.sin(bearingRad) * Math.sin(angularDistance) * Math.cos(lat1),
        Math.cos(angularDistance) - Math.sin(lat1) * Math.sin(lat2)
    );

    return [toDegrees(lng2), toDegrees(lat2)];
}

/**
 * Calculate a danger cone polygon extending downwind from a fire source
 * 
 * Wind direction is given as where the wind is coming FROM (meteorological convention)
 * So a wind direction of 90° means wind is coming from the East, blowing West
 * The danger cone should extend in the opposite direction (where wind is blowing TO)
 * 
 * @param origin - [longitude, latitude] of the fire
 * @param windDirection - Wind direction in degrees (where wind comes FROM, 0 = North)
 * @param coneLengthKm - Length of cone in kilometers (default: 5km ~3 miles)
 * @param coneAngle - Spread angle in degrees (default: 30°)
 * @returns GeoJSON Polygon representing the danger zone
 */
export function calculateDangerCone(
    origin: [number, number],
    windDirection: number,
    coneLengthKm: number = 5,
    coneAngle: number = 30
): GeoJSON.Polygon {
    // The plume extends in the direction the wind is blowing TO
    // Wind FROM 90° (East) means plume goes TO 270° (West)
    const plumeDirection = (windDirection + 180) % 360;

    // Calculate the three points of the cone triangle
    // 1. Origin point (the fire)
    const originPoint = origin;

    // 2. Left edge of cone
    const leftBearing = (plumeDirection - coneAngle / 2 + 360) % 360;

    // Create a more realistic cone shape with curved end
    // We'll use 5 points along the arc at the end of the cone
    const arcPoints: [number, number][] = [];
    const arcSegments = 5;

    for (let i = 0; i <= arcSegments; i++) {
        const fraction = i / arcSegments;
        const arcBearing = leftBearing + (fraction * coneAngle);
        arcPoints.push(calculateDestination(origin, arcBearing, coneLengthKm));
    }

    // Build the polygon coordinates
    // Start from origin, go around the arc, close back to origin
    const coordinates: number[][] = [
        originPoint,
        ...arcPoints,
        originPoint, // Close the polygon
    ];

    return {
        type: 'Polygon',
        coordinates: [coordinates],
    };
}

/**
 * Calculate the age category of an earthquake based on its timestamp
 */
export function getQuakeAge(quakeTime: Date): 'recent' | 'moderate' | 'old' {
    const now = new Date();
    const hoursSince = (now.getTime() - quakeTime.getTime()) / (1000 * 60 * 60);

    if (hoursSince < 1) return 'recent';
    if (hoursSince < 12) return 'moderate';
    return 'old';
}

/**
 * Get a color based on earthquake age
 */
export function getQuakeColor(age: 'recent' | 'moderate' | 'old'): string {
    switch (age) {
        case 'recent': return '#ff3366';
        case 'moderate': return '#ff6b35';
        case 'old': return '#ffaa00';
    }
}

/**
 * Convert earthquake magnitude to circle radius in pixels
 * Uses a logarithmic scale for better visualization
 */
export function magnitudeToRadius(magnitude: number): number {
    // Base radius of 4px, scales up with magnitude
    // M2.5 -> 8px, M5.0 -> 32px, M7.0 -> 64px
    return Math.pow(2, magnitude) * 1.5;
}

/**
 * Format a date for display in UTC
 */
export function formatQuakeTime(date: Date): string {
    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZoneName: 'short',
    });
}

/**
 * Calculate distance between two points in kilometers
 */
export function distanceKm(
    point1: [number, number],
    point2: [number, number]
): number {
    const R = 6371; // Earth's radius in km
    const [lng1, lat1] = point1;
    const [lng2, lat2] = point2;

    const dLat = toRadians(lat2 - lat1);
    const dLng = toRadians(lng2 - lng1);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}
