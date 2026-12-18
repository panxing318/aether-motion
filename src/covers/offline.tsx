import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LanguageProvider, languages, useI18n } from '../i18n';
import { MotionProvider } from '../components/ui/MotionProvider';
import { initialCover, readCover } from './core';
import { CoverStudio } from './CoverStudio';
import '../styles/global.css';

function Editor() {
  const [cover, update] = useState(() => readCover(location.hash) ?? initialCover);
  const { language, setLanguage, t } = useI18n();
  return (
    <MotionProvider>
      <header className="mast">
        <a
          className="brand"
          href="https://github.com/panxing318/aether-motion"
          target="_blank"
          rel="noreferrer"
        >
          Aether Motion
        </a>
        <div className="tools">
          <label>
            <select
              aria-label={t('language')}
              value={language}
              onChange={(e) => setLanguage(e.target.value as typeof language)}
            >
              {languages.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>
      <main>
        <CoverStudio p={cover} update={update} />
      </main>
    </MotionProvider>
  );
}
createRoot(document.getElementById('root')!).render(
  <LanguageProvider>
    <Editor />
  </LanguageProvider>,
);
