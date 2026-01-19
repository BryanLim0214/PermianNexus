import { create } from 'zustand';
import type { FlareWithWind, Earthquake, AirQualityPoint } from '../types';
import { fetchFlaresWithWind, testAPIConnection } from '../services/FlareService';
import { fetchEarthquakeData, testUSGSConnection } from '../services/QuakeService';
import { fetchAirQualityGrid } from '../services/AirQualityService';

interface LayerVisibility {
    flares: boolean;
    earthquakes: boolean;
    highways: boolean;
    coverageArea: boolean;
    airQuality: boolean;
}

interface APIStatus {
    firms: boolean | null;
    weather: boolean | null;
    usgs: boolean | null;
    lastCheck: Date | null;
}

interface HazardStore {
    // Data
    flares: FlareWithWind[];
    earthquakes: Earthquake[];
    airQuality: AirQualityPoint[];

    // State
    isLoading: boolean;
    error: string | null;
    lastUpdate: Date | null;

    // API Status
    apiStatus: APIStatus;

    // Layer visibility
    layerVisibility: LayerVisibility;

    // Actions
    fetchAllData: () => Promise<void>;
    fetchFlaresOnly: () => Promise<void>;
    fetchQuakesOnly: () => Promise<void>;
    fetchAirQualityOnly: () => Promise<void>;
    checkAPIStatus: () => Promise<void>;
    toggleLayer: (layer: keyof LayerVisibility) => void;
    setLayerVisibility: (visibility: Partial<LayerVisibility>) => void;
    clearError: () => void;
}

export const useHazardStore = create<HazardStore>((set, get) => ({
    // Initial state
    flares: [],
    earthquakes: [],
    airQuality: [],
    isLoading: false,
    error: null,
    lastUpdate: null,
    apiStatus: {
        firms: null,
        weather: null,
        usgs: null,
        lastCheck: null,
    },
    layerVisibility: {
        flares: true,
        earthquakes: true,
        highways: true,
        coverageArea: true,
        airQuality: true,
    },

    // Fetch all hazard data
    fetchAllData: async () => {
        set({ isLoading: true, error: null });

        try {
            const [flares, earthquakes] = await Promise.all([
                fetchFlaresWithWind().catch(err => {
                    console.error('[HazardStore] Flare fetch failed:', err);
                    return [] as FlareWithWind[];
                }),
                fetchEarthquakeData().catch(err => {
                    console.error('[HazardStore] Earthquake fetch failed:', err);
                    return [] as Earthquake[];
                }),
            ]);

            set({
                flares,
                earthquakes,
                isLoading: false,
                lastUpdate: new Date(),
                error: flares.length === 0 && earthquakes.length === 0
                    ? 'No data available for selected region'
                    : null,
            });
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : 'Failed to fetch data',
            });
        }
    },

    // Fetch only flare data
    fetchFlaresOnly: async () => {
        set({ isLoading: true });
        try {
            const flares = await fetchFlaresWithWind();
            set({ flares, isLoading: false, lastUpdate: new Date() });
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : 'Failed to fetch flares',
            });
        }
    },

    // Fetch only earthquake data
    fetchQuakesOnly: async () => {
        set({ isLoading: true });
        try {
            const earthquakes = await fetchEarthquakeData();
            set({ earthquakes, isLoading: false, lastUpdate: new Date() });
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : 'Failed to fetch earthquakes',
            });
        }
    },

    // Fetch only air quality data
    fetchAirQualityOnly: async () => {
        set({ isLoading: true });
        try {
            const airQuality = await fetchAirQualityGrid();
            set({ airQuality, isLoading: false, lastUpdate: new Date() });
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : 'Failed to fetch air quality',
            });
        }
    },

    // Check API connectivity
    checkAPIStatus: async () => {
        try {
            const [firmsResult, usgs] = await Promise.all([
                testAPIConnection(),
                testUSGSConnection(),
            ]);

            set({
                apiStatus: {
                    firms: firmsResult.firms,
                    weather: firmsResult.weather,
                    usgs,
                    lastCheck: new Date(),
                },
            });
        } catch {
            set({
                apiStatus: {
                    firms: false,
                    weather: false,
                    usgs: false,
                    lastCheck: new Date(),
                },
            });
        }
    },

    // Toggle a single layer
    toggleLayer: (layer: keyof LayerVisibility) => {
        const current = get().layerVisibility;
        set({
            layerVisibility: {
                ...current,
                [layer]: !current[layer],
            },
        });
    },

    // Set multiple layer visibilities
    setLayerVisibility: (visibility: Partial<LayerVisibility>) => {
        const current = get().layerVisibility;
        set({
            layerVisibility: {
                ...current,
                ...visibility,
            },
        });
    },

    // Clear error
    clearError: () => set({ error: null }),
}));
