import {
  Camera,
  Clapperboard,
  Footprints,
  Home,
  Milk,
  ShoppingBag,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';

/** Icon allow-list for CMS-driven content. No dynamic imports. */
const ICONS: Record<string, LucideIcon> = {
  clapperboard: Clapperboard,
  camera: Camera,
  sparkles: Sparkles,
  shoe: Footprints,
  bag: ShoppingBag,
  bottle: Milk,
  home: Home,
};

export function icon(name: string | null | undefined): LucideIcon {
  return ICONS[(name ?? '').trim().toLowerCase()] ?? Sparkles;
}
