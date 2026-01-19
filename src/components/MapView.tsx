import { useEffect, useRef, useState, useCallback } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useHazardStore } from '../store/hazardStore';
import { useSettingsStore, COVERAGE_PRESETS } from '../store/settingsStore';
import { MIDLAND_CENTER } from '../types';
import { getQuakeAge, getQuakeColor, magnitudeToRadius } from '../utils/GeometryUtils';
import { formatFlareTime, getConfidenceColor } from '../services/FlareService';
import { getMagnitudeDescription, getTimeSince } from '../services/QuakeService';
import { getCorridorsGeoJSON } from '../data/highRiskCorridors';
import { fetchAirQualityGrid, AQI_LEVELS, getAQIColor, getAQILabel } from '../services/AirQualityService';
import type { AirQualityPoint } from '../types';

// CartoDB Dark Matter (Free, Open, Dark Mode)
const MAP_STYLE: maplibregl.StyleSpecification = {
    version: 8,
    sources: {
        carto: {
            type: 'raster',
            tiles: [
                'https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
            ],
            tileSize: 256,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
        },
    },
    layers: [
        {
            id: 'carto-tiles',
            type: 'raster',
            source: 'carto',
            minzoom: 0,
            maxzoom: 19,
        },
    ],
};

export function MapView() {
    const mapContainer = useRef<HTMLDivElement>(null);
    const map = useRef<maplibregl.Map | null>(null);
    const popupRef = useRef<maplibregl.Popup | null>(null);
    const [mapLoaded, setMapLoaded] = useState(false);
    const [airQualityData, setAirQualityData] = useState<AirQualityPoint[]>([]);

    const { flares, earthquakes, layerVisibility } = useHazardStore();
    const {
        coverageArea,
        selectedPreset,
        plumeOpacity,
        quakeOpacity,
        highwayOpacity,
        showCoverageArea
    } = useSettingsStore();

    // Close any open popup
    const closePopup = useCallback(() => {
        if (popupRef.current) {
            popupRef.current.remove();
            popupRef.current = null;
        }
    }, []);

    // Initialize map
    useEffect(() => {
        if (!mapContainer.current || map.current) return;

        const preset = COVERAGE_PRESETS[selectedPreset];

        map.current = new maplibregl.Map({
            container: mapContainer.current,
            style: MAP_STYLE,
            center: preset.center || MIDLAND_CENTER,
            zoom: 8,
            minZoom: 5,
            maxZoom: 15,
            attributionControl: false,
        });

        // Add attribution
        map.current.addControl(
            new maplibregl.AttributionControl({ compact: true }),
            'bottom-left'
        );

        // Add navigation controls
        map.current.addControl(
            new maplibregl.NavigationControl({ showCompass: true }),
            'top-right'
        );

        // Add scale control
        map.current.addControl(
            new maplibregl.ScaleControl({ maxWidth: 100, unit: 'imperial' }),
            'bottom-right'
        );

        map.current.on('load', () => {
            setMapLoaded(true);
        });

        // Close popup on map click (empty area)
        map.current.on('click', (e) => {
            // Only query layers that exist
            const layersToQuery = ['flare-points', 'earthquakes', 'highways'].filter(
                layer => map.current?.getLayer(layer)
            );

            if (layersToQuery.length === 0) {
                closePopup();
                return;
            }

            const features = map.current?.queryRenderedFeatures(e.point, {
                layers: layersToQuery,
            });
            if (!features?.length) {
                closePopup();
            }
        });

        return () => {
            closePopup();
            map.current?.remove();
            map.current = null;
        };
    }, []);

    // Update map center when coverage area changes
    useEffect(() => {
        if (!map.current || !mapLoaded) return;

        const preset = COVERAGE_PRESETS[selectedPreset];
        if (preset.center) {
            map.current.flyTo({
                center: preset.center,
                zoom: 8,
                duration: 1000,
            });
        }
    }, [selectedPreset, mapLoaded]);

    // Add/update layers when data changes
    useEffect(() => {
        if (!map.current || !mapLoaded) return;

        // Add layers in order (bottom to top)
        addCoverageAreaLayer();
        addAirQualityLayer();
        addHighwayLayer();
        addEarthquakeLayer();
        addFlarePlumeLayer();
    }, [mapLoaded, flares, earthquakes, coverageArea, showCoverageArea, airQualityData]);

    // Fetch air quality data when map loads or coverage area changes
    useEffect(() => {
        if (!mapLoaded) return;

        const loadAirQuality = async () => {
            console.log('[MapView] Fetching air quality data...');
            try {
                const data = await fetchAirQualityGrid();
                console.log(`[MapView] Fetched ${data.length} air quality points`);
                setAirQualityData(data);
            } catch (error) {
                console.error('[MapView] Failed to fetch air quality:', error);
            }
        };

        loadAirQuality();
    }, [mapLoaded, coverageArea]);

    // Update layer visibility
    useEffect(() => {
        if (!map.current || !mapLoaded) return;

        // Toggle flare layers
        ['flare-plumes', 'flare-points'].forEach(layerId => {
            if (map.current?.getLayer(layerId)) {
                map.current.setLayoutProperty(
                    layerId,
                    'visibility',
                    layerVisibility.flares ? 'visible' : 'none'
                );
            }
        });

        // Toggle earthquake layer
        if (map.current?.getLayer('earthquakes')) {
            map.current.setLayoutProperty(
                'earthquakes',
                'visibility',
                layerVisibility.earthquakes ? 'visible' : 'none'
            );
        }

        // Toggle highway layer
        if (map.current?.getLayer('highways')) {
            map.current.setLayoutProperty(
                'highways',
                'visibility',
                layerVisibility.highways ? 'visible' : 'none'
            );
        }

        // Toggle coverage area layer
        ['coverage-area-fill', 'coverage-area-line'].forEach(layerId => {
            if (map.current?.getLayer(layerId)) {
                map.current.setLayoutProperty(
                    layerId,
                    'visibility',
                    layerVisibility.coverageArea && showCoverageArea ? 'visible' : 'none'
                );
            }
        });

        // Toggle air quality layer
        ['air-quality', 'air-quality-glow'].forEach(layerId => {
            if (map.current?.getLayer(layerId)) {
                map.current.setLayoutProperty(
                    layerId,
                    'visibility',
                    layerVisibility.airQuality ? 'visible' : 'none'
                );
            }
        });
    }, [layerVisibility, showCoverageArea, mapLoaded]);

    // Update layer opacities
    useEffect(() => {
        if (!map.current || !mapLoaded) return;

        if (map.current.getLayer('flare-plumes')) {
            map.current.setPaintProperty('flare-plumes', 'fill-opacity', plumeOpacity);
        }
        if (map.current.getLayer('earthquakes')) {
            map.current.setPaintProperty('earthquakes', 'circle-opacity', quakeOpacity);
        }
        if (map.current.getLayer('highways')) {
            map.current.setPaintProperty('highways', 'line-opacity', highwayOpacity);
        }
    }, [plumeOpacity, quakeOpacity, highwayOpacity, mapLoaded]);

    // Create popup helper
    const createPopup = useCallback((lngLat: maplibregl.LngLatLike, html: string) => {
        closePopup();

        popupRef.current = new maplibregl.Popup({
            closeButton: true,
            closeOnClick: true,
            maxWidth: '300px',
            className: 'custom-popup',
        })
            .setLngLat(lngLat)
            .setHTML(html)
            .addTo(map.current!);

        // Ensure close button works
        popupRef.current.on('close', () => {
            popupRef.current = null;
        });
    }, [closePopup]);

    // Add coverage area boundary
    const addCoverageAreaLayer = useCallback(() => {
        if (!map.current) return;

        const sourceId = 'coverage-area-source';
        const fillLayerId = 'coverage-area-fill';
        const lineLayerId = 'coverage-area-line';

        // Remove existing
        [fillLayerId, lineLayerId].forEach(id => {
            if (map.current?.getLayer(id)) {
                map.current.removeLayer(id);
            }
        });
        if (map.current.getSource(sourceId)) {
            map.current.removeSource(sourceId);
        }

        // Create polygon from coverage area bounds
        const { west, south, east, north } = coverageArea;
        const polygon = {
            type: 'Feature' as const,
            geometry: {
                type: 'Polygon' as const,
                coordinates: [[
                    [west, south],
                    [east, south],
                    [east, north],
                    [west, north],
                    [west, south],
                ]],
            },
            properties: {},
        };

        // Add source
        map.current.addSource(sourceId, {
            type: 'geojson',
            data: {
                type: 'FeatureCollection',
                features: [polygon],
            },
        });

        // Add fill layer
        map.current.addLayer({
            id: fillLayerId,
            type: 'fill',
            source: sourceId,
            paint: {
                'fill-color': '#00ff88',
                'fill-opacity': 0.05,
            },
        });

        // Add line layer
        map.current.addLayer({
            id: lineLayerId,
            type: 'line',
            source: sourceId,
            paint: {
                'line-color': '#00ff88',
                'line-width': 2,
                'line-dasharray': [4, 4],
                'line-opacity': 0.5,
            },
        });
    }, [coverageArea]);

    // Add highway risk corridors
    const addHighwayLayer = useCallback(() => {
        if (!map.current) return;

        const sourceId = 'highway-source';
        const layerId = 'highways';

        // Remove existing
        if (map.current.getLayer(layerId)) {
            map.current.removeLayer(layerId);
        }
        if (map.current.getSource(sourceId)) {
            map.current.removeSource(sourceId);
        }

        // Add source
        map.current.addSource(sourceId, {
            type: 'geojson',
            data: getCorridorsGeoJSON(),
        });

        // Add layer with dashed line pattern
        map.current.addLayer({
            id: layerId,
            type: 'line',
            source: sourceId,
            paint: {
                'line-color': ['case',
                    ['==', ['get', 'riskLevel'], 'extreme'], '#ff3366',
                    '#ffaa00'
                ],
                'line-width': 4,
                'line-dasharray': [2, 2],
                'line-opacity': highwayOpacity,
            },
        });

        // Add click handler
        map.current.on('click', layerId, (e) => {
            if (!e.features?.length) return;
            const feature = e.features[0];
            const props = feature.properties;

            createPopup(e.lngLat, `
        <div class="popup-content">
          <h3 class="popup-title" style="color: #ffaa00;">${props?.name || 'Unknown Road'}</h3>
          <p class="popup-text">${props?.description || ''}</p>
          <span class="popup-badge ${props?.riskLevel === 'extreme' ? 'badge-danger' : 'badge-warning'}">
            ${props?.riskLevel?.toUpperCase() || 'HIGH'} RISK
          </span>
        </div>
      `);
        });

        // Change cursor on hover
        map.current.on('mouseenter', layerId, () => {
            if (map.current) map.current.getCanvas().style.cursor = 'pointer';
        });
        map.current.on('mouseleave', layerId, () => {
            if (map.current) map.current.getCanvas().style.cursor = '';
        });
    }, [highwayOpacity, createPopup]);

    // Add air quality visualization layer
    const addAirQualityLayer = useCallback(() => {
        if (!map.current) return;

        const sourceId = 'air-quality-source';
        const layerId = 'air-quality'; // Main heatmap layer

        // Remove existing layers
        ['air-quality', 'air-quality-glow'].forEach(id => {
            if (map.current?.getLayer(id)) {
                map.current.removeLayer(id);
            }
        });
        if (map.current.getSource(sourceId)) {
            map.current.removeSource(sourceId);
        }

        if (airQualityData.length === 0) return;

        // FILTER: Only show Fair (2) or worse (3, 4, 5). Hide Good (1).
        // This reduces clutter and only highlights areas of concern.
        const relevantPoints = airQualityData.filter(p => p.aqi > 1);

        if (relevantPoints.length === 0) return;

        // Create GeoJSON
        const geojson = {
            type: 'FeatureCollection' as const,
            features: relevantPoints.map(point => ({
                type: 'Feature' as const,
                geometry: {
                    type: 'Point' as const,
                    coordinates: [point.longitude, point.latitude],
                },
                properties: {
                    id: point.id,
                    aqi: point.aqi,
                    color: getAQIColor(point.aqi),
                    label: getAQILabel(point.aqi),
                    description: AQI_LEVELS[point.aqi].description,
                    pm2_5: point.components.pm2_5,
                    pm10: point.components.pm10,
                    o3: point.components.o3,
                    no2: point.components.no2,
                    co: point.components.co,
                },
            })),
        };

        // Add source
        map.current.addSource(sourceId, {
            type: 'geojson',
            data: geojson,
        });

        // Add soft, large heatmap-style clouds
        // No hard edges, just ambient color
        map.current.addLayer({
            id: layerId,
            type: 'circle',
            source: sourceId,
            paint: {
                'circle-radius': 120, // Very large radius for cloud effect
                'circle-color': ['get', 'color'],
                'circle-opacity': 0.12, // Very low opacity for subtlety
                'circle-blur': 1.5, // Maximum blur for cloud look
            },
        });

        // Add click handler for the clouds (invisible actionable area)
        map.current.on('click', layerId, (e) => {
            if (!e.features?.length) return;
            const feature = e.features[0];
            const props = feature.properties;

            createPopup(e.lngLat, `
        <div class="popup-content">
          <span class="popup-badge" style="background: ${props?.color}30; color: ${props?.color}">
            AQI ${props?.aqi} • ${props?.label}
          </span>
          <h3 class="popup-title" style="color: ${props?.color};">Air Quality Index</h3>
          <p class="popup-text">${props?.description}</p>
          <div class="popup-details" style="font-size: 11px; margin-top: 8px;">
            <p>PM2.5: ${props?.pm2_5?.toFixed(1)} μg/m³</p>
            <p>PM10: ${props?.pm10?.toFixed(1)} μg/m³</p>
            <p>O₃: ${props?.o3?.toFixed(1)} μg/m³</p>
            <p>NO₂: ${props?.no2?.toFixed(1)} μg/m³</p>
          </div>
        </div>
      `);
        });

        // Change cursor on hover
        map.current.on('mouseenter', layerId, () => {
            if (map.current) map.current.getCanvas().style.cursor = 'pointer';
        });
        map.current.on('mouseleave', layerId, () => {
            if (map.current) map.current.getCanvas().style.cursor = '';
        });
    }, [airQualityData, createPopup]);

    // Add earthquake markers
    const addEarthquakeLayer = useCallback(() => {
        if (!map.current) return;

        const sourceId = 'earthquake-source';
        const layerId = 'earthquakes';

        // Remove existing
        if (map.current.getLayer(layerId)) {
            map.current.removeLayer(layerId);
        }
        if (map.current.getSource(sourceId)) {
            map.current.removeSource(sourceId);
        }

        if (earthquakes.length === 0) return;

        // Create GeoJSON from earthquakes
        const geojson = {
            type: 'FeatureCollection' as const,
            features: earthquakes.map(quake => ({
                type: 'Feature' as const,
                geometry: {
                    type: 'Point' as const,
                    coordinates: quake.location,
                },
                properties: {
                    id: quake.id,
                    magnitude: quake.magnitude,
                    depth: quake.depth,
                    time: quake.time.toISOString(),
                    place: quake.place,
                    felt: quake.felt,
                    age: getQuakeAge(quake.time),
                    color: getQuakeColor(getQuakeAge(quake.time)),
                    radius: magnitudeToRadius(quake.magnitude),
                },
            })),
        };

        // Add source
        map.current.addSource(sourceId, {
            type: 'geojson',
            data: geojson,
        });

        // Add circle layer
        map.current.addLayer({
            id: layerId,
            type: 'circle',
            source: sourceId,
            paint: {
                'circle-radius': ['get', 'radius'],
                'circle-color': ['get', 'color'],
                'circle-opacity': quakeOpacity,
                'circle-stroke-width': 2,
                'circle-stroke-color': ['get', 'color'],
                'circle-stroke-opacity': 1,
            },
        });

        // Add click handler
        map.current.on('click', layerId, (e) => {
            if (!e.features?.length) return;
            const feature = e.features[0];
            const props = feature.properties;
            const quakeTime = new Date(props?.time || '');

            createPopup(e.lngLat, `
        <div class="popup-content">
          <div class="popup-header">
            <span class="popup-magnitude" style="color: ${props?.color}">M${props?.magnitude?.toFixed(1)}</span>
            <span class="popup-badge">${getMagnitudeDescription(props?.magnitude || 0)}</span>
          </div>
          <p class="popup-text">${props?.place || 'Unknown location'}</p>
          <div class="popup-details">
            <p>⏱ ${getTimeSince(quakeTime)}</p>
            <p>📍 Depth: ${props?.depth?.toFixed(1)}km</p>
            ${props?.felt ? `<p>👤 Felt by ${props.felt} people</p>` : ''}
          </div>
        </div>
      `);
        });

        // Change cursor on hover
        map.current.on('mouseenter', layerId, () => {
            if (map.current) map.current.getCanvas().style.cursor = 'pointer';
        });
        map.current.on('mouseleave', layerId, () => {
            if (map.current) map.current.getCanvas().style.cursor = '';
        });
    }, [earthquakes, quakeOpacity, createPopup]);

    // Add flare danger cones
    const addFlarePlumeLayer = useCallback(() => {
        if (!map.current) return;

        const plumeSourceId = 'flare-plume-source';
        const plumeLayerId = 'flare-plumes';
        const pointSourceId = 'flare-point-source';
        const pointLayerId = 'flare-points';

        // Remove existing layers
        [plumeLayerId, pointLayerId].forEach(id => {
            if (map.current?.getLayer(id)) {
                map.current.removeLayer(id);
            }
        });
        [plumeSourceId, pointSourceId].forEach(id => {
            if (map.current?.getSource(id)) {
                map.current.removeSource(id);
            }
        });

        if (flares.length === 0) return;

        // Create GeoJSON for plumes (polygons)
        const plumeGeojson = {
            type: 'FeatureCollection' as const,
            features: flares.map(flare => ({
                type: 'Feature' as const,
                geometry: flare.dangerCone,
                properties: {
                    id: flare.id,
                    brightness: flare.brightness,
                    confidence: flare.confidence,
                    acq_date: flare.acq_date,
                    acq_time: flare.acq_time,
                    windDirection: flare.windDirection,
                    windSpeed: flare.windSpeed,
                    frp: flare.frp,
                    color: getConfidenceColor(flare.confidence),
                },
            })),
        };

        // Create GeoJSON for fire points
        const pointGeojson = {
            type: 'FeatureCollection' as const,
            features: flares.map(flare => ({
                type: 'Feature' as const,
                geometry: {
                    type: 'Point' as const,
                    coordinates: [flare.longitude, flare.latitude],
                },
                properties: {
                    id: flare.id,
                    brightness: flare.brightness,
                    confidence: flare.confidence,
                    acq_date: flare.acq_date,
                    acq_time: flare.acq_time,
                    windDirection: flare.windDirection,
                    windSpeed: flare.windSpeed,
                    frp: flare.frp,
                    color: getConfidenceColor(flare.confidence),
                },
            })),
        };

        // Add plume source and layer
        map.current.addSource(plumeSourceId, {
            type: 'geojson',
            data: plumeGeojson,
        });

        map.current.addLayer({
            id: plumeLayerId,
            type: 'fill',
            source: plumeSourceId,
            paint: {
                'fill-color': ['get', 'color'],
                'fill-opacity': plumeOpacity,
            },
        });

        // Add point source and layer
        map.current.addSource(pointSourceId, {
            type: 'geojson',
            data: pointGeojson,
        });

        map.current.addLayer({
            id: pointLayerId,
            type: 'circle',
            source: pointSourceId,
            paint: {
                'circle-radius': 6,
                'circle-color': ['get', 'color'],
                'circle-stroke-width': 2,
                'circle-stroke-color': '#ffffff',
            },
        });

        // Add click handler to fire points
        map.current.on('click', pointLayerId, (e) => {
            if (!e.features?.length) return;
            const feature = e.features[0];
            const props = feature.properties;

            const windDirName = getWindDirectionName(props?.windDirection || 0);

            createPopup(e.lngLat, `
        <div class="popup-content">
          <span class="popup-badge" style="background: ${props?.color}20; color: ${props?.color}">
            ${props?.confidence?.toUpperCase()} CONFIDENCE
          </span>
          <h3 class="popup-title" style="color: #ff3366;">Detected Fire/Flare</h3>
          <div class="popup-details">
            <p>🕐 ${formatFlareTime(props?.acq_date || '', props?.acq_time || '')}</p>
            <p>🌡 Brightness: ${props?.brightness?.toFixed(1)}K</p>
            <p>🔥 Fire Power: ${props?.frp?.toFixed(1)} MW</p>
            <p>💨 Wind: ${props?.windSpeed?.toFixed(0)} km/h from ${windDirName}</p>
          </div>
          <div class="popup-warning">
            ⚠️ Data may be delayed up to 3 hours
          </div>
        </div>
      `);
        });

        // Change cursor on hover
        map.current.on('mouseenter', pointLayerId, () => {
            if (map.current) map.current.getCanvas().style.cursor = 'pointer';
        });
        map.current.on('mouseleave', pointLayerId, () => {
            if (map.current) map.current.getCanvas().style.cursor = '';
        });
    }, [flares, plumeOpacity, createPopup]);

    return (
        <div ref={mapContainer} className="w-full h-full" />
    );
}

// Helper to get wind direction name
function getWindDirectionName(degrees: number): string {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(degrees / 45) % 8;
    return directions[index];
}
