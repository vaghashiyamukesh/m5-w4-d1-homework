import React, { useState, useEffect } from 'react';
import countries from 'i18n-iso-countries';
import 'i18n-iso-countries/langs/en.json';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import './App.css';

countries.registerLocale(require('i18n-iso-countries/langs/en.json'));

function App() {
  const [apiData, setApiData] = useState(null);
  const [getState, setGetState] = useState('');
  const [state, setState] = useState('');
  const [error, setError] = useState('');

  const apiKey = process.env.REACT_APP_API_KEY;
  const apiURL = state
    ? `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(state)}&appid=${apiKey}`
    : null;

  useEffect(() => {
    if (!apiURL) {
      return;
    }

    const fetchWeather = async () => {
      if (!apiKey) {
        setError('API key missing. Set REACT_APP_API_KEY in .env');
        return;
      }

      setError('');
      try {
        const res = await fetch(apiURL);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to load weather');
        }
        setApiData(data);
      } catch (err) {
        setApiData(null);
        setError(err.message);
      }
    };

    fetchWeather();
  }, [apiURL, apiKey]);

  const inputHandler = (e) => {
    setGetState(e.target.value);
  };

  const submitHandler = (e) => {
    e.preventDefault();
    setState(getState.trim());
  };

  const kelvinToFahrenheit = (kelvin) => {
    if (kelvin == null) return '';
    return Math.round((kelvin - 273.15) * 1.8 + 32);
  };

  const countryName = apiData?.sys?.country
    ? countries.getName(apiData.sys.country, 'en', { select: 'official' })
    : '';

  return (
    <div className="App container py-5">
      <div className="card shadow-sm">
        <div className="card-body">
          <h1 className="card-title mb-4">
            <i className="fas fa-cloud-sun me-2" /> React Weather App
          </h1>

          <form className="mb-4" onSubmit={submitHandler}>
            <div className="mb-3">
              <label htmlFor="city" className="form-label">
                <i className="fas fa-map-marker-alt me-1" /> City
              </label>
              <input
                id="city"
                type="text"
                className="form-control"
                value={getState}
                onChange={inputHandler}
                placeholder="Enter city name"
              />
            </div>
            <button type="submit" className="btn btn-primary">
              <i className="fas fa-search me-2" /> Search Weather
            </button>
          </form>

          {error && <div className="alert alert-danger">{error}</div>}

          {apiData ? (
            <div className="weather-result border rounded p-3 bg-light">
              <div className="d-flex align-items-center mb-3">
                <img
                  src={`https://openweathermap.org/img/wn/${apiData.weather[0].icon}@2x.png`}
                  alt={apiData.weather[0].description}
                />
                <div>
                  <h2 className="mb-0">{Math.round(apiData.main.temp)}°C</h2>
                  <p className="mb-0">{kelvinToFahrenheit(apiData.main.temp + 273.15)}°F</p>
                </div>
              </div>

              <h3>
                <i className="fas fa-city me-2" /> {apiData.name}, {countryName || apiData.sys.country}
              </h3>
              <p>
                <strong>Status:</strong> {apiData.weather[0].main} ({apiData.weather[0].description})
              </p>

              <div className="row">
                <div className="col-md-6">
                  <div className="p-2 border rounded mb-2">
                    <strong>Low</strong>
                    <p>{Math.round(apiData.main.temp_min)}°C</p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-2 border rounded mb-2">
                    <strong>High</strong>
                    <p>{Math.round(apiData.main.temp_max)}°C</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-muted">Type a city and press search to get weather details.</p>
          )}

          <p className="mt-3 text-muted small">
            API key from <code>REACT_APP_API_KEY</code> (.env). Keep it private.
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
