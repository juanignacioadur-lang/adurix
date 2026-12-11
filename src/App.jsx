import { useEffect, useState } from 'react';
import { CONTENT, LANGS } from './content/site.js';
import { Contact } from './components/Contact.jsx';
import { Faq } from './components/Faq.jsx';
import { FloatingCta } from './components/FloatingCta.jsx';
import { Footer } from './components/Footer.jsx';
import { Header } from './components/Header.jsx';
import { Hero } from './components/Hero.jsx';
import { Instagram } from './components/Instagram.jsx';
import { Marquee } from './components/Marquee.jsx';
import { Orders } from './components/Orders.jsx';
import { Process } from './components/Process.jsx';
import { Reviews } from './components/Reviews.jsx';
import { Services } from './components/Services.jsx';
import { Studio } from './components/Studio.jsx';
import { Work } from './components/Work.jsx';

const STORAGE_KEY = 'adurix:lang';

// ?lang=en wins, then the visitor's last choice, then the browser language.
function preferredLang() {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (LANGS.includes(fromUrl)) return fromUrl;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (LANGS.includes(saved)) return saved;
  } catch {
    // storage unavailable (private mode): fall through to the browser language
  }
  const prefs = navigator.languages?.length ? navigator.languages : [navigator.language || 'es'];
  return prefs.some((l) => l.toLowerCase().startsWith('es')) ? 'es' : 'en';
}

export default function App() {
  // The page is prerendered in Spanish; other languages take over right after loading.
  const [lang, setLang] = useState('es');
  const t = CONTENT[lang];

  useEffect(() => {
    const id = setTimeout(() => setLang(preferredLang()), 0);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description);
  }, [lang, t]);

  const chooseLang = (code) => {
    setLang(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch {
      // ignore: the choice just won't persist
    }
  };

  return (
    <>
      <Header t={t} lang={lang} setLang={chooseLang} />
      <main id="main">
        <Hero t={t} lang={lang} />
        <Marquee t={t} />
        <Work t={t} />
        <div className="bg-paper">
          <Orders t={t} />
        </div>
        <Services t={t} />
        <Process t={t} />
        <Reviews t={t} />
        <div className="bg-paper">
          <Instagram t={t} />
        </div>
        <Studio t={t} />
        <Faq t={t} />
        <div className="bg-paper">
          <Contact t={t} />
        </div>
      </main>
      <Footer t={t} />
      <FloatingCta t={t} />
    </>
  );
}
