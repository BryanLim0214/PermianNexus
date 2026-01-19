import { useEffect, useState } from 'react';
import { useAPIKeyStore, API_CONFIG, formatCooldownTime, type APIName } from '../../store/apiKeyStore';

export function APICooldownBanner() {
    const { cooldownStatus, getRemainingCooldown, checkCooldown } = useAPIKeyStore();
    const [dismissed, setDismissed] = useState(false);
    const [, setTick] = useState(0);

    // Update countdown every second
    useEffect(() => {
        const interval = setInterval(() => {
            setTick(t => t + 1);
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    // Find APIs on cooldown
    const apisOnCooldown: { api: APIName; remaining: number; config: typeof API_CONFIG[APIName] }[] = [];

    for (const api of Object.keys(API_CONFIG) as APIName[]) {
        if (checkCooldown(api)) {
            apisOnCooldown.push({
                api,
                remaining: getRemainingCooldown(api),
                config: API_CONFIG[api],
            });
        }
    }

    // Auto-show when new cooldown starts
    useEffect(() => {
        if (apisOnCooldown.length > 0) {
            setDismissed(false);
        }
    }, [apisOnCooldown.length]);

    // Don't show if dismissed or no cooldowns
    if (dismissed || apisOnCooldown.length === 0) {
        return null;
    }

    const primaryCooldown = apisOnCooldown[0];

    return (
        <div className="fixed top-16 left-1/2 transform -translate-x-1/2 z-50 animate-slide-down">
            <div className="glass border border-warning-amber/50 rounded-lg px-4 py-3 max-w-md shadow-lg">
                <div className="flex items-start gap-3">
                    {/* Warning Icon */}
                    <div className="flex-shrink-0 text-warning-amber">
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 9v4m0 4h.01M12 2L2 22h20L12 2z" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>

                    <div className="flex-1 min-w-0">
                        {/* Title */}
                        <h4 className="text-sm font-semibold text-white mb-1">
                            API Rate Limit Reached
                        </h4>

                        {/* Details */}
                        <p className="text-xs text-white/70 mb-2">
                            <span className="text-warning-amber font-medium">{primaryCooldown.config.name}</span>
                            {' '}is on cooldown.{' '}
                            <span className="text-white/90 font-mono">
                                {formatCooldownTime(primaryCooldown.remaining)}
                            </span>
                        </p>

                        {/* Multiple APIs */}
                        {apisOnCooldown.length > 1 && (
                            <p className="text-[10px] text-white/50 mb-2">
                                +{apisOnCooldown.length - 1} other API{apisOnCooldown.length > 2 ? 's' : ''} on cooldown
                            </p>
                        )}

                        {/* Error message */}
                        {cooldownStatus[primaryCooldown.api].lastError && (
                            <p className="text-[10px] text-white/40 italic mb-2 line-clamp-1">
                                Error: {cooldownStatus[primaryCooldown.api].lastError}
                            </p>
                        )}

                        {/* Actions */}
                        <div className="flex items-center gap-2 mt-2">
                            <button
                                onClick={() => {
                                    // Scroll to settings or open settings panel
                                    const event = new CustomEvent('open-settings', { detail: 'api-keys' });
                                    window.dispatchEvent(event);
                                }}
                                className="text-[10px] px-2 py-1 bg-white/10 hover:bg-white/20 rounded text-white/80 transition-colors"
                            >
                                ⚙️ Add Your Own API Key
                            </button>
                            <button
                                onClick={() => setDismissed(true)}
                                className="text-[10px] px-2 py-1 text-white/50 hover:text-white/80 transition-colors"
                            >
                                Dismiss
                            </button>
                        </div>
                    </div>

                    {/* Close Button */}
                    <button
                        onClick={() => setDismissed(true)}
                        className="flex-shrink-0 text-white/40 hover:text-white/80 transition-colors"
                    >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
}
