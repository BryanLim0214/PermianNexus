# Permian Nexus

A civic radar for the Midland-Odessa region that visualizes invisible industrial hazards using real satellite data.

## Features

- **Real-time Flare Tracking**: NASA FIRMS satellite data (VIIRS/NOAA-20)
- **Earthquake Monitoring**: USGS live earthquake feed
- **Wind Analysis**: Open-Meteo integration for plume direction
- **Air Quality**: Live AQI data (PM2.5, Ozone, etc.)

## Quick Start (Local)

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```

## Deployment

### Netlify (Recommended)
This project is configured for Netlify deployment.

1. Drag and drop the `dist` folder to Netlify Drop, or connect your Git repository.
2. The `netlify.toml` file handles all necessary build and routing configurations.

### API Keys
The application comes with default keys for demo purposes. To use your own keys (recommended for production):
- **NASA FIRMS**: Get a Map Key from [earthdata.nasa.gov](https://firms.modaps.eosdis.nasa.gov/api/area/)
- **OpenWeather**: Get an API key from [openweathermap.org](https://openweathermap.org/)

You can input these keys directly in the application Settings panel (click the gear icon).
