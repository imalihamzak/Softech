import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { cn } from '../../lib/cn';
import ThemeToggle from '../ui/ThemeToggle';
import logoSrc from '../../assets/softech-logo-round.png';

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Projects', href: '/projects' },
  { label: 'Blog', href: '/blog' },
  { label: 'Careers', href: '/careers' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  useEffect(() => {
    const handleScroll = () => {
      const nextScrolled = window.scrollY > 20;
      setScrolled((current) => (current === nextScrolled ? current : nextScrolled));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 pt-4">
      <nav
        style={{
          background: scrolled ? 'var(--nav-bg)' : 'var(--nav-bg-top)',
          borderColor: 'var(--nav-border)',
          boxShadow: scrolled ? '0 24px 60px rgba(15, 23, 42, 0.22)' : '0 14px 34px rgba(15, 23, 42, 0.1)',
        }}
        className="container-custom flex h-[72px] items-center justify-between rounded-full border px-5 sm:px-6 lg:px-8 transition-all duration-500 backdrop-blur-2xl"
      >
        <Link to="/" className="flex items-center gap-3 group">
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border p-0.5 transition-transform duration-300 group-hover:scale-105"
            style={{
              background: 'rgb(var(--dark-950))',
              borderColor: 'var(--nav-border)',
              boxShadow: '0 10px 24px rgba(15, 23, 42, 0.12)',
            }}
          >
            <img src={logoSrc} alt="Softech Inc logo" className="h-full w-full rounded-full object-cover" />
          </span>
          <span style={{ color: `rgb(var(--nav-text))` }} className="text-lg font-bold tracking-tight sm:text-[1.7rem]">
            Softech <span className="text-accent">Inc</span>
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              style={location.pathname !== link.href ? { color: `rgb(var(--nav-muted))` } : undefined}
              className={cn(
                'rounded-full px-3 py-2 text-[13px] font-medium uppercase tracking-[0.18em] transition-all duration-300',
                location.pathname === link.href
                  ? 'bg-white/[0.08] text-accent'
                  : 'hover:text-white'
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-3">
          <ThemeToggle />
          <Link to="/contact" className="btn-primary text-xs">
            Contact Us
          </Link>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          style={{ borderColor: 'var(--nav-border)', color: `rgb(var(--nav-text))` }}
          className="lg:hidden flex h-11 w-11 items-center justify-center rounded-full border transition-colors hover:bg-white/5"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{
              background: 'var(--nav-bg)',
              borderColor: 'var(--nav-border)',
              boxShadow: '0 24px 60px rgba(15, 23, 42, 0.22)',
            }}
            className="container-custom mt-3 overflow-hidden rounded-[28px] border backdrop-blur-2xl lg:hidden"
          >
            <div className="py-6 px-5 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  style={location.pathname !== link.href ? { color: `rgb(var(--nav-muted))` } : undefined}
                  className={cn(
                    'block px-4 py-3 rounded-xl text-sm font-medium uppercase tracking-wider transition-colors',
                    location.pathname === link.href
                      ? 'text-accent bg-white/[0.08]'
                      : 'hover:text-white hover:bg-white/[0.03]'
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-4 px-4 flex items-center gap-3">
                <ThemeToggle />
                <Link to="/contact" className="btn-primary flex-1 justify-center text-xs">
                  Contact Us
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
