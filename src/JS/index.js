import '../styles/main.css';
import { CityAPI, meteoville } from './api';
import { Router } from './router';
import { renderFooter } from './pages/dashboard';

document.addEventListener('DOMContentLoaded', () => {
  const api = new CityAPI();
  const meteo = new meteoville();
  const pageContainer = document.getElementById('pageContainer');
  const footerContainer = document.getElementById('appFooter');
  const router = new Router(pageContainer);

  const input = document.getElementById('cityInput');
  const button = document.getElementById('searchBtn');

  const sidebar = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const closeSidebarBtn = document.getElementById('closeSidebarBtn');

  function openSidebar() {
    sidebar?.classList.add('open');
    sidebarOverlay?.classList.add('active');
    document.body.classList.add('menu-open');
  }

  function closeSidebar() {
    sidebar?.classList.remove('open');
    sidebarOverlay?.classList.remove('active');
    document.body.classList.remove('menu-open');
  }

  mobileMenuBtn?.addEventListener('click', openSidebar);
  closeSidebarBtn?.addEventListener('click', closeSidebar);
  sidebarOverlay?.addEventListener('click', closeSidebar);

  const favorites = new Set(JSON.parse(localStorage.getItem('maVille_favs') || '["Arles"]'));

  const appState = {
    cityData: null,
    cityPhoto: null,
    communeStats: null,
    airAndUV: null,
    forecast7Days: [],
    lat: null,
    lon: null,
    meteoData: null,
    error: null,
    loading: true,
    isFavorite: false
  };

  const pageHandlers = {
    onToggleFavorite: (cityName) => {
      if (!cityName) return;
      if (favorites.has(cityName)) {
        favorites.delete(cityName);
      } else {
        favorites.add(cityName);
      }
      localStorage.setItem('maVille_favs', JSON.stringify([...favorites]));
      appState.isFavorite = favorites.has(cityName);
      router.navigate(router.currentPage, appState, pageHandlers);
    },
    onNavigate: (pageKey) => {
      router.navigate(pageKey, appState, pageHandlers);
    }
  };

  renderFooter(footerContainer, pageHandlers);

  document.querySelectorAll('.menu-link').forEach((btn) => {
    btn.addEventListener('click', () => {
      router.navigate(btn.dataset.page, appState, pageHandlers);
      closeSidebar();
    });
  });

  async function chargerCoordonnees(lat, lon, fallbackProps = {}) {
    appState.loading = true;
    appState.error = null;
    router.navigate(router.currentPage, appState, pageHandlers);

    try {
      const [geoFeatures, meteoData, airAndUV, forecast7Days] = await Promise.all([
        api.reverseGeocode(lat, lon),
        meteo.getMeteo(lat, lon),
        meteo.getAirAndUV(lat, lon),
        meteo.getForecast7Days(lat, lon)
      ]);

      if (!meteoData) {
        appState.loading = false;
        appState.error = 'Impossible de récupérer les données météorologiques.';
        router.navigate(router.currentPage, appState, pageHandlers);
        return;
      }

      const props = geoFeatures?.[0]?.properties || {
        city: fallbackProps.city || meteoData.name || 'Arles',
        citycode: fallbackProps.citycode || '13004',
        postcode: fallbackProps.postcode || '13200',
        context: fallbackProps.context || "Provence-Alpes-Côte d'Azur"
      };

      const cityName = props.city || props.name || 'Arles';
      const [cityPhoto, communeStats] = await Promise.all([
        api.getCityPhoto(cityName),
        api.getCommuneStats(props.citycode)
      ]);

      appState.cityData = { ...props, city: cityName };
      appState.cityPhoto = cityPhoto;
      appState.communeStats = communeStats;
      appState.airAndUV = airAndUV;
      appState.forecast7Days = forecast7Days;
      appState.lat = lat;
      appState.lon = lon;
      appState.meteoData = meteoData;
      appState.isFavorite = favorites.has(cityName);
      appState.loading = false;

      router.navigate(router.currentPage, appState, pageHandlers);
    } catch (err) {
      console.error(err);
      appState.loading = false;
      appState.error = 'Erreur lors du chargement des informations.';
      router.navigate(router.currentPage, appState, pageHandlers);
    }
  }

  async function rechercherVille(nomVille) {
    const query = (nomVille ?? input.value).trim();
    if (!query) {
      appState.error = 'Veuillez entrer un nom de ville.';
      router.navigate(router.currentPage, appState, pageHandlers);
      return;
    }

    appState.loading = true;
    appState.error = null;
    router.navigate(router.currentPage, appState, pageHandlers);

    try {
      const features = await api.searchCity(query);
      if (!features || features.length === 0) {
        appState.loading = false;
        appState.error = `Aucune ville trouvée pour "${query}".`;
        router.navigate(router.currentPage, appState, pageHandlers);
        return;
      }

      const [lon, lat] = features[0].geometry.coordinates;
      await chargerCoordonnees(lat, lon, features[0].properties);
    } catch (err) {
      console.error(err);
      appState.loading = false;
      appState.error = 'Une erreur est survenue lors de la recherche.';
      router.navigate(router.currentPage, appState, pageHandlers);
    }
  }

  button.addEventListener('click', () => rechercherVille());
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') rechercherVille();
  });

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        chargerCoordonnees(pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        rechercherVille('Arles');
      },
      { timeout: 6000 }
    );
  } else {
    rechercherVille('Arles');
  }
});