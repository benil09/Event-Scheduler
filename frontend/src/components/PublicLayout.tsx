import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, LogOut, LayoutDashboard, ArrowRight } from 'lucide-react';
import { useUserStore } from '../store/useUserStore';
import { Button } from './ui/button';

interface PublicLayoutProps {
  children: React.ReactNode;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  const { currentUserId, currentUser, logout, fetchUsers } = useUserStore();

  useEffect(() => {
    if (currentUserId && currentUserId > 0) {
      fetchUsers();
    }
  }, [currentUserId, fetchUsers]);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans flex flex-col selection:bg-primary selection:text-primary-foreground">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-card/85 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand */}
            <div className="flex items-center gap-8">
              <Link to="/" className="flex items-center gap-2.5 group">
                <div className="w-9 h-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                  <Calendar className="w-4.5 h-4.5" />
                </div>
                <span className="font-bold text-lg tracking-tight text-foreground">
                  EventScheduler
                </span>
              </Link>

              <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
                <a href="/#features" className="hover:text-foreground transition-colors">
                  Features
                </a>
                <a href="/#how-it-works" className="hover:text-foreground transition-colors">
                  How it works
                </a>
                <a href="/#hosts" className="hover:text-foreground transition-colors">
                  Hosts
                </a>
                <Link to="/privacy" className="hover:text-foreground transition-colors">
                  Privacy Policy
                </Link>
              </nav>
            </div>

            {/* Auth Actions */}
            <div className="flex items-center gap-2.5">
              {currentUserId && currentUserId > 0 ? (
                <>
                  <Link to="/dashboard">
                    <Button variant="secondary" size="sm">
                      <LayoutDashboard className="w-4 h-4 text-primary" />
                      <span>Dashboard</span>
                    </Button>
                  </Link>
                  <div
                    className="w-8 h-8 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shadow-xs select-none"
                    title={currentUser?.name || `Host #${currentUserId}`}
                  >
                    {currentUser?.avatar ? (
                      <img
                        src={currentUser.avatar}
                        alt={currentUser.name || 'User'}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      (currentUser?.name?.trim().charAt(0) || 'H').toUpperCase()
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={logout}
                    title="Sign out"
                    aria-label="Sign out"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/login" className="hidden sm:block">
                    <Button variant="ghost" size="sm">
                      Sign in
                    </Button>
                  </Link>
                  <Link to="/login">
                    <Button size="sm">
                      <span>Get Started</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-border bg-card">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-primary text-primary-foreground flex items-center justify-center">
              <Calendar className="w-3.5 h-3.5" />
            </div>
            <span className="font-semibold text-foreground">EventScheduler</span>
            <span>·</span>
            <span>© {new Date().getFullYear()}</span>
          </div>

          <div className="flex items-center gap-6 font-medium">
            <a href="/#features" className="hover:text-foreground transition-colors">
              Features
            </a>
            <a href="/#hosts" className="hover:text-foreground transition-colors">
              Hosts
            </a>
            <Link to="/privacy" className="hover:text-foreground transition-colors">
              Privacy Policy
            </Link>
            <Link to="/login" className="hover:text-foreground transition-colors">
              Host Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
