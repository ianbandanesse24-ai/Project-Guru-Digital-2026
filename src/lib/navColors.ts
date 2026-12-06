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

export const NAV_COLOR_STYLES: Record<NavColorKey, NavColorStyle> = {
  blue: {
    active: 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border border-blue-500 shadow-md shadow-blue-500/25',
    idle: 'bg-blue-50/80 text-blue-900 border border-blue-200/80 shadow-2xs',
    hover: 'hover:bg-blue-100/90 hover:border-blue-300 hover:shadow-md hover:shadow-blue-500/15',
    iconActive: 'bg-white/20 text-white border-white/30',
    iconIdle: 'bg-white text-blue-600 border-blue-200 shadow-2xs',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    badgeIdle: 'bg-blue-100 text-blue-700 border border-blue-200',
    dropdownActive: 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm',
    dropdownIdle: 'bg-blue-50/40 text-slate-800 hover:bg-blue-100/80 hover:text-blue-950 border border-transparent hover:border-blue-200',
  },
  sky: {
    active: 'bg-gradient-to-r from-sky-500 to-blue-600 text-white border border-sky-400 shadow-md shadow-sky-500/25',
    idle: 'bg-sky-50/80 text-sky-900 border border-sky-200/80 shadow-2xs',
    hover: 'hover:bg-sky-100/90 hover:border-sky-300 hover:shadow-md hover:shadow-sky-500/15',
    iconActive: 'bg-white/20 text-white border-white/30',
    iconIdle: 'bg-white text-sky-600 border-sky-200 shadow-2xs',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    badgeIdle: 'bg-sky-100 text-sky-700 border border-sky-200',
    dropdownActive: 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-sm',
    dropdownIdle: 'bg-sky-50/40 text-slate-800 hover:bg-sky-100/80 hover:text-sky-950 border border-transparent hover:border-sky-200',
  },
  emerald: {
    active: 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border border-emerald-500 shadow-md shadow-emerald-500/25',
    idle: 'bg-emerald-50/80 text-emerald-900 border border-emerald-200/80 shadow-2xs',
    hover: 'hover:bg-emerald-100/90 hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-500/15',
    iconActive: 'bg-white/20 text-white border-white/30',
    iconIdle: 'bg-white text-emerald-600 border-emerald-200 shadow-2xs',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    badgeIdle: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
    dropdownActive: 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm',
    dropdownIdle: 'bg-emerald-50/40 text-slate-800 hover:bg-emerald-100/80 hover:text-emerald-950 border border-transparent hover:border-emerald-200',
  },
  violet: {
    active: 'bg-gradient-to-r from-violet-600 to-purple-600 text-white border border-violet-500 shadow-md shadow-violet-500/25',
    idle: 'bg-violet-50/80 text-violet-900 border border-violet-200/80 shadow-2xs',
    hover: 'hover:bg-violet-100/90 hover:border-violet-300 hover:shadow-md hover:shadow-violet-500/15',
    iconActive: 'bg-white/20 text-white border-white/30',
    iconIdle: 'bg-white text-violet-600 border-violet-200 shadow-2xs',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    badgeIdle: 'bg-violet-100 text-violet-700 border border-violet-200',
    dropdownActive: 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-sm',
    dropdownIdle: 'bg-violet-50/40 text-slate-800 hover:bg-violet-100/80 hover:text-violet-950 border border-transparent hover:border-violet-200',
  },
  amber: {
    active: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border border-amber-400 shadow-md shadow-amber-500/25',
    idle: 'bg-amber-50/80 text-amber-950 border border-amber-200/80 shadow-2xs',
    hover: 'hover:bg-amber-100/90 hover:border-amber-300 hover:shadow-md hover:shadow-amber-500/15',
    iconActive: 'bg-white/20 text-white border-white/30',
    iconIdle: 'bg-white text-amber-600 border-amber-200 shadow-2xs',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    badgeIdle: 'bg-amber-100 text-amber-800 border border-amber-200',
    dropdownActive: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm',
    dropdownIdle: 'bg-amber-50/40 text-slate-800 hover:bg-amber-100/80 hover:text-amber-950 border border-transparent hover:border-amber-200',
  },
  rose: {
    active: 'bg-gradient-to-r from-rose-600 to-pink-600 text-white border border-rose-500 shadow-md shadow-rose-500/25',
    idle: 'bg-rose-50/80 text-rose-900 border border-rose-200/80 shadow-2xs',
    hover: 'hover:bg-rose-100/90 hover:border-rose-300 hover:shadow-md hover:shadow-rose-500/15',
    iconActive: 'bg-white/20 text-white border-white/30',
    iconIdle: 'bg-white text-rose-600 border-rose-200 shadow-2xs',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    badgeIdle: 'bg-rose-100 text-rose-700 border border-rose-200',
    dropdownActive: 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-sm',
    dropdownIdle: 'bg-rose-50/40 text-slate-800 hover:bg-rose-100/80 hover:text-rose-950 border border-transparent hover:border-rose-200',
  },
  indigo: {
    active: 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white border border-indigo-500 shadow-md shadow-indigo-500/25',
    idle: 'bg-indigo-50/80 text-indigo-900 border border-indigo-200/80 shadow-2xs',
    hover: 'hover:bg-indigo-100/90 hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/15',
    iconActive: 'bg-white/20 text-white border-white/30',
    iconIdle: 'bg-white text-indigo-600 border-indigo-200 shadow-2xs',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    badgeIdle: 'bg-indigo-100 text-indigo-700 border border-indigo-200',
    dropdownActive: 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-sm',
    dropdownIdle: 'bg-indigo-50/40 text-slate-800 hover:bg-indigo-100/80 hover:text-indigo-950 border border-transparent hover:border-indigo-200',
  },
  teal: {
    active: 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white border border-teal-500 shadow-md shadow-teal-500/25',
    idle: 'bg-teal-50/80 text-teal-900 border border-teal-200/80 shadow-2xs',
    hover: 'hover:bg-teal-100/90 hover:border-teal-300 hover:shadow-md hover:shadow-teal-500/15',
    iconActive: 'bg-white/20 text-white border-white/30',
    iconIdle: 'bg-white text-teal-600 border-teal-200 shadow-2xs',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    badgeIdle: 'bg-teal-100 text-teal-700 border border-teal-200',
    dropdownActive: 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-sm',
    dropdownIdle: 'bg-teal-50/40 text-slate-800 hover:bg-teal-100/80 hover:text-teal-950 border border-transparent hover:border-teal-200',
  },
  orange: {
    active: 'bg-gradient-to-r from-orange-500 to-amber-500 text-white border border-orange-400 shadow-md shadow-orange-500/25',
    idle: 'bg-orange-50/80 text-orange-950 border border-orange-200/80 shadow-2xs',
    hover: 'hover:bg-orange-100/90 hover:border-orange-300 hover:shadow-md hover:shadow-orange-500/15',
    iconActive: 'bg-white/20 text-white border-white/30',
    iconIdle: 'bg-white text-orange-600 border-orange-200 shadow-2xs',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    badgeIdle: 'bg-orange-100 text-orange-700 border border-orange-200',
    dropdownActive: 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm',
    dropdownIdle: 'bg-orange-50/40 text-slate-800 hover:bg-orange-100/80 hover:text-orange-950 border border-transparent hover:border-orange-200',
  },
  purple: {
    active: 'bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white border border-purple-500 shadow-md shadow-purple-500/25',
    idle: 'bg-purple-50/80 text-purple-900 border border-purple-200/80 shadow-2xs',
    hover: 'hover:bg-purple-100/90 hover:border-purple-300 hover:shadow-md hover:shadow-purple-500/15',
    iconActive: 'bg-white/20 text-white border-white/30',
    iconIdle: 'bg-white text-purple-600 border-purple-200 shadow-2xs',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    badgeIdle: 'bg-purple-100 text-purple-700 border border-purple-200',
    dropdownActive: 'bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-sm',
    dropdownIdle: 'bg-purple-50/40 text-slate-800 hover:bg-purple-100/80 hover:text-purple-950 border border-transparent hover:border-purple-200',
  },
  cyan: {
    active: 'bg-gradient-to-r from-cyan-600 to-sky-600 text-white border border-cyan-500 shadow-md shadow-cyan-500/25',
    idle: 'bg-cyan-50/80 text-cyan-950 border border-cyan-200/80 shadow-2xs',
    hover: 'hover:bg-cyan-100/90 hover:border-cyan-300 hover:shadow-md hover:shadow-cyan-500/15',
    iconActive: 'bg-white/20 text-white border-white/30',
    iconIdle: 'bg-white text-cyan-600 border-cyan-200 shadow-2xs',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    badgeIdle: 'bg-cyan-100 text-cyan-700 border border-cyan-200',
    dropdownActive: 'bg-gradient-to-r from-cyan-600 to-sky-600 text-white shadow-sm',
    dropdownIdle: 'bg-cyan-50/40 text-slate-800 hover:bg-cyan-100/80 hover:text-cyan-950 border border-transparent hover:border-cyan-200',
  },
  green: {
    active: 'bg-gradient-to-r from-green-600 to-emerald-600 text-white border border-green-500 shadow-md shadow-green-500/25',
    idle: 'bg-green-50/80 text-green-900 border border-green-200/80 shadow-2xs',
    hover: 'hover:bg-green-100/90 hover:border-green-300 hover:shadow-md hover:shadow-green-500/15',
    iconActive: 'bg-white/20 text-white border-white/30',
    iconIdle: 'bg-white text-green-600 border-green-200 shadow-2xs',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    badgeIdle: 'bg-green-100 text-green-700 border border-green-200',
    dropdownActive: 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-sm',
    dropdownIdle: 'bg-green-50/40 text-slate-800 hover:bg-green-100/80 hover:text-green-950 border border-transparent hover:border-green-200',
  },
  fuchsia: {
    active: 'bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white border border-fuchsia-500 shadow-md shadow-fuchsia-500/25',
    idle: 'bg-fuchsia-50/80 text-fuchsia-950 border border-fuchsia-200/80 shadow-2xs',
    hover: 'hover:bg-fuchsia-100/90 hover:border-fuchsia-300 hover:shadow-md hover:shadow-fuchsia-500/15',
    iconActive: 'bg-white/20 text-white border-white/30',
    iconIdle: 'bg-white text-fuchsia-600 border-fuchsia-200 shadow-2xs',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    badgeIdle: 'bg-fuchsia-100 text-fuchsia-700 border border-fuchsia-200',
    dropdownActive: 'bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white shadow-sm',
    dropdownIdle: 'bg-fuchsia-50/40 text-slate-800 hover:bg-fuchsia-100/80 hover:text-fuchsia-950 border border-transparent hover:border-fuchsia-200',
  },
  pink: {
    active: 'bg-gradient-to-r from-pink-600 to-rose-600 text-white border border-pink-500 shadow-md shadow-pink-500/25',
    idle: 'bg-pink-50/80 text-pink-950 border border-pink-200/80 shadow-2xs',
    hover: 'hover:bg-pink-100/90 hover:border-pink-300 hover:shadow-md hover:shadow-pink-500/15',
    iconActive: 'bg-white/20 text-white border-white/30',
    iconIdle: 'bg-white text-pink-600 border-pink-200 shadow-2xs',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    badgeIdle: 'bg-pink-100 text-pink-700 border border-pink-200',
    dropdownActive: 'bg-gradient-to-r from-pink-600 to-rose-600 text-white shadow-sm',
    dropdownIdle: 'bg-pink-50/40 text-slate-800 hover:bg-pink-100/80 hover:text-pink-950 border border-transparent hover:border-pink-200',
  },
};
