export type NavColorKey =
  | 'sky'
  | 'emerald'
  | 'violet'
  | 'amber'
  | 'rose'
  | 'indigo'
  | 'teal'
  | 'blue'
  | 'orange'
  | 'purple'
  | 'cyan'
  | 'green'
  | 'fuchsia'
  | 'pink';

export interface NavColorStyle {
  idle: string;
  hover: string;
  active: string;
  iconIdle: string;
  iconActive: string;
  badgeIdle: string;
  badgeActive: string;
  dropdownIdle: string;
  dropdownActive: string;
}

export const NAV_COLOR_STYLES: Record<NavColorKey, NavColorStyle> = {
  blue: {
    idle: 'bg-blue-50/90 border border-blue-200 border-b-2 border-b-blue-300 text-blue-950 shadow-2xs',
    hover: 'hover:bg-blue-100/95 hover:border-blue-400 hover:border-b-blue-500 hover:shadow-md hover:shadow-blue-500/20',
    active: 'bg-gradient-to-r from-blue-600 to-indigo-600 border border-blue-600 border-b-2 border-b-blue-800 text-white shadow-md shadow-blue-600/30',
    iconIdle: 'bg-blue-100 border-blue-300 text-blue-700 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600',
    iconActive: 'bg-white/20 border-white/30 text-white',
    badgeIdle: 'bg-blue-100 text-blue-800 border border-blue-300',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    dropdownIdle: 'bg-blue-50/70 border border-blue-200/80 text-blue-950 hover:bg-blue-100 hover:border-blue-400 hover:shadow-sm hover:shadow-blue-500/15',
    dropdownActive: 'bg-gradient-to-r from-blue-600 to-indigo-600 border border-blue-600 text-white shadow-sm shadow-blue-600/25',
  },
  sky: {
    idle: 'bg-sky-50/90 border border-sky-200 border-b-2 border-b-sky-300 text-sky-950 shadow-2xs',
    hover: 'hover:bg-sky-100/95 hover:border-sky-400 hover:border-b-sky-500 hover:shadow-md hover:shadow-sky-500/20',
    active: 'bg-gradient-to-r from-sky-600 to-blue-600 border border-sky-600 border-b-2 border-b-sky-800 text-white shadow-md shadow-sky-600/30',
    iconIdle: 'bg-sky-100 border-sky-300 text-sky-700 group-hover:bg-sky-600 group-hover:text-white group-hover:border-sky-600',
    iconActive: 'bg-white/20 border-white/30 text-white',
    badgeIdle: 'bg-sky-100 text-sky-800 border border-sky-300',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    dropdownIdle: 'bg-sky-50/70 border border-sky-200/80 text-sky-950 hover:bg-sky-100 hover:border-sky-400 hover:shadow-sm hover:shadow-sky-500/15',
    dropdownActive: 'bg-gradient-to-r from-sky-600 to-blue-600 border border-sky-600 text-white shadow-sm shadow-sky-600/25',
  },
  emerald: {
    idle: 'bg-emerald-50/90 border border-emerald-200 border-b-2 border-b-emerald-300 text-emerald-950 shadow-2xs',
    hover: 'hover:bg-emerald-100/95 hover:border-emerald-400 hover:border-b-emerald-500 hover:shadow-md hover:shadow-emerald-500/20',
    active: 'bg-gradient-to-r from-emerald-600 to-teal-600 border border-emerald-600 border-b-2 border-b-emerald-800 text-white shadow-md shadow-emerald-600/30',
    iconIdle: 'bg-emerald-100 border-emerald-300 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600',
    iconActive: 'bg-white/20 border-white/30 text-white',
    badgeIdle: 'bg-emerald-100 text-emerald-800 border border-emerald-300',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    dropdownIdle: 'bg-emerald-50/70 border border-emerald-200/80 text-emerald-950 hover:bg-emerald-100 hover:border-emerald-400 hover:shadow-sm hover:shadow-emerald-500/15',
    dropdownActive: 'bg-gradient-to-r from-emerald-600 to-teal-600 border border-emerald-600 text-white shadow-sm shadow-emerald-600/25',
  },
  violet: {
    idle: 'bg-violet-50/90 border border-violet-200 border-b-2 border-b-violet-300 text-violet-950 shadow-2xs',
    hover: 'hover:bg-violet-100/95 hover:border-violet-400 hover:border-b-violet-500 hover:shadow-md hover:shadow-violet-500/20',
    active: 'bg-gradient-to-r from-violet-600 to-purple-600 border border-violet-600 border-b-2 border-b-violet-800 text-white shadow-md shadow-violet-600/30',
    iconIdle: 'bg-violet-100 border-violet-300 text-violet-700 group-hover:bg-violet-600 group-hover:text-white group-hover:border-violet-600',
    iconActive: 'bg-white/20 border-white/30 text-white',
    badgeIdle: 'bg-violet-100 text-violet-800 border border-violet-300',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    dropdownIdle: 'bg-violet-50/70 border border-violet-200/80 text-violet-950 hover:bg-violet-100 hover:border-violet-400 hover:shadow-sm hover:shadow-violet-500/15',
    dropdownActive: 'bg-gradient-to-r from-violet-600 to-purple-600 border border-violet-600 text-white shadow-sm shadow-violet-600/25',
  },
  amber: {
    idle: 'bg-amber-50/90 border border-amber-200 border-b-2 border-b-amber-300 text-amber-950 shadow-2xs',
    hover: 'hover:bg-amber-100/95 hover:border-amber-400 hover:border-b-amber-500 hover:shadow-md hover:shadow-amber-500/20',
    active: 'bg-gradient-to-r from-amber-500 to-orange-500 border border-amber-600 border-b-2 border-b-amber-800 text-white shadow-md shadow-amber-500/30',
    iconIdle: 'bg-amber-100 border-amber-300 text-amber-700 group-hover:bg-amber-500 group-hover:text-white group-hover:border-amber-600',
    iconActive: 'bg-white/20 border-white/30 text-white',
    badgeIdle: 'bg-amber-100 text-amber-900 border border-amber-300',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    dropdownIdle: 'bg-amber-50/70 border border-amber-200/80 text-amber-950 hover:bg-amber-100 hover:border-amber-400 hover:shadow-sm hover:shadow-amber-500/15',
    dropdownActive: 'bg-gradient-to-r from-amber-500 to-orange-500 border border-amber-600 text-white shadow-sm shadow-amber-500/25',
  },
  rose: {
    idle: 'bg-rose-50/90 border border-rose-200 border-b-2 border-b-rose-300 text-rose-950 shadow-2xs',
    hover: 'hover:bg-rose-100/95 hover:border-rose-400 hover:border-b-rose-500 hover:shadow-md hover:shadow-rose-500/20',
    active: 'bg-gradient-to-r from-rose-600 to-pink-600 border border-rose-600 border-b-2 border-b-rose-800 text-white shadow-md shadow-rose-600/30',
    iconIdle: 'bg-rose-100 border-rose-300 text-rose-700 group-hover:bg-rose-600 group-hover:text-white group-hover:border-rose-600',
    iconActive: 'bg-white/20 border-white/30 text-white',
    badgeIdle: 'bg-rose-100 text-rose-800 border border-rose-300',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    dropdownIdle: 'bg-rose-50/70 border border-rose-200/80 text-rose-950 hover:bg-rose-100 hover:border-rose-400 hover:shadow-sm hover:shadow-rose-500/15',
    dropdownActive: 'bg-gradient-to-r from-rose-600 to-pink-600 border border-rose-600 text-white shadow-sm shadow-rose-600/25',
  },
  indigo: {
    idle: 'bg-indigo-50/90 border border-indigo-200 border-b-2 border-b-indigo-300 text-indigo-950 shadow-2xs',
    hover: 'hover:bg-indigo-100/95 hover:border-indigo-400 hover:border-b-indigo-500 hover:shadow-md hover:shadow-indigo-500/20',
    active: 'bg-gradient-to-r from-indigo-600 to-blue-600 border border-indigo-600 border-b-2 border-b-indigo-800 text-white shadow-md shadow-indigo-600/30',
    iconIdle: 'bg-indigo-100 border-indigo-300 text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600',
    iconActive: 'bg-white/20 border-white/30 text-white',
    badgeIdle: 'bg-indigo-100 text-indigo-800 border border-indigo-300',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    dropdownIdle: 'bg-indigo-50/70 border border-indigo-200/80 text-indigo-950 hover:bg-indigo-100 hover:border-indigo-400 hover:shadow-sm hover:shadow-indigo-500/15',
    dropdownActive: 'bg-gradient-to-r from-indigo-600 to-blue-600 border border-indigo-600 text-white shadow-sm shadow-indigo-600/25',
  },
  teal: {
    idle: 'bg-teal-50/90 border border-teal-200 border-b-2 border-b-teal-300 text-teal-950 shadow-2xs',
    hover: 'hover:bg-teal-100/95 hover:border-teal-400 hover:border-b-teal-500 hover:shadow-md hover:shadow-teal-500/20',
    active: 'bg-gradient-to-r from-teal-600 to-emerald-600 border border-teal-600 border-b-2 border-b-teal-800 text-white shadow-md shadow-teal-600/30',
    iconIdle: 'bg-teal-100 border-teal-300 text-teal-700 group-hover:bg-teal-600 group-hover:text-white group-hover:border-teal-600',
    iconActive: 'bg-white/20 border-white/30 text-white',
    badgeIdle: 'bg-teal-100 text-teal-800 border border-teal-300',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    dropdownIdle: 'bg-teal-50/70 border border-teal-200/80 text-teal-950 hover:bg-teal-100 hover:border-teal-400 hover:shadow-sm hover:shadow-teal-500/15',
    dropdownActive: 'bg-gradient-to-r from-teal-600 to-emerald-600 border border-teal-600 text-white shadow-sm shadow-teal-600/25',
  },
  orange: {
    idle: 'bg-orange-50/90 border border-orange-200 border-b-2 border-b-orange-300 text-orange-950 shadow-2xs',
    hover: 'hover:bg-orange-100/95 hover:border-orange-400 hover:border-b-orange-500 hover:shadow-md hover:shadow-orange-500/20',
    active: 'bg-gradient-to-r from-orange-600 to-amber-500 border border-orange-600 border-b-2 border-b-orange-800 text-white shadow-md shadow-orange-600/30',
    iconIdle: 'bg-orange-100 border-orange-300 text-orange-700 group-hover:bg-orange-600 group-hover:text-white group-hover:border-orange-600',
    iconActive: 'bg-white/20 border-white/30 text-white',
    badgeIdle: 'bg-orange-100 text-orange-800 border border-orange-300',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    dropdownIdle: 'bg-orange-50/70 border border-orange-200/80 text-orange-950 hover:bg-orange-100 hover:border-orange-400 hover:shadow-sm hover:shadow-orange-500/15',
    dropdownActive: 'bg-gradient-to-r from-orange-600 to-amber-500 border border-orange-600 text-white shadow-sm shadow-orange-600/25',
  },
  purple: {
    idle: 'bg-purple-50/90 border border-purple-200 border-b-2 border-b-purple-300 text-purple-950 shadow-2xs',
    hover: 'hover:bg-purple-100/95 hover:border-purple-400 hover:border-b-purple-500 hover:shadow-md hover:shadow-purple-500/20',
    active: 'bg-gradient-to-r from-purple-600 to-fuchsia-600 border border-purple-600 border-b-2 border-b-purple-800 text-white shadow-md shadow-purple-600/30',
    iconIdle: 'bg-purple-100 border-purple-300 text-purple-700 group-hover:bg-purple-600 group-hover:text-white group-hover:border-purple-600',
    iconActive: 'bg-white/20 border-white/30 text-white',
    badgeIdle: 'bg-purple-100 text-purple-800 border border-purple-300',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    dropdownIdle: 'bg-purple-50/70 border border-purple-200/80 text-purple-950 hover:bg-purple-100 hover:border-purple-400 hover:shadow-sm hover:shadow-purple-500/15',
    dropdownActive: 'bg-gradient-to-r from-purple-600 to-fuchsia-600 border border-purple-600 text-white shadow-sm shadow-purple-600/25',
  },
  cyan: {
    idle: 'bg-cyan-50/90 border border-cyan-200 border-b-2 border-b-cyan-300 text-cyan-950 shadow-2xs',
    hover: 'hover:bg-cyan-100/95 hover:border-cyan-400 hover:border-b-cyan-500 hover:shadow-md hover:shadow-cyan-500/20',
    active: 'bg-gradient-to-r from-cyan-600 to-sky-600 border border-cyan-600 border-b-2 border-b-cyan-800 text-white shadow-md shadow-cyan-600/30',
    iconIdle: 'bg-cyan-100 border-cyan-300 text-cyan-700 group-hover:bg-cyan-600 group-hover:text-white group-hover:border-cyan-600',
    iconActive: 'bg-white/20 border-white/30 text-white',
    badgeIdle: 'bg-cyan-100 text-cyan-800 border border-cyan-300',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    dropdownIdle: 'bg-cyan-50/70 border border-cyan-200/80 text-cyan-950 hover:bg-cyan-100 hover:border-cyan-400 hover:shadow-sm hover:shadow-cyan-500/15',
    dropdownActive: 'bg-gradient-to-r from-cyan-600 to-sky-600 border border-cyan-600 text-white shadow-sm shadow-cyan-600/25',
  },
  green: {
    idle: 'bg-green-50/90 border border-green-200 border-b-2 border-b-green-300 text-green-950 shadow-2xs',
    hover: 'hover:bg-green-100/95 hover:border-green-400 hover:border-b-green-500 hover:shadow-md hover:shadow-green-500/20',
    active: 'bg-gradient-to-r from-green-600 to-emerald-600 border border-green-600 border-b-2 border-b-green-800 text-white shadow-md shadow-green-600/30',
    iconIdle: 'bg-green-100 border-green-300 text-green-700 group-hover:bg-green-600 group-hover:text-white group-hover:border-green-600',
    iconActive: 'bg-white/20 border-white/30 text-white',
    badgeIdle: 'bg-green-100 text-green-800 border border-green-300',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    dropdownIdle: 'bg-green-50/70 border border-green-200/80 text-green-950 hover:bg-green-100 hover:border-green-400 hover:shadow-sm hover:shadow-green-500/15',
    dropdownActive: 'bg-gradient-to-r from-green-600 to-emerald-600 border border-green-600 text-white shadow-sm shadow-green-600/25',
  },
  fuchsia: {
    idle: 'bg-fuchsia-50/90 border border-fuchsia-200 border-b-2 border-b-fuchsia-300 text-fuchsia-950 shadow-2xs',
    hover: 'hover:bg-fuchsia-100/95 hover:border-fuchsia-400 hover:border-b-fuchsia-500 hover:shadow-md hover:shadow-fuchsia-500/20',
    active: 'bg-gradient-to-r from-fuchsia-600 to-pink-600 border border-fuchsia-600 border-b-2 border-b-fuchsia-800 text-white shadow-md shadow-fuchsia-600/30',
    iconIdle: 'bg-fuchsia-100 border-fuchsia-300 text-fuchsia-700 group-hover:bg-fuchsia-600 group-hover:text-white group-hover:border-fuchsia-600',
    iconActive: 'bg-white/20 border-white/30 text-white',
    badgeIdle: 'bg-fuchsia-100 text-fuchsia-800 border border-fuchsia-300',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    dropdownIdle: 'bg-fuchsia-50/70 border border-fuchsia-200/80 text-fuchsia-950 hover:bg-fuchsia-100 hover:border-fuchsia-400 hover:shadow-sm hover:shadow-fuchsia-500/15',
    dropdownActive: 'bg-gradient-to-r from-fuchsia-600 to-pink-600 border border-fuchsia-600 text-white shadow-sm shadow-fuchsia-600/25',
  },
  pink: {
    idle: 'bg-pink-50/90 border border-pink-200 border-b-2 border-b-pink-300 text-pink-950 shadow-2xs',
    hover: 'hover:bg-pink-100/95 hover:border-pink-400 hover:border-b-pink-500 hover:shadow-md hover:shadow-pink-500/20',
    active: 'bg-gradient-to-r from-pink-600 to-rose-600 border border-pink-600 border-b-2 border-b-pink-800 text-white shadow-md shadow-pink-600/30',
    iconIdle: 'bg-pink-100 border-pink-300 text-pink-700 group-hover:bg-pink-600 group-hover:text-white group-hover:border-pink-600',
    iconActive: 'bg-white/20 border-white/30 text-white',
    badgeIdle: 'bg-pink-100 text-pink-800 border border-pink-300',
    badgeActive: 'bg-white/20 text-white border border-white/30',
    dropdownIdle: 'bg-pink-50/70 border border-pink-200/80 text-pink-950 hover:bg-pink-100 hover:border-pink-400 hover:shadow-sm hover:shadow-pink-500/15',
    dropdownActive: 'bg-gradient-to-r from-pink-600 to-rose-600 border border-pink-600 text-white shadow-sm shadow-pink-600/25',
  },
};
