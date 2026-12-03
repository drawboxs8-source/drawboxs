import { Link, useLocation } from 'react-router';
import { Moon, Sun, Menu, X, Eye, Heart } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLiveViewers } from '../context/LiveViewersContext';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import toast from 'react-hot-toast';
import DonationModal from './DonationModal';

function BrandWithLiveViewers({
  viewerCount,
  liveCount,
}: {
  viewerCount: number;
  liveCount: number;
}) {
  const [showViewerCount, setShowViewerCount] = useState(false);

  return (
    <div className="flex items-center gap-3">
      <Link to="/" className="flex items-center">
        <span className="text-xl sm:text-2xl brand-curly leading-none">
          Drawboxs
        </span>
      </Link>

      <button
        type="button"
        onClick={() => setShowViewerCount((prev) => !prev)}
        aria-expanded={showViewerCount}
        aria-label={
          showViewerCount
            ? `Total website visitors: ${viewerCount}, watching now: ${liveCount}`
            : 'Show total website visitors count'
        }
        title={
          showViewerCount
            ? `${viewerCount.toLocaleString()} total visitors • ${liveCount} watching now`
            : 'Click to show total website visitors'
        }
        className="inline-flex items-center justify-center rounded-full text-sm font-semibold cursor-pointer transition-all"
        style={{
          gap: '0.375rem',
          padding: showViewerCount ? '0.25rem 0.75rem' : '0.375rem',
          backgroundColor: 'var(--palette-30)',
          border: '1px solid var(--palette-30-border)',
          color: 'var(--text-sub)',
        }}
      >
        <Eye className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--palette-10)' }} />
        {showViewerCount && <span>{viewerCount.toLocaleString()}</span>}
      </button>
    </div>
  );
}

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const { viewerCount, liveCount } = useLiveViewers();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [donationModalOpen, setDonationModalOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(localStorage.getItem('token')));

  const isLanding = location.pathname === '/';
  const isAuth = location.pathname === '/login' || location.pathname === '/register';
  const isAdmin = location.pathname === '/admin';
  const isLegalPage =
    location.pathname === '/privacy-policy' ||
    location.pathname === '/terms-and-conditions' ||
    location.pathname === '/disclaimer';
  const isPublicPricing = location.pathname === '/pricing' && !isLoggedIn;
  const isPublicLegal = isLegalPage && !isLoggedIn;
  const showGuestHeaderActions = isLanding || isPublicPricing || isPublicLegal;
  const isPublicPage = isLanding || isAuth || isPublicPricing || isPublicLegal;
  const useFixedHeader = isLanding || isAuth;

  useEffect(() => {
    const syncAuthState = () => {
      setIsLoggedIn(Boolean(localStorage.getItem('token')));
    };

    syncAuthState();
    window.addEventListener('storage', syncAuthState);

    return () => {
      window.removeEventListener('storage', syncAuthState);
    };
  }, [location.pathname]);

  const userLinks = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/rewards', label: 'Rewards' },
    { to: '/spin', label: 'Spin' },
    { to: '/coins-history', label: 'History' },
    { to: '/withdrawal', label: 'Withdraw' },
    { to: '/pricing', label: 'Pricing' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    toast.success('Logged out successfully');
    window.location.href = '/login';
  };

  if (isPublicPage) {
    return (
      <header
        className={`${
          useFixedHeader ? 'fixed top-0 left-0 right-0' : 'sticky top-0'
        } z-50 px-4 sm:px-6 py-4`}
      >
        <nav className="max-w-7xl mx-auto palette-glass rounded-2xl shadow-lg px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between gap-2">
            <BrandWithLiveViewers viewerCount={viewerCount} liveCount={liveCount} />

            <div className="flex items-center gap-2 sm:gap-4">
              {showGuestHeaderActions && (
                <div className="hidden sm:flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setDonationModalOpen(true)}
                    className="palette-btn-donation cursor-pointer"
                  >
                    <Heart
                      className="w-4 h-4 flex-shrink-0"
                      style={{ color: '#ef4444', fill: '#ef4444' }}
                    />
                    <span>Donation</span>
                  </button>
                  <Link
                    to="/login"
                    className="px-6 py-2 rounded-full font-medium transition-colors"
                    style={{ color: 'var(--text-main)' }}
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="px-6 py-2 rounded-full font-semibold palette-btn-primary"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-full transition-colors cursor-pointer"
                style={{ color: 'var(--text-main)' }}
                aria-label="Toggle theme"
              >
                {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              </button>

              {showGuestHeaderActions && (
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="sm:hidden p-2 rounded-full transition-colors cursor-pointer"
                  style={{ color: 'var(--text-main)' }}
                  aria-label="Toggle navigation menu"
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              )}
            </div>
          </div>

          {/* Mobile Navigation for Landing */}
          <AnimatePresence>
            {mobileMenuOpen && showGuestHeaderActions && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="sm:hidden mt-4 pt-4 flex flex-col gap-3"
                style={{ borderTop: '1px solid var(--palette-30-border)' }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setDonationModalOpen(true);
                  }}
                  className="palette-btn-donation w-full rounded-xl cursor-pointer"
                  style={{ borderRadius: '0.75rem' }}
                >
                  <Heart
                    className="w-4 h-4 flex-shrink-0"
                    style={{ color: '#ef4444', fill: '#ef4444' }}
                  />
                  <span>Donation</span>
                </button>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2 w-full text-center rounded-xl palette-btn-outline"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2 w-full text-center rounded-xl palette-btn-primary"
                >
                  Sign Up
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
        <DonationModal
          isOpen={donationModalOpen}
          onClose={() => setDonationModalOpen(false)}
        />
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 px-4 sm:px-6 py-4">
      <nav className="max-w-7xl mx-auto palette-glass rounded-2xl shadow-lg px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-2">
          <BrandWithLiveViewers viewerCount={viewerCount} liveCount={liveCount} />

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            {(isAdmin ? [{ to: '/admin', label: 'Admin Panel' }] : userLinks).map((link) => {
              const active = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className="px-4 py-2 rounded-xl font-medium transition-all"
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--palette-10)',
                          color: '#ffffff',
                          boxShadow: '0 8px 20px -6px var(--palette-10-shadow)',
                        }
                      : { color: 'var(--text-sub)' }
                  }
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full transition-colors cursor-pointer"
              style={{ color: 'var(--text-main)' }}
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
            <button
              onClick={handleLogout}
              className="hidden lg:block px-4 py-2 rounded-xl font-medium palette-btn-primary cursor-pointer"
            >
              Logout
            </button>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-full transition-colors cursor-pointer"
              style={{ color: 'var(--text-main)' }}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden mt-4 pt-4"
              style={{ borderTop: '1px solid var(--palette-30-border)' }}
            >
              <div className="flex flex-col gap-2">
                {(isAdmin ? [{ to: '/admin', label: 'Admin Panel' }] : userLinks).map((link) => {
                  const active = location.pathname === link.to;
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-4 py-2 rounded-xl font-medium transition-all"
                      style={
                        active
                          ? { backgroundColor: 'var(--palette-10)', color: '#ffffff' }
                          : { color: 'var(--text-sub)' }
                      }
                    >
                      {link.label}
                    </Link>
                  );
                })}
                <button
                  onClick={handleLogout}
                  className="palette-btn-danger mt-2 w-full cursor-pointer"
                  style={{ justifyContent: 'flex-start' }}
                >
                  Logout
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
