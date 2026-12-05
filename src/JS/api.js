const meteoapikey = 'b3a3ea78f66f086298c744fe01e00e40';

export class CityAPI {
  constructor() {
    this.baseURL = 'https://api-adresse.data.gouv.fr';
  }

  async searchCity(cityName) {
    try {
      const response = await fetch(
        `${this.baseURL}/search/?q=${encodeURIComponent(cityName)}&type=municipality`
      );
      if (!response.ok) {
        throw new Error('Erreur lors de la requete');
      }
      const data = await response.json();
      return data.features;
    } catch (error) {
      console.error(error);
      return [];
    }
  }

  async reverseGeocode(lat, lon) {
    try {
      const response = await fetch(
        `${this.baseURL}/reverse/?lon=${lon}&lat=${lat}&type=municipality`
      );
      if (!response.ok) {
        throw new Error('Erreur lors de la géolocalisation inverse');
      }
      const data = await response.json();
      return data.features || [];
    } catch (error) {
      console.error(error);
      return [];
    }
  }

  async getCityPhoto(cityName) {
    const fallbackUrl =
      'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80';

    try {
      const response = await fetch(
        `https://fr.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cityName)}`
      );
      if (!response.ok) return fallbackUrl;

      const data = await response.json();
      return data.originalimage?.source || data.thumbnail?.source || fallbackUrl;
    } catch (error) {
      console.error(error);
      return fallbackUrl;
    }
  }

  // Vraie population et superficie officielle (geo.api.gouv.fr)
  async getCommuneStats(citycode) {
    if (!citycode) return null;
    try {
      const response = await fetch(
        `https://geo.api.gouv.fr/communes/${encodeURIComponent(citycode)}?fields=nom,population,surface`
      );
      if (!response.ok) return null;
      return await response.json();
    } catch (error) {
      console.error(error);
      return null;
    }
  }
}

export class meteoville {
  constructor() {
    this.baseURL = 'https://api.openweathermap.org/data/2.5/weather';
    this.meteoapikey = meteoapikey;
  }

  async getMeteo(lat, lon) {
    try {
      const response = await fetch(
        `${this.baseURL}?lat=${lat}&lon=${lon}&appid=${this.meteoapikey}&units=metric&lang=fr`
      );
      if (!response.ok) {
        throw new Error('Erreur lors de la requete meteo');
      }
      return await response.json();
    } catch (error) {
      console.error(error);
      return null;
    }
  }

  // Vraie qualité de l'air (OpenWeatherMap) + vrai UV (Open-Meteo)
  async getAirAndUV(lat, lon) {
    try {
      const [airRes, uvRes] = await Promise.all([
        fetch(
          `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${this.meteoapikey}`
        ),
        fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=uv_index`
        )
      ]);

      const airData = airRes.ok ? await airRes.json() : null;
      const uvData = uvRes.ok ? await uvRes.json() : null;

      return {
        aqi: airData?.list?.[0]?.main?.aqi ?? null,
        pm25: airData?.list?.[0]?.components?.pm2_5 ?? null,
        uv: uvData?.current?.uv_index ?? null
      };
    } catch (error) {
      console.error(error);
      return { aqi: null, pm25: null, uv: null };
    }
  }

  // Prévisions 7 jours (Open-Meteo)
  async getForecast7Days(lat, lon) {
    try {
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_min,temperature_2m_max&timezone=auto`
      );
      if (!response.ok) return [];

      const data = await response.json();
      const times = data?.daily?.time || [];
      const mins = data?.daily?.temperature_2m_min || [];
      const maxs = data?.daily?.temperature_2m_max || [];
      const codes = data?.daily?.weather_code || [];

      return times.slice(0, 7).map((dateStr, idx) => ({
        date: dateStr,
        min: mins[idx],
        max: maxs[idx],
        code: codes[idx]
      }));
    } catch (error) {
      console.error(error);
      return [];
    }
  }
}