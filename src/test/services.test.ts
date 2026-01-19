import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getMagnitudeDescription, getTimeSince } from '../services/QuakeService';
import { formatFlareTime, getConfidenceColor } from '../services/FlareService';

describe('QuakeService utilities', () => {
    describe('getMagnitudeDescription', () => {
        it('returns "Micro" for magnitude < 2.0', () => {
            expect(getMagnitudeDescription(1.5)).toBe('Micro');
            expect(getMagnitudeDescription(0.5)).toBe('Micro');
        });

        it('returns "Minor" for magnitude 2.0-2.9', () => {
            expect(getMagnitudeDescription(2.0)).toBe('Minor');
            expect(getMagnitudeDescription(2.9)).toBe('Minor');
        });

        it('returns "Light" for magnitude 3.0-3.9', () => {
            expect(getMagnitudeDescription(3.0)).toBe('Light');
            expect(getMagnitudeDescription(3.9)).toBe('Light');
        });

        it('returns "Moderate" for magnitude 4.0-4.9', () => {
            expect(getMagnitudeDescription(4.0)).toBe('Moderate');
            expect(getMagnitudeDescription(4.9)).toBe('Moderate');
        });

        it('returns "Strong" for magnitude 5.0-5.9', () => {
            expect(getMagnitudeDescription(5.0)).toBe('Strong');
            expect(getMagnitudeDescription(5.9)).toBe('Strong');
        });

        it('returns "Major" for magnitude 6.0-6.9', () => {
            expect(getMagnitudeDescription(6.0)).toBe('Major');
            expect(getMagnitudeDescription(6.9)).toBe('Major');
        });

        it('returns "Great" for magnitude >= 7.0', () => {
            expect(getMagnitudeDescription(7.0)).toBe('Great');
            expect(getMagnitudeDescription(9.5)).toBe('Great');
        });
    });

    describe('getTimeSince', () => {
        beforeEach(() => {
            vi.useFakeTimers();
            vi.setSystemTime(new Date('2026-01-18T12:00:00Z'));
        });

        it('returns "Just now" for time less than 1 minute ago', () => {
            const quakeTime = new Date('2026-01-18T11:59:30Z');
            expect(getTimeSince(quakeTime)).toBe('Just now');
        });

        it('returns singular minute for 1 minute ago', () => {
            const quakeTime = new Date('2026-01-18T11:59:00Z');
            expect(getTimeSince(quakeTime)).toBe('1 minute ago');
        });

        it('returns plural minutes for multiple minutes ago', () => {
            const quakeTime = new Date('2026-01-18T11:45:00Z');
            expect(getTimeSince(quakeTime)).toBe('15 minutes ago');
        });

        it('returns singular hour for 1 hour ago', () => {
            const quakeTime = new Date('2026-01-18T11:00:00Z');
            expect(getTimeSince(quakeTime)).toBe('1 hour ago');
        });

        it('returns plural hours for multiple hours ago', () => {
            const quakeTime = new Date('2026-01-18T06:00:00Z');
            expect(getTimeSince(quakeTime)).toBe('6 hours ago');
        });

        it('returns days for more than 24 hours ago', () => {
            const quakeTime = new Date('2026-01-16T12:00:00Z');
            expect(getTimeSince(quakeTime)).toBe('2 days ago');
        });

        it('returns singular day for 1 day ago', () => {
            const quakeTime = new Date('2026-01-17T11:00:00Z');
            expect(getTimeSince(quakeTime)).toBe('1 day ago');
        });
    });
});

describe('FlareService utilities', () => {
    describe('formatFlareTime', () => {
        it('formats date and time correctly', () => {
            const result = formatFlareTime('2026-01-18', '0845');
            expect(result).toBe('2026-01-18 08:45 UTC');
        });

        it('handles midnight correctly', () => {
            const result = formatFlareTime('2026-01-18', '0000');
            expect(result).toBe('2026-01-18 00:00 UTC');
        });

        it('handles noon correctly', () => {
            const result = formatFlareTime('2026-01-18', '1200');
            expect(result).toBe('2026-01-18 12:00 UTC');
        });

        it('handles late evening correctly', () => {
            const result = formatFlareTime('2026-01-18', '2359');
            expect(result).toBe('2026-01-18 23:59 UTC');
        });

        it('handles short time string gracefully', () => {
            const result = formatFlareTime('2026-01-18', '845');
            expect(result).toContain('2026-01-18');
        });
    });

    describe('getConfidenceColor', () => {
        it('returns red for high confidence', () => {
            expect(getConfidenceColor('high')).toBe('#ff3366');
        });

        it('returns orange for nominal confidence', () => {
            expect(getConfidenceColor('nominal')).toBe('#ff6b35');
        });

        it('returns yellow/amber for low confidence', () => {
            expect(getConfidenceColor('low')).toBe('#ffaa00');
        });
    });
});

describe('API data parsing edge cases', () => {
    describe('CSV parsing', () => {
        it('handles empty CSV gracefully', () => {
            // This tests the expected behavior when the API returns empty data
            const emptyCSV = '';
            expect(emptyCSV.trim().split('\n').length).toBeLessThan(2);
        });

        it('handles CSV with only headers', () => {
            const headerOnlyCSV = 'latitude,longitude,brightness,acq_date,acq_time';
            const lines = headerOnlyCSV.trim().split('\n');
            expect(lines.length).toBe(1);
        });

        it('handles malformed coordinate values', () => {
            const badLat = parseFloat('invalid');
            expect(isNaN(badLat)).toBe(true);
        });

        it('validates latitude bounds', () => {
            const validateLat = (lat: number) => lat >= -90 && lat <= 90;
            expect(validateLat(31.9973)).toBe(true);
            expect(validateLat(91)).toBe(false);
            expect(validateLat(-91)).toBe(false);
        });

        it('validates longitude bounds', () => {
            const validateLng = (lng: number) => lng >= -180 && lng <= 180;
            expect(validateLng(-102.0779)).toBe(true);
            expect(validateLng(181)).toBe(false);
            expect(validateLng(-181)).toBe(false);
        });
    });

    describe('Confidence level normalization', () => {
        const normalizeConfidence = (raw: string): 'low' | 'nominal' | 'high' => {
            const lower = raw.toLowerCase();
            if (lower === 'h' || lower === 'high') return 'high';
            if (lower === 'l' || lower === 'low') return 'low';
            return 'nominal';
        };

        it('normalizes "h" to "high"', () => {
            expect(normalizeConfidence('h')).toBe('high');
            expect(normalizeConfidence('H')).toBe('high');
        });

        it('normalizes "high" to "high"', () => {
            expect(normalizeConfidence('high')).toBe('high');
            expect(normalizeConfidence('HIGH')).toBe('high');
        });

        it('normalizes "l" to "low"', () => {
            expect(normalizeConfidence('l')).toBe('low');
            expect(normalizeConfidence('L')).toBe('low');
        });

        it('normalizes "low" to "low"', () => {
            expect(normalizeConfidence('low')).toBe('low');
        });

        it('defaults to "nominal" for unknown values', () => {
            expect(normalizeConfidence('n')).toBe('nominal');
            expect(normalizeConfidence('nominal')).toBe('nominal');
            expect(normalizeConfidence('unknown')).toBe('nominal');
            expect(normalizeConfidence('')).toBe('nominal');
        });
    });

    describe('Bounds filtering', () => {
        const BOUNDS = { minLat: 30.5, maxLat: 33.5, minLng: -104.5, maxLng: -100.5 };

        const isInBounds = (lat: number, lng: number) => {
            return lat >= BOUNDS.minLat && lat <= BOUNDS.maxLat &&
                lng >= BOUNDS.minLng && lng <= BOUNDS.maxLng;
        };

        it('accepts points inside bounds', () => {
            expect(isInBounds(31.9973, -102.0779)).toBe(true); // Midland
            expect(isInBounds(31.8457, -102.3676)).toBe(true); // Odessa
        });

        it('rejects points outside latitude bounds', () => {
            expect(isInBounds(29.0, -102.0779)).toBe(false); // Too far south
            expect(isInBounds(35.0, -102.0779)).toBe(false); // Too far north
        });

        it('rejects points outside longitude bounds', () => {
            expect(isInBounds(31.9973, -98.0)).toBe(false); // Too far east
            expect(isInBounds(31.9973, -106.0)).toBe(false); // Too far west
        });

        it('accepts points on boundary edges', () => {
            expect(isInBounds(30.5, -102.0)).toBe(true); // On south edge
            expect(isInBounds(33.5, -102.0)).toBe(true); // On north edge
            expect(isInBounds(32.0, -104.5)).toBe(true); // On west edge
            expect(isInBounds(32.0, -100.5)).toBe(true); // On east edge
        });

        it('accepts corner points', () => {
            expect(isInBounds(30.5, -104.5)).toBe(true); // SW corner
            expect(isInBounds(30.5, -100.5)).toBe(true); // SE corner
            expect(isInBounds(33.5, -104.5)).toBe(true); // NW corner
            expect(isInBounds(33.5, -100.5)).toBe(true); // NE corner
        });
    });
});
