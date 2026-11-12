// =========================================================================
// LOCAL OFFLINE LUCIDE ICON BUNDLE (Tree-shaken ESM)
// =========================================================================
import {
  createIcons,
  Minus,
  Square,
  X,
  Clock,
  Volume2,
  SlidersHorizontal,
  ChevronDown,
  Volume1,
  Play,
  VolumeX,
  Plus,
  Eye,
  Pause,
  Coffee,
  ThumbsUp,
  Key,
  PauseCircle,
  ChevronRight,
  Settings,
  Power,
  CloudSun,
  ChevronUp,
  Wifi,
  Battery,
  Bell,
  Info,
  Timer,
  Minimize2,
  FastForward,
  Sparkles,
  RotateCcw,
  Moon,
  LayoutGrid,
  Shield,
  CheckCircle,
  ShieldCheck,
  SkipForward,
  AlertTriangle,
} from 'lucide';

const icons = {
  Minus,
  Square,
  X,
  Clock,
  Volume2,
  SlidersHorizontal,
  ChevronDown,
  Volume1,
  Play,
  VolumeX,
  Plus,
  Eye,
  Pause,
  Coffee,
  ThumbsUp,
  Key,
  PauseCircle,
  ChevronRight,
  Settings,
  Power,
  CloudSun,
  ChevronUp,
  Wifi,
  Battery,
  Bell,
  Info,
  Timer,
  Minimize2,
  FastForward,
  Sparkles,
  RotateCcw,
  Moon,
  LayoutGrid,
  Shield,
  CheckCircle,
  ShieldCheck,
  SkipForward,
  AlertTriangle,
};

export function renderIcons(root = document) {
  if (!root || typeof root.querySelectorAll !== 'function') return;
  const nodes = Array.from(root.querySelectorAll('[data-lucide]'));
  const pending = nodes.filter((el) => {
    const name = el.getAttribute('data-lucide');
    if (!name) return false;
    return el.tagName.toLowerCase() !== 'svg' || el.getAttribute('data-lucide-rendered') !== name;
  });

  if (pending.length === 0) return;

  pending.forEach((el) => {
    const cls = el.getAttribute('class');
    if (cls) {
      el.setAttribute(
        'class',
        cls
          .split(/\s+/)
          .filter((c) => c && c !== 'lucide' && !c.startsWith('lucide-'))
          .join(' ')
      );
    }
    el.setAttribute('data-lucide-rendered', el.getAttribute('data-lucide'));
  });

  createIcons({ icons, root });
}

export function setLucideIcon(el, iconName) {
  if (!el || !iconName) return;
  const current = el.getAttribute('data-lucide');
  const rendered = el.getAttribute('data-lucide-rendered');
  if (el.tagName.toLowerCase() === 'svg' && current === iconName && rendered === iconName) {
    return;
  }
  el.setAttribute('data-lucide', iconName);
  el.removeAttribute('data-lucide-rendered');
  renderIcons(el.parentElement || document);
}

export function initLocalIcons() {
  window.lucide = { createIcons: (root = document) => renderIcons(root) };
  renderIcons(document);
}
