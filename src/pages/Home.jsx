import { Trans, useTranslation } from 'react-i18next';

export default function Home() {
  const { t } = useTranslation();
  return (
    <main>
      <h1>{t('home.title')}</h1>
      <p>{t('home.intro')}</p>
      <p>
        <Trans i18nKey="home.sourdough" components={{ 1: <strong /> }} />
      </p>
      <p>{t('home.greeting', { name: 'Ann' })}</p>
      {/* Hard-coded, and the same sentence is on the About page: decided by page. */}
      <p className="cta">Call us today for birthday cakes.</p>
    </main>
  );
}
