import { Minus, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { MAX_QTY, MIN_QTY } from '../../constants/config';
import { parseStrictQty } from '../../utils/validators';

/**
 * Strictly validated integer quantity control (1..99).
 * Prevents invalid strings, negative values, decimals, and scientific notation.
 */
export default function QuantityControl({ value, onChange, size = 'md' }) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const commit = (raw) => {
    const parsed = parseStrictQty(raw);
    if (parsed !== null) {
      setDraft(String(parsed));
      if (parsed !== value) onChange(parsed);
    } else {
      setDraft(String(value));
    }
  };

  const handleDecrement = () => {
    if (value > MIN_QTY) onChange(value - 1);
  };

  const handleIncrement = () => {
    if (value < MAX_QTY) onChange(value + 1);
  };

  const handleInputChange = (e) => {
    const cleaned = e.target.value.replace(/\D/g, '').slice(0, 2);
    setDraft(cleaned);
    const parsed = parseStrictQty(cleaned);
    if (parsed !== null) {
      onChange(parsed);
    }
  };

  const btnSize = size === 'sm' ? 'w-7 h-7' : 'w-9 h-9';
  const inputSize = size === 'sm' ? 'w-10 h-7 text-xs' : 'w-12 h-9 text-sm';

  return (
    <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white overflow-hidden">
      <button
        type="button"
        onClick={handleDecrement}
        disabled={value <= MIN_QTY}
        className={`${btnSize} flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors`}
        aria-label="Decrease quantity"
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <input
        type="text"
        inputMode="numeric"
        value={draft}
        onChange={handleInputChange}
        onBlur={() => commit(draft)}
        aria-label="Quantity"
        className={`${inputSize} text-center font-semibold text-slate-900 tabular-nums border-x border-slate-200 focus:outline-none focus:bg-blue-50/50`}
      />
      <button
        type="button"
        onClick={handleIncrement}
        disabled={value >= MAX_QTY}
        className={`${btnSize} flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors`}
        aria-label="Increase quantity"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
