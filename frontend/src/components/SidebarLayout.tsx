import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Calendar,
  CalendarCheck,
  CalendarRange,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { useUserStore } from '../store/useUserStore';
import { Button } from './ui/button';

interface SidebarLayoutProps {
  children: React.ReactNode;
}

export const SidebarLayout: React.FC<SidebarLayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, currentUserId, logout } = useUserStore();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowProfileMenu(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    {
      name: 'Event Types',
      to: '/dashboard',
      icon: Calendar,
      isActive: location.pathname === '/dashboard' && !location.search,
    },
    {
      name: 'Bookings',
      to: '/dashboard?tab=bookings',
      icon: CalendarCheck,
      isActive: location.search.includes('tab=bookings'),
    },
    {
      name: 'Availability',
      to: '/dashboard?tab=availability',
      icon: CalendarRange,
      isActive: location.search.includes('tab=availability'),
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground font-sans flex flex-col selection:bg-primary selection:text-primary-foreground">
      {/* Top Header */}
      <header className="h-16 bg-card border-b border-border px-4 md:px-6 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary md:hidden cursor-pointer"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
              <Calendar className="w-4.5 h-4.5" />
            </div>
            <span className="font-bold text-base text-foreground tracking-tight">
              EventScheduler
            </span>
          </Link>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {currentUserId > 0 && (
            <Link to={`/profile/${currentUserId}`} target="_blank" className="hidden sm:block">
              <Button variant="outline" size="sm">
                <span>Public Page</span>
                <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
              </Button>
            </Link>
          )}

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="w-9 h-9 rounded-full bg-primary text-primary-foreground font-bold text-sm flex items-center justify-center shadow-xs hover:opacity-90 transition-opacity cursor-pointer"
              title={currentUser?.name || 'Account'}
              aria-label="Account menu"
            >
              {currentUser?.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name || 'User'}
                  className="w-9 h-9 rounded-full object-cover"
                />
              ) : (
                (currentUser?.name?.trim().charAt(0) || 'H').toUpperCase()
              )}
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl bg-popover text-popover-foreground border border-border shadow-lg py-1.5 z-50">
                <div className="px-3.5 py-2.5 border-b border-border">
                  <p className="text-xs font-bold text-foreground truncate">
                    {currentUser?.name || 'Host Account'}
                  </p>
                  {currentUser?.email && (
                    <p className="text-[11px] text-muted-foreground truncate">
                      {currentUser.email}
                    </p>
                  )}
                </div>

                <Link
                  to="/"
                  onClick={() => setShowProfileMenu(false)}
                  className="w-full text-left px-3.5 py-2 text-xs font-medium text-foreground hover:bg-secondary flex items-center gap-2"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
                  <span>Home</span>
                </Link>

                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3.5 py-2 text-xs font-medium text-destructive hover:bg-destructive/10 flex items-center gap-2 border-t border-border cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-card border-b border-border px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                  item.isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex">
        <aside className="w-56 bg-card border-r border-border p-4 shrink-0 hidden md:flex flex-col">
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.to}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                    item.isActive
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>
        </aside>

        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-6xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
};
