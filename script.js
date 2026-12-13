const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const searchForm = document.getElementById('searchForm');
const weatherInfo = document.getElementById('weatherInfo');
const errorMsg = document.getElementById('errorMsg');

searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    getWeather();
});

async function getWeather() {
    const city = cityInput.value.trim();
    if (!city) return showError('Please enter a city name.');

    try {
        setLoading(true);
        const locationResponse = await fetch(`${GEOCODING_URL}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
        if (!locationResponse.ok) throw new Error('Location lookup failed.');

        const location = (await locationResponse.json()).results?.[0];
        if (!location) return showError('City not found. Try a different city name.');

        const current = 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_direction_10m,weather_code,visibility,surface_pressure,is_day';
        const daily = 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset';
        const weatherResponse = await fetch(`${WEATHER_URL}?latitude=${location.latitude}&longitude=${location.longitude}&current=${current}&daily=${daily}&timezone=auto&forecast_days=5`);
        if (!weatherResponse.ok) throw new Error('Weather lookup failed.');

        const data = await weatherResponse.json();
        displayWeather(location, data);
    } catch (error) {
        showError('Unable to fetch weather right now. Please try again.');
    } finally {
        setLoading(false);
    }
}

function displayWeather(location, data) {
    const { current, daily } = data;
    const condition = getCondition(current.weather_code, current.is_day);
    errorMsg.classList.add('hidden');
    weatherInfo.classList.remove('hidden');

    document.getElementById('cityName').textContent = `${location.name}, ${location.country}`;
    document.getElementById('localTime').textContent = `Updated ${formatTime(current.time)}`;
    document.getElementById('weatherIcon').textContent = condition.icon;
    document.getElementById('temperature').textContent = `${Math.round(current.temperature_2m)}°`;
    document.getElementById('condition').textContent = condition.label;
    document.getElementById('feelsLike').textContent = `Feels like ${Math.round(current.apparent_temperature)}°`;
    document.getElementById('humidity').textContent = `${current.relative_humidity_2m}%`;
    document.getElementById('windSpeed').textContent = `${Math.round(current.wind_speed_10m)} km/h`;
    document.getElementById('visibility').textContent = `${(current.visibility / 1000).toFixed(1)} km`;
    document.getElementById('pressure').textContent = `${Math.round(current.surface_pressure)} hPa`;
    document.getElementById('sunrise').textContent = formatTime(daily.sunrise[0]);
    document.getElementById('sunset').textContent = formatTime(daily.sunset[0]);
    document.getElementById('todayRange').textContent = `${Math.round(daily.temperature_2m_min[0])}° / ${Math.round(daily.temperature_2m_max[0])}° today`;
    renderForecast(daily);
}

function renderForecast(daily) {
    const forecastList = document.getElementById('forecastList');
    forecastList.replaceChildren();
    daily.time.forEach((date, index) => {
        const condition = getCondition(daily.weather_code[index], true);
        const card = document.createElement('article');
        card.className = 'forecast-card';
        card.innerHTML = `<p class="day">${index === 0 ? 'Today' : formatDay(date)}</p><span class="forecast-icon" aria-hidden="true">${condition.icon}</span><p class="forecast-condition">${condition.label}</p><p class="forecast-temp"><strong>${Math.round(daily.temperature_2m_max[index])}°</strong><span>${Math.round(daily.temperature_2m_min[index])}°</span></p>`;
        forecastList.appendChild(card);
    });
}

function getCondition(code, isDay) {
    const conditions = {
        0: [isDay ? '☀' : '☾', 'Clear sky'], 1: [isDay ? '☀' : '☾', 'Mostly clear'],
        2: ['⛅', 'Partly cloudy'], 3: ['☁', 'Overcast'], 45: ['〰', 'Foggy'], 48: ['〰', 'Rime fog'],
        51: ['☂', 'Light drizzle'], 53: ['☂', 'Drizzle'], 55: ['☂', 'Heavy drizzle'],
        61: ['🌦', 'Light rain'], 63: ['🌧', 'Rain'], 65: ['🌧', 'Heavy rain'],
        71: ['❄', 'Light snow'], 73: ['❄', 'Snow'], 75: ['❄', 'Heavy snow'],
        80: ['🌦', 'Rain showers'], 81: ['🌧', 'Rain showers'], 82: ['🌧', 'Heavy showers'],
        95: ['⛈', 'Thunderstorm'], 96: ['⛈', 'Storm with hail'], 99: ['⛈', 'Heavy hailstorm']
    };
    const [icon, label] = conditions[code] ?? ['◌', 'Unknown conditions'];
    return { icon, label };
}

function formatTime(value) {
    return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(value));
}

function formatDay(value) {
    return new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(new Date(`${value}T12:00:00`));
}

function setLoading(isLoading) {
    searchBtn.disabled = isLoading;
    searchBtn.innerHTML = isLoading ? 'Loading...' : '<span aria-hidden="true">⌕</span> Search';
}

function showError(message) {
    errorMsg.textContent = message;
    errorMsg.classList.remove('hidden');
    weatherInfo.classList.add('hidden');
}

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./service-worker.js').catch(() => {
            // The app remains fully usable online if registration is unavailable.
        });
    });
}
