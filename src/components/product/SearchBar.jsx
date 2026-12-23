import { Search, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function SearchBar({ value, onChange, resultCount }) {
  const { t } = useApp();

  return (
    <div className="w-full">
      <div className="relative flex items-center">
        <Search className="w-5 h-5 text-slate-400 absolute left-3.5 pointer-events-none" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t('home.searchPlaceholder')}
          className="w-full h-12 pl-11 pr-11 rounded-2xl bg-white border border-slate-200 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 shadow-card focus:outline-none focus:ring-2 focus:ring-blue-600/25 focus:border-blue-600 transition-all"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label={t('home.searchClear')}
            className="absolute right-3 w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
      {value.trim() && (
        <p className="text-xs text-slate-500 mt-2 pl-1">
          {t('home.searchResultCount', { count: resultCount })}
        </p>
      )}
    </div>
  );
}
