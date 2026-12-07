export type NavColorKey =
  | 'blue'
  | 'sky'
  | 'emerald'
  | 'violet'
  | 'amber'
  | 'rose'
  | 'indigo'
  | 'teal'
  | 'orange'
  | 'purple'
  | 'cyan'
  | 'green'
  | 'fuchsia'
  | 'pink';

export interface NavColorStyle {
  active: string;
  idle: string;
  hover: string;
  iconActive: string;
  iconIdle: string;
  badgeActive: string;
  badgeIdle: string;
  dropdownActive: string;
  dropdownIdle: string;
}

/**
 * Modern SaaS Unified Navigation & Module Surface Tokens
 * Follows 60-30-10 color discipline: clean neutral structural surfaces with restrained semantic icon tints
 * and a high-contrast primary active state.
 */
const makeModernNavStyle = (iconAccentClass: string): NavColorStyle => ({
  active:
    'bg-blue-600 text-white border border-blue-600 shadow-xs dark:bg-blue-500 dark:border-blue-500',
  idle:
    'bg-transparent text-slate-700 dark:text-slate-300 border border-transparent',
  hover:
    'hover:bg-slate-100/90 hover:text-slate-900 dark:hover:bg-slate-800/80 dark:hover:text-slate-100',
  iconActive: 'bg-white/15 text-white border-white/20',
  iconIdle: `bg-slate-100/80 dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700/80 ${iconAccentClass}`,
  badgeActive: 'bg-white/20 text-white border border-white/20',
  badgeIdle: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700',
  dropdownActive: 'bg-blue-600 text-white shadow-xs',
  dropdownIdle:
    'bg-transparent text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-white border border-transparent',
});

export const NAV_COLOR_STYLES: Record<NavColorKey, NavColorStyle> = {
  blue: makeModernNavStyle('text-blue-600 dark:text-blue-400'),
  sky: makeModernNavStyle('text-sky-600 dark:text-sky-400'),
  emerald: makeModernNavStyle('text-emerald-600 dark:text-emerald-400'),
  violet: makeModernNavStyle('text-violet-600 dark:text-violet-400'),
  amber: makeModernNavStyle('text-amber-600 dark:text-amber-400'),
  rose: makeModernNavStyle('text-rose-600 dark:text-rose-400'),
  indigo: makeModernNavStyle('text-indigo-600 dark:text-indigo-400'),
  teal: makeModernNavStyle('text-teal-600 dark:text-teal-400'),
  orange: makeModernNavStyle('text-orange-600 dark:text-orange-400'),
  purple: makeModernNavStyle('text-purple-600 dark:text-purple-400'),
  cyan: makeModernNavStyle('text-cyan-600 dark:text-cyan-400'),
  green: makeModernNavStyle('text-emerald-600 dark:text-emerald-400'),
  fuchsia: makeModernNavStyle('text-fuchsia-600 dark:text-fuchsia-400'),
  pink: makeModernNavStyle('text-pink-600 dark:text-pink-400'),
};
