import { describe, it, expect } from 'vitest';
import {
    calculateDangerCone,
    calculateDestination,
    toRadians,
    toDegrees,
    getQuakeAge,
    getQuakeColor,
    magnitudeToRadius,
    distanceKm,
    formatQuakeTime,
} from '../utils/GeometryUtils';

describe('GeometryUtils', () => {
    describe('toRadians', () => {
        it('converts 0 degrees to 0 radians', () => {
            expect(toRadians(0)).toBe(0);
        });

        it('converts 180 degrees to PI radians', () => {
            expect(toRadians(180)).toBeCloseTo(Math.PI, 5);
        });

        it('converts 90 degrees to PI/2 radians', () => {
            expect(toRadians(90)).toBeCloseTo(Math.PI / 2, 5);
        });

        it('converts 360 degrees to 2*PI radians', () => {
            expect(toRadians(360)).toBeCloseTo(2 * Math.PI, 5);
        });

        it('handles negative degrees', () => {
            expect(toRadians(-90)).toBeCloseTo(-Math.PI / 2, 5);
        });
    });

    describe('toDegrees', () => {
        it('converts 0 radians to 0 degrees', () => {
            expect(toDegrees(0)).toBe(0);
        });

        it('converts PI radians to 180 degrees', () => {
            expect(toDegrees(Math.PI)).toBeCloseTo(180, 5);
        });

        it('converts PI/2 radians to 90 degrees', () => {
            expect(toDegrees(Math.PI / 2)).toBeCloseTo(90, 5);
        });
    });

    describe('calculateDestination', () => {
        const midland: [number, number] = [-102.0779, 31.9973];

        it('calculates point due north correctly', () => {
            const result = calculateDestination(midland, 0, 10);
            // Should be north (higher latitude, same longitude)
            expect(result[1]).toBeGreaterThan(midland[1]);
            expect(result[0]).toBeCloseTo(midland[0], 2);
        });

        it('calculates point due east correctly', () => {
            const result = calculateDestination(midland, 90, 10);
            // Should be east (higher longitude, same latitude roughly)
            expect(result[0]).toBeGreaterThan(midland[0]);
            expect(result[1]).toBeCloseTo(midland[1], 2);
        });

        it('calculates point due south correctly', () => {
            const result = calculateDestination(midland, 180, 10);
            // Should be south (lower latitude)
            expect(result[1]).toBeLessThan(midland[1]);
        });

        it('calculates point due west correctly', () => {
            const result = calculateDestination(midland, 270, 10);
            // Should be west (lower longitude)
            expect(result[0]).toBeLessThan(midland[0]);
        });

        it('returns same point for 0 distance', () => {
            const result = calculateDestination(midland, 45, 0);
            expect(result[0]).toBeCloseTo(midland[0], 5);
            expect(result[1]).toBeCloseTo(midland[1], 5);
        });

        it('calculates approximately correct distance', () => {
            const distanceKmTest = 50;
            const result = calculateDestination(midland, 0, distanceKmTest);
            // Latitude change for 50km north should be roughly 50/111 = 0.45 degrees
            const latDiff = result[1] - midland[1];
            expect(latDiff).toBeCloseTo(50 / 111, 1);
        });
    });

    describe('calculateDangerCone', () => {
        const origin: [number, number] = [-102.0779, 31.9973];

        it('returns a valid GeoJSON Polygon', () => {
            const cone = calculateDangerCone(origin, 180, 5, 30);
            expect(cone.type).toBe('Polygon');
            expect(cone.coordinates).toBeDefined();
            expect(cone.coordinates.length).toBe(1);
            expect(cone.coordinates[0].length).toBeGreaterThanOrEqual(4); // At least 4 points for closed polygon
        });

        it('first and last coordinates match (closed polygon)', () => {
            const cone = calculateDangerCone(origin, 180, 5, 30);
            const ring = cone.coordinates[0];
            expect(ring[0]).toEqual(ring[ring.length - 1]);
        });

        it('cone extends in opposite direction of wind', () => {
            // Wind from south (180°) should create cone extending north (0°)
            const cone = calculateDangerCone(origin, 180, 5, 30);
            const ring = cone.coordinates[0];

            // Get average latitude of all non-origin points
            const avgLat = ring.slice(1, -1).reduce((sum, p) => sum + p[1], 0) / (ring.length - 2);

            // Average should be north of origin
            expect(avgLat).toBeGreaterThan(origin[1]);
        });

        it('cone points east when wind is from west', () => {
            const cone = calculateDangerCone(origin, 270, 5, 30);
            const ring = cone.coordinates[0];

            // Get average longitude of all non-origin points
            const avgLng = ring.slice(1, -1).reduce((sum, p) => sum + p[0], 0) / (ring.length - 2);

            // Average should be east of origin
            expect(avgLng).toBeGreaterThan(origin[0]);
        });

        it('handles edge case of 0° wind direction', () => {
            const cone = calculateDangerCone(origin, 0, 5, 30);
            expect(cone.type).toBe('Polygon');
            // Wind from north should create cone extending south
            const ring = cone.coordinates[0];
            const avgLat = ring.slice(1, -1).reduce((sum, p) => sum + p[1], 0) / (ring.length - 2);
            expect(avgLat).toBeLessThan(origin[1]);
        });

        it('handles edge case of 360° wind direction (same as 0°)', () => {
            const cone0 = calculateDangerCone(origin, 0, 5, 30);
            const cone360 = calculateDangerCone(origin, 360, 5, 30);

            // Both should produce similar results
            expect(cone0.coordinates[0].length).toBe(cone360.coordinates[0].length);
        });

        it('larger cone length produces points further from origin', () => {
            const smallCone = calculateDangerCone(origin, 180, 2, 30);
            const largeCone = calculateDangerCone(origin, 180, 10, 30);

            const smallMaxLat = Math.max(...smallCone.coordinates[0].map(p => p[1]));
            const largeMaxLat = Math.max(...largeCone.coordinates[0].map(p => p[1]));

            expect(largeMaxLat).toBeGreaterThan(smallMaxLat);
        });

        it('larger spread angle produces wider cone', () => {
            const narrowCone = calculateDangerCone(origin, 180, 5, 20);
            const wideCone = calculateDangerCone(origin, 180, 5, 60);

            // Calculate width by finding longitude range
            const narrowLngs = narrowCone.coordinates[0].map(p => p[0]);
            const wideLngs = wideCone.coordinates[0].map(p => p[0]);

            const narrowWidth = Math.max(...narrowLngs) - Math.min(...narrowLngs);
            const wideWidth = Math.max(...wideLngs) - Math.min(...wideLngs);

            expect(wideWidth).toBeGreaterThan(narrowWidth);
        });
    });

    describe('distanceKm', () => {
        it('returns 0 for same point', () => {
            const point: [number, number] = [-102.0779, 31.9973];
            expect(distanceKm(point, point)).toBe(0);
        });

        it('calculates reasonable distance between Midland and Odessa', () => {
            const midland: [number, number] = [-102.0779, 31.9973];
            const odessa: [number, number] = [-102.3676, 31.8457];
            const distance = distanceKm(midland, odessa);
            // Should be roughly 30-35 km
            expect(distance).toBeGreaterThan(25);
            expect(distance).toBeLessThan(40);
        });

        it('is symmetric', () => {
            const point1: [number, number] = [-102.0779, 31.9973];
            const point2: [number, number] = [-101.5, 32.5];
            expect(distanceKm(point1, point2)).toBeCloseTo(distanceKm(point2, point1), 10);
        });
    });

    describe('getQuakeAge', () => {
        it('returns "recent" for earthquake less than 1 hour ago', () => {
            const recentTime = new Date(Date.now() - 30 * 60 * 1000); // 30 minutes ago
            expect(getQuakeAge(recentTime)).toBe('recent');
        });

        it('returns "moderate" for earthquake 1-12 hours ago', () => {
            const moderateTime = new Date(Date.now() - 6 * 60 * 60 * 1000); // 6 hours ago
            expect(getQuakeAge(moderateTime)).toBe('moderate');
        });

        it('returns "old" for earthquake more than 12 hours ago', () => {
            const oldTime = new Date(Date.now() - 20 * 60 * 60 * 1000); // 20 hours ago
            expect(getQuakeAge(oldTime)).toBe('old');
        });

        it('returns "recent" for earthquake just now', () => {
            const now = new Date();
            expect(getQuakeAge(now)).toBe('recent');
        });

        it('handles edge case at exactly 1 hour', () => {
            const exactlyOneHour = new Date(Date.now() - 60 * 60 * 1000);
            expect(getQuakeAge(exactlyOneHour)).toBe('moderate');
        });
    });

    describe('getQuakeColor', () => {
        it('returns red color for recent', () => {
            expect(getQuakeColor('recent')).toBe('#ff3366');
        });

        it('returns orange color for moderate', () => {
            expect(getQuakeColor('moderate')).toBe('#ff6b35');
        });

        it('returns yellow/amber color for old', () => {
            expect(getQuakeColor('old')).toBe('#ffaa00');
        });
    });

    describe('magnitudeToRadius', () => {
        it('returns positive value for any magnitude', () => {
            expect(magnitudeToRadius(2.5)).toBeGreaterThan(0);
            expect(magnitudeToRadius(5.0)).toBeGreaterThan(0);
            expect(magnitudeToRadius(7.0)).toBeGreaterThan(0);
        });

        it('larger magnitude produces larger radius', () => {
            expect(magnitudeToRadius(5.0)).toBeGreaterThan(magnitudeToRadius(3.0));
            expect(magnitudeToRadius(7.0)).toBeGreaterThan(magnitudeToRadius(5.0));
        });

        it('scales exponentially with magnitude', () => {
            const r3 = magnitudeToRadius(3);
            const r5 = magnitudeToRadius(5);
            const r7 = magnitudeToRadius(7);

            // Ratio should be consistent due to exponential scaling
            const ratio1 = r5 / r3;
            const ratio2 = r7 / r5;
            expect(ratio1).toBeCloseTo(ratio2, 1);
        });
    });

    describe('formatQuakeTime', () => {
        it('formats date correctly', () => {
            const date = new Date('2026-01-18T12:30:00Z');
            const formatted = formatQuakeTime(date);
            expect(formatted).toContain('Jan');
            expect(formatted).toContain('18');
        });

        it('includes time information', () => {
            const date = new Date('2026-01-18T15:45:00Z');
            const formatted = formatQuakeTime(date);
            // Should contain some time representation
            expect(formatted.length).toBeGreaterThan(10);
        });
    });
});
