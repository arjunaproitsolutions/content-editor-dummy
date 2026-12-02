import { useTranslation } from 'react-i18next';
import { navigate } from '../App.jsx';

export default function Header() {
  const { t, i18n } = useTranslation();
  const link = (to, key) => (
    <a href={to} onClick={(e) => { e.preventDefault(); navigate(to); }}>{t(key)}</a>
  );
  return (
    <header>
      <nav>
        {link('/', 'nav.home')}
        {link('/about', 'nav.about')}
      </nav>
      <div className="lang">
        <button type="button" onClick={() => i18n.changeLanguage('en')}>EN</button>
        <button type="button" onClick={() => i18n.changeLanguage('fr')}>FR</button>
      </div>
    </header>
  );
}
