import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      "nav.vendors": "Vendors",
      "nav.map": "Open the Map",
      "nav.login": "Vendor Login",
      "hero.title": "Street-side businesses.",
      "hero.subtitle": "Where they are now.",
      "hero.desc": "StreetSiders helps you find the vendors that move — food trucks, pop-ups, and street-side businesses — wherever they are today.",
      "cta.map": "Open the map",
      "cta.vendor": "I'm a vendor",
      "footer.about": "About",
      "footer.contact": "Contact",
      "footer.terms": "Terms",
      "footer.privacy": "Privacy",
      "footer.cookies": "Cookies",
      "map.nearMe": "Find StreetSiders Near Me",
      "map.locating": "Locating...",
      "map.permission": "Location access needed",
      "theme.light": "Light",
      "theme.dark": "Dark",
      "theme.system": "System",
      "dashboard.photos": "Photos",
      "dashboard.upload": "Upload Photos",
      "dashboard.uploadDesc": "Upload up to 10 photos of your business.",
      "cookie.message": "We use cookies to improve your experience.",
      "cookie.accept": "Accept",
      "status.open": "Open Now",
      "status.offline": "Offline"
    }
  },
  es: {
    translation: {
      "nav.vendors": "Vendedores",
      "nav.map": "Abrir el Mapa",
      "nav.login": "Acceso Vendedores",
      "hero.title": "Negocios callejeros.",
      "hero.subtitle": "Donde están ahora.",
      "hero.desc": "StreetSiders te ayuda a encontrar los vendedores que se mueven — camiones de comida, pop-ups y negocios callejeros — donde sea que estén hoy.",
      "cta.map": "Abrir el mapa",
      "cta.vendor": "Soy vendedor",
      "footer.about": "Acerca de",
      "footer.contact": "Contacto",
      "footer.terms": "Términos",
      "footer.privacy": "Privacidad",
      "footer.cookies": "Cookies",
      "map.nearMe": "Buscar StreetSiders Cerca de Mí",
      "map.locating": "Ubicando...",
      "map.permission": "Se necesita acceso a ubicación",
      "theme.light": "Claro",
      "theme.dark": "Oscuro",
      "theme.system": "Sistema",
      "dashboard.photos": "Fotos",
      "dashboard.upload": "Subir Fotos",
      "dashboard.uploadDesc": "Sube hasta 10 fotos de tu negocio.",
      "cookie.message": "Usamos cookies para mejorar tu experiencia.",
      "cookie.accept": "Aceptar",
      "status.open": "Abierto Ahora",
      "status.offline": "Desconectado"
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('streetsiders_lang') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
