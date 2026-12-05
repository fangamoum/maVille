const TITRES_PAGES = {
  explore: {
    titre: 'Explorer les villes',
    desc: 'Parcourez les communes françaises par région et département.'
  },
  meteo: {
    titre: 'Météo détaillée',
    desc: 'Consultez les conditions météorologiques complètes de la ville sélectionnée.'
  },
  carte: {
    titre: 'Carte interactive',
    desc: 'Visualisez la localisation géographique de la ville en France.'
  },
  demographie: {
    titre: 'Démographie',
    desc: 'Données de population et évolution démographique.'
  },
  environnement: {
    titre: 'Environnement',
    desc: 'Indicateurs écologiques, espaces verts et qualité de l’air.'
  },
  qualite: {
    titre: 'Qualité de vie',
    desc: 'Transports, santé, éducation et cadre de vie.'
  },
  comparateur: {
    titre: 'Comparateur de villes',
    desc: 'Comparez deux villes françaises côte à côte.'
  },
  favoris: {
    titre: 'Mes favoris',
    desc: 'Retrouvez vos villes enregistrées.'
  },
  parametres: {
    titre: 'Paramètres',
    desc: 'Préférences d’affichage et unités de mesure.'
  }
};

export function renderSubpage(container, pageKey, state) {
  const info = TITRES_PAGES[pageKey] || { titre: 'Page', desc: '' };
  const ville = state.cityData ? state.cityData.city : 'Arles';

  container.innerHTML = `
    <section class="temp-card">
      <h2 style="margin-bottom:0.4rem;">${info.titre} — ${ville}</h2>
      <p style="color:#5c707a;">${info.desc}</p>
    </section>
  `;
}