import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Predefined coverage areas
export const COVERAGE_PRESETS = {
    permianBasin: {
        name: 'Permian Basin (Default)',
        west: -104.5,
        south: 30.5,
        east: -100.5,
        north: 33.5,
        center: [-102.0779, 31.9973] as [number, number],
    },
    westTexas: {
        name: 'West Texas (Extended)',
        west: -106.0,
        south: 29.0,
        east: -99.0,
        north: 35.0,
        center: [-102.5, 32.0] as [number, number],
    },
    delawareBasin: {
        name: 'Delaware Basin',
        west: -104.5,
        south: 31.0,
        east: -103.0,
        north: 32.5,
        center: [-103.75, 31.75] as [number, number],
    },
    midlandBasin: {
        name: 'Midland Basin',
        west: -102.5,
        south: 31.0,
        east: -101.0,
        north: 32.5,
        center: [-101.75, 31.75] as [number, number],
    },
    custom: {
        name: 'Custom Region',
        west: -104.5,
        south: 30.5,
        east: -100.5,
        north: 33.5,
        center: [-102.0779, 31.9973] as [number, number],
    },
};

export type CoveragePresetKey = keyof typeof COVERAGE_PRESETS;

interface CoverageArea {
    west: number;
    south: number;
    east: number;
    north: number;
}

interface SettingsState {
    // Plume settings
    plumeRadiusMiles: number; // 1-10 miles
    plumeSpreadAngle: number; // 20-60 degrees
    plumeOpacity: number; // 0.1-1.0

    // Earthquake settings
    minMagnitude: number; // 0-5
    quakeOpacity: number; // 0.1-1.0

    // Highway settings
    highwayOpacity: number; // 0.1-1.0

    // Coverage area
    coverageArea: CoverageArea;
    selectedPreset: CoveragePresetKey;

    // Refresh settings
    autoRefresh: boolean;
    refreshIntervalMinutes: number; // 1-30 minutes

    // UI settings
    showCoverageArea: boolean;
    settingsPanelOpen: boolean;

    // Actions
    setPlumeRadius: (miles: number) => void;
    setPlumeSpreadAngle: (degrees: number) => void;
    setPlumeOpacity: (opacity: number) => void;
    setMinMagnitude: (mag: number) => void;
    setQuakeOpacity: (opacity: number) => void;
    setHighwayOpacity: (opacity: number) => void;
    setCoverageArea: (area: CoverageArea) => void;
    setSelectedPreset: (preset: CoveragePresetKey) => void;
    setAutoRefresh: (enabled: boolean) => void;
    setRefreshInterval: (minutes: number) => void;
    setShowCoverageArea: (show: boolean) => void;
    toggleSettingsPanel: () => void;
    resetToDefaults: () => void;
}

const DEFAULT_SETTINGS = {
    plumeRadiusMiles: 3,
    plumeSpreadAngle: 35,
    plumeOpacity: 0.35,
    minMagnitude: 2.5,
    quakeOpacity: 0.7,
    highwayOpacity: 0.8,
    coverageArea: COVERAGE_PRESETS.permianBasin,
    selectedPreset: 'permianBasin' as CoveragePresetKey,
    autoRefresh: true,
    refreshIntervalMinutes: 5,
    showCoverageArea: true,
    settingsPanelOpen: false,
};

export const useSettingsStore = create<SettingsState>()(
    persist(
        (set) => ({
            ...DEFAULT_SETTINGS,

            setPlumeRadius: (miles) => set({ plumeRadiusMiles: Math.max(1, Math.min(10, miles)) }),
            setPlumeSpreadAngle: (degrees) => set({ plumeSpreadAngle: Math.max(20, Math.min(60, degrees)) }),
            setPlumeOpacity: (opacity) => set({ plumeOpacity: Math.max(0.1, Math.min(1, opacity)) }),
            setMinMagnitude: (mag) => set({ minMagnitude: Math.max(0, Math.min(5, mag)) }),
            setQuakeOpacity: (opacity) => set({ quakeOpacity: Math.max(0.1, Math.min(1, opacity)) }),
            setHighwayOpacity: (opacity) => set({ highwayOpacity: Math.max(0.1, Math.min(1, opacity)) }),

            setCoverageArea: (area) => set({
                coverageArea: area,
                selectedPreset: 'custom',
            }),

            setSelectedPreset: (preset) => set({
                selectedPreset: preset,
                coverageArea: COVERAGE_PRESETS[preset],
            }),

            setAutoRefresh: (enabled) => set({ autoRefresh: enabled }),
            setRefreshInterval: (minutes) => set({ refreshIntervalMinutes: Math.max(1, Math.min(30, minutes)) }),
            setShowCoverageArea: (show) => set({ showCoverageArea: show }),
            toggleSettingsPanel: () => set((state) => ({ settingsPanelOpen: !state.settingsPanelOpen })),

            resetToDefaults: () => set(DEFAULT_SETTINGS),
        }),
        {
            name: 'permian-nexus-settings',
        }
    )
);
