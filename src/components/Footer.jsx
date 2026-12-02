import { useTranslation } from 'react-i18next';

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer>
      <p>{t('footer.address')}</p>
      {/* Hard-coded text (not in the translation files): found by text search. */}
      <p>Open Monday to Saturday</p>
    </footer>
  );
}
