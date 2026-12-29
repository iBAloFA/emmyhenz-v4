'use strict';

async function weather(city) {
  const geo = await fetchJSON('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(city) + '&count=1&language=en&format=json', 12000);
  const place = geo && geo.results && geo.results[0];
  if (!place) return null;
  const fc = await fetchJSON('https://api.open-meteo.com/v1/forecast?latitude=' + place.latitude + '&longitude=' + place.longitude + '&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=auto', 12000);
  const cur = fc.current || {};
  const daily = fc.daily || {};
  return {
    name: place.name + (place.country_code ? ', ' + place.country_code : ''),
    temp: cur.temperature_2m,
    feels: cur.apparent_temperature,
    humidity: cur.relative_humidity_2m,
    wind: cur.wind_speed_10m,
    code: cur.weather_code,
    min: daily.temperature_2m_min && daily.temperature_2m_min[0],
    max: daily.temperature_2m_max && daily.temperature_2m_max[0]
  };
}

const WMO = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Rime fog', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 71: 'Snow', 73: 'Snow', 75: 'Heavy snow',
  80: 'Showers', 81: 'Showers', 82: 'Violent showers', 95: 'Thunderstorm', 96: 'Storm', 99: 'Storm'
};

async function translate(text, langPair) {
  const data = await fetchJSON('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text) + '&langpair=' + encodeURIComponent(langPair), 12000);
  const t = data && data.responseData && data.responseData.translatedText;
  if (t && data.responseStatus === 200 && !/^(MYMEMORY WARNING|INVALID|QUERY LENGTH)/i.test(t)) return t;
  return null;
}

async function ipLookup(target) {
  const data = await fetchJSON('https://api.ipapi.is/' + (target ? '?q=' + encodeURIComponent(target) : ''), 12000);
  if (!data || data.error) return null;
  return data;
}

function fetchJSON(url, ms) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms || 12000);
  return fetch(url, { signal: ctrl.signal })
    .then((r) => {
      clearTimeout(timer);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .catch((e) => {
      clearTimeout(timer);
      throw e;
    });
}

module.exports = { weather, WMO, translate, ipLookup, fetchJSON };
