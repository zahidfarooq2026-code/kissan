import { Link } from 'react-router-dom';
import { Mountain } from 'lucide-react';

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-3" aria-label="KASSAN DRY FRUIT home">
      <span
        className={`flex h-10 w-10 items-center justify-center rounded ${light ? 'bg-saffron' : 'bg-forest'}`}
      >
        <Mountain className={`h-5 w-5 ${light ? 'text-forest' : 'text-saffron'}`} strokeWidth={2.2} />
      </span>
      <span className="leading-tight">
        <span className={`block font-display text-lg font-bold tracking-wide ${light ? 'text-ivory' : 'text-forest'}`}>
          KASSAN
        </span>
        <span className={`block text-[10px] uppercase tracking-[0.25em] ${light ? 'text-ivory/70' : 'text-olive'}`}>
          Dry Fruit
        </span>
      </span>
    </Link>
  );
}
