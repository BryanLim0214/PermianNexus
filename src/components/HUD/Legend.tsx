import { useState } from 'react';
import { useHazardStore } from '../../store/hazardStore';
import { useSettingsStore } from '../../store/settingsStore';

interface LegendItem {
    id: string;
    label: string;
    icon: React.ReactNode;
    color: string;
    layerKey?: 'flares' | 'earthquakes' | 'highways' | 'airQuality';
    className?: string;
}

const legendItems: LegendItem[] = [
    {
        id: 'flare',
        label: 'Gas Plume Zone',
        layerKey: 'flares',
        color: 'text-danger-red',
        className: 'legend-flare',
        icon: (
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
                <path d="M12 3L4 21h16L12 3z" opacity="0.6" />
                <path d="M12 8L8 18h8L12 8z" />
            </svg>
        ),
    },
    {
        id: 'quake-recent',
        label: 'Quake (<1 hr)',
        layerKey: 'earthquakes',
        color: 'text-quake-recent',
        className: 'legend-quake',
        icon: (
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
                <circle cx="12" cy="12" r="8" />
            </svg>
        ),
    },
    {
        id: 'quake-moderate',
        label: 'Quake (<12 hrs)',
        layerKey: 'earthquakes',
        color: 'text-quake-moderate',
        icon: (
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
                <circle cx="12" cy="12" r="6" />
            </svg>
        ),
    },
    {
        id: 'quake-old',
        label: 'Quake (<24 hrs)',
        layerKey: 'earthquakes',
        color: 'text-quake-old',
        icon: (
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
                <circle cx="12" cy="12" r="5" />
            </svg>
        ),
    },
    {
        id: 'highway',
        label: 'High Risk Corridor',
        layerKey: 'highways',
        color: 'text-warning-amber',
        className: 'legend-highway',
        icon: (
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
                <path d="M2 12h4l2-4 4 8 4-8 2 4h4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
    },
    {
        id: 'air-quality',
        label: 'Air Quality',
        layerKey: 'airQuality',
        color: 'text-green-400',
        className: 'legend-aqi',
        icon: (
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93s3.05-7.44 7-7.93v15.86zm2-15.86c1.03.13 2 .45 2.87.93H13v-.93zM13 7h5.24c.25.31.48.65.68 1H13V7zm0 3h6.74c.08.33.15.66.19 1H13v-1zm0 9.93V19h2.87c-.87.48-1.84.8-2.87.93zM18.24 17H13v-1h5.92c-.2.35-.43.69-.68 1zm1.5-3H13v-1h6.93c-.04.34-.11.67-.19 1z" />
            </svg>
        ),
    },
];

export function Legend() {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const { layerVisibility, toggleLayer } = useHazardStore();
    const { settingsPanelOpen } = useSettingsStore();

    // Auto-collapse when settings panel is open
    const effectiveCollapsed = settingsPanelOpen || isCollapsed;

    return (
        <div className="glass rounded-lg overflow-hidden animate-slide-up min-w-[180px]">
            {/* Header */}
            <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors"
            >
                <span className="text-xs font-semibold text-white/90 tracking-wide">
                    LEGEND
                </span>
                <svg
                    className={`w-4 h-4 text-white/50 transition-transform duration-200 ${effectiveCollapsed ? 'rotate-180' : ''}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                >
                    <path d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {/* Legend items */}
            <div
                className={`transition-all duration-300 ease-out overflow-hidden ${effectiveCollapsed ? 'max-h-0' : 'max-h-64'
                    }`}
            >
                <div className="px-4 pb-4 space-y-1">
                    {legendItems.map((item, index) => (
                        <button
                            key={item.id}
                            onClick={() => item.layerKey && toggleLayer(item.layerKey)}
                            className={`
                ${item.className || ''}
                w-full flex items-center gap-3 px-2 py-1.5 rounded
                transition-all duration-150 text-left
                hover:bg-white/5
                animate-fade-in
                ${item.layerKey && !layerVisibility[item.layerKey] ? 'opacity-40' : 'opacity-100'}
              `}
                            style={{ animationDelay: `${index * 50}ms` }}
                        >
                            <span className={item.color}>
                                {item.icon}
                            </span>
                            <span className="text-xs text-white/80 flex-1">
                                {item.label}
                            </span>
                            {item.layerKey && (
                                <span
                                    className={`
                    w-4 h-4 rounded border transition-colors flex items-center justify-center
                    ${layerVisibility[item.layerKey]
                                            ? 'bg-signal-green/30 border-signal-green'
                                            : 'bg-transparent border-radar-border'
                                        }
                  `}
                                >
                                    {layerVisibility[item.layerKey] && (
                                        <svg viewBox="0 0 12 12" className="w-3 h-3 text-signal-green" fill="currentColor">
                                            <path d="M10 3L4.5 8.5 2 6" stroke="currentColor" strokeWidth="2" fill="none" />
                                        </svg>
                                    )}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* Data notice */}
                <div className="px-4 pb-3">
                    <p className="text-[10px] text-white/40 leading-tight">
                        Fire data may be delayed up to 3 hours.
                    </p>
                </div>
            </div>
        </div>
    );
}
