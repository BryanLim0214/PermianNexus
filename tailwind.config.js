/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                radar: {
                    bg: '#0a0f1a',
                    surface: '#151d2e',
                    border: '#2a3a54',
                    muted: '#4a5568',
                },
                signal: {
                    green: '#00ff88',
                    greenDim: '#00cc6a',
                },
                warning: {
                    amber: '#ffaa00',
                    amberDim: '#cc8800',
                },
                danger: {
                    red: '#ff3366',
                    redDim: '#cc2952',
                    plume: 'rgba(255, 51, 102, 0.35)',
                },
                quake: {
                    recent: '#ff3366',
                    moderate: '#ff6b35',
                    old: '#ffaa00',
                },
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'radar-sweep': 'radarSweep 4s linear infinite',
                'danger-pulse': 'dangerPulse 2s ease-in-out infinite',
                'ripple': 'ripple 1.5s ease-out infinite',
                'slide-up': 'slideUp 0.3s ease-out',
                'slide-down': 'slideDown 0.3s ease-out',
                'fade-in': 'fadeIn 0.2s ease-out',
                'glow': 'glow 2s ease-in-out infinite alternate',
            },
            keyframes: {
                radarSweep: {
                    '0%': { transform: 'rotate(0deg)' },
                    '100%': { transform: 'rotate(360deg)' },
                },
                dangerPulse: {
                    '0%, 100%': { opacity: '0.6', transform: 'scale(1)' },
                    '50%': { opacity: '1', transform: 'scale(1.02)' },
                },
                ripple: {
                    '0%': { transform: 'scale(0.8)', opacity: '1' },
                    '100%': { transform: 'scale(2)', opacity: '0' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(10px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                slideDown: {
                    '0%': { transform: 'translateY(-10px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                glow: {
                    '0%': { boxShadow: '0 0 5px currentColor' },
                    '100%': { boxShadow: '0 0 20px currentColor, 0 0 30px currentColor' },
                },
            },
            backdropBlur: {
                xs: '2px',
            },
            boxShadow: {
                'glow-green': '0 0 20px rgba(0, 255, 136, 0.3)',
                'glow-red': '0 0 20px rgba(255, 51, 102, 0.3)',
                'glow-amber': '0 0 20px rgba(255, 170, 0, 0.3)',
                'inner-glow': 'inset 0 0 20px rgba(0, 255, 136, 0.1)',
            },
        },
    },
    plugins: [],
}
