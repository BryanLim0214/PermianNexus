import { useState, useEffect } from 'react';

interface OnboardingStep {
    id: string;
    title: string;
    description: string;
    target?: string; // CSS selector for highlighting
    position: 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

const ONBOARDING_STEPS: OnboardingStep[] = [
    {
        id: 'welcome',
        title: 'Welcome to Permian Nexus',
        description: 'A civic radar for the Midland-Odessa region that visualizes invisible industrial hazards using real satellite data.',
        position: 'center',
    },
    {
        id: 'purpose',
        title: 'Why We Built This',
        description: 'Residents face invisible dangers like H₂S gas from oil flares and induced earthquakes from drilling. This dashboard helps you see what standard maps don\'t show.',
        position: 'center',
    },
    {
        id: 'flares',
        title: 'Gas Plume Zones',
        description: 'Red triangular cones show where smoke and gases may spread based on real-time wind data from satellite detection.',
        target: '.legend-flare',
        position: 'bottom-right',
    },
    {
        id: 'quakes',
        title: 'Earthquake Activity',
        description: 'Colored circles show recent earthquakes. Red = within 1 hour, Orange = within 12 hours, Yellow = within 24 hours.',
        target: '.legend-quake',
        position: 'bottom-right',
    },
    {
        id: 'highways',
        title: 'High-Risk Corridors',
        description: 'Dashed lines mark highways known for heavy industrial truck traffic, including the infamous "Death Highway" Route 285.',
        target: '.legend-highway',
        position: 'bottom-right',
    },
    {
        id: 'settings',
        title: 'Customize Your View',
        description: 'Click the gear icon to adjust plume radius, change coverage area, and control layer visibility.',
        target: '.settings-trigger',
        position: 'top-left',
    },
    {
        id: 'ready',
        title: 'You\'re All Set!',
        description: 'The map updates automatically every 5 minutes. Data may be delayed up to 3 hours from satellite detection.',
        position: 'center',
    },
];

const STORAGE_KEY = 'permian-nexus-onboarding-complete';

export function Onboarding() {
    const [currentStep, setCurrentStep] = useState(0);
    const [isVisible, setIsVisible] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);

    useEffect(() => {
        // Check if onboarding has been completed
        const completed = localStorage.getItem(STORAGE_KEY);
        if (!completed) {
            // Small delay to let the app load first
            const timer = setTimeout(() => {
                setIsVisible(true);
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, []);

    const handleNext = () => {
        setIsAnimating(true);
        setTimeout(() => {
            if (currentStep < ONBOARDING_STEPS.length - 1) {
                setCurrentStep(currentStep + 1);
            } else {
                handleComplete();
            }
            setIsAnimating(false);
        }, 200);
    };

    const handleSkip = () => {
        handleComplete();
    };

    const handleComplete = () => {
        localStorage.setItem(STORAGE_KEY, 'true');
        setIsVisible(false);
    };

    if (!isVisible) return null;

    const step = ONBOARDING_STEPS[currentStep];
    const isLastStep = currentStep === ONBOARDING_STEPS.length - 1;
    const isFirstStep = currentStep === 0;
    const progress = ((currentStep + 1) / ONBOARDING_STEPS.length) * 100;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-radar-bg/90 backdrop-blur-sm"
                onClick={handleSkip}
            />

            {/* Content Card */}
            <div
                className={`
          relative z-10 glass-dark rounded-2xl max-w-2xl w-full mx-4 overflow-hidden
          transform transition-all duration-300 shadow-2xl
          ${isAnimating ? 'scale-95 opacity-0' : 'scale-100 opacity-100'}
        `}
            >
                {/* Progress bar */}
                <div className="h-1.5 bg-radar-border">
                    <div
                        className="h-full bg-gradient-to-r from-signal-green to-signal-green/50 transition-all duration-500"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                {/* Header */}
                <div className="px-8 pt-8 pb-4">
                    <div className="flex items-center gap-4 mb-2">
                        {/* Icon based on step */}
                        <div className="w-14 h-14 rounded-xl bg-signal-green/10 flex items-center justify-center shrink-0">
                            {step.id === 'welcome' && (
                                <svg className="w-7 h-7 text-signal-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="12" cy="12" r="10" />
                                    <circle cx="12" cy="12" r="4" />
                                    <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
                                </svg>
                            )}
                            {step.id === 'purpose' && (
                                <svg className="w-7 h-7 text-signal-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                </svg>
                            )}
                            {step.id === 'flares' && (
                                <svg className="w-7 h-7 text-danger-red" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 2L4 20h16L12 2z" />
                                </svg>
                            )}
                            {step.id === 'quakes' && (
                                <svg className="w-7 h-7 text-quake-recent" viewBox="0 0 24 24" fill="currentColor">
                                    <circle cx="12" cy="12" r="8" />
                                </svg>
                            )}
                            {step.id === 'highways' && (
                                <svg className="w-7 h-7 text-warning-amber" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M2 12h20" strokeDasharray="4 4" />
                                </svg>
                            )}
                            {step.id === 'settings' && (
                                <svg className="w-7 h-7 text-signal-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="12" cy="12" r="3" />
                                    <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
                                </svg>
                            )}
                            {step.id === 'ready' && (
                                <svg className="w-7 h-7 text-signal-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M20 6L9 17l-5-5" />
                                </svg>
                            )}
                        </div>
                        <div>
                            <span className="text-xs font-mono text-signal-green/70 uppercase tracking-widest block mb-1">
                                Step {currentStep + 1} of {ONBOARDING_STEPS.length}
                            </span>
                            <h2 className="text-3xl font-bold text-white tracking-tight">
                                {step.title}
                            </h2>
                        </div>
                    </div>
                </div>

                {/* Body */}
                <div className="px-8 pb-6 min-h-[100px]">
                    <p className="text-lg text-white/80 leading-relaxed font-light">
                        {step.description}
                    </p>
                </div>

                {/* Footer */}
                <div className="px-8 pb-8 flex items-center justify-between gap-6">
                    {/* Dots indicator - Moved here for better layout */}
                    <div className="flex gap-2">
                        {ONBOARDING_STEPS.map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => setCurrentStep(idx)}
                                className={`h-2 rounded-full transition-all duration-300 ${idx === currentStep
                                    ? 'bg-signal-green w-8'
                                    : idx < currentStep
                                        ? 'bg-signal-green/40 w-2'
                                        : 'bg-white/10 w-2 hover:bg-white/20'
                                    }`}
                                aria-label={`Go to step ${idx + 1}`}
                            />
                        ))}
                    </div>

                    <div className="flex items-center gap-3">
                        {!isFirstStep && (
                            <button
                                onClick={() => setCurrentStep(currentStep - 1)}
                                className="px-5 py-2.5 text-base text-white/60 hover:text-white transition-colors"
                            >
                                Back
                            </button>
                        )}

                        {isLastStep ? (
                            <button
                                onClick={handleComplete}
                                className="px-6 py-2.5 bg-signal-green text-radar-bg text-base font-semibold rounded-lg
                                hover:bg-signal-greenDim transition-all duration-200
                                shadow-lg shadow-signal-green/20 hover:shadow-signal-green/40"
                            >
                                Get Started
                            </button>
                        ) : (
                            <button
                                onClick={handleNext}
                                className="px-6 py-2.5 bg-signal-green text-radar-bg text-base font-semibold rounded-lg
                                hover:bg-signal-greenDim transition-all duration-200
                                shadow-lg shadow-signal-green/20 hover:shadow-signal-green/40 flex items-center gap-2"
                            >
                                Next
                                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <path d="M5 12h14m-7-7l7 7-7 7" />
                                </svg>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Contact footer */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-center">
                <p className="text-xs text-white/30">
                    Need help?{' '}
                    <a
                        href="https://pplim.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-signal-green/70 hover:text-signal-green transition-colors underline"
                    >
                        Contact the developer
                    </a>
                </p>
            </div>
        </div>
    );
}

// Helper to manually reset onboarding (for testing)
export function resetOnboarding() {
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
}
