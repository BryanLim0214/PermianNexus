import { useSettingsStore, COVERAGE_PRESETS, type CoveragePresetKey } from '../../store/settingsStore';
import { useHazardStore } from '../../store/hazardStore';
import { useAPIKeyStore, formatCooldownTime } from '../../store/apiKeyStore';
import { useState } from 'react';

export function SettingsPanel() {
    const {
        plumeRadiusMiles,
        plumeSpreadAngle,
        plumeOpacity,
        minMagnitude,
        quakeOpacity,
        highwayOpacity,
        selectedPreset,
        autoRefresh,
        refreshIntervalMinutes,
        showCoverageArea,
        settingsPanelOpen,
        setPlumeRadius,
        setPlumeSpreadAngle,
        setPlumeOpacity,
        setMinMagnitude,
        setQuakeOpacity,
        setHighwayOpacity,
        setSelectedPreset,
        setAutoRefresh,
        setRefreshInterval,
        setShowCoverageArea,
        toggleSettingsPanel,
        resetToDefaults,
    } = useSettingsStore();

    const { fetchAllData, isLoading, apiStatus, checkAPIStatus } = useHazardStore();

    // Settings trigger button (always visible)
    const SettingsTrigger = () => (
        <button
            onClick={toggleSettingsPanel}
            className="settings-trigger glass rounded-lg p-3 hover:bg-white/10 transition-all duration-200 group"
            title="Open Settings"
        >
            <svg
                className={`w-5 h-5 text-white/70 group-hover:text-signal-green transition-all duration-300 ${settingsPanelOpen ? 'rotate-90 text-signal-green' : ''}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
            >
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
        </button>
    );

    if (!settingsPanelOpen) {
        return <SettingsTrigger />;
    }

    return (
        <>
            <SettingsTrigger />

            {/* Settings Panel - positioned below trigger */}
            <div className="glass rounded-lg w-72 max-h-[70vh] overflow-hidden animate-slide-down mt-2">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-radar-border/50">
                    <h2 className="text-sm font-semibold text-white tracking-wide">SETTINGS</h2>
                    <button
                        onClick={toggleSettingsPanel}
                        className="p-1 hover:bg-white/10 rounded transition-colors"
                    >
                        <svg className="w-4 h-4 text-white/50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Scrollable content */}
                <div className="overflow-y-auto max-h-[calc(70vh-120px)] p-4 space-y-4">
                    {/* Coverage Area */}
                    <Section title="Coverage Area">
                        <label className="block text-xs text-white/60 mb-1.5">Region</label>
                        <select
                            value={selectedPreset}
                            onChange={(e) => setSelectedPreset(e.target.value as CoveragePresetKey)}
                            className="w-full bg-radar-surface border border-radar-border rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-signal-green transition-colors"
                        >
                            {Object.entries(COVERAGE_PRESETS).map(([key, preset]) => (
                                <option key={key} value={key}>{preset.name}</option>
                            ))}
                        </select>

                        <label className="flex items-center gap-2 mt-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={showCoverageArea}
                                onChange={(e) => setShowCoverageArea(e.target.checked)}
                                className="w-4 h-4 rounded border-radar-border bg-radar-surface text-signal-green focus:ring-signal-green"
                            />
                            <span className="text-xs text-white/70">Show coverage boundary</span>
                        </label>
                    </Section>

                    {/* Plume Settings */}
                    <Section title="Danger Plume">
                        <SliderInput
                            label="Radius"
                            value={plumeRadiusMiles}
                            min={1}
                            max={10}
                            step={0.5}
                            unit="mi"
                            onChange={setPlumeRadius}
                        />
                        <SliderInput
                            label="Spread"
                            value={plumeSpreadAngle}
                            min={20}
                            max={60}
                            step={5}
                            unit="°"
                            onChange={setPlumeSpreadAngle}
                        />
                        <SliderInput
                            label="Opacity"
                            value={plumeOpacity}
                            min={0.1}
                            max={1}
                            step={0.05}
                            unit=""
                            format={(v) => `${Math.round(v * 100)}%`}
                            onChange={setPlumeOpacity}
                        />
                    </Section>

                    {/* Earthquake Settings */}
                    <Section title="Earthquakes">
                        <SliderInput
                            label="Min Mag"
                            value={minMagnitude}
                            min={0}
                            max={5}
                            step={0.5}
                            unit="M"
                            onChange={setMinMagnitude}
                        />
                        <SliderInput
                            label="Opacity"
                            value={quakeOpacity}
                            min={0.1}
                            max={1}
                            step={0.05}
                            unit=""
                            format={(v) => `${Math.round(v * 100)}%`}
                            onChange={setQuakeOpacity}
                        />
                    </Section>

                    {/* Highway Settings */}
                    <Section title="Risk Corridors">
                        <SliderInput
                            label="Opacity"
                            value={highwayOpacity}
                            min={0.1}
                            max={1}
                            step={0.05}
                            unit=""
                            format={(v) => `${Math.round(v * 100)}%`}
                            onChange={setHighwayOpacity}
                        />
                    </Section>

                    {/* Refresh Settings */}
                    <Section title="Auto Refresh">
                        <label className="flex items-center gap-2 cursor-pointer mb-2">
                            <input
                                type="checkbox"
                                checked={autoRefresh}
                                onChange={(e) => setAutoRefresh(e.target.checked)}
                                className="w-4 h-4 rounded border-radar-border bg-radar-surface text-signal-green focus:ring-signal-green"
                            />
                            <span className="text-xs text-white/70">Enable auto-refresh</span>
                        </label>
                        {autoRefresh && (
                            <SliderInput
                                label="Interval"
                                value={refreshIntervalMinutes}
                                min={1}
                                max={30}
                                step={1}
                                unit="min"
                                onChange={setRefreshInterval}
                            />
                        )}
                    </Section>

                    {/* API Status */}
                    <Section title="API Status">
                        <div className="space-y-1.5">
                            <StatusRow label="NASA FIRMS" status={apiStatus.firms} />
                            <StatusRow label="Open-Meteo" status={apiStatus.weather} />
                            <StatusRow label="USGS" status={apiStatus.usgs} />
                        </div>
                        <button
                            onClick={() => checkAPIStatus()}
                            className="mt-2 w-full text-[10px] text-signal-green/70 hover:text-signal-green transition-colors"
                        >
                            Check connectivity
                        </button>
                    </Section>

                    {/* API Keys Section */}
                    <Section title="Your API Keys">
                        <p className="text-[9px] text-white/40 mb-2">
                            Add your own keys to avoid rate limits. Keys are stored locally.
                        </p>
                        <APIKeyInput
                            api="openWeather"
                            label="OpenWeather"
                            placeholder="Your OpenWeather API key"
                        />
                        <APIKeyInput
                            api="nasaFirms"
                            label="NASA FIRMS"
                            placeholder="Your FIRMS MAP_KEY"
                        />
                        <div className="mt-2 text-[9px] text-white/30">
                            <a
                                href="https://openweathermap.org/api"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-signal-green/70 hover:text-signal-green underline"
                            >
                                Get OpenWeather key
                            </a>
                            {' • '}
                            <a
                                href="https://firms.modaps.eosdis.nasa.gov/api/area/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-signal-green/70 hover:text-signal-green underline"
                            >
                                Get FIRMS key
                            </a>
                        </div>
                    </Section>
                </div>

                {/* Footer actions */}
                <div className="px-4 py-3 border-t border-radar-border/50 flex gap-2">
                    <button
                        onClick={resetToDefaults}
                        className="flex-1 px-2 py-1.5 text-[10px] text-white/60 hover:text-white border border-radar-border rounded hover:bg-white/5 transition-colors"
                    >
                        Reset
                    </button>
                    <button
                        onClick={() => {
                            fetchAllData();
                            toggleSettingsPanel();
                        }}
                        disabled={isLoading}
                        className="flex-1 px-2 py-1.5 text-[10px] text-radar-bg bg-signal-green rounded font-medium hover:bg-signal-greenDim transition-colors disabled:opacity-50"
                    >
                        {isLoading ? 'Loading...' : 'Apply'}
                    </button>
                </div>
            </div>
        </>
    );
}

// Section component
function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div>
            <h3 className="text-[10px] font-semibold text-white/40 uppercase tracking-wider mb-2">{title}</h3>
            {children}
        </div>
    );
}

// Slider input component
function SliderInput({
    label,
    value,
    min,
    max,
    step,
    unit,
    format,
    onChange,
}: {
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    unit: string;
    format?: (v: number) => string;
    onChange: (v: number) => void;
}) {
    const displayValue = format ? format(value) : `${value}${unit}`;

    return (
        <div className="mb-2">
            <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] text-white/60">{label}</span>
                <span className="text-[10px] font-mono text-signal-green">{displayValue}</span>
            </div>
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => onChange(parseFloat(e.target.value))}
                className="w-full h-1 bg-radar-border rounded-full appearance-none cursor-pointer
          [&::-webkit-slider-thumb]:appearance-none
          [&::-webkit-slider-thumb]:w-3
          [&::-webkit-slider-thumb]:h-3
          [&::-webkit-slider-thumb]:bg-signal-green
          [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:shadow-glow-green
          [&::-webkit-slider-thumb]:cursor-pointer"
            />
        </div>
    );
}

// Status row component
function StatusRow({ label, status }: { label: string; status: boolean | null }) {
    return (
        <div className="flex items-center justify-between text-[10px]">
            <span className="text-white/60">{label}</span>
            <span className={`flex items-center gap-1 ${status === null ? 'text-white/40' : status ? 'text-signal-green' : 'text-danger-red'
                }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${status === null ? 'bg-white/40' : status ? 'bg-signal-green' : 'bg-danger-red'
                    }`} />
                {status === null ? 'Unknown' : status ? 'Online' : 'Offline'}
            </span>
        </div>
    );
}

// API Key input component
function APIKeyInput({
    api,
    label,
    placeholder
}: {
    api: 'openWeather' | 'nasaFirms';
    label: string;
    placeholder: string;
}) {
    const { userKeys, setUserKey, clearUserKey, checkCooldown, getRemainingCooldown } = useAPIKeyStore();
    const [isEditing, setIsEditing] = useState(false);
    const [inputValue, setInputValue] = useState(userKeys[api]);

    const hasKey = userKeys[api].length > 0;
    const apiName = api === 'openWeather' ? 'openWeather' : 'nasaFirms';
    const isOnCooldown = checkCooldown(apiName);
    const remainingSeconds = getRemainingCooldown(apiName);

    const handleSave = () => {
        setUserKey(api, inputValue);
        setIsEditing(false);
    };

    const handleClear = () => {
        clearUserKey(api);
        setInputValue('');
    };

    return (
        <div className="mb-2">
            <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-white/60">{label}</span>
                {isOnCooldown && (
                    <span className="text-[9px] text-warning-amber">
                        ⏱ {formatCooldownTime(remainingSeconds)}
                    </span>
                )}
            </div>

            {isEditing ? (
                <div className="flex gap-1">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder={placeholder}
                        className="flex-1 bg-radar-surface border border-radar-border rounded px-2 py-1 text-[10px] text-white focus:outline-none focus:border-signal-green"
                    />
                    <button
                        onClick={handleSave}
                        className="px-2 py-1 bg-signal-green/20 text-signal-green rounded text-[10px] hover:bg-signal-green/30"
                    >
                        ✓
                    </button>
                    <button
                        onClick={() => setIsEditing(false)}
                        className="px-2 py-1 bg-white/10 text-white/60 rounded text-[10px] hover:bg-white/20"
                    >
                        ✕
                    </button>
                </div>
            ) : (
                <div className="flex items-center gap-1">
                    {hasKey ? (
                        <>
                            <span className="flex-1 text-[9px] text-signal-green font-mono truncate">
                                ••••{userKeys[api].slice(-8)}
                            </span>
                            <button
                                onClick={() => {
                                    setInputValue(userKeys[api]);
                                    setIsEditing(true);
                                }}
                                className="text-[9px] text-white/50 hover:text-white"
                            >
                                Edit
                            </button>
                            <button
                                onClick={handleClear}
                                className="text-[9px] text-danger-red/70 hover:text-danger-red"
                            >
                                Clear
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="text-[10px] text-signal-green/70 hover:text-signal-green"
                        >
                            + Add your key
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}

