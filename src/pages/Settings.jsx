import { motion } from 'framer-motion';
import { Globe } from 'lucide-react';
import { useLocale } from '../contexts/LocaleContext';
import './Settings.css';

function Settings() {
  const { locale, setLocale, t, locales } = useLocale();

  return (
    <motion.div className="page" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('settings')}</h1>
          <p className="page-subtitle">Manage your preferences</p>
        </div>
      </div>

      <div className="settings-container">
        <div className="settings-section">
          <div className="settings-section-header">
            <Globe size={20} />
            <h2 className="settings-section-title">{t('language')}</h2>
          </div>
          <div className="language-grid">
            {Object.entries(locales).map(([code, { name, flag }]) => (
              <button
                key={code}
                className={`language-option ${locale === code ? 'active' : ''}`}
                onClick={() => setLocale(code)}
              >
                <span className="language-flag">{flag}</span>
                <span className="language-name">{name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default Settings;
