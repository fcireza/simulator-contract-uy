import { useDarkModeContext } from '../../hooks/DarkModeContext';
import Link from '../../routing/Link';

interface LogoProps {
  size?: 'sm' | 'lg';
}

const sizes = {
  sm: { img: 'h-9 w-auto', text: 'text-xl', gap: 'gap-2' },
  lg: { img: 'h-14 w-auto', text: 'text-3xl', gap: 'gap-3' },
} as const;

export default function Logo({ size = 'sm' }: LogoProps) {
  const { darkMode } = useDarkModeContext();
  const s = sizes[size];

  return (
    <Link
      to="/"
      className={`flex items-center ${s.gap} hover:opacity-80 transition-opacity ${
        darkMode ? 'text-white' : 'text-gray-900'
      }`}
    >
      <img src="/logo.svg" alt="" className={s.img} />
      <span className={`${s.text} font-bold tracking-tight`}>
        Contract <span className={darkMode ? 'text-accent' : 'text-primary-600'}>Simulator</span>
      </span>
    </Link>
  );
}
