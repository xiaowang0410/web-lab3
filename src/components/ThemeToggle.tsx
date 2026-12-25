import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === 'dark';
  return <button type="button" className="theme-toggle" data-testid="theme-toggle"
    aria-label={dark ? '切换为浅色' : '切换为深色'} data-theme-consumer="toggle" aria-pressed={dark} onClick={toggleTheme}>
    {dark ? <Sun/> : <Moon/>}<span>深色模式</span><i/></button>;
}
