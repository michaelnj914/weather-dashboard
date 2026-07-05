// ── YOUR API KEY ──
const API_KEY = "904f2ba14b54a82408e38a1673b58b36";
const BASE_URL = "https://api.openweathermap.org/data/2.5";

// ── DISPLAY TODAY'S DATE IN THE HEADER ──
document.getElementById("headerDate").textContent =
  new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

// ── GRAB ALL THE ELEMENTS WE NEED ──
const searchInput = document.getElementById("searchInput");
const btnSearch = document.getElementById("btnSearch");
const btnLocation = document.getElementById("btnLocation");
const errorMessage = document.getElementById("errorMessage");
const weatherContent = document.getElementById("weatherContent");
const loadingState = document.getElementById("loadingState");
const emptyState = document.getElementById("emptyState");

// ── WEATHER ICON MAPPER ──
// OpenWeatherMap returns a condition code — we map it to an emoji
function getWeatherEmoji(code) {
  if (code >= 200 && code < 300) return "⛈"; // thunderstorm
  if (code >= 300 && code < 400) return "🌦"; // drizzle
  if (code >= 500 && code < 600) return "🌧"; // rain
  if (code >= 600 && code < 700) return "❄️"; // snow
  if (code >= 700 && code < 800) return "🌫"; // fog/mist
  if (code === 800) return "☀️"; // clear sky
  if (code === 801) return "🌤"; // few clouds
  if (code === 802) return "⛅"; // scattered clouds
  if (code >= 803) return "☁️"; // overcast
  return "🌡";
}

// ── SHOW / HIDE HELPERS ──
function showLoading() {
  emptyState.style.display = "none";
  weatherContent.style.display = "none";
  loadingState.style.display = "block";
  errorMessage.textContent = "";
}

function showWeather() {
  loadingState.style.display = "none";
  emptyState.style.display = "none";
  weatherContent.style.display = "block";
}

function showError(message) {
  loadingState.style.display = "none";
  weatherContent.style.display = "none";
  emptyState.style.display = "block";
  errorMessage.textContent = message;
}

// ── FETCH CURRENT WEATHER ──
async function fetchCurrentWeather(city) {
  const url = `${BASE_URL}/weather?q=${city}&appid=${API_KEY}&units=metric`;
  const response = await fetch(url);
  const data = await response.json();
  return data;
}

// ── FETCH 5 DAY FORECAST ──
async function fetchForecast(city) {
  const url = `${BASE_URL}/forecast?q=${city}&appid=${API_KEY}&units=metric`;
  const response = await fetch(url);
  const data = await response.json();
  return data;
}

// ── FETCH WEATHER BY COORDINATES (for geolocation) ──
async function fetchWeatherByCoords(lat, lon) {
  const url = `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
  const response = await fetch(url);
  const data = await response.json();
  return data;
}

async function fetchForecastByCoords(lat, lon) {
  const url = `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
  const response = await fetch(url);
  const data = await response.json();
  return data;
}

// ── DISPLAY CURRENT WEATHER ON THE PAGE ──
function displayCurrentWeather(data) {
  document.getElementById("cityName").textContent =
    data.name + ", " + data.sys.country;
  document.getElementById("weatherDesc").textContent =
    data.weather[0].description;
  document.getElementById("temperature").textContent =
    Math.round(data.main.temp) + "°C";
  document.getElementById("feelsLike").textContent =
    Math.round(data.main.feels_like) + "°C";
  document.getElementById("tempMin").textContent =
    Math.round(data.main.temp_min) + "°C";
  document.getElementById("tempMax").textContent =
    Math.round(data.main.temp_max) + "°C";
  document.getElementById("humidity").textContent = data.main.humidity;
  document.getElementById("windSpeed").textContent = Math.round(
    data.wind.speed * 3.6,
  ); // m/s to km/h
  document.getElementById("visibility").textContent = (
    data.visibility / 1000
  ).toFixed(1); // m to km
  document.getElementById("pressure").textContent = data.main.pressure + " hPa";
  document.getElementById("weatherIcon").textContent = getWeatherEmoji(
    data.weather[0].id,
  );
}

// ── DISPLAY 5 DAY FORECAST ──
function displayForecast(data) {
  const forecastGrid = document.getElementById("forecastGrid");

  // OpenWeatherMap's forecast returns data every 3 hours for 5 days
  // We only want one entry per day — we filter to get the midday reading (12:00:00)
  const dailyForecasts = data.list.filter((item) =>
    item.dt_txt.includes("12:00:00"),
  );

  let html = "";
  dailyForecasts.forEach((item) => {
    const date = new Date(item.dt_txt);
    const day = date.toLocaleDateString("en-US", { weekday: "short" }); // Mon, Tue, etc.
    const icon = getWeatherEmoji(item.weather[0].id);
    const hi = Math.round(item.main.temp_max);
    const lo = Math.round(item.main.temp_min);

    html += `
      <div class="forecast-card">
        <div class="forecast-day">${day}</div>
        <div class="forecast-icon">${icon}</div>
        <div class="forecast-hi">${hi}°</div>
        <div class="forecast-lo">${lo}°</div>
      </div>
    `;
  });

  forecastGrid.innerHTML = html;
}

// ── SAVE AND LOAD LAST SEARCHED CITY (localStorage) ──
function saveLastCity(city) {
  localStorage.setItem("lastCity", city);
}

function loadLastCity() {
  return localStorage.getItem("lastCity");
}

// ── MAIN SEARCH FUNCTION ──
async function searchWeather(city) {
  if (!city || city.trim() === "") {
    showError("Please enter a city name.");
    return;
  }

  showLoading(); // show loading state

  try {
    // fetch both current weather and forecast at the same time
    const [currentData, forecastData] = await Promise.all([
      fetchCurrentWeather(city),
      fetchForecast(city),
    ]);

    // check if the city was found
    if (currentData.cod === "404" || currentData.cod === 404) {
      showError("City not found. Please check the spelling and try again.");
      return;
    }

    // display the data
    displayCurrentWeather(currentData);
    displayForecast(forecastData);
    showWeather();

    // save to localStorage so it loads next time
    saveLastCity(city);
  } catch (error) {
    showError(
      "Something went wrong. Please check your internet connection and try again.",
    );
    console.error("Weather fetch error:", error);
  }
}

// ── GEOLOCATION — USE MY LOCATION BUTTON ──
btnLocation.addEventListener("click", function () {
  if (!navigator.geolocation) {
    showError("Geolocation is not supported by your browser.");
    return;
  }

  showLoading();

  navigator.geolocation.getCurrentPosition(
    async function (position) {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      try {
        const [currentData, forecastData] = await Promise.all([
          fetchWeatherByCoords(lat, lon),
          fetchForecastByCoords(lat, lon),
        ]);

        displayCurrentWeather(currentData);
        displayForecast(forecastData);
        showWeather();

        // save the city name returned by the API
        saveLastCity(currentData.name);
        searchInput.value = currentData.name;
      } catch (error) {
        showError("Could not get weather for your location.");
      }
    },
    function () {
      showError(
        "Location access denied. Please allow location access and try again.",
      );
    },
  );
});

// ── SEARCH BUTTON CLICK ──
btnSearch.addEventListener("click", function () {
  const city = searchInput.value.trim();
  searchWeather(city);
});

// ── PRESS ENTER TO SEARCH ──
searchInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    const city = searchInput.value.trim();
    searchWeather(city);
  }
});

// ── LOAD LAST SEARCHED CITY ON PAGE OPEN ──
const lastCity = loadLastCity();
if (lastCity) {
  searchInput.value = lastCity;
  searchWeather(lastCity);
}
