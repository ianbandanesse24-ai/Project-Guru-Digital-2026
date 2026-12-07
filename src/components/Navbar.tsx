import React, { useState } from 'react';
import {
  Bell,
  LogOut,
  Sparkles,
  Database,
  RefreshCw,
  School,
  CheckCircle2,
  AlertTriangle,
  Clock,
  UserCheck,
  ChevronDown,
} from 'lucide-react';
import { UserAccount, NotificationItem } from '../types';
import { StorageService, SchoolProfile } from '../lib/storage';

interface NavbarProps {
  currentUser: UserAccount;
  onLogout: () => void;
  notifications: NotificationItem[];
  onNotificationClick: (notif: NotificationItem) => void;
  onOpenSchoolProfile: () => void;
  onTriggerSync?: () => void;
  isSyncing?: boolean;
  activeView: string;
  setActiveView: (view: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onLogout,
  notifications,
  onNotificationClick,
  onOpenSchoolProfile,
  setActiveView,
}) => {
  const [showNotifs, setShowNotifs] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const schoolProfile: SchoolProfile = StorageService.getSchoolProfile();

  const handleMarkAllRead = () => {
    StorageService.markNotificationsRead();
  };

  return (
    <header className="sticky top-0 z-30 bg-[var(--app-surface)] border-b border-[var(--app-border)] text-[var(--app-text)] shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left: Branding & School Title */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-[#2B4D5F] flex items-center justify-center text-white font-bold text-lg tracking-wider">
            EP
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-base tracking-tight text-[var(--app-text)]">
                E - Project Guru Digital
              </span>
              <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-semibold bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)]">
                <Sparkles className="w-3 h-3 mr-1" /> Deep Learning 2025
              </span>
            </div>
            <div className="flex items-center text-xs text-[var(--app-text-muted)]">
              <School className="w-3 h-3 mr-1" />
              <span className="truncate max-w-[200px] sm:max-w-xs">{schoolProfile.schoolName}</span>
              <span className="mx-1.5">&bull;</span>
              <span>TA {schoolProfile.academicYear} ({schoolProfile.semester})</span>
            </div>
          </div>
        </div>

        {/* Right: Actions & User Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* School Profile Settings button */}
          <button
            id="btn-school-profile"
            onClick={onOpenSchoolProfile}
            title="Identitas Sekolah & Guru"
            className="cursor-pointer p-2 rounded-lg text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface-muted)] transition-colors"
          >
            <School className="w-4 h-4" />
          </button>

          {/* Real-time Notifications Bell */}
          <div className="relative">
            <button
              id="btn-notifications-dropdown"
              onClick={() => setShowNotifs(!showNotifs)}
              className="cursor-pointer relative p-2 rounded-lg text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface-muted)] transition-colors"
              title="Notifikasi & Log Real-time"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown Box */}
            {showNotifs && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[var(--app-surface)] border border-[var(--app-border)] rounded-xl shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="p-3 bg-[var(--app-surface-muted)] border-b border-[var(--app-border)] flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Bell className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                    <span className="text-sm font-bold text-[var(--app-text)]">Notifikasi Real-time</span>
                    <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] rounded-md tabular-nums">
                      {unreadCount} Baru
                    </span>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="cursor-pointer text-xs text-[#2B4D5F] dark:text-[#7EB3CC] hover:underline font-medium"
                    >
                      Tandai Dibaca
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto custom-scrollbar divide-y divide-[var(--app-border)]">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-xs text-[var(--app-text-muted)]">
                      Tidak ada notifikasi baru
                    </div>
                  ) : (
                    notifications.map((n, idx) => (
                      <div
                        key={n.id ? `${n.id}-${idx}` : `notif-${idx}`}
                        onClick={() => {
                          onNotificationClick(n);
                          setShowNotifs(false);
                        }}
                        className={`p-3 text-xs hover:bg-[var(--app-surface-muted)] transition-colors cursor-pointer ${
                          !n.isRead ? 'bg-[var(--app-accent-soft)]/50' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center space-x-1.5">
                            {n.type === 'access_request' ? (
                              <UserCheck className="w-3.5 h-3.5 text-[var(--app-peach-ink)] shrink-0" />
                            ) : n.type === 'user_login' ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--app-mint-ink)] shrink-0" />
                            ) : (
                              <Clock className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC] shrink-0" />
                            )}
                            <span className="font-semibold text-[var(--app-text)]">{n.title}</span>
                          </div>
                          <span className="text-[10px] text-[var(--app-text-muted)] tabular-nums">{n.timestamp}</span>
                        </div>
                        <p className="text-[var(--app-text-muted)] mt-1 pl-5">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>

                {currentUser.role === 'admin' && (
                  <div className="p-2 bg-[var(--app-surface-muted)] border-t border-[var(--app-border)] text-center">
                    <button
                      onClick={() => {
                        setActiveView('admin_logs');
                        setShowNotifs(false);
                      }}
                      className="cursor-pointer text-xs text-[#2B4D5F] dark:text-[#7EB3CC] hover:underline font-medium"
                    >
                      Lihat Semua Log Audit Aktivitas →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* User Profile Badge & Dropdown */}
          <div className="relative">
            <button
              id="btn-user-profile-menu"
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="cursor-pointer flex items-center space-x-2 p-1.5 rounded-xl bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] transition-colors"
            >
              <div className="w-7 h-7 rounded-lg bg-[#2B4D5F] flex items-center justify-center font-bold text-xs text-white uppercase overflow-hidden">
                {currentUser.name.charAt(0)}
              </div>
              <div className="hidden lg:block text-left pr-1">
                <div className="text-xs font-bold text-[var(--app-text)] leading-tight truncate max-w-[120px]">
                  {currentUser.name.split(' ')[0]}
                </div>
                <div className="text-[10px] font-semibold text-[var(--app-mint-ink)] uppercase tracking-wider">
                  {currentUser.role === 'admin' ? 'Administrator' : 'Guru / Client'}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[var(--app-text-muted)] hidden sm:block" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-[var(--app-surface)] border border-[var(--app-border)] rounded-xl shadow-xl overflow-hidden z-50 animate-in fade-in duration-150">
                <div className="p-3 bg-[var(--app-surface-muted)] border-b border-[var(--app-border)]">
                  <p className="text-xs font-bold text-[var(--app-text)] truncate">{currentUser.name}</p>
                  <p className="text-[11px] text-[var(--app-text-muted)] truncate">{currentUser.email}</p>
                  <div className="mt-2 flex items-center space-x-2">
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60">
                      Status: {currentUser.status === 'approved' ? 'Terverifikasi' : 'Pending'}
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] uppercase">
                      {currentUser.role}
                    </span>
                  </div>
                </div>

                <div className="p-1 text-xs">
                  {currentUser.role === 'admin' && (
                    <button
                      onClick={() => {
                        setActiveView('admin_dashboard');
                        setShowUserMenu(false);
                      }}
                      className="cursor-pointer w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--app-surface-muted)] text-[var(--app-text)] flex items-center space-x-2"
                    >
                      <UserCheck className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                      <span>Panel Admin &amp; Otorisasi</span>
                    </button>
                  )}
                  <button
                    onClick={() => {
                      onOpenSchoolProfile();
                      setShowUserMenu(false);
                    }}
                    className="cursor-pointer w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--app-surface-muted)] text-[var(--app-text)] flex items-center space-x-2"
                  >
                    <School className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                    <span>Profil &amp; Kop Surat Sekolah</span>
                  </button>
                </div>

                <div className="p-1 border-t border-[var(--app-border)]">
                  <button
                    id="btn-logout-confirm"
                    onClick={() => {
                      setShowUserMenu(false);
                      onLogout();
                    }}
                    className="cursor-pointer w-full text-left px-3 py-2 rounded-lg hover:bg-rose-500/15 text-rose-700 dark:text-rose-300 flex items-center space-x-2 transition-colors font-medium text-xs"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Keluar (Logout)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
