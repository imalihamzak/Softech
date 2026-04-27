import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../lib/ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      style={{ borderColor: 'var(--nav-border)', color: `rgb(var(--nav-muted))` }}
      className="w-9 h-9 rounded-full border flex items-center justify-center hover:border-accent hover:text-accent transition-all duration-300"
    >
      {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}
