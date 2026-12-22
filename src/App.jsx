import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { SmoothScrollProvider } from './context/SmoothScrollContext';
import { ExperienceProvider, useExperience } from './context/ExperienceContext';
import ScrollProgress from './components/common/ScrollProgress';
import Header from './components/header/Header';
import Footer from './components/footer/Footer';
import HomePage from './pages/HomePage';
import LensGate from './components/lens/LensGate';
import Telemetry from './components/hud/Telemetry';
import ModeScrubber from './components/hud/ModeScrubber';

function Shell() {
  const { t } = useLanguage();
  const { lensOpen } = useExperience();

  return (
    <>
      <a className="skip-link" href="#main">
        {t.common.skip}
      </a>
      <ScrollProgress />
      <div className="page-rails" aria-hidden="true">
        <div className="page-rails__inner" />
      </div>
      <Header />
      <main id="main" className="site-main">
        <HomePage />
      </main>
      <Footer />

      {lensOpen ? <LensGate /> : null}
      <Telemetry />
      {lensOpen ? null : <ModeScrubber />}
    </>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <SmoothScrollProvider>
        <ExperienceProvider>
          <Shell />
        </ExperienceProvider>
      </SmoothScrollProvider>
    </LanguageProvider>
  );
}
