import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import {
  LayoutDashboard,
  Stethoscope,
  FileText,
  UserCheck,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  Sun,
  Moon,
  HelpCircle,
} from 'lucide-react';
import DoctorAvatar from './DoctorAvatar';
import logoImg from '../assets/logo.jpg';
import UserGuideModal from './UserGuideModal';
import UserTour from './UserTour';
import { useLanguage } from '../context/LanguageContext';
import LanguageSelector from './LanguageSelector';

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, labelKey: 'dashboard' },
  { path: '/dashboard/symptoms', icon: Stethoscope, labelKey: 'symptomAnalyzer' },
  { path: '/dashboard/reports', icon: FileText, labelKey: 'reportAnalysis' },
  { path: '/dashboard/doctors', icon: UserCheck, labelKey: 'findDoctors' },
  { path: '/dashboard/requests', icon: Bell, labelKey: 'myRequests' },
  { path: '/dashboard/settings', icon: Settings, labelKey: 'settings' },
  { path: '/dashboard/help', icon: HelpCircle, labelKey: 'helpCenter' },
];

export default function AppLayout() {
  const { user, logout, theme, toggleTheme } = useUser();
  const { language, t } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const [showGuide, setShowGuide] = useState(false);
  const [showTour, setShowTour] = useState(false);

  useEffect(() => {
    if (user?.id) {
      const agreed = localStorage.getItem(`vaidyam_guide_agreed_${user.id}`) === 'true';
      setShowGuide(!agreed);

      const tourCompleted = localStorage.getItem(`vaidyam_tour_completed_${user.id}`) === 'true';
      const isNewUser = localStorage.getItem(`vaidyam_is_new_user_${user.id}`) === 'true';
      if (agreed && isNewUser && !tourCompleted) {
        setShowTour(true);
      }
    }
  }, [user?.id]);

  const getPageTitle = () => {
    const currentPath = location.pathname;
    if (currentPath === '/dashboard') return t('dashboard');
    if (currentPath === '/dashboard/symptoms') return t('symptomAnalyzer');
    if (currentPath === '/dashboard/reports') return t('reportAnalysis');
    if (currentPath === '/dashboard/doctors') return t('findDoctors');
    if (currentPath === '/dashboard/requests') return t('myRequests');
    if (currentPath === '/dashboard/settings') return t('settings');
    if (currentPath === '/dashboard/help') return t('helpCenter');
    return 'vAIdyam';
  };

  return (
    <div className="min-h-screen bg-navy text-[#EEF2FF] flex flex-col md:flex-row">
      {showGuide && (
        <UserGuideModal
          onAgree={() => {
            if (user?.id) {
              localStorage.setItem(`vaidyam_guide_agreed_${user.id}`, 'true');
              setShowGuide(false);
              const isNewUser = localStorage.getItem(`vaidyam_is_new_user_${user.id}`) === 'true';
              const tourCompleted = localStorage.getItem(`vaidyam_tour_completed_${user.id}`) === 'true';
              if (isNewUser && !tourCompleted) {
                setShowTour(true);
              }
            }
          }}
        />
      )}
      {showTour && (
        <UserTour
          onComplete={() => {
            if (user?.id) {
              localStorage.setItem(`vaidyam_tour_completed_${user.id}`, 'true');
              localStorage.removeItem(`vaidyam_is_new_user_${user.id}`);
              setShowTour(false);
            }
          }}
        />
      )}
      {/* ─── SIDEBAR (Desktop) ─── */}
      <aside
        className={`hidden md:flex flex-col bg-navy-surface border-r border-[#ffffff07] transition-all duration-300 ${
          collapsed ? 'w-16' : 'w-60'
        }`}
      >
        {/* Logo Section */}
        <div className="h-20 flex items-center justify-between px-4 border-b border-[#ffffff07]">
          <div className="flex items-center overflow-hidden">
            <div className="bg-white p-1 rounded-lg border border-white/10 shadow-sm flex items-center justify-center">
              <img 
                src={logoImg} 
                alt="vAIdyam Logo" 
                className={`object-contain transition-all ${
                  collapsed ? 'h-6 w-6' : 'h-9 w-auto max-w-[130px]'
                }`} 
              />
            </div>
          </div>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-[#8A9BC4] hover:text-[#EEF2FF] transition-colors"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                data-tour={item.labelKey}
                className={`flex items-center space-x-3 px-4 py-3 text-sm font-medium transition-all relative ${
                  isActive
                    ? 'text-teal bg-[#00C9A7]/10 border-l-[3px] border-teal shadow-[inset_3px_0_10px_rgba(0,201,167,0.05)]'
                    : 'text-[#8A9BC4] hover:text-[#EEF2FF] hover:bg-navy-elevated/40'
                }`}
              >
                <Icon size={20} className={isActive ? 'text-teal' : 'text-[#8A9BC4]'} />
                {!collapsed && <span>{t(item.labelKey)}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User Footer Profile */}
        <div className="p-4 border-t border-[#ffffff07] flex flex-col space-y-3 overflow-hidden">
          <div className="flex items-center space-x-3">
            <DoctorAvatar name={user?.full_name || 'User'} size="sm" />
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate text-[#EEF2FF]">
                  {user?.full_name || 'Guest User'}
                </p>
                <span className="inline-block mt-0.5 rounded-full bg-teal/10 px-2 py-0.5 text-[10px] font-bold text-teal border border-teal/20 uppercase">
                  {language}
                </span>
              </div>
            )}
          </div>

          <button
            onClick={() => {
              logout();
              navigate('/auth');
            }}
            className="w-full flex items-center space-x-3 text-[#FF5C5C] hover:text-red-400 hover:bg-red-500/10 py-2 px-3 rounded-lg transition-colors text-sm font-medium"
          >
            <LogOut size={18} />
            {!collapsed && <span>{t('signOut')}</span>}
          </button>
        </div>
      </aside>

      {/* ─── MAIN CONTENT CONTAINER ─── */}
      <div className="flex-1 flex flex-col min-h-0 bg-navy">
        {/* Header (Top) */}
        <header className="h-16 bg-navy-surface border-b border-[#ffffff07] px-4 flex items-center justify-between sticky top-0 z-40">
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-[#EEF2FF]">
            {getPageTitle()}
          </h1>

          <div className="flex items-center space-x-4">
            {/* Language Selector Dropdown */}
            <LanguageSelector />

            {/* Theme Switcher Button */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-[#8A9BC4] hover:text-[#EEF2FF] hover:bg-navy-elevated transition-all"
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            >
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>

            {/* Notification Indicator */}
            <button
              onClick={() => navigate('/dashboard/requests')}
              className="relative p-2 rounded-full text-[#8A9BC4] hover:text-[#EEF2FF] hover:bg-navy-elevated transition-all"
            >
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-teal shadow-[0_0_8px_#00C9A7]"></span>
            </button>

            {/* Profile Avatar Quick View */}
            <Link to="/dashboard/settings">
              <DoctorAvatar name={user?.full_name || 'User'} size="sm" />
            </Link>
          </div>
        </header>

        {/* Page Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-24 md:pb-6">
          <Outlet />
        </main>
      </div>

      {/* ─── BOTTOM NAVIGATION (Mobile Only - screens < 768px) ─── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-navy-surface border-t border-[#ffffff07] flex items-center justify-around px-2 z-40 backdrop-blur-md">
        {navItems.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center w-12 h-12 rounded-lg transition-all ${
                isActive ? 'text-teal' : 'text-[#8A9BC4]'
              }`}
            >
              <Icon size={20} />
              <span className="text-[9px] mt-0.5 font-medium truncate max-w-full">
                {t(item.labelKey).split(' ')[0]}
              </span>
            </Link>
          );
        })}
        {/* Settings Tab on Mobile */}
        <Link
          to="/dashboard/settings"
          className={`flex flex-col items-center justify-center w-12 h-12 rounded-lg transition-all ${
            location.pathname === '/dashboard/settings' ? 'text-teal' : 'text-[#8A9BC4]'
          }`}
        >
          <Settings size={20} />
          <span className="text-[9px] mt-0.5 font-medium">{t('settings')}</span>
        </Link>
      </nav>
    </div>
  );
}
