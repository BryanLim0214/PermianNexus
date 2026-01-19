// Flare/Fire Point from NASA FIRMS
export interface FlarePoint {
    id: string;
    latitude: number;
    longitude: number;
    brightness: number;
    scan: number;
    track: number;
    acq_date: string;
    acq_time: string;
    satellite: string;
    confidence: 'low' | 'nominal' | 'high';
    version: string;
    bright_t31: number;
    frp: number; // Fire Radiative Power
    daynight: 'D' | 'N';
}

// Flare with calculated wind data
export interface FlareWithWind extends FlarePoint {
    windDirection: number; // degrees (where wind is coming FROM)
    windSpeed: number; // km/h
    dangerCone: GeoJSON.Polygon;
}

// Earthquake from USGS
export interface Earthquake {
    id: string;
    magnitude: number;
    location: [number, number]; // [lng, lat]
    depth: number; // km
    time: Date;
    place: string;
    felt: number | null;
    tsunami: boolean;
    url: string;
}

// Age category for earthquake visualization
export type QuakeAge = 'recent' | 'moderate' | 'old';

// High-risk road corridor
export interface RiskCorridor {
    id: string;
    name: string;
    description: string;
    riskLevel: 'high' | 'extreme';
    geometry: GeoJSON.LineString | GeoJSON.MultiLineString;
}

// Open-Meteo weather response
export interface WeatherData {
    latitude: number;
    longitude: number;
    current_weather: {
        temperature: number;
        windspeed: number;
        winddirection: number;
        weathercode: number;
        is_day: number;
        time: string;
    };
}

// App state
export interface HazardState {
    flares: FlareWithWind[];
    earthquakes: Earthquake[];
    isLoading: boolean;
    error: string | null;
    lastUpdate: Date | null;
    layerVisibility: {
        flares: boolean;
        earthquakes: boolean;
        highways: boolean;
    };
}

// Map bounds for Permian Basin region
export const PERMIAN_BOUNDS = {
    north: 33.5,
    south: 30.5,
    east: -100.5,
    west: -104.5,
};

// Center point: Midland, TX
export const MIDLAND_CENTER: [number, number] = [-102.0779, 31.9973];

// GeoJSON type extensions
export namespace GeoJSON {
    export interface Polygon {
        type: 'Polygon';
        coordinates: number[][][];
    }

    export interface LineString {
        type: 'LineString';
        coordinates: number[][];
    }

    export interface MultiLineString {
        type: 'MultiLineString';
        coordinates: number[][][];
    }

    export interface Feature<G = Polygon | LineString | MultiLineString> {
        type: 'Feature';
        geometry: G;
        properties: Record<string, unknown>;
    }

    export interface FeatureCollection<G = Polygon | LineString | MultiLineString> {
        type: 'FeatureCollection';
        features: Feature<G>[];
    }
}

// Air Quality Data from OpenWeather
export interface AirQualityData {
    aqi: 1 | 2 | 3 | 4 | 5; // 1=Good, 2=Fair, 3=Moderate, 4=Poor, 5=Very Poor
    components: {
        co: number;    // Carbon monoxide (μg/m³)
        no: number;    // Nitrogen monoxide (μg/m³)
        no2: number;   // Nitrogen dioxide (μg/m³)
        o3: number;    // Ozone (μg/m³)
        so2: number;   // Sulphur dioxide (μg/m³)
        pm2_5: number; // Fine particulates (μg/m³)
        pm10: number;  // Coarse particulates (μg/m³)
        nh3: number;   // Ammonia (μg/m³)
    };
    timestamp: Date;
}

// Air Quality Point with location
export interface AirQualityPoint extends AirQualityData {
    id: string;
    latitude: number;
    longitude: number;
}

