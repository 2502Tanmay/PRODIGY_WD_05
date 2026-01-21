const API_KEY = "5515b3067a19e60401e059704b8946f1";
const WEATHER_API = "https://api.openweathermap.org/data/2.5/weather";
const GEO_API = "https://api.openweathermap.org/geo/1.0/direct";

const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const locationBtn = document.getElementById("locationBtn");
const loading = document.getElementById("loading");
const weatherDisplay = document.getElementById("weatherDisplay");
const error = document.getElementById("error");

const cityName = document.getElementById("cityName");
const date = document.getElementById("date");
const temp = document.getElementById("temp");
const description = document.getElementById("description");
const weatherIcon = document.getElementById("weatherIcon");
const windSpeed = document.getElementById("windSpeed");
const humidity = document.getElementById("humidity");
const feelsLike = document.getElementById("feelsLike");
const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");

searchBtn.onclick = searchWeather;
cityInput.onkeydown = e => e.key === "Enter" && searchWeather();
locationBtn.onclick = getCurrentLocation;

async function searchWeather() {
    const city = cityInput.value.trim();
    if (!city) return;

    loading.classList.remove("hidden");
    weatherDisplay.classList.add("hidden");
    error.classList.add("hidden");

    try {
        const geo = await fetch(`${GEO_API}?q=${city}&limit=1&appid=${API_KEY}`);
        const geoData = await geo.json();
        if (!geoData.length) throw "City not found";

        const { lat, lon } = geoData[0];
        const res = await fetch(`${WEATHER_API}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
        const data = await res.json();

        displayWeather(data);
    } catch {
        error.textContent = "City not found. Please try again.";
        error.classList.remove("hidden");
    } finally {
        loading.classList.add("hidden");
    }
}

function displayWeather(data) {
    error.classList.add("hidden");

    cityName.textContent = `${data.name}, ${data.sys.country}`;
    date.textContent = new Date().toDateString();
    temp.textContent = Math.round(data.main.temp);
    description.textContent = data.weather[0].description;
    weatherIcon.textContent = getIcon(data.weather[0].main);
    windSpeed.textContent = data.wind.speed + " m/s";
    humidity.textContent = data.main.humidity + "%";
    feelsLike.textContent = Math.round(data.main.feels_like) + "°C";
    sunrise.textContent = formatTime(data.sys.sunrise);
    sunset.textContent = formatTime(data.sys.sunset);

    weatherDisplay.classList.remove("hidden");
}

function getIcon(type) {
    return {
        Clear: "☀️",
        Clouds: "☁️",
        Rain: "🌧️",
        Snow: "❄️",
        Thunderstorm: "⛈️",
        Mist: "🌫️"
    }[type] || "🌤️";
}

function formatTime(t) {
    return new Date(t * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getCurrentLocation() {
    loading.classList.remove("hidden");
    error.classList.add("hidden");
    
    navigator.geolocation.getCurrentPosition(
        pos => {
            fetch(`${WEATHER_API}?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&appid=${API_KEY}&units=metric`)
                .then(res => res.json())
                .then(data => {
                    displayWeather(data);
                    loading.classList.add("hidden");
                })
                .catch(() => {
                    error.textContent = "Unable to fetch weather data.";
                    error.classList.remove("hidden");
                    loading.classList.add("hidden");
                });
        },
        () => {
            error.textContent = "Unable to get your location.";
            error.classList.remove("hidden");
            loading.classList.add("hidden");
        }
    );
}