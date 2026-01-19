import { useState, useEffect } from 'react';
import { useHazardStore } from '../../store/hazardStore';

export function StatusIndicator() {
    const { isLoading, error, lastUpdate, flares, earthquakes } = useHazardStore();
    const [showPulse, setShowPulse] = useState(true);

    // Animate pulse on data refresh
    useEffect(() => {
        if (lastUpdate) {
            setShowPulse(true);
            const timer = setTimeout(() => setShowPulse(false), 2000);
            return () => clearTimeout(timer);
        }
    }, [lastUpdate]);

    const status = error ? 'ERROR' : isLoading ? 'SCANNING' : 'ACTIVE';
    const statusColor = error
        ? 'text-danger-red'
        : isLoading
            ? 'text-warning-amber'
            : 'text-signal-green';

    return (
        <div className="glass rounded-lg p-4 min-w-[200px] animate-slide-down">
            {/* Header with radar animation */}
            <div className="flex items-center gap-3 mb-3">
                <div className="relative w-10 h-10">
                    {/* Radar circles */}
                    <svg viewBox="0 0 40 40" className="w-full h-full">
                        <circle
                            cx="20"
                            cy="20"
                            r="18"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-radar-border"
                        />
                        <circle
                            cx="20"
                            cy="20"
                            r="12"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="0.5"
                            className="text-radar-border opacity-50"
                        />
                        <circle
                            cx="20"
                            cy="20"
                            r="6"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="0.5"
                            className="text-radar-border opacity-30"
                        />
                        <circle
                            cx="20"
                            cy="20"
                            r="2"
                            fill="currentColor"
                            className={statusColor}
                        />
                    </svg>
                    {/* Animated sweep line */}
                    {!error && (
                        <div
                            className="absolute inset-0 radar-gradient animate-radar-sweep"
                            style={{ borderRadius: '50%' }}
                        />
                    )}
                </div>

                <div>
                    <h1 className="font-semibold text-white text-sm tracking-wide">
                        PERMIAN NEXUS
                    </h1>
                    <div className="flex items-center gap-2">
                        <span
                            className={`text-xs font-mono font-medium ${statusColor} ${showPulse ? 'animate-pulse' : ''}`}
                        >
                            {status}
                        </span>
                        {showPulse && !error && !isLoading && (
                            <span className="w-1.5 h-1.5 rounded-full bg-signal-green animate-pulse" />
                        )}
                    </div>
                </div>
            </div>

            {/* Stats row */}
            <div className="flex gap-4 text-xs">
                <div className="flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5 text-danger-red" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
                    </svg>
                    <span className="text-white/70">
                        <span className="text-white font-medium">{flares.length}</span> Flares
                    </span>
                </div>

                <div className="flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5 text-quake-recent" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M11 2v20c-5.52-.55-10-5.27-10-11S5.48 2.55 11 2zm2 0v9h9c-.47-4.74-4.24-8.52-9-9zm0 11v9c4.76-.48 8.53-4.26 9-9h-9z" />
                    </svg>
                    <span className="text-white/70">
                        <span className="text-white font-medium">{earthquakes.length}</span> Quakes
                    </span>
                </div>
            </div>

            {/* Last update timestamp */}
            {lastUpdate && (
                <div className="mt-2 pt-2 border-t border-radar-border/50">
                    <p className="text-[10px] text-white/40 font-mono">
                        Updated: {lastUpdate.toLocaleTimeString(undefined, {
                            hour: 'numeric',
                            minute: '2-digit',
                            hour12: true,
                        })}
                    </p>
                </div>
            )}

            {/* Error message */}
            {error && (
                <div className="mt-2 p-2 bg-danger-red/10 rounded border border-danger-red/30">
                    <p className="text-xs text-danger-red">{error}</p>
                </div>
            )}
        </div>
    );
}
