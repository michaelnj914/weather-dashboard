# Weather Dashboard

A responsive weather dashboard that fetches real-time weather data from the OpenWeatherMap API using vanilla HTML, CSS, and JavaScript.

## Live Demo
[View Live Demo](https://michaelnj914.github.io/weather-dashboard)

## Features
- Search current weather by city name
- Detect and display weather for your current location using browser geolocation
- 5-day weather forecast
- Real-time data including temperature, humidity, wind speed, visibility, and pressure
- Weather condition icons mapped from OpenWeatherMap condition codes
- Error handling for invalid cities, network failures, and empty searches
- Remembers last searched city using localStorage
- Responsive design — works on desktop and mobile

## Tech Stack
- **Frontend:** HTML, CSS, JavaScript (Vanilla)
- **API:** OpenWeatherMap REST API
- **Hosting:** GitHub Pages

## How It Works

### API Data Flow
A search triggers two simultaneous `fetch()` calls using `Promise.all()` — one for current weather and one for the 5-day forecast. Both requests hit the OpenWeatherMap API with the city name and API key in the URL. The JSON responses are parsed and each piece of data is injected into the matching HTML element using `textContent` and `innerHTML`.

### Geolocation
Clicking the location button calls `navigator.geolocation.getCurrentPosition()` — a built-in browser API that returns the user's latitude and longitude. These coordinates are passed to OpenWeatherMap's coordinate-based endpoints instead of a city name.

### Forecast Filtering
OpenWeatherMap's forecast endpoint returns 40 data points — one every 3 hours for 5 days. The code filters these to only the 12:00:00 entries using `.filter()`, giving one representative reading per day for the 5-day forecast display.

### localStorage
The last successfully searched city is saved to `localStorage` using `localStorage.setItem('lastCity', city)`. When the page loads, it reads this value and automatically fetches and displays that city's weather without any user interaction.

### Error Handling
Three error states are handled:
- Empty search input — caught before any API call is made
- City not found — caught by checking `data.cod === 404` in the API response
- Network or unexpected failures — caught by a `try/catch` block around the fetch calls

## How to Run Locally
1. Clone this repo into your web server root folder
   (e.g. `UniServerZ/www/` or `htdocs/`)
2. Get a free API key from [openweathermap.org](https://openweathermap.org)
3. Open `script.js` and replace the API key:
```javascript
   const API_KEY = 'your_api_key_here';
```
4. Visit `http://localhost/WeatherDashboard/index.html`

## Project Structure
## Screenshots
Coming soon

## Author
Built by Michael Nworji — Solo Project — Fresh Grad, B.Sc. Computer Science
