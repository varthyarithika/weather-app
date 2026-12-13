# Weather App

A small, accessible weather app built with HTML, CSS, and JavaScript. Search for a city to view its current temperature, humidity, wind speed, and conditions.

## Features

- Search weather by city name
- Modern responsive dashboard with a condition icon and clear city overview
- Shows temperature, feels-like temperature, humidity, wind, visibility, pressure, sunrise, and sunset
- Includes a five-day forecast with daily high and low temperatures
- Installable as a Progressive Web App (PWA) on supported browsers
- Uses the free Open-Meteo weather and geocoding APIs; no API key is needed
- Handles empty searches, unknown cities, and network errors
- Works as a static web app in any modern browser

## Run locally

Download or clone this project, then open `index.html` in a modern browser.

For local development, you can also serve the folder with a static server, such as VS Code Live Server.

## Project structure

```text
index.html  # App layout
style.css   # App styles
script.js   # Weather lookup and display logic
```

## Data source

This project uses the [Open-Meteo Weather API](https://open-meteo.com/) and [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api).

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## License

This project is licensed under the [MIT License](LICENSE).
