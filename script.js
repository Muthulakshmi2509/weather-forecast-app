const form = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const message = document.getElementById("message");

function describe(code) {
  if (code === 0) return ["&#9728;&#65039;", "Clear sky"];
  if (code <= 3) return ["&#9925;", "Partly cloudy"];
  if (code <= 48) return ["&#127787;&#65039;", "Foggy"];
  if (code <= 57) return ["&#127782;&#65039;", "Drizzle"];
  if (code <= 67) return ["&#127783;&#65039;", "Rain"];
  if (code <= 77) return ["&#10052;&#65039;", "Snow"];
  if (code <= 82) return ["&#127782;&#65039;", "Rain showers"];
  if (code <= 86) return ["&#10052;&#65039;", "Snow showers"];
  return ["&#9889;", "Thunderstorm"];
}

function showCurrent(name, country, c) {
  const [icon, text] = describe(c.weather_code);
  const updatedTime = c.time ? c.time.replace("T", " ") : "";

  document.getElementById("place").textContent = `${name}, ${country}`;
  document.getElementById("icon").innerHTML = icon;
  document.getElementById("temp").textContent = `${Math.round(c.temperature_2m)}\u00B0C`;
  document.getElementById("desc").textContent = text;
  document.getElementById("extra").textContent =
    `Humidity: ${c.relative_humidity_2m}% \u2022 Wind: ${c.wind_speed_10m} km/h` +
    (updatedTime ? ` \u2022 Updated: ${updatedTime}` : "");
  document.getElementById("current").hidden = false;
}

function showForecast(d) {
  const box = document.getElementById("forecast");
  box.innerHTML = "";
  for (let i = 0; i <= 5; i++) {
    const [icon] = describe(d.weather_code[i]);
    const label =
      i === 0
        ? "Today"
        : new Date(d.time[i] + "T00:00:00").toLocaleDateString("en-US", {
            weekday: "short"
          });
    const card = document.createElement("div");
    card.className = "day";
    card.innerHTML =
      `<b>${label}</b><span>${icon}</span><small>${Math.round(d.temperature_2m_max[i])}\u00B0/${Math.round(d.temperature_2m_min[i])}\u00B0</small>`;
    box.appendChild(card);
  }
}

async function getWeather(city) {
  if (!city) return;
  message.textContent = "Loading...";
  try {
    const geoUrl =
      "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" +
      encodeURIComponent(city);
    const geoRes = await fetch(geoUrl);
    if (!geoRes.ok) throw new Error("Geocoding request failed");
    const geo = await geoRes.json();

    if (!geo.results || geo.results.length === 0) {
      message.textContent = "City not found. Try another name.";
      return;
    }

    const { latitude, longitude, name, country } = geo.results[0];
    const url =
      "https://api.open-meteo.com/v1/forecast?latitude=" +
      latitude +
      "&longitude=" +
      longitude +
      "&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code" +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto";
    const weatherRes = await fetch(url);
    if (!weatherRes.ok) throw new Error("Weather request failed");
    const data = await weatherRes.json();

    showCurrent(name, country, data.current);
    showForecast(data.daily);
    message.textContent = "";
  } catch (err) {
    message.textContent = "Something went wrong. Check your internet and try again.";
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  getWeather(cityInput.value.trim());
});

getWeather("Chennai");