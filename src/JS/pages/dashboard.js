import bannerImg from '../../assets/banner-ville.png';
import footerMeteoImg from '../../assets/footer-meteo.jpg';

const ICON_BASE = 'https://cdn.jsdelivr.net/npm/lucide-static@latest/icons';
const QUICK_CITIES = ['Arles', 'Paris', 'Lyon', 'Bordeaux', 'Annecy', 'Nantes'];

function iconImg(name, className = 'ui-icon') {
  return `<img src="${ICON_BASE}/${name}.svg" alt="" aria-hidden="true" class="${className}" />`;
}

function getMeteoIconName(main = '') {
  const m = main.toLowerCase();
  if (m.includes('rain') || m.includes('drizzle')) return 'cloud-rain';
  if (m.includes('thunder')) return 'cloud-lightning';
  if (m.includes('snow')) return 'snowflake';
  if (m.includes('cloud')) return 'cloud-sun';
  return 'sun';
}

function getIconFromWmoCode(code) {
  if (code === 0) return 'sun';
  if (code >= 1 && code <= 3) return 'cloud-sun';
  if (code >= 45 && code <= 48) return 'cloud';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'cloud-rain';
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return 'snowflake';
  if (code >= 95) return 'cloud-lightning';
  return 'sun';
}

function getLabelFromWmoCode(code) {
  if (code === 0) return 'Ciel dégagé';
  if (code >= 1 && code <= 3) return 'Partiellement nuageux';
  if (code >= 45 && code <= 48) return 'Brouillard';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'Pluie / Averses';
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return 'Neige';
  if (code >= 95) return 'Orage';
  return 'Ensoleillé';
}

function formatDayLabel(dateStr, index) {
  if (index === 0) return "Aujourd'hui";
  if (index === 1) return 'Demain';
  const d = new Date(`${dateStr}T12:00:00`);
  const label = d.toLocaleDateString('fr-FR', { weekday: 'long' });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function formatAqiLabel(aqi) {
  const labels = {
    1: '1/5 · Très bon',
    2: '2/5 · Bon',
    3: '3/5 · Moyen',
    4: '4/5 · Médiocre',
    5: '5/5 · Mauvais'
  };
  return labels[aqi] || 'Non disponible';
}

export function renderDashboard(container, state, handlers = {}) {
  const {
    cityData,
    meteoData,
    cityPhoto,
    communeStats,
    airAndUV,
    forecast7Days,
    selectedDayIndex = 0,
    error,
    loading,
    isFavorite
  } = state;

  const activeCity = cityData?.city || cityData?.name || '';

  container.innerHTML = `
    <section class="hero-banner" style="background-image: url('${bannerImg}');">
      <div class="hero-glass-box">
        <h1>Bonjour, bienvenue sur maVille !</h1>
        <p>Découvrez les informations essentielles de votre ville et explorez les territoires français.</p>
        <div class="quick-cities-bar" aria-label="Accès rapide aux communes">
          ${QUICK_CITIES.map(
            (c) => `
              <button
                type="button"
                class="quick-city-chip ${activeCity.toLowerCase() === c.toLowerCase() ? 'active' : ''}"
                data-quick-city="${c}"
              >
                ${c}
              </button>
            `
          ).join('')}
        </div>
      </div>
    </section>

    ${
      error
        ? `<div class="status-banner error">${error}</div>`
        : loading || !cityData || !meteoData
        ? `<div class="status-banner">Chargement des informations de la ville et de la météo...</div>`
        : `
            ${renderSecondSection(cityData, meteoData, cityPhoto, communeStats, airAndUV, Boolean(isFavorite))}${renderThirdSection(forecast7Days || [], selectedDayIndex)}
          `
    }
  `;

  document.getElementById('toggleFavBtn')?.addEventListener('click', () => {
    if (cityData?.city) {
      handlers.onToggleFavorite?.(cityData.city);
    }
  });

  container.querySelectorAll('.quick-city-chip[data-quick-city]').forEach((chip) => {
    chip.addEventListener('click', () => {
      handlers.onSelectCity?.(chip.dataset.quickCity);
    });
  });

  container.querySelectorAll('.forecast-day-tile[data-day-idx]').forEach((tile) => {
    tile.addEventListener('click', () => {
      handlers.onSelectDay?.(Number(tile.dataset.dayIdx));
    });
  });
}

export function renderFooter(footerContainer, handlers = {}) {
  if (!footerContainer) return;

  footerContainer.innerHTML = `
    <div
      class="footer-full-banner"
      style="background-image: linear-gradient(90deg, rgba(9, 28, 32, 0.75) 0%, rgba(9, 28, 32, 0.48) 55%, rgba(9, 28, 32, 0.25) 100%), url('${footerMeteoImg}');"
    >
      <div class="footer-banner-content">
        <div class="footer-banner-left">
          <span class="footer-banner-icon" aria-hidden="true">
            ${iconImg('cloud-sun', 'footer-weather-svg')}
          </span>
          <div class="footer-banner-text">
            <h3 class="footer-banner-title">Suivez la météo en temps réel</h3>
            <p class="footer-banner-sub">Anticipez le temps qu'il fait dans chaque commune de France.</p>
          </div>
        </div>
        <button type="button" id="footerMeteoBtn" class="footer-banner-cta">
          <span>Voir les prévisions</span>
          ${iconImg('arrow-right', 'footer-cta-arrow')}
        </button>
      </div>
    </div>
  `;

  document.getElementById('footerMeteoBtn')?.addEventListener('click', () => {
    handlers.onNavigate?.('meteo');
  });
}

function renderSecondSection(
  cityData,
  meteoData,
  cityPhoto,
  communeStats,
  airAndUV,
  isFavorite
) {
  const cityName = cityData.city || cityData.name || 'Arles';
  const postcode = cityData.postcode || '';
  const context = cityData.context || 'France';
  const temp = Math.round(meteoData.main?.temp ?? 0);
  const desc = meteoData.weather?.[0]?.description || '';
  const mainCond = meteoData.weather?.[0]?.main || 'Clear';
  const humidity = meteoData.main?.humidity ?? 0;
  const windKmh = Math.round((meteoData.wind?.speed ?? 0) * 3.6);

  const pop = communeStats?.population;
  const surfaceKm2 = communeStats?.surface ? communeStats.surface / 100 : null;
  const density = pop && surfaceKm2 ? Math.round(pop / surfaceKm2) : null;

  const popText = pop ? `${pop.toLocaleString('fr-FR')} hab.` : 'Indisponible';
  const surfaceText = surfaceKm2
    ? `${surfaceKm2.toFixed(1).replace('.', ',')} km²`
    : 'Indisponible';
  const densityText = density
    ? `${density.toLocaleString('fr-FR')} hab./km²`
    : 'Indisponible';
  const airText = formatAqiLabel(airAndUV?.aqi);
  const uvText =
    airAndUV?.uv !== null && airAndUV?.uv !== undefined
      ? `UV ${Math.round(airAndUV.uv)}`
      : 'UV —';

  return `
    <section class="row-two-grid" aria-label="Informations de la ville et données clés">
      <article class="dash-card">
        <div class="city-card-header">
          <div class="city-title-wrap">
            ${iconImg('map-pin', 'city-pin-icon')}
            <div>
              <h2 class="city-name-heading">${cityName}</h2>
              <p class="city-meta">${postcode ? `${postcode} · ` : ''}${context}</p>
            </div>
          </div>

          <button
            type="button"
            id="toggleFavBtn"
            class="fav-heart-btn ${isFavorite ? 'active' : ''}"
            aria-label="Ajouter aux favoris"
            title="Ajouter aux favoris"
          >
            <svg class="heart-icon" viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </button>
        </div>

        <div class="city-meteo-body">
          <div class="city-visual-box">
            <img src="${cityPhoto}" alt="Lieu emblématique de ${cityName}" />
          </div>

          <div class="meteo-right-stack">
            <div class="meteo-main-box">
              ${iconImg(getMeteoIconName(mainCond), 'meteo-main-icon')}
              <div>
                <div class="meteo-temp-val">${temp}°C</div>
                <div class="meteo-cond-text">${desc}</div>
              </div>
            </div>

            <div class="meteo-mini-grid">
              <div class="meteo-mini-item">
                <div class="meteo-mini-top">
                  ${iconImg('droplets')}
                  <span>Humidité</span>
                </div>
                <div class="meteo-mini-value">${humidity}%</div>
              </div>
              <div class="meteo-mini-item">
                <div class="meteo-mini-top">
                  ${iconImg('wind')}
                  <span>Vent</span>
                </div>
                <div class="meteo-mini-value">${windKmh} km/h</div>
              </div>
              <div class="meteo-mini-item">
                <div class="meteo-mini-top">
                  ${iconImg('sun')}
                  <span>UV</span>
                </div>
                <div class="meteo-mini-value">${uvText}</div>
              </div>
            </div>
          </div>
        </div>
      </article>

      <article class="dash-card">
        <div class="card-top-title">
          <h2>
            ${iconImg('trending-up')}
            <span>Données clés</span>
          </h2>
        </div>

        <div class="kpi-grid">
          <div class="kpi-tile">
            <div class="kpi-head">
              ${iconImg('users')}
              <span>Population</span>
            </div>
            <strong class="kpi-value">${popText}</strong>
          </div>
          <div class="kpi-tile">
            <div class="kpi-head">
              ${iconImg('maximize-2')}
              <span>Superficie</span>
            </div>
            <strong class="kpi-value">${surfaceText}</strong>
          </div>
          <div class="kpi-tile">
            <div class="kpi-head">
              ${iconImg('wind')}
              <span>Qualité de l'air</span>
            </div>
            <strong class="kpi-value">${airText}</strong>
          </div>
          <div class="kpi-tile">
            <div class="kpi-head">
              ${iconImg('bar-chart-2')}
              <span>Densité</span>
            </div>
            <strong class="kpi-value">${densityText}</strong>
          </div>
        </div>
      </article>
    </section>
  `;
}

function renderThirdSection(forecast7Days, selectedDayIndex) {
  const safeIndex =
    selectedDayIndex >= 0 && selectedDayIndex < forecast7Days.length ? selectedDayIndex : 0;
  const activeDay = forecast7Days[safeIndex];

  const daysHtml = forecast7Days.length
    ? forecast7Days
        .map((day, idx) => {
          const minT = day.min !== undefined ? `${Math.round(day.min)}°` : '—';
          const maxT = day.max !== undefined ? `${Math.round(day.max)}°` : '—';
          const icName = getIconFromWmoCode(day.code);
          const isSelected = idx === safeIndex;

          return `
            <button
              type="button"
              class="forecast-day-tile ${isSelected ? 'today' : ''}"
              data-day-idx="${idx}"
              aria-pressed="${isSelected}"
            >
              <span class="forecast-day-name">${formatDayLabel(day.date, idx)}</span>
              ${iconImg(icName, 'forecast-day-icon')}
              <span class="forecast-temps">${minT} / ${maxT}</span>
            </button>
          `;
        })
        .join('')
    : `<div class="status-banner">Prévisions 7 jours indisponibles.</div>`;

  const detailHtml = activeDay
    ? `
      <div class="forecast-detail-bar">
        <span><strong>${formatDayLabel(activeDay.date, safeIndex)}</strong> · ${getLabelFromWmoCode(activeDay.code)}</span>
        <span>Min : <strong>${Math.round(activeDay.min)}°C</strong> · Max : <strong>${Math.round(activeDay.max)}°C</strong></span>
      </div>
    `
    : '';

  return `
    <section class="row-three-grid" aria-label="Prévisions météorologiques sur 7 jours">
      <article class="dash-card forecast-full-card">
        <div class="card-top-title">
          <h2>
            ${iconImg('calendar-days')}
            <span>Prévisions météorologiques – 7 jours</span>
          </h2>
        </div>

        <div class="forecast-7-row">
          ${daysHtml}
        </div>

        ${detailHtml}
      </article>
    </section>
  `;
}