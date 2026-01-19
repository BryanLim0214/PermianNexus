import { describe, it, expect, beforeEach } from 'vitest';
import { useSettingsStore, COVERAGE_PRESETS } from '../store/settingsStore';

describe('SettingsStore', () => {
    // Reset store before each test
    beforeEach(() => {
        useSettingsStore.getState().resetToDefaults();
    });

    describe('initial state', () => {
        it('has correct default plume radius', () => {
            expect(useSettingsStore.getState().plumeRadiusMiles).toBe(3);
        });

        it('has correct default plume spread angle', () => {
            expect(useSettingsStore.getState().plumeSpreadAngle).toBe(35);
        });

        it('has correct default plume opacity', () => {
            expect(useSettingsStore.getState().plumeOpacity).toBe(0.35);
        });

        it('has correct default minimum magnitude', () => {
            expect(useSettingsStore.getState().minMagnitude).toBe(2.5);
        });

        it('has Permian Basin as default preset', () => {
            expect(useSettingsStore.getState().selectedPreset).toBe('permianBasin');
        });

        it('has auto-refresh enabled by default', () => {
            expect(useSettingsStore.getState().autoRefresh).toBe(true);
        });

        it('has 5 minute refresh interval by default', () => {
            expect(useSettingsStore.getState().refreshIntervalMinutes).toBe(5);
        });
    });

    describe('setPlumeRadius', () => {
        it('sets valid plume radius', () => {
            useSettingsStore.getState().setPlumeRadius(5);
            expect(useSettingsStore.getState().plumeRadiusMiles).toBe(5);
        });

        it('clamps to minimum value of 1', () => {
            useSettingsStore.getState().setPlumeRadius(0);
            expect(useSettingsStore.getState().plumeRadiusMiles).toBe(1);
        });

        it('clamps to maximum value of 10', () => {
            useSettingsStore.getState().setPlumeRadius(15);
            expect(useSettingsStore.getState().plumeRadiusMiles).toBe(10);
        });

        it('handles negative values by clamping to 1', () => {
            useSettingsStore.getState().setPlumeRadius(-5);
            expect(useSettingsStore.getState().plumeRadiusMiles).toBe(1);
        });
    });

    describe('setPlumeSpreadAngle', () => {
        it('sets valid spread angle', () => {
            useSettingsStore.getState().setPlumeSpreadAngle(45);
            expect(useSettingsStore.getState().plumeSpreadAngle).toBe(45);
        });

        it('clamps to minimum value of 20', () => {
            useSettingsStore.getState().setPlumeSpreadAngle(10);
            expect(useSettingsStore.getState().plumeSpreadAngle).toBe(20);
        });

        it('clamps to maximum value of 60', () => {
            useSettingsStore.getState().setPlumeSpreadAngle(90);
            expect(useSettingsStore.getState().plumeSpreadAngle).toBe(60);
        });
    });

    describe('setPlumeOpacity', () => {
        it('sets valid opacity', () => {
            useSettingsStore.getState().setPlumeOpacity(0.5);
            expect(useSettingsStore.getState().plumeOpacity).toBe(0.5);
        });

        it('clamps to minimum value of 0.1', () => {
            useSettingsStore.getState().setPlumeOpacity(0);
            expect(useSettingsStore.getState().plumeOpacity).toBe(0.1);
        });

        it('clamps to maximum value of 1', () => {
            useSettingsStore.getState().setPlumeOpacity(1.5);
            expect(useSettingsStore.getState().plumeOpacity).toBe(1);
        });
    });

    describe('setMinMagnitude', () => {
        it('sets valid minimum magnitude', () => {
            useSettingsStore.getState().setMinMagnitude(3.5);
            expect(useSettingsStore.getState().minMagnitude).toBe(3.5);
        });

        it('clamps to minimum value of 0', () => {
            useSettingsStore.getState().setMinMagnitude(-1);
            expect(useSettingsStore.getState().minMagnitude).toBe(0);
        });

        it('clamps to maximum value of 5', () => {
            useSettingsStore.getState().setMinMagnitude(7);
            expect(useSettingsStore.getState().minMagnitude).toBe(5);
        });
    });

    describe('setSelectedPreset', () => {
        it('switches to Delaware Basin preset', () => {
            useSettingsStore.getState().setSelectedPreset('delawareBasin');
            expect(useSettingsStore.getState().selectedPreset).toBe('delawareBasin');
            expect(useSettingsStore.getState().coverageArea).toEqual(COVERAGE_PRESETS.delawareBasin);
        });

        it('switches to Midland Basin preset', () => {
            useSettingsStore.getState().setSelectedPreset('midlandBasin');
            expect(useSettingsStore.getState().selectedPreset).toBe('midlandBasin');
            expect(useSettingsStore.getState().coverageArea).toEqual(COVERAGE_PRESETS.midlandBasin);
        });

        it('switches to West Texas preset', () => {
            useSettingsStore.getState().setSelectedPreset('westTexas');
            expect(useSettingsStore.getState().selectedPreset).toBe('westTexas');
        });
    });

    describe('setCoverageArea', () => {
        it('sets custom coverage area', () => {
            const customArea = { west: -105, south: 30, east: -100, north: 34 };
            useSettingsStore.getState().setCoverageArea(customArea);
            expect(useSettingsStore.getState().coverageArea).toEqual(customArea);
        });

        it('changes preset to custom when setting custom area', () => {
            const customArea = { west: -105, south: 30, east: -100, north: 34 };
            useSettingsStore.getState().setCoverageArea(customArea);
            expect(useSettingsStore.getState().selectedPreset).toBe('custom');
        });
    });

    describe('setAutoRefresh', () => {
        it('enables auto-refresh', () => {
            useSettingsStore.getState().setAutoRefresh(true);
            expect(useSettingsStore.getState().autoRefresh).toBe(true);
        });

        it('disables auto-refresh', () => {
            useSettingsStore.getState().setAutoRefresh(false);
            expect(useSettingsStore.getState().autoRefresh).toBe(false);
        });
    });

    describe('setRefreshInterval', () => {
        it('sets valid refresh interval', () => {
            useSettingsStore.getState().setRefreshInterval(10);
            expect(useSettingsStore.getState().refreshIntervalMinutes).toBe(10);
        });

        it('clamps to minimum value of 1 minute', () => {
            useSettingsStore.getState().setRefreshInterval(0);
            expect(useSettingsStore.getState().refreshIntervalMinutes).toBe(1);
        });

        it('clamps to maximum value of 30 minutes', () => {
            useSettingsStore.getState().setRefreshInterval(60);
            expect(useSettingsStore.getState().refreshIntervalMinutes).toBe(30);
        });
    });

    describe('toggleSettingsPanel', () => {
        it('opens settings panel', () => {
            expect(useSettingsStore.getState().settingsPanelOpen).toBe(false);
            useSettingsStore.getState().toggleSettingsPanel();
            expect(useSettingsStore.getState().settingsPanelOpen).toBe(true);
        });

        it('closes settings panel', () => {
            useSettingsStore.getState().toggleSettingsPanel();
            useSettingsStore.getState().toggleSettingsPanel();
            expect(useSettingsStore.getState().settingsPanelOpen).toBe(false);
        });
    });

    describe('resetToDefaults', () => {
        it('resets all values to defaults', () => {
            // Change some values
            useSettingsStore.getState().setPlumeRadius(8);
            useSettingsStore.getState().setMinMagnitude(4);
            useSettingsStore.getState().setSelectedPreset('delawareBasin');

            // Reset
            useSettingsStore.getState().resetToDefaults();

            // Verify defaults
            expect(useSettingsStore.getState().plumeRadiusMiles).toBe(3);
            expect(useSettingsStore.getState().minMagnitude).toBe(2.5);
            expect(useSettingsStore.getState().selectedPreset).toBe('permianBasin');
        });
    });
});

describe('COVERAGE_PRESETS', () => {
    it('has all required presets', () => {
        expect(COVERAGE_PRESETS).toHaveProperty('permianBasin');
        expect(COVERAGE_PRESETS).toHaveProperty('westTexas');
        expect(COVERAGE_PRESETS).toHaveProperty('delawareBasin');
        expect(COVERAGE_PRESETS).toHaveProperty('midlandBasin');
        expect(COVERAGE_PRESETS).toHaveProperty('custom');
    });

    it('all presets have required fields', () => {
        Object.values(COVERAGE_PRESETS).forEach(preset => {
            expect(preset).toHaveProperty('name');
            expect(preset).toHaveProperty('west');
            expect(preset).toHaveProperty('south');
            expect(preset).toHaveProperty('east');
            expect(preset).toHaveProperty('north');
            expect(preset).toHaveProperty('center');
        });
    });

    it('all presets have valid coordinate bounds', () => {
        Object.values(COVERAGE_PRESETS).forEach(preset => {
            expect(preset.west).toBeLessThan(preset.east);
            expect(preset.south).toBeLessThan(preset.north);
            // Valid longitude range
            expect(preset.west).toBeGreaterThanOrEqual(-180);
            expect(preset.east).toBeLessThanOrEqual(180);
            // Valid latitude range
            expect(preset.south).toBeGreaterThanOrEqual(-90);
            expect(preset.north).toBeLessThanOrEqual(90);
        });
    });

    it('preset centers are within their bounds', () => {
        Object.values(COVERAGE_PRESETS).forEach(preset => {
            const [lng, lat] = preset.center;
            expect(lng).toBeGreaterThanOrEqual(preset.west);
            expect(lng).toBeLessThanOrEqual(preset.east);
            expect(lat).toBeGreaterThanOrEqual(preset.south);
            expect(lat).toBeLessThanOrEqual(preset.north);
        });
    });
});
