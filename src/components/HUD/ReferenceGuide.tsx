
import { useState } from 'react';

type Tab = 'airQuality' | 'flares' | 'quakes';

export function ReferenceGuide({ onClose }: { onClose: () => void }) {
    const [activeTab, setActiveTab] = useState<Tab>('airQuality');

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in pointer-events-auto" onClick={onClose}>
            <div className="bg-radar-surface border border-radar-border rounded-xl w-full max-w-2xl overflow-hidden shadow-2xl animate-scale-in" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-radar-border bg-black/20">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <span className="text-2xl">📚</span> Data Reference Guide
                    </h2>
                    <button onClick={onClose} className="text-white/50 hover:text-white transition-colors">
                        ✕
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-radar-border bg-white/5">
                    <TabButton
                        active={activeTab === 'airQuality'}
                        onClick={() => setActiveTab('airQuality')}
                        label="💨 Air Quality"
                    />
                    <TabButton
                        active={activeTab === 'flares'}
                        onClick={() => setActiveTab('flares')}
                        label="🔥 Gas Flares"
                    />
                    <TabButton
                        active={activeTab === 'quakes'}
                        onClick={() => setActiveTab('quakes')}
                        label="🌎 Earthquakes"
                    />
                </div>

                {/* Content */}
                <div className="p-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
                    {activeTab === 'airQuality' && <AirQualityContent />}
                    {activeTab === 'flares' && <FlareContent />}
                    {activeTab === 'quakes' && <QuakeContent />}
                </div>

                {/* Footer */}
                <div className="p-4 bg-white/5 border-t border-radar-border text-center">
                    <p className="text-xs text-white/40">
                        Data sources: OpenWeather (Air), NASA FIRMS (Flares), USGS (Quakes)
                    </p>
                </div>
            </div>
        </div>
    );
}

function TabButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
    return (
        <button
            onClick={onClick}
            className={`flex-1 py-3 text-sm font-medium transition-colors relative
                ${active ? 'text-signal-green bg-white/5' : 'text-white/40 hover:text-white/70 hover:bg-white/5'}
            `}
        >
            {label}
            {active && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-signal-green" />
            )}
        </button>
    );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="mb-6 last:mb-0">
            <h3 className="text-sm font-bold text-white/90 mb-2 uppercase tracking-wide border-l-2 border-signal-green pl-2">
                {title}
            </h3>
            <div className="space-y-3">
                {children}
            </div>
        </div>
    );
}

function MetricCard({ name, symbol, color, description, eli5 }: {
    name: string;
    symbol: string;
    color: string;
    description: string;
    eli5: string;
}) {
    return (
        <div className="bg-white/5 rounded-lg p-3 border border-white/5 hover:border-white/10 transition-colors">
            <div className="flex items-center gap-2 mb-1">
                <span className={`text-xs font-bold px-1.5 py-0.5 rounded text-black`} style={{ backgroundColor: color }}>
                    {symbol}
                </span>
                <span className="font-medium text-white">{name}</span>
            </div>
            <p className="text-xs text-white/60 mb-2">{description}</p>
            <div className="bg-black/20 rounded p-2 text-xs border border-white/5">
                <span className="text-signal-green/80 font-bold mr-1">👶 ELI5:</span>
                <span className="text-white/80">{eli5}</span>
            </div>
        </div>
    );
}

function AirQualityContent() {
    return (
        <>
            <Section title="What are we breathing?">
                <MetricCard
                    name="Particulate Matter 2.5"
                    symbol="PM2.5"
                    color="#ffaa00"
                    description="Fine inhalable particles with diameters generally 2.5 micrometers and smaller."
                    eli5="Super tiny dust that is smaller than a hair. It can get deep into your lungs and isn't good for you."
                />
                <MetricCard
                    name="Particulate Matter 10"
                    symbol="PM10"
                    color="#ffaa00"
                    description="Inhalable particles with diameters that are generally 10 micrometers and smaller."
                    eli5="Regular dust, pollen, and mold. It can make you cough or sneeze but usually gets caught in your nose."
                />
                <MetricCard
                    name="Nitrogen Dioxide"
                    symbol="NO2"
                    color="#ff3366"
                    description="A gas that gets in the air from burning fuel (cars, power plants)."
                    eli5="Gas from car exhaust and factories. It smells bad and can make asthma worse."
                />
                <MetricCard
                    name="Ozone"
                    symbol="O3"
                    color="#8f3f97"
                    description="A gas that forms when pollutants cook in the sunlight."
                    eli5="Good up high in the sky, but bad down here. It's like sunburn for your lungs."
                />
            </Section>

            <Section title="AQI Scale (Air Quality Index)">
                <div className="grid gap-2">
                    <ScaleItem color="#00e400" label="1 (Good)" desc="Fresh air! Go play outside." />
                    <ScaleItem color="#ffff00" label="2 (Fair)" desc="Okay for most people." />
                    <ScaleItem color="#ff7e00" label="3 (Moderate)" desc="Might bother you if you have asthma." />
                    <ScaleItem color="#ff0000" label="4 (Poor)" desc="Inside day. Close the windows." />
                    <ScaleItem color="#8f3f97" label="5 (Very Poor)" desc="Definitely stay inside. Wear a mask if you go out." />
                </div>
            </Section>
        </>
    );
}

function FlareContent() {
    return (
        <>
            <Section title="What is Flaring?">
                <div className="bg-white/5 rounded-lg p-3 text-sm text-white/80 mb-4">
                    <p className="mb-2">
                        Oil wells sometimes burn off extra natural gas they can't sell. This creates a big flame called a "flare".
                    </p>
                    <p>
                        Our map uses NASA satellites to spot these fires from space!
                    </p>
                </div>
            </Section>

            <Section title="Fire Power (MW)">
                <MetricCard
                    name="Radiative Power"
                    symbol="MW"
                    color="#ff6b35"
                    description="Megawatts of radiative power measured by the satellite."
                    eli5="How distinct/bright the fire is. Higher number = bigger, hotter fire."
                />

                <div className="mt-4 grid gap-2">
                    <h4 className="text-xs font-bold text-white/60 mb-1">Scale:</h4>
                    <ScaleItem color="#ffaa00" label="< 5 MW" desc="Small flare (like a big bonfire)" />
                    <ScaleItem color="#ff6b35" label="5 - 20 MW" desc="Medium flare (very visible)" />
                    <ScaleItem color="#ff3366" label="> 20 MW" desc="Large flare (intense heat)" />
                </div>
            </Section>
        </>
    );
}

function QuakeContent() {
    return (
        <>
            <Section title="Magnitude (How big is it?)">
                <MetricCard
                    name="Magnitude"
                    symbol="M"
                    color="#00e4ff"
                    description="A measure of the energy released by an earthquake."
                    eli5="How much the ground shakes. Each whole number is 10x stronger!"
                />

                <div className="mt-4 grid gap-2">
                    <ScaleItem color="#00ff88" label="M 1.0 - 2.5" desc="Micro (Too small to feel)" />
                    <ScaleItem color="#00e4ff" label="M 2.5 - 4.5" desc="Minor (Might feel a wiggle)" />
                    <ScaleItem color="#ffaa00" label="M 4.5 - 6.0" desc="Moderate (Pictures fall off walls)" />
                    <ScaleItem color="#ff3366" label="M 6.0+" desc="Strong (Run for cover!)" />
                </div>
            </Section>

            <Section title="Depth">
                <p className="text-sm text-white/70 bg-white/5 p-3 rounded">
                    <strong>Depth</strong> is how deep underground the quake started.
                    <br /><br />
                    <span className="text-signal-green">Shallow (0-70km)</span> quakes are felt more strongly because they are closer to us!
                </p>
            </Section>
        </>
    );
}

function ScaleItem({ color, label, desc }: { color: string; label: string; desc: string }) {
    return (
        <div className="flex items-center gap-3 bg-black/20 p-2 rounded border border-white/5">
            <div className="w-3 h-3 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.5)]" style={{ backgroundColor: color, boxShadow: `0 0 5px ${color}` }} />
            <div className="flex-1">
                <span className="text-xs font-bold text-white block">{label}</span>
                <span className="text-[10px] text-white/50">{desc}</span>
            </div>
        </div>
    );
}
