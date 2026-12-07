// welcome.js: Part 4 (personalized welcome + weather using the Fetch API)

const TIME_ZONE = 'America/New_York';          // Eastern time
const WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=42.3314&longitude=-83.0458&current_weather=true'; // Detroit, MI
const WEATHER_REFRESH_MS = 10 * 60 * 1000;     // re-fetch weather every 10 minutes

let weatherDescription = 'unknown';             // updated by fetchWeather()

/* ---------- localStorage helpers (safe if storage is blocked) ---------- */
function getStored(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
function setStored(key, value) {
  try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
}

/* ---------- Date & time (12-hour clock, MM/DD/YYYY) ---------- */
function formatDateTime(dateObj) {
  const time = dateObj.toLocaleTimeString('en-US', {
    timeZone: TIME_ZONE, hour12: true,
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  });
  const date = dateObj.toLocaleDateString('en-US', {
    timeZone: TIME_ZONE, month: '2-digit', day: '2-digit', year: 'numeric'
  });
  return { time, date };
}

// Hour (0-23) in Eastern time, used to pick the greeting
function getEasternHour(dateObj) {
  const hour = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE, hour: 'numeric', hourCycle: 'h23'
  }).format(dateObj);
  return parseInt(hour, 10);
}

function getGreeting(hour) {
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';   // 12 PM - 6 PM
  return 'Good evening';                    // after 6 PM
}

/* ---------- Weather (Open-Meteo WMO codes) ---------- */
function mapWeatherCodeToDescription(code) {
  const weatherDescriptions = {
    0: 'clear sky',
    1: 'mainly clear',
    2: 'partly cloudy',
    3: 'overcast',
    45: 'fog',
    48: 'depositing rime fog',
    51: 'light drizzle',
    53: 'moderate drizzle',
    55: 'dense drizzle',
    56: 'light freezing drizzle',
    57: 'dense freezing drizzle',
    61: 'slight rain',
    63: 'moderate rain',
    65: 'heavy rain',
    66: 'light freezing rain',
    67: 'heavy freezing rain',
    71: 'slight snow fall',
    73: 'moderate snow fall',
    75: 'heavy snow fall',
    77: 'snow grains',
    80: 'slight rain showers',
    81: 'moderate rain showers',
    82: 'violent rain showers',
    85: 'slight snow showers',
    86: 'heavy snow showers',
    95: 'thunderstorm',
    96: 'thunderstorm with slight hail',
    99: 'thunderstorm with heavy hail'
  };
  return weatherDescriptions[code] || 'unknown';
}

async function fetchWeather() {
  try {
    const response = await fetch(WEATHER_URL);
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    weatherDescription = mapWeatherCodeToDescription(data.current_weather.weathercode);
  } catch (error) {
    console.error('Weather fetch failed:', error);
    weatherDescription = 'unknown';
  }
  updateWelcomeMessage();
}

/* ---------- Last visit ---------- */
// Read the PREVIOUS visit first, then overwrite it with "now".
let previousVisit = getStored('lastVisit');   // ISO string or null
setStored('lastVisit', new Date().toISOString());

function renderLastVisit() {
  const el = document.getElementById('lastVisit');
  if (!el) return;
  if (!previousVisit) { el.textContent = ''; return; }
  const { time, date } = formatDateTime(new Date(previousVisit));
  el.textContent = `Btw, you last visited on ${date} at ${time} EST.`;
}

/* ---------- Welcome message (runs every second) ---------- */
function updateWelcomeMessage() {
  const el = document.getElementById('welcomeMessage');
  if (!el) return;

  const now = new Date();
  const { time, date } = formatDateTime(now);
  const greeting = getGreeting(getEasternHour(now));
  const name = getStored('userName');
  const who = name ? ` ${name}` : '';

  el.textContent = `${greeting}${who}! It's ${time} EST on ${date}, and it's ${weatherDescription} right now.`;
}

/* ---------- Name form ---------- */
function setupNameForm() {
  const form = document.getElementById('nameForm');
  const input = document.getElementById('nameInput');
  if (!form || !input) return;

  const savedName = getStored('userName');
  if (savedName) input.value = savedName;

  form.addEventListener('submit', (event) => {
    event.preventDefault();                 // don't submit the traditional way
    const name = input.value.trim();
    if (name) {
      setStored('userName', name);
      updateWelcomeMessage();
    }
  });
}

/* ---------- Start everything ---------- */
document.addEventListener('DOMContentLoaded', () => {
  setupNameForm();
  renderLastVisit();
  updateWelcomeMessage();
  fetchWeather();
  setInterval(updateWelcomeMessage, 1000);          // update every second
  setInterval(fetchWeather, WEATHER_REFRESH_MS);    // refresh weather occasionally
});
