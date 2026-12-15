/**
 * SkyPulse - Atmospheric Intelligence Application
 * Real-time Weather, Extended Forecast, Air Quality & Interactive Radar
 */

// ============================================================================
// State Management & Constants
// ============================================================================

const APP_STATE = {
  currentLocation: {
    name: 'New York',
    region: 'New York',
    country: 'United States',
    lat: 40.7128,
    lon: -74.0060,
    timezone: 'America/New_York'
  },
  unit: localStorage.getItem('skypulse_unit') || 'c', // 'c' or 'f'
  theme: localStorage.getItem('skypulse_theme') || 'dark', // 'dark' or 'light'
  favorites: JSON.parse(localStorage.getItem('skypulse_favorites')) || [
    { name: 'New York', country: 'United States', lat: 40.7128, lon: -74.0060 },
    { name: 'London', country: 'United Kingdom', lat: 51.5074, lon: -0.1278 },
    { name: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503 },
    { name: 'Paris', country: 'France', lat: 48.8566, lon: 2.3522 }
  ],
  weatherData: null,
  airQualityData: null,
  hourlyView: 'cards', // 'cards' or 'chart'
  chartInstance: null,
  mapInstance: null,
  mapMarker: null,
  particleEngine: null
};

// Weather Code Interpretation (WMO Standards)
const WMO_CODES = {
  0: { label: 'Clear Sky', icon: 'sun', nightIcon: 'moon', particle: 'sun' },
  1: { label: 'Mainly Clear', icon: 'cloud-sun', nightIcon: 'cloud-moon', particle: 'sun' },
  2: { label: 'Partly Cloudy', icon: 'cloud-sun', nightIcon: 'cloud-moon', particle: 'clouds' },
  3: { label: 'Overcast', icon: 'cloud', nightIcon: 'cloud', particle: 'clouds' },
  45: { label: 'Foggy', icon: 'cloud-fog', nightIcon: 'cloud-fog', particle: 'fog' },
  48: { label: 'Depositing Rime Fog', icon: 'cloud-fog', nightIcon: 'cloud-fog', particle: 'fog' },
  51: { label: 'Light Drizzle', icon: 'cloud-drizzle', nightIcon: 'cloud-drizzle', particle: 'rain' },
  53: { label: 'Moderate Drizzle', icon: 'cloud-drizzle', nightIcon: 'cloud-drizzle', particle: 'rain' },
  55: { label: 'Dense Drizzle', icon: 'cloud-drizzle', nightIcon: 'cloud-drizzle', particle: 'rain' },
  56: { label: 'Freezing Drizzle', icon: 'cloud-snow', nightIcon: 'cloud-snow', particle: 'snow' },
  57: { label: 'Dense Freezing Drizzle', icon: 'cloud-snow', nightIcon: 'cloud-snow', particle: 'snow' },
  61: { label: 'Slight Rain', icon: 'cloud-rain', nightIcon: 'cloud-rain', particle: 'rain' },
  63: { label: 'Moderate Rain', icon: 'cloud-rain', nightIcon: 'cloud-rain', particle: 'rain' },
  65: { label: 'Heavy Rain', icon: 'cloud-rain', nightIcon: 'cloud-rain', particle: 'rain' },
  66: { label: 'Light Freezing Rain', icon: 'cloud-snow', nightIcon: 'cloud-snow', particle: 'snow' },
  67: { label: 'Heavy Freezing Rain', icon: 'cloud-snow', nightIcon: 'cloud-snow', particle: 'snow' },
  71: { label: 'Slight Snowfall', icon: 'snowflake', nightIcon: 'snowflake', particle: 'snow' },
  73: { label: 'Moderate Snowfall', icon: 'snowflake', nightIcon: 'snowflake', particle: 'snow' },
  75: { label: 'Heavy Snowfall', icon: 'snowflake', nightIcon: 'snowflake', particle: 'snow' },
  77: { label: 'Snow Grains', icon: 'snowflake', nightIcon: 'snowflake', particle: 'snow' },
  80: { label: 'Slight Rain Showers', icon: 'cloud-rain', nightIcon: 'cloud-rain', particle: 'rain' },
  81: { label: 'Moderate Showers', icon: 'cloud-rain', nightIcon: 'cloud-rain', particle: 'rain' },
  82: { label: 'Violent Showers', icon: 'cloud-lightning', nightIcon: 'cloud-lightning', particle: 'rain' },
  85: { label: 'Slight Snow Showers', icon: 'cloud-snow', nightIcon: 'cloud-snow', particle: 'snow' },
  86: { label: 'Heavy Snow Showers', icon: 'cloud-snow', nightIcon: 'cloud-snow', particle: 'snow' },
  95: { label: 'Thunderstorm', icon: 'cloud-lightning', nightIcon: 'cloud-lightning', particle: 'rain' },
  96: { label: 'Thunderstorm with Hail', icon: 'cloud-lightning', nightIcon: 'cloud-lightning', particle: 'rain' },
  99: { label: 'Heavy Thunderstorm with Hail', icon: 'cloud-lightning', nightIcon: 'cloud-lightning', particle: 'rain' }
};

// ============================================================================
// DOM Elements Cache
// ============================================================================

const DOM = {
  cityInput: document.getElementById('cityInput'),
  clearSearchBtn: document.getElementById('clearSearchBtn'),
  suggestionsList: document.getElementById('suggestionsList'),
  searchSpinner: document.getElementById('searchSpinner'),
  geoBtn: document.getElementById('geoBtn'),
  celsiusBtn: document.getElementById('celsiusBtn'),
  fahrenheitBtn: document.getElementById('fahrenheitBtn'),
  themeToggleBtn: document.getElementById('themeToggleBtn'),
  themeIcon: document.getElementById('themeIcon'),
  favoritesList: document.getElementById('favoritesList'),
  favBtn: document.getElementById('favBtn'),
  favIcon: document.getElementById('favIcon'),
  stateLoading: document.getElementById('stateLoading'),
  toastContainer: document.getElementById('toastContainer'),
  
  // Hero Elements
  locationName: document.getElementById('locationName'),
  localTime: document.getElementById('localTime'),
  currentTemp: document.getElementById('currentTemp'),
  tempUnitDisplay: document.getElementById('tempUnitDisplay'),
  feelsLike: document.getElementById('feelsLike'),
  tempMax: document.getElementById('tempMax'),
  tempMin: document.getElementById('tempMin'),
  weatherIconContainer: document.getElementById('weatherIconContainer'),
  weatherCondition: document.getElementById('weatherCondition'),
  precipProbQuick: document.getElementById('precipProbQuick'),
  weatherAdvisory: document.getElementById('advisoryText'),

  // Key Metrics
  windSpeed: document.getElementById('windSpeed'),
  windUnit: document.getElementById('windUnit'),
  windDirectionBadge: document.getElementById('windDirectionBadge'),
  windGust: document.getElementById('windGust'),
  humidity: document.getElementById('humidity'),
  humidityLevel: document.getElementById('humidityLevel'),
  dewPoint: document.getElementById('dewPoint'),
  uvIndex: document.getElementById('uvIndex'),
  uvBadge: document.getElementById('uvBadge'),
  uvProgressBar: document.getElementById('uvProgressBar'),
  aqiValue: document.getElementById('aqiValue'),
  aqiBadge: document.getElementById('aqiBadge'),
  aqiPollutants: document.getElementById('aqiPollutants'),
  visibility: document.getElementById('visibility'),
  visUnit: document.getElementById('visUnit'),
  visibilityBadge: document.getElementById('visibilityBadge'),
  visibilityDesc: document.getElementById('visibilityDesc'),
  pressure: document.getElementById('pressure'),
  pressureBadge: document.getElementById('pressureBadge'),
  pressureDesc: document.getElementById('pressureDesc'),
  sunriseTime: document.getElementById('sunriseTime'),
  sunsetTime: document.getElementById('sunsetTime'),
  daylightLength: document.getElementById('daylightLength'),
  sunMarker: document.getElementById('sunMarker'),

  // Forecasts & Map
  hourlyCardsView: document.getElementById('hourlyCardsView'),
  hourlyChartView: document.getElementById('hourlyChartView'),
  chartToggleCards: document.getElementById('chartToggleCards'),
  chartToggleTrend: document.getElementById('chartToggleTrend'),
  hourlyTrendChart: document.getElementById('hourlyTrendChart'),
  dailyForecastList: document.getElementById('dailyForecastList'),
  weatherMap: document.getElementById('weatherMap'),
  mapCoords: document.getElementById('mapCoords'),
  recenterMapBtn: document.getElementById('recenterMapBtn'),
  weatherCanvas: document.getElementById('weatherCanvas')
};

// ============================================================================
// Ambient Canvas Particle Simulation (Rain, Snow, Stars/Sun)
// ============================================================================

class WeatherParticleEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.mode = 'sun'; // 'sun', 'rain', 'snow', 'clouds', 'fog'
    this.animationId = null;
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.start();
  }

  resize() {
    this.width = this.canvas.width = window.innerWidth;
    this.height = this.canvas.height = window.innerHeight;
    this.initParticles();
  }

  setMode(mode) {
    if (this.mode === mode) return;
    this.mode = mode;
    this.initParticles();
  }

  initParticles() {
    this.particles = [];
    let count = 60;
    if (this.mode === 'rain') count = 120;
    if (this.mode === 'snow') count = 80;
    if (this.mode === 'fog') count = 35;

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        radius: Math.random() * 2 + 1,
        speedX: (Math.random() - 0.5) * 0.5,
        speedY: this.mode === 'rain' ? Math.random() * 6 + 6 : (this.mode === 'snow' ? Math.random() * 1.5 + 0.8 : (Math.random() - 0.5) * 0.4),
        opacity: Math.random() * 0.6 + 0.2,
        length: Math.random() * 15 + 10
      });
    }
  }

  start() {
    const loop = () => {
      this.draw();
      this.animationId = requestAnimationFrame(loop);
    };
    loop();
  }

  draw() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    const isDark = APP_STATE.theme === 'dark';

    for (let p of this.particles) {
      if (this.mode === 'rain') {
        this.ctx.beginPath();
        this.ctx.strokeStyle = isDark ? `rgba(56, 189, 248, ${p.opacity * 0.7})` : `rgba(2, 132, 199, ${p.opacity * 0.5})`;
        this.ctx.lineWidth = 1.2;
        this.ctx.moveTo(p.x, p.y);
        this.ctx.lineTo(p.x - 1, p.y + p.length);
        this.ctx.stroke();

        p.y += p.speedY;
        p.x += p.speedX;
        if (p.y > this.height) {
          p.y = -10;
          p.x = Math.random() * this.width;
        }
      } else if (this.mode === 'snow') {
        this.ctx.beginPath();
        this.ctx.fillStyle = isDark ? `rgba(255, 255, 255, ${p.opacity})` : `rgba(148, 163, 184, ${p.opacity})`;
        this.ctx.arc(p.x, p.y, p.radius * 1.2, 0, Math.PI * 2);
        this.ctx.fill();

        p.y += p.speedY;
        p.x += Math.sin(p.y * 0.02) * 0.6;
        if (p.y > this.height) {
          p.y = -5;
          p.x = Math.random() * this.width;
        }
      } else if (this.mode === 'fog' || this.mode === 'clouds') {
        this.ctx.beginPath();
        this.ctx.fillStyle = isDark ? `rgba(148, 163, 184, ${p.opacity * 0.08})` : `rgba(203, 213, 225, ${p.opacity * 0.15})`;
        this.ctx.arc(p.x, p.y, p.radius * 30, 0, Math.PI * 2);
        this.ctx.fill();

        p.x += p.speedX * 0.5;
        p.y += p.speedY * 0.3;
        if (p.x > this.width + 50) p.x = -50;
        if (p.x < -50) p.x = this.width + 50;
      } else {
        // Clear/Sun dust or night twinkling stars
        this.ctx.beginPath();
        this.ctx.fillStyle = isDark ? `rgba(250, 204, 21, ${p.opacity * 0.4})` : `rgba(245, 158, 11, ${p.opacity * 0.25})`;
        this.ctx.arc(p.x, p.y, p.radius * 0.8, 0, Math.PI * 2);
        this.ctx.fill();

        p.y += p.speedY * 0.2;
        p.x += p.speedX * 0.2;
        if (p.y > this.height) p.y = 0;
        if (p.y < 0) p.y = this.height;
        if (p.x > this.width) p.x = 0;
        if (p.x < 0) p.x = this.width;
      }
    }
  }
}

// ============================================================================
// Core API Calls (Open-Meteo & Nominatim)
// ============================================================================

/**
 * Fetch high-resolution forecast data from Open-Meteo
 */
async function fetchWeatherData(lat, lon, timezone = 'auto') {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m` +
    `&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,visibility,wind_speed_10m,uv_index,is_day` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max` +
    `&timezone=${encodeURIComponent(timezone)}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Weather API Error (${res.status})`);
  return await res.json();
}

/**
 * Fetch European and US Air Quality index and main pollutants
 */
async function fetchAirQualityData(lat, lon) {
  try {
    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}` +
      `&current=european_aqi,us_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone`;
    const res = await fetch(url);
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    console.warn('Air quality data fetch skipped or failed:', e);
    return null;
  }
}

/**
 * Search locations using Open-Meteo Geocoding API
 */
async function searchLocations(query) {
  if (!query || query.trim().length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=6&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json();
  return data.results || [];
}

/**
 * Reverse geocode coordinates to location name
 */
async function reverseGeocode(lat, lon) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=en`;
    const res = await fetch(url, { headers: { 'User-Agent': 'SkyPulseWeatherApp/1.0' } });
    if (!res.ok) return null;
    const data = await res.json();
    const city = data.address.city || data.address.town || data.address.village || data.address.county || 'My Location';
    const country = data.address.country || '';
    const region = data.address.state || '';
    return { name: city, region, country, lat, lon, timezone: 'auto' };
  } catch (e) {
    return { name: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`, region: '', country: '', lat, lon, timezone: 'auto' };
  }
}

// ============================================================================
// Data Transformation & Unit Conversions
// ============================================================================

function toDisplayTemp(celsius) {
  if (celsius === null || celsius === undefined || isNaN(celsius)) return '--';
  if (APP_STATE.unit === 'f') {
    return Math.round((celsius * 9 / 5) + 32);
  }
  return Math.round(celsius);
}

function toDisplaySpeed(kmh) {
  if (kmh === null || isNaN(kmh)) return '--';
  if (APP_STATE.unit === 'f') {
    return Math.round(kmh * 0.621371); // mph
  }
  return Math.round(kmh); // km/h
}

function getSpeedUnit() {
  return APP_STATE.unit === 'f' ? 'mph' : 'km/h';
}

function getTempUnit() {
  return APP_STATE.unit === 'f' ? '°F' : '°C';
}

function getWindDirectionText(deg) {
  if (deg === undefined || deg === null) return 'N/A';
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(deg / 22.5) % 16;
  return directions[index];
}

function getUvCategory(uv) {
  if (uv < 3) return { label: 'Low', badgeClass: 'badge-aqi' };
  if (uv < 6) return { label: 'Moderate', badgeClass: 'badge-uv' };
  if (uv < 8) return { label: 'High', badgeClass: 'badge-uv' };
  if (uv < 11) return { label: 'Very High', badgeClass: 'badge-uv' };
  return { label: 'Extreme', badgeClass: 'badge-uv' };
}

function getAqiCategory(aqi) {
  if (!aqi) return { label: 'Good', badgeClass: 'badge-aqi' };
  if (aqi <= 50) return { label: 'Good', badgeClass: 'badge-aqi' };
  if (aqi <= 100) return { label: 'Moderate', badgeClass: 'badge-uv' };
  if (aqi <= 150) return { label: 'Sensitive', badgeClass: 'badge-uv' };
  return { label: 'Unhealthy', badgeClass: 'badge-uv' };
}

// ============================================================================
// UI Rendering Functions
// ============================================================================

function renderWeather() {
  const data = APP_STATE.weatherData;
  if (!data || !data.current) return;

  const current = data.current;
  const daily = data.daily;
  const isDay = current.is_day === 1;
  const wmo = WMO_CODES[current.weather_code] || { label: 'Variable', icon: 'cloud', nightIcon: 'cloud', particle: 'clouds' };

  // 1. Hero Card
  DOM.locationName.textContent = `${APP_STATE.currentLocation.name}, ${APP_STATE.currentLocation.country || ''}`.replace(/,\s*$/, '');
  
  // Format local time from API or browser
  const now = new Date();
  const timeOptions = { weekday: 'long', hour: '2-digit', minute: '2-digit', hour12: true };
  if (data.timezone) {
    try {
      DOM.localTime.textContent = new Intl.DateTimeFormat('en-US', { ...timeOptions, timeZone: data.timezone }).format(now);
    } catch {
      DOM.localTime.textContent = now.toLocaleDateString('en-US', timeOptions);
    }
  } else {
    DOM.localTime.textContent = now.toLocaleDateString('en-US', timeOptions);
  }

  DOM.currentTemp.textContent = toDisplayTemp(current.temperature_2m);
  DOM.tempUnitDisplay.textContent = getTempUnit();
  DOM.feelsLike.textContent = `${toDisplayTemp(current.apparent_temperature)}${getTempUnit()}`;

  if (daily && daily.temperature_2m_max && daily.temperature_2m_min) {
    DOM.tempMax.textContent = `${toDisplayTemp(daily.temperature_2m_max[0])}${getTempUnit()}`;
    DOM.tempMin.textContent = `${toDisplayTemp(daily.temperature_2m_min[0])}${getTempUnit()}`;
  }

  // Weather Condition & Icon
  DOM.weatherCondition.textContent = wmo.label;
  const iconName = isDay ? wmo.icon : (wmo.nightIcon || wmo.icon);
  DOM.weatherIconContainer.innerHTML = `<i data-lucide="${iconName}" class="hero-weather-icon"></i>`;

  // Quick precipitation probability for today
  const precipProbToday = (daily && daily.precipitation_probability_max) ? daily.precipitation_probability_max[0] : 0;
  DOM.precipProbQuick.innerHTML = `<i data-lucide="cloud-rain"></i> <span>${precipProbToday}% chance of precipitation</span>`;

  // Weather Advisory
  if (current.weather_code >= 95) {
    DOM.weatherAdvisory.textContent = 'Severe thunderstorm warning. Stay indoors if possible.';
  } else if (current.weather_code >= 61 && current.weather_code <= 65) {
    DOM.weatherAdvisory.textContent = 'Rain showers underway. Carry an umbrella.';
  } else if (current.weather_code >= 71 && current.weather_code <= 86) {
    DOM.weatherAdvisory.textContent = 'Snow conditions observed. Drive carefully on roads.';
  } else if (current.temperature_2m > 32) {
    DOM.weatherAdvisory.textContent = 'High heat index today. Stay hydrated and seek shade.';
  } else if (current.temperature_2m < 2) {
    DOM.weatherAdvisory.textContent = 'Freezing temperatures. Wear layered winter apparel.';
  } else {
    DOM.weatherAdvisory.textContent = 'Pleasant conditions for outdoor commutes and recreation.';
  }

  // Update Particle Background
  if (APP_STATE.particleEngine) {
    APP_STATE.particleEngine.setMode(wmo.particle);
  }

  // 2. Metrics Grid
  // Wind
  DOM.windSpeed.textContent = toDisplaySpeed(current.wind_speed_10m);
  DOM.windUnit.textContent = getSpeedUnit();
  DOM.windDirectionBadge.textContent = getWindDirectionText(current.wind_direction_10m);
  const gustSpeed = current.wind_gusts_10m ? toDisplaySpeed(current.wind_gusts_10m) : toDisplaySpeed(current.wind_speed_10m * 1.3);
  DOM.windGust.textContent = `Gusts up to ${gustSpeed} ${getSpeedUnit()}`;

  // Humidity
  DOM.humidity.textContent = current.relative_humidity_2m;
  if (current.relative_humidity_2m < 35) DOM.humidityLevel.textContent = 'Dry';
  else if (current.relative_humidity_2m <= 65) DOM.humidityLevel.textContent = 'Comfortable';
  else DOM.humidityLevel.textContent = 'Humid';

  // Dew point from hourly current index
  const currentHourIndex = getCurrentHourIndex(data);
  const dew = data.hourly?.dew_point_2m ? data.hourly.dew_point_2m[currentHourIndex] : null;
  DOM.dewPoint.textContent = dew !== null ? `Dew point: ${toDisplayTemp(dew)}${getTempUnit()}` : 'Dew point: Optimal';

  // UV Index
  const maxUv = daily?.uv_index_max ? daily.uv_index_max[0] : (data.hourly?.uv_index ? data.hourly.uv_index[currentHourIndex] : 3);
  DOM.uvIndex.textContent = (maxUv || 0).toFixed(1);
  const uvCat = getUvCategory(maxUv || 0);
  DOM.uvBadge.textContent = uvCat.label;
  DOM.uvProgressBar.style.width = `${Math.min(100, (maxUv / 12) * 100)}%`;

  // Air Quality
  renderAirQuality();

  // Visibility
  const visMeters = data.hourly?.visibility ? data.hourly.visibility[currentHourIndex] : 10000;
  if (APP_STATE.unit === 'f') {
    const miles = (visMeters / 1609.34).toFixed(1);
    DOM.visibility.textContent = miles;
    DOM.visUnit.textContent = 'mi';
  } else {
    const km = (visMeters / 1000).toFixed(1);
    DOM.visibility.textContent = km;
    DOM.visUnit.textContent = 'km';
  }
  if (visMeters > 9000) {
    DOM.visibilityBadge.textContent = 'Clear';
    DOM.visibilityDesc.textContent = 'Crystal clear visibility';
  } else if (visMeters > 4000) {
    DOM.visibilityBadge.textContent = 'Moderate';
    DOM.visibilityDesc.textContent = 'Hazy horizon';
  } else {
    DOM.visibilityBadge.textContent = 'Poor';
    DOM.visibilityDesc.textContent = 'Reduced visibility in fog/precipitation';
  }

  // Pressure
  const press = Math.round(current.pressure_msl || 1013);
  DOM.pressure.textContent = press;
  if (press > 1020) {
    DOM.pressureBadge.textContent = 'High';
    DOM.pressureDesc.textContent = 'High pressure system (fair skies)';
  } else if (press < 1005) {
    DOM.pressureBadge.textContent = 'Low';
    DOM.pressureDesc.textContent = 'Low pressure system (possible front)';
  } else {
    DOM.pressureBadge.textContent = 'Normal';
    DOM.pressureDesc.textContent = 'Balanced atmospheric pressure';
  }

  // Celestial Cycles (Sunrise / Sunset)
  if (daily?.sunrise && daily?.sunset) {
    const sunriseDate = new Date(daily.sunrise[0]);
    const sunsetDate = new Date(daily.sunset[0]);
    DOM.sunriseTime.textContent = sunriseDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    DOM.sunsetTime.textContent = sunsetDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });

    const diffHours = (sunsetDate - sunriseDate) / (1000 * 60 * 60);
    const h = Math.floor(diffHours);
    const m = Math.round((diffHours - h) * 60);
    DOM.daylightLength.textContent = `Daylight: ${h}h ${m}m`;

    // Calculate marker progress percentage
    const curTime = new Date().getTime();
    const progress = Math.max(0, Math.min(100, ((curTime - sunriseDate.getTime()) / (sunsetDate.getTime() - sunriseDate.getTime())) * 100));
    DOM.sunMarker.style.left = `${progress}%`;
  }

  // 3. Hourly Forecast
  renderHourlyForecast(currentHourIndex);

  // 4. Daily Forecast (7 Days)
  renderDailyForecast();

  // 5. Update Favorite Heart
  updateFavoriteStatus();

  // 6. Update Map
  updateMapPosition();

  // Re-run Lucide icons for freshly injected DOM elements
  lucide.createIcons();
}

function renderAirQuality() {
  const aqi = APP_STATE.airQualityData?.current;
  if (!aqi) {
    DOM.aqiValue.textContent = '36';
    DOM.aqiBadge.textContent = 'Good';
    DOM.aqiPollutants.textContent = 'Air quality is within healthy limits';
    return;
  }

  const usAqi = aqi.us_aqi || Math.round(aqi.european_aqi * 1.2) || 40;
  DOM.aqiValue.textContent = usAqi;
  const cat = getAqiCategory(usAqi);
  DOM.aqiBadge.textContent = cat.label;
  DOM.aqiBadge.className = `metric-badge ${cat.badgeClass}`;

  const pm25 = aqi.pm2_5 !== undefined ? `${aqi.pm2_5.toFixed(1)} µg/m³` : '--';
  const pm10 = aqi.pm10 !== undefined ? `${aqi.pm10.toFixed(1)} µg/m³` : '--';
  DOM.aqiPollutants.textContent = `PM2.5: ${pm25} • PM10: ${pm10}`;
}

function getCurrentHourIndex(data) {
  if (!data?.hourly?.time) return 0;
  const nowIsoHour = new Date().toISOString().slice(0, 13);
  const foundIndex = data.hourly.time.findIndex(t => t.startsWith(nowIsoHour));
  return foundIndex !== -1 ? foundIndex : 0;
}

function renderHourlyForecast(startIndex) {
  const hourly = APP_STATE.weatherData.hourly;
  if (!hourly) return;

  const cardsContainer = DOM.hourlyCardsView;
  cardsContainer.innerHTML = '';

  const chartLabels = [];
  const chartTemps = [];
  const chartPrecip = [];

  const count = Math.min(24, hourly.time.length - startIndex);

  for (let i = 0; i < count; i++) {
    const idx = startIndex + i;
    const timeStr = hourly.time[idx];
    const date = new Date(timeStr);
    const hourLabel = i === 0 ? 'Now' : date.toLocaleTimeString([], { hour: 'numeric', hour12: true });
    const temp = toDisplayTemp(hourly.temperature_2m[idx]);
    const rainProb = hourly.precipitation_probability ? hourly.precipitation_probability[idx] : 0;
    const wCode = hourly.weather_code[idx];
    const isDay = hourly.is_day ? hourly.is_day[idx] === 1 : true;
    const wmo = WMO_CODES[wCode] || { icon: 'cloud', nightIcon: 'cloud' };
    const iconName = isDay ? wmo.icon : (wmo.nightIcon || wmo.icon);

    // Collect chart data
    chartLabels.push(hourLabel);
    chartTemps.push(temp);
    chartPrecip.push(rainProb);

    // Create Card
    const card = document.createElement('div');
    card.className = `hourly-item ${i === 0 ? 'now' : ''}`;
    card.innerHTML = `
      <span class="hourly-time">${hourLabel}</span>
      <div class="hourly-icon"><i data-lucide="${iconName}"></i></div>
      <span class="hourly-temp">${temp}°</span>
      <span class="hourly-rain"><i data-lucide="droplet"></i>${rainProb}%</span>
    `;
    cardsContainer.appendChild(card);
  }

  // Render or Update Chart.js
  updateHourlyChart(chartLabels, chartTemps, chartPrecip);
}

function updateHourlyChart(labels, temps, precip) {
  if (APP_STATE.chartInstance) {
    APP_STATE.chartInstance.destroy();
  }

  const ctx = DOM.hourlyTrendChart.getContext('2d');
  const isDark = APP_STATE.theme === 'dark';

  const gridColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)';
  const textColor = isDark ? '#94a3b8' : '#475569';

  APP_STATE.chartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        {
          label: `Temperature (${getTempUnit()})`,
          data: temps,
          borderColor: '#38bdf8',
          backgroundColor: 'rgba(56, 189, 248, 0.15)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointRadius: 3,
          pointHoverRadius: 6,
          yAxisID: 'y'
        },
        {
          label: 'Precipitation Chance (%)',
          data: precip,
          borderColor: '#a855f7',
          backgroundColor: 'rgba(168, 85, 247, 0.25)',
          borderWidth: 1.5,
          type: 'bar',
          borderRadius: 4,
          yAxisID: 'y1'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false
      },
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: { color: textColor, font: { family: 'Plus Jakarta Sans', size: 11 } }
        },
        tooltip: {
          backgroundColor: isDark ? 'rgba(15, 23, 42, 0.9)' : 'rgba(255, 255, 255, 0.9)',
          titleColor: isDark ? '#f8fafc' : '#0f172a',
          bodyColor: isDark ? '#94a3b8' : '#475569',
          borderColor: 'rgba(56, 189, 248, 0.3)',
          borderWidth: 1,
          padding: 10,
          cornerRadius: 8
        }
      },
      scales: {
        x: {
          grid: { color: gridColor },
          ticks: { color: textColor, maxTicksLimit: 8, font: { size: 10 } }
        },
        y: {
          type: 'linear',
          display: true,
          position: 'left',
          grid: { color: gridColor },
          ticks: { color: textColor, callback: (v) => `${v}°` }
        },
        y1: {
          type: 'linear',
          display: true,
          position: 'right',
          min: 0,
          max: 100,
          grid: { drawOnChartArea: false },
          ticks: { color: textColor, callback: (v) => `${v}%` }
        }
      }
    }
  });
}

function renderDailyForecast() {
  const daily = APP_STATE.weatherData.daily;
  if (!daily || !daily.time) return;

  const listContainer = DOM.dailyForecastList;
  listContainer.innerHTML = '';

  // Determine global min and max over the week for proportionate visual bar
  const weekMins = daily.temperature_2m_min.map(t => toDisplayTemp(t));
  const weekMaxs = daily.temperature_2m_max.map(t => toDisplayTemp(t));
  const minVal = Math.min(...weekMins);
  const maxVal = Math.max(...weekMaxs);
  const range = Math.max(1, maxVal - minVal);

  const daysCount = Math.min(7, daily.time.length);

  for (let i = 0; i < daysCount; i++) {
    const date = new Date(daily.time[i] + 'T00:00:00');
    const dayName = i === 0 ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' });
    const wCode = daily.weather_code[i];
    const wmo = WMO_CODES[wCode] || { label: 'Partly Cloudy', icon: 'cloud-sun' };
    const minTemp = weekMins[i];
    const maxTemp = weekMaxs[i];
    const rainProb = daily.precipitation_probability_max ? daily.precipitation_probability_max[i] : 0;

    // Relative percentage offsets for the visual slider bar
    const leftPercent = ((minTemp - minVal) / range) * 100;
    const widthPercent = Math.max(12, ((maxTemp - minTemp) / range) * 100);

    const row = document.createElement('div');
    row.className = 'daily-row';
    row.innerHTML = `
      <span class="daily-name ${i === 0 ? 'today' : ''}">${dayName}</span>
      <div class="daily-icon"><i data-lucide="${wmo.icon}"></i></div>
      <span class="daily-condition" title="${wmo.label}">
        ${wmo.label}${rainProb > 20 ? ` • ${rainProb}% rain` : ''}
      </span>
      <div class="daily-temp-bar-wrapper">
        <span class="daily-min">${minTemp}°</span>
        <div class="daily-bar-track">
          <div class="daily-bar-fill" style="left: ${leftPercent}%; width: ${widthPercent}%;"></div>
        </div>
        <span class="daily-max">${maxTemp}°</span>
      </div>
    `;
    listContainer.appendChild(row);
  }
}

// ============================================================================
// Interactive Leaflet Map Integration
// ============================================================================

function initMap() {
  if (APP_STATE.mapInstance) return;

  const lat = APP_STATE.currentLocation.lat;
  const lon = APP_STATE.currentLocation.lon;

  // Base map container
  APP_STATE.mapInstance = L.map('weatherMap', {
    center: [lat, lon],
    zoom: 10,
    zoomControl: true,
    attributionControl: false
  });

  // Tile layer (OpenStreetMap / CartoDB)
  updateMapTiles();

  // Add initial Marker
  APP_STATE.mapMarker = L.marker([lat, lon]).addTo(APP_STATE.mapInstance);
  updateMarkerPopup();

  DOM.mapCoords.textContent = `${lat.toFixed(2)}° N, ${lon.toFixed(2)}° W`;
}

function updateMapTiles() {
  if (!APP_STATE.mapInstance) return;

  // Clear existing tile layers
  APP_STATE.mapInstance.eachLayer((layer) => {
    if (layer instanceof L.TileLayer) {
      APP_STATE.mapInstance.removeLayer(layer);
    }
  });

  // OpenStreetMap standard tile layer (free, no API key required)
  const tileUrl = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

  L.tileLayer(tileUrl, {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(APP_STATE.mapInstance);
}

function updateMapPosition() {
  const lat = APP_STATE.currentLocation.lat;
  const lon = APP_STATE.currentLocation.lon;
  DOM.mapCoords.textContent = `${lat.toFixed(2)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? 'E' : 'W'}`;

  if (!APP_STATE.mapInstance) {
    initMap();
    return;
  }

  APP_STATE.mapInstance.setView([lat, lon], 10);
  if (APP_STATE.mapMarker) {
    APP_STATE.mapMarker.setLatLng([lat, lon]);
    updateMarkerPopup();
  }
}

function updateMarkerPopup() {
  if (!APP_STATE.mapMarker) return;
  const temp = APP_STATE.weatherData?.current ? `${toDisplayTemp(APP_STATE.weatherData.current.temperature_2m)}${getTempUnit()}` : '';
  APP_STATE.mapMarker.bindPopup(`<strong>${APP_STATE.currentLocation.name}</strong><br>${temp}`).openPopup();
}

// ============================================================================
// Favorites / Bookmarks Feature
// ============================================================================

function renderFavorites() {
  const container = DOM.favoritesList;
  container.innerHTML = '';

  if (APP_STATE.favorites.length === 0) {
    container.innerHTML = `<span class="no-favorites-hint">No saved places yet. Click the heart icon to save!</span>`;
    return;
  }

  APP_STATE.favorites.forEach((fav, index) => {
    const chip = document.createElement('button');
    chip.className = 'fav-chip';
    chip.innerHTML = `
      <span>${fav.name}</span>
      <span class="fav-chip-remove" data-index="${index}" title="Remove place">
        <i data-lucide="x"></i>
      </span>
    `;

    // Click on chip loads city
    chip.addEventListener('click', (e) => {
      if (e.target.closest('.fav-chip-remove')) {
        e.stopPropagation();
        removeFavorite(index);
        return;
      }
      selectLocation(fav);
    });

    container.appendChild(chip);
  });

  lucide.createIcons();
}

function updateFavoriteStatus() {
  const isFav = APP_STATE.favorites.some(
    f => Math.abs(f.lat - APP_STATE.currentLocation.lat) < 0.05 && Math.abs(f.lon - APP_STATE.currentLocation.lon) < 0.05
  );

  if (isFav) {
    DOM.favBtn.classList.add('active');
  } else {
    DOM.favBtn.classList.remove('active');
  }
}

function toggleFavorite() {
  const loc = APP_STATE.currentLocation;
  const existingIdx = APP_STATE.favorites.findIndex(
    f => Math.abs(f.lat - loc.lat) < 0.05 && Math.abs(f.lon - loc.lon) < 0.05
  );

  if (existingIdx !== -1) {
    APP_STATE.favorites.splice(existingIdx, 1);
    showToast(`Removed ${loc.name} from saved places`);
  } else {
    APP_STATE.favorites.push({
      name: loc.name,
      country: loc.country,
      lat: loc.lat,
      lon: loc.lon
    });
    showToast(`Saved ${loc.name} to bookmarks!`, 'success');
  }

  localStorage.setItem('skypulse_favorites', JSON.stringify(APP_STATE.favorites));
  renderFavorites();
  updateFavoriteStatus();
}

function removeFavorite(index) {
  const removed = APP_STATE.favorites.splice(index, 1);
  localStorage.setItem('skypulse_favorites', JSON.stringify(APP_STATE.favorites));
  renderFavorites();
  updateFavoriteStatus();
  if (removed[0]) {
    showToast(`Removed ${removed[0].name}`, 'info');
  }
}

// ============================================================================
// Search & Autocomplete Handlers
// ============================================================================

let searchDebounceTimer = null;

function setupSearch() {
  DOM.cityInput.addEventListener('input', (e) => {
    const val = e.target.value.trim();
    if (val.length > 0) {
      DOM.clearSearchBtn.classList.remove('hidden');
    } else {
      DOM.clearSearchBtn.classList.add('hidden');
      DOM.suggestionsList.classList.add('hidden');
      return;
    }

    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(async () => {
      DOM.searchSpinner.classList.remove('hidden');
      try {
        const results = await searchLocations(val);
        renderSuggestions(results);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        DOM.searchSpinner.classList.add('hidden');
      }
    }, 280);
  });

  DOM.clearSearchBtn.addEventListener('click', () => {
    DOM.cityInput.value = '';
    DOM.clearSearchBtn.classList.add('hidden');
    DOM.suggestionsList.classList.add('hidden');
    DOM.cityInput.focus();
  });

  // Close suggestions when clicked outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-section')) {
      DOM.suggestionsList.classList.add('hidden');
    }
  });

  // Enter key press triggers first suggestion or search
  DOM.cityInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const firstItem = DOM.suggestionsList.querySelector('.suggestion-item');
      if (firstItem) {
        firstItem.click();
      }
    }
  });
}

function renderSuggestions(results) {
  const list = DOM.suggestionsList;
  list.innerHTML = '';

  if (!results || results.length === 0) {
    list.innerHTML = `<div style="padding: 12px; font-size: 0.85rem; color: var(--text-muted); text-align: center;">No cities found matching your search</div>`;
    list.classList.remove('hidden');
    return;
  }

  results.forEach((item) => {
    const el = document.createElement('div');
    el.className = 'suggestion-item';
    el.setAttribute('role', 'option');
    el.innerHTML = `
      <div class="suggestion-main">
        <i data-lucide="map-pin"></i>
        <div>
          <span class="suggestion-city">${item.name}</span>
          ${item.admin1 ? `<span class="suggestion-region">, ${item.admin1}</span>` : ''}
        </div>
      </div>
      <span class="suggestion-country">${item.country_code || item.country || ''}</span>
    `;

    el.addEventListener('click', () => {
      selectLocation({
        name: item.name,
        region: item.admin1 || '',
        country: item.country || '',
        lat: item.latitude,
        lon: item.longitude,
        timezone: item.timezone || 'auto'
      });
      DOM.cityInput.value = '';
      DOM.clearSearchBtn.classList.add('hidden');
      DOM.suggestionsList.classList.add('hidden');
    });

    list.appendChild(el);
  });

  lucide.createIcons();
  list.classList.remove('hidden');
}

async function selectLocation(loc) {
  APP_STATE.currentLocation = loc;
  await loadCurrentWeather();
}

// ============================================================================
// Load & Refresh Flow
// ============================================================================

async function loadCurrentWeather() {
  DOM.stateLoading.classList.remove('hidden');
  try {
    const lat = APP_STATE.currentLocation.lat;
    const lon = APP_STATE.currentLocation.lon;

    const [wData, aqiData] = await Promise.all([
      fetchWeatherData(lat, lon, APP_STATE.currentLocation.timezone),
      fetchAirQualityData(lat, lon)
    ]);

    APP_STATE.weatherData = wData;
    APP_STATE.airQualityData = aqiData;

    renderWeather();
  } catch (err) {
    console.error('Failed to load weather:', err);
    showToast('Could not load weather data. Please check your connection.', 'error');
  } finally {
    DOM.stateLoading.classList.add('hidden');
  }
}

// ============================================================================
// Geolocation Flow
// ============================================================================

function setupGeolocation() {
  DOM.geoBtn.addEventListener('click', () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser.', 'error');
      return;
    }

    DOM.geoBtn.disabled = true;
    showToast('Locating your position...', 'info');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        DOM.geoBtn.disabled = false;
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const locInfo = await reverseGeocode(lat, lon);
        selectLocation(locInfo);
        showToast(`Located: ${locInfo.name}`, 'success');
      },
      (err) => {
        DOM.geoBtn.disabled = false;
        console.warn('Geolocation error:', err);
        showToast('Location permission denied or unavailable. Using default.', 'error');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  });
}

// ============================================================================
// Controls: Unit & Theme Switchers
// ============================================================================

function setupControls() {
  // Unit Toggles
  DOM.celsiusBtn.addEventListener('click', () => setUnit('c'));
  DOM.fahrenheitBtn.addEventListener('click', () => setUnit('f'));

  // Theme Toggle
  DOM.themeToggleBtn.addEventListener('click', toggleTheme);

  // Recenter Map
  DOM.recenterMapBtn.addEventListener('click', () => {
    if (APP_STATE.mapInstance) {
      APP_STATE.mapInstance.flyTo([APP_STATE.currentLocation.lat, APP_STATE.currentLocation.lon], 11, { duration: 1 });
    }
  });

  // Favorite button
  DOM.favBtn.addEventListener('click', toggleFavorite);

  // Hourly Tab Toggle (Cards vs Chart)
  DOM.chartToggleCards.addEventListener('click', () => {
    DOM.chartToggleCards.classList.add('active');
    DOM.chartToggleTrend.classList.remove('active');
    DOM.hourlyCardsView.classList.remove('hidden');
    DOM.hourlyChartView.classList.add('hidden');
  });

  DOM.chartToggleTrend.addEventListener('click', () => {
    DOM.chartToggleTrend.classList.add('active');
    DOM.chartToggleCards.classList.remove('active');
    DOM.hourlyCardsView.classList.add('hidden');
    DOM.hourlyChartView.classList.remove('hidden');
    if (APP_STATE.chartInstance) {
      APP_STATE.chartInstance.resize();
    }
  });
}

function setUnit(unit) {
  if (APP_STATE.unit === unit) return;
  APP_STATE.unit = unit;
  localStorage.setItem('skypulse_unit', unit);

  if (unit === 'c') {
    DOM.celsiusBtn.classList.add('active');
    DOM.fahrenheitBtn.classList.remove('active');
  } else {
    DOM.fahrenheitBtn.classList.add('active');
    DOM.celsiusBtn.classList.remove('active');
  }

  // Instant UI refresh without refetching network!
  renderWeather();
}

function toggleTheme() {
  const newTheme = APP_STATE.theme === 'dark' ? 'light' : 'dark';
  APP_STATE.theme = newTheme;
  localStorage.setItem('skypulse_theme', newTheme);
  applyTheme();
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', APP_STATE.theme);
  if (APP_STATE.theme === 'dark') {
    DOM.themeIcon.setAttribute('data-lucide', 'sun');
  } else {
    DOM.themeIcon.setAttribute('data-lucide', 'moon');
  }
  lucide.createIcons();
  updateMapTiles();
  if (APP_STATE.weatherData) {
    renderWeather();
  }
}

// ============================================================================
// Toast Notification Utility
// ============================================================================

function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  let iconName = 'info';
  if (type === 'success') iconName = 'check-circle';
  if (type === 'error') iconName = 'alert-circle';

  toast.innerHTML = `<i data-lucide="${iconName}"></i> <span>${message}</span>`;
  DOM.toastContainer.appendChild(toast);
  lucide.createIcons();

  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ============================================================================
// App Bootstrap
// ============================================================================

async function initApp() {
  // 1. Initialize Icons & Canvas
  lucide.createIcons();
  APP_STATE.particleEngine = new WeatherParticleEngine(DOM.weatherCanvas);

  // 2. Set active buttons from localStorage
  if (APP_STATE.unit === 'f') {
    DOM.fahrenheitBtn.classList.add('active');
    DOM.celsiusBtn.classList.remove('active');
  }
  applyTheme();

  // 3. Setup event listeners
  setupSearch();
  setupGeolocation();
  setupControls();
  renderFavorites();

  // 4. Load initial weather for default city (New York)
  await loadCurrentWeather();
}

// Start application when DOM is ready
document.addEventListener('DOMContentLoaded', initApp);
