'use strict'

const searchBtn = document.querySelector('.search__button');
const cityInput = document.querySelector('.search__input');
const form = document.querySelector('.search__form');

const cityName = document.querySelector('.city__name');
const dateEl = document.querySelector('.date');
const temperature = document.querySelector('.temp');
const forecastDescription = document.querySelector('.description');
const humiditi = document.querySelector('.humiditi__text');
const windSpeed = document.querySelector('.wind__text');
const summaryImg = document.querySelector('.summary__img');
const precipitation = document.querySelector('.precipitation');
const cardDate = document.querySelector('.card__date');
const cardImg = document.querySelector('.card__img');
const cardTemp = document.querySelector('.card__temp');

const API = 'ebbed84e6b910eb8f3ec4620970b3718';

const sectionWeather = document.querySelector('.section__weather');
const sectionEmpty = document.querySelector('.section__empty');
const sectionNotFound = document.querySelector('.section__not-found');

function showSection(sectionToShow) {
  [sectionWeather, sectionEmpty, sectionNotFound].forEach(section => {
    section.classList.add('hidden');
  });
  sectionToShow.classList.remove('hidden');
}

async function getData(type, city) {

  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/${type}?q=${city}&units=metric&appid=${API}`
  );

  if (!response.ok) {
    throw new Error(`City not found (status: ${response.status})`);
  }

  const data = await response.json();

  if (type === 'forecast') {

    const dailyForecast = data.list.filter(item =>
      item.dt_txt.includes('12:00:00')
    );

    return dailyForecast;
  }

  return data;
}

function getWeatherIcon(description) {
  const desc = description.toLowerCase();

  if (desc.includes('clear')) return 'icons/synny.svg';

  if (desc.includes('few clouds')) return 'icons/Partly sunny.svg';
  if (desc.includes('scattered clouds')) return 'icons/Intermittent clouds.svg';
  if (desc.includes('broken clouds')) return 'icons/Mostly cloudy.svg';
  if (desc.includes('overcast')) return 'icons/Cloudy.svg';

  if (desc.includes('rain')) return 'icons/Rain.svg';
  if (desc.includes('drizzle')) return 'icons/Mostly cloudy-rain.svg';

  if (desc.includes('snow')) return 'icons/Snow.svg';
  if (desc.includes('sleet')) return 'icons/Sleet.svg';

  if (desc.includes('thunderstorm')) return 'icons/T-storms.svg';

  if (desc.includes('fog') || desc.includes('mist') || desc.includes('haze'))
    return 'icons/Fog.svg';

  if (desc.includes('wind'))
    return 'icons/Windy.svg';

  return 'icons/Dreary.svg';
}

async function updatePrecipitation(city) {
  try {
    const forecastData = await getData('forecast', city);

    const todayStr = new Date().toISOString().split('T')[0];

    const todayForecasts = forecastData.filter(f =>
      f.dt_txt.startsWith(todayStr)
    );

    const mainPrecipitation = precipitation;
    const secondaryPrecipitation = document.querySelector('.precipitation__text');

    if (todayForecasts.length) {
      const maxPop = Math.max(...todayForecasts.map(f => f.pop || 0));

      const displayText = maxPop > 0 ? `${Math.round(maxPop * 100)}%` : 'No precipitation';

      if (mainPrecipitation) mainPrecipitation.textContent = displayText;
      if (secondaryPrecipitation) secondaryPrecipitation.textContent = displayText;
    } else {
      if (mainPrecipitation) mainPrecipitation.textContent = 'No data';
      if (secondaryPrecipitation) secondaryPrecipitation.textContent = 'No data';
    }

  } catch (error) {
    console.error('Error fetching precipitation:', error);

    if (precipitation) precipitation.textContent = 'No data';

    const secondaryPrecipitation = document.querySelector('.precipitation__text');
    
    if (secondaryPrecipitation) secondaryPrecipitation.textContent = 'No data';
  }
}

async function updateForecast(city) {
  try {

    const weatherData = await getData('weather', city);
    const forecastData = await getData('forecast', city);

    const {
      name,
      main: { temp, humidity },
      weather: [{ description }],
      wind: { speed }
    } = weatherData;

    cityName.textContent = name;
    temperature.textContent = `${Math.round(temp)}°C`;
    forecastDescription.textContent = description;
    humiditi.textContent = `${humidity}%`;
    windSpeed.textContent = `${speed} m/s`;
    summaryImg.src = getWeatherIcon(description);
    await updatePrecipitation(city);

    const now = new Date();

    dateEl.textContent = now.toLocaleDateString('en-US', {
      weekday: 'short',
      day: '2-digit',
      month: 'short'
    });

    const cards = document.querySelectorAll('.forecast__card');

    forecastData
      .slice(0, cards.length)
      .forEach((day, index) => {

        const card = cards[index];

        const cardDate = card.querySelector('.card__date');
        const cardImg = card.querySelector('.card__img');
        const cardTemp = card.querySelector('.card__temp');

        const date = new Date(day.dt_txt);

        cardDate.textContent = date.toLocaleDateString('en-US', {
          day: '2-digit',
          month: 'short'
        });

        cardTemp.textContent = `${Math.round(day.main.temp)}°C`;

        cardImg.src = getWeatherIcon(day.weather[0].description);

      });

    showSection(sectionWeather);

  } catch (error) {

    console.error(error.message);
    showSection(sectionNotFound);

  }
}

searchBtn.addEventListener('click', (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (city) {
    updateForecast(city);
    cityInput.value = '';
  }
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (city) {
    updateForecast(city);
    cityInput.value = '';
  }
});