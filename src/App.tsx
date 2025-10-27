import React, { useState, useEffect } from 'react';
import { ContactForm } from './components/ContactForm';
import './styles/global.css';
import { useTranslation } from 'react-i18next';

const App: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    const body = document.body;
    if (theme === 'dark') {
      body.classList.add('dark-theme');
    } else {
      body.classList.remove('dark-theme');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  return (
    <div className='app'>
      <header className='app__header'>
        <div className='container'>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1 className='app__title'>{t('appTitle')}</h1>
              <p className='app__subtitle'>{t('appSubtitle')}</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button onClick={() => i18n.changeLanguage('ja')}>日本語</button>
              <button onClick={() => i18n.changeLanguage('en')}>English</button>
              <button
                onClick={toggleTheme}
                className={`theme-toggle-simple ${theme}`}
                aria-label="テーマを切り替える"
              >
                <span className="toggle-thumb"></span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className='app-main'>
        <div className='container'>
          <ContactForm />
        </div>
      </main>

      <section className='features-section'>
        <div className='container'>
          <h2 className='features-section__title'>{t('featuresTitle')}</h2>
          <div className='features-grid'>
            <div className='feature-card'>
              <h3 className='feature-card__title'>🔍 {t('featureValidationTitle')}</h3>
              <p className='feature-card__description'>{t('featureValidationDesc')}</p>
            </div>
            <div className='feature-card'>
              <h3 className='feature-card__title'>♿ {t('featureA11yTitle')}</h3>
              <p className='feature-card__description'>{t('featureA11yDesc')}</p>
            </div>
            <div className='feature-card'>
              <h3 className='feature-card__title'>🔒 {t('featureTypesafeTitle')}</h3>
              <p className='feature-card__description'>{t('featureTypesafeDesc')}</p>
            </div>
            <div className='feature-card'>
              <h3 className='feature-card__title'>♻️ {t('featureReusableTitle')}</h3>
              <p className='feature-card__description'>{t('featureReusableDesc')}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default App;