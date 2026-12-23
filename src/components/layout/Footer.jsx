import { useApp } from '../../context/AppContext';

export default function Footer() {
  const { t } = useApp();

  return (
    <footer className="border-t border-slate-200 bg-white mt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 text-center">
        <p className="text-xs text-slate-500">{t('demoFooter')}</p>
      </div>
    </footer>
  );
}
