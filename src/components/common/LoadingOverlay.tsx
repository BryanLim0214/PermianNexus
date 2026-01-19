export function LoadingOverlay() {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-radar-bg/95 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-6">
                {/* Radar animation */}
                <div className="relative w-32 h-32">
                    {/* Outer ring */}
                    <svg viewBox="0 0 128 128" className="w-full h-full animate-pulse-slow">
                        <circle
                            cx="64"
                            cy="64"
                            r="60"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-signal-green/30"
                        />
                        <circle
                            cx="64"
                            cy="64"
                            r="45"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="0.5"
                            className="text-signal-green/20"
                        />
                        <circle
                            cx="64"
                            cy="64"
                            r="30"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="0.5"
                            className="text-signal-green/15"
                        />
                        <circle
                            cx="64"
                            cy="64"
                            r="15"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="0.5"
                            className="text-signal-green/10"
                        />
                        {/* Center dot */}
                        <circle
                            cx="64"
                            cy="64"
                            r="4"
                            fill="currentColor"
                            className="text-signal-green"
                        />
                    </svg>

                    {/* Sweep line */}
                    <div
                        className="absolute inset-0 animate-radar-sweep origin-center"
                        style={{
                            background: 'conic-gradient(from 0deg, transparent 0deg, rgba(0, 255, 136, 0.4) 15deg, rgba(0, 255, 136, 0.2) 30deg, transparent 45deg)',
                            borderRadius: '50%',
                        }}
                    />

                    {/* Scanning dots */}
                    <div className="absolute top-8 right-10 w-2 h-2 bg-signal-green rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
                    <div className="absolute bottom-12 left-8 w-1.5 h-1.5 bg-danger-red rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
                    <div className="absolute top-16 left-12 w-1.5 h-1.5 bg-warning-amber rounded-full animate-pulse" style={{ animationDelay: '600ms' }} />
                </div>

                {/* Loading text */}
                <div className="text-center">
                    <h2 className="text-signal-green font-semibold tracking-widest text-sm mb-2">
                        INITIALIZING RADAR
                    </h2>
                    <p className="text-white/50 text-xs font-mono animate-pulse">
                        Scanning for hazards...
                    </p>
                </div>

                {/* Progress bar */}
                <div className="w-48 h-1 bg-radar-border rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-signal-green to-signal-green/50 rounded-full animate-pulse"
                        style={{
                            animation: 'loadingProgress 2s ease-in-out infinite',
                        }}
                    />
                </div>
            </div>

            <style>{`
        @keyframes loadingProgress {
          0% { width: 0%; margin-left: 0; }
          50% { width: 100%; margin-left: 0; }
          100% { width: 0%; margin-left: 100%; }
        }
      `}</style>
        </div>
    );
}
