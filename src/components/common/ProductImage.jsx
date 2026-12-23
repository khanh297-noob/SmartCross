import { useState } from 'react';
import {
  Coffee,
  Fan,
  Footprints,
  Headphones,
  Keyboard,
  LampDesk,
  Package,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
} from 'lucide-react';

const ICON_MAP = {
  headphones: Headphones,
  keyboard: Keyboard,
  smartphone: Smartphone,
  cup: Coffee,
  shirt: Shirt,
  bag: ShoppingBag,
  fan: Fan,
  sparkles: Sparkles,
  lamp: LampDesk,
  footprints: Footprints,
};

/**
 * Product image with automatic styled fallback if external image fails or loads slowly.
 */
export default function ProductImage({
  src,
  alt,
  accent = 'from-slate-800 to-blue-700',
  iconName = 'package',
  className = 'w-full h-full object-cover',
  iconClassName = 'w-12 h-12 text-white/90',
}) {
  const [failed, setFailed] = useState(false);
  const Icon = ICON_MAP[iconName] || Package;

  if (!src || failed) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br ${accent} flex items-center justify-center`}
        role="img"
        aria-label={alt}
      >
        <Icon className={iconClassName} strokeWidth={1.6} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
