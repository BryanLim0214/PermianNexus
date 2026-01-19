import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// API Configuration with instructions
export const API_CONFIG = {
    openMeteo: {
        name: 'Open-Meteo',
        description: 'Weather & Wind Data',
        requiresKey: false,
        freeLimit: '10,000 requests/day',
        cooldownDuration: 60 * 60 * 1000, // 1 hour
        signupUrl: 'https://open-meteo.com/',
        instructions: 'Open-Meteo is free and does not require an API key. Rate limits reset hourly.',
    },
    openWeather: {
        name: 'OpenWeather',
        description: 'Air Quality Data',
        requiresKey: true,
        freeLimit: '1,000 calls/day',
        cooldownDuration: 60 * 60 * 1000, // 1 hour
        signupUrl: 'https://openweathermap.org/api',
        instructions: '1. Create free account at openweathermap.org\n2. Go to API Keys section\n3. Copy your key (takes 1-2 hours to activate)',
    },
    nasaFirms: {
        name: 'NASA FIRMS',
        description: 'Fire/Flare Detection',
        requiresKey: true,
        freeLimit: 'Unlimited for research',
        cooldownDuration: 30 * 60 * 1000, // 30 minutes
        signupUrl: 'https://firms.modaps.eosdis.nasa.gov/api/area/',
        instructions: '1. Visit NASA FIRMS website\n2. Request a MAP_KEY\n3. Key is usually instant',
    },
    usgs: {
        name: 'USGS',
        description: 'Earthquake Data',
        requiresKey: false,
        freeLimit: 'Unlimited',
        cooldownDuration: 5 * 60 * 1000, // 5 minutes
        signupUrl: 'https://earthquake.usgs.gov/fdsnws/event/1/',
        instructions: 'USGS earthquake data is free and requires no API key.',
    },
} as const;

export type APIName = keyof typeof API_CONFIG;

interface APICooldownStatus {
    isOnCooldown: boolean;
    cooldownUntil: number | null;
    lastError: string | null;
    errorCode: number | null;
}

interface APIKeyStore {
    // User-provided API keys
    userKeys: {
        openWeather: string;
        nasaFirms: string;
    };

    // Default API keys (built-in)
    defaultKeys: {
        openWeather: string;
        nasaFirms: string;
    };

    // Cooldown status for each API
    cooldownStatus: Record<APIName, APICooldownStatus>;

    // Which key to use (user or default)
    useUserKey: Record<'openWeather' | 'nasaFirms', boolean>;

    // Actions
    setUserKey: (api: 'openWeather' | 'nasaFirms', key: string) => void;
    clearUserKey: (api: 'openWeather' | 'nasaFirms') => void;
    setCooldown: (api: APIName, errorCode: number, errorMessage: string) => void;
    clearCooldown: (api: APIName) => void;
    checkCooldown: (api: APIName) => boolean;
    getEffectiveKey: (api: 'openWeather' | 'nasaFirms') => string;
    getRemainingCooldown: (api: APIName) => number;
    toggleKeySource: (api: 'openWeather' | 'nasaFirms') => void;
    getAnyAPIOnCooldown: () => { api: APIName; remainingSeconds: number } | null;
}

const initialCooldownStatus: APICooldownStatus = {
    isOnCooldown: false,
    cooldownUntil: null,
    lastError: null,
    errorCode: null,
};

export const useAPIKeyStore = create<APIKeyStore>()(
    persist(
        (set, get) => ({
            // User-provided keys (empty by default)
            userKeys: {
                openWeather: '',
                nasaFirms: '',
            },

            // Default built-in keys
            defaultKeys: {
                openWeather: '3eff5eeea8a40b3fea0e55017d72a18a',
                nasaFirms: 'ed56da4262e1b625d66d85119dcf16e2',
            },

            // Cooldown status
            cooldownStatus: {
                openMeteo: { ...initialCooldownStatus },
                openWeather: { ...initialCooldownStatus },
                nasaFirms: { ...initialCooldownStatus },
                usgs: { ...initialCooldownStatus },
            },

            // Default to using built-in keys
            useUserKey: {
                openWeather: false,
                nasaFirms: false,
            },

            // Set user API key
            setUserKey: (api, key) => {
                set(state => ({
                    userKeys: { ...state.userKeys, [api]: key.trim() },
                    useUserKey: { ...state.useUserKey, [api]: key.trim().length > 0 },
                }));
            },

            // Clear user API key
            clearUserKey: (api) => {
                set(state => ({
                    userKeys: { ...state.userKeys, [api]: '' },
                    useUserKey: { ...state.useUserKey, [api]: false },
                }));
            },

            // Set API on cooldown
            setCooldown: (api, errorCode, errorMessage) => {
                const config = API_CONFIG[api];
                const cooldownUntil = Date.now() + config.cooldownDuration;

                set(state => ({
                    cooldownStatus: {
                        ...state.cooldownStatus,
                        [api]: {
                            isOnCooldown: true,
                            cooldownUntil,
                            lastError: errorMessage,
                            errorCode,
                        },
                    },
                }));

                console.log(`[APIKeyStore] ${api} on cooldown until ${new Date(cooldownUntil).toLocaleTimeString()}`);
            },

            // Clear cooldown
            clearCooldown: (api) => {
                set(state => ({
                    cooldownStatus: {
                        ...state.cooldownStatus,
                        [api]: { ...initialCooldownStatus },
                    },
                }));
            },

            // Check if API is on cooldown (and auto-clear if expired)
            checkCooldown: (api) => {
                const status = get().cooldownStatus[api];
                if (!status.isOnCooldown) return false;

                if (status.cooldownUntil && Date.now() > status.cooldownUntil) {
                    // Cooldown expired, clear it
                    get().clearCooldown(api);
                    return false;
                }

                return true;
            },

            // Get remaining cooldown time in seconds
            getRemainingCooldown: (api) => {
                const status = get().cooldownStatus[api];
                if (!status.isOnCooldown || !status.cooldownUntil) return 0;

                const remaining = status.cooldownUntil - Date.now();
                return Math.max(0, Math.ceil(remaining / 1000));
            },

            // Get the effective API key to use (user or default, with fallback)
            getEffectiveKey: (api) => {
                const state = get();
                const useUser = state.useUserKey[api];
                const userKey = state.userKeys[api];
                const defaultKey = state.defaultKeys[api];

                // If user key is set and preferred, use it
                if (useUser && userKey) {
                    return userKey;
                }

                // Otherwise use default
                return defaultKey;
            },

            // Toggle between user and default key
            toggleKeySource: (api) => {
                const state = get();
                const hasUserKey = state.userKeys[api].length > 0;

                if (hasUserKey) {
                    set(state => ({
                        useUserKey: { ...state.useUserKey, [api]: !state.useUserKey[api] },
                    }));
                }
            },

            // Get first API that is on cooldown
            getAnyAPIOnCooldown: () => {
                const state = get();
                const apis: APIName[] = ['openMeteo', 'openWeather', 'nasaFirms', 'usgs'];

                for (const api of apis) {
                    if (state.checkCooldown(api)) {
                        return {
                            api,
                            remainingSeconds: state.getRemainingCooldown(api),
                        };
                    }
                }

                return null;
            },
        }),
        {
            name: 'permian-nexus-api-keys',
            partialize: (state) => ({
                userKeys: state.userKeys,
                useUserKey: state.useUserKey,
            }),
        }
    )
);

/**
 * Format cooldown time for display
 */
export function formatCooldownTime(seconds: number): string {
    if (seconds <= 0) return 'Available now';

    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;

    if (minutes >= 60) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m remaining`;
    }

    if (minutes > 0) {
        return `${minutes}m ${secs}s remaining`;
    }

    return `${secs}s remaining`;
}
