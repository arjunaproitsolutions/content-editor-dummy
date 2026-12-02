import { useTranslation } from 'react-i18next';

export default function About() {
  const { t } = useTranslation();
  return (
    <main>
      {/* Same text as the "About us" menu link: decided by i18n key. */}
      <h2>{t('about.title')}</h2>
      <p>{t('about.body')}</p>
      <p className="cta">Call us today for custom cakes.</p>
    </main>
  );
}
