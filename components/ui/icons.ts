import type { LucideIcon } from 'lucide-react';
import {
  Clapperboard,
  Shield,
  Layers,
  Scissors,
  Smartphone,
  Gauge,
  Sparkles,
  Camera,
  Target,
  Zap,
} from 'lucide-react';

/**
 * Icon allow-list for CMS-driven content.
 * Keeping an explicit map means no dynamic imports and a tiny bundle.
 */
const FEATURE_ICONS: Record<string, LucideIcon> = {
  clapperboard: Clapperboard,
  shield: Shield,
  layers: Layers,
  scissors: Scissors,
  smartphone: Smartphone,
  gauge: Gauge,
  sparkles: Sparkles,
  camera: Camera,
  target: Target,
  zap: Zap,
};

export function featureIcon(name: string | null | undefined): LucideIcon {
  if (!name) return Sparkles;
  return FEATURE_ICONS[name.trim().toLowerCase()] ?? Sparkles;
}

export type { LucideIcon };
