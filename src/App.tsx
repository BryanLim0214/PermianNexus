import { useEffect, useState } from 'react';
import { MapView } from './components/MapView';
import { StatusIndicator } from './components/HUD/StatusIndicator';
import { Legend } from './components/HUD/Legend';
import { SettingsPanel } from './components/HUD/SettingsPanel';
import { APICooldownBanner } from './components/HUD/APICooldownBanner';
import { ReferenceGuide } from './components/HUD/ReferenceGuide';
import { LoadingOverlay } from './components/common/LoadingOverlay';
import { Onboarding } from './components/Onboarding';
import { useHazardStore } from './store/hazardStore';
import { useSettingsStore } from './store/settingsStore';

function App() {
    const { fetchAllData, checkAPIStatus, isLoading, flares, earthquakes, error } = useHazardStore();
    const { autoRefresh, refreshIntervalMinutes, selectedPreset } = useSettingsStore();
    const [initialLoad, setInitialLoad] = useState(true);
    const [showGuide, setShowGuide] = useState(false);

    // Fetch data on mount and check API status
    useEffect(() => {
        const loadData = async () => {
            await Promise.all([
                fetchAllData(),
                checkAPIStatus(),
            ]);
            // Short delay to show loading animation
            setTimeout(() => setInitialLoad(false), 500);
        };
        loadData();
    }, [fetchAllData, checkAPIStatus]);

    // Re-fetch when coverage area changes
    useEffect(() => {
        if (!initialLoad) {
            fetchAllData();
        }
    }, [selectedPreset]);

    // Set up auto-refresh
    useEffect(() => {
        if (!autoRefresh) return;

        const refreshInterval = setInterval(() => {
            console.log('[App] Auto-refreshing data...');
            fetchAllData();
        }, refreshIntervalMinutes * 60 * 1000);

        return () => clearInterval(refreshInterval);
    }, [autoRefresh, refreshIntervalMinutes, fetchAllData]);

    // Show loading overlay only on initial load
    if (initialLoad && isLoading) {
        return <LoadingOverlay />;
    }

    return (
        <div className="relative w-full h-full overflow-hidden">
            {/* Map takes full viewport */}
            <MapView />

            {/* HUD Overlay */}
            <div className="absolute inset-0 pointer-events-none">
                {/* API Cooldown Banner (top center) */}
                <APICooldownBanner />

                {/* Top Left: Status Indicator */}
                <div className="absolute top-4 left-4 pointer-events-auto z-10">
                    <StatusIndicator />
                </div>

                {/* Top Right (below zoom controls): Settings Panel and Help */}
                <div className="absolute top-28 right-3 pointer-events-auto z-10 flex flex-col items-end gap-2">
                    <button
                        onClick={() => setShowGuide(true)}
                        className="w-8 h-8 rounded-lg bg-black/60 backdrop-blur border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-black/80 hover:border-white/30 transition-all shadow-lg"
                        title="Data Reference Guide"
                    >
                        <span className="text-xl">?</span>
                    </button>
                    <SettingsPanel />
                </div>

                {/* Bottom Right: Legend (above attribution) */}
                <div className="absolute bottom-12 right-4 pointer-events-auto z-10">
                    <Legend />
                </div>

                {/* Reference Guide Modal */}
                {showGuide && <ReferenceGuide onClose={() => setShowGuide(false)} />}

                {/* Bottom Left: Data Summary (above attribution) */}
                <div className="absolute bottom-12 left-4 pointer-events-auto z-10">
                    <div className="glass rounded-lg px-3 py-2 flex items-center gap-3 animate-slide-up">
                        <div className="text-xs text-white/60">
                            {error ? (
                                <span className="text-warning-amber">{error}</span>
                            ) : (
                                <>
                                    Monitoring <span className="text-white font-medium">{flares.length + earthquakes.length}</span> hazards
                                </>
                            )}
                        </div>
                        <button
                            onClick={() => fetchAllData()}
                            disabled={isLoading}
                            className={`
                flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium
                transition-all duration-200
                ${isLoading
                                    ? 'bg-radar-border text-white/50 cursor-not-allowed'
                                    : 'bg-signal-green/20 text-signal-green hover:bg-signal-green/30'
                                }
              `}
                        >
                            <svg
                                className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`}
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" opacity="0.3" />
                                <path d="M21 12a9 9 0 00-9-9" strokeLinecap="round" />
                            </svg>
                            {isLoading ? 'Scanning...' : 'Refresh'}
                        </button>
                    </div>
                </div>

                {/* Scan lines overlay for radar effect */}
                <div className="absolute inset-0 pointer-events-none opacity-[0.02]">
                    <div
                        className="w-full h-full"
                        style={{
                            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
                        }}
                    />
                </div>

                {/* Corner accents */}
                <svg className="absolute top-0 left-0 w-12 h-12 text-signal-green/20" viewBox="0 0 48 48">
                    <path d="M0 12 L0 0 L12 0" fill="none" stroke="currentColor" strokeWidth="1" />
                </svg>
                <svg className="absolute top-0 right-0 w-12 h-12 text-signal-green/20" viewBox="0 0 48 48">
                    <path d="M36 0 L48 0 L48 12" fill="none" stroke="currentColor" strokeWidth="1" />
                </svg>
                <svg className="absolute bottom-0 left-0 w-12 h-12 text-signal-green/20" viewBox="0 0 48 48">
                    <path d="M0 36 L0 48 L12 48" fill="none" stroke="currentColor" strokeWidth="1" />
                </svg>
                <svg className="absolute bottom-0 right-0 w-12 h-12 text-signal-green/20" viewBox="0 0 48 48">
                    <path d="M36 48 L48 48 L48 36" fill="none" stroke="currentColor" strokeWidth="1" />
                </svg>
            </div>

            {/* Onboarding overlay (shown for first-time users) */}
            <Onboarding />
        </div>
    );
}

export default App;
