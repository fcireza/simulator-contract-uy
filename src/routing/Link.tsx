import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import type { RoutePath } from '../seo/routes';
import { navigate, useRoute } from './router';

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: RoutePath;
}

export default function Link({ to, onClick, ...props }: LinkProps) {
  const current = useRoute();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (event.defaultPrevented || event.button !== 0 || modified) return;
    event.preventDefault();
    navigate(to);
  };

  return <a {...props} href={to} onClick={handleClick} aria-current={current === to ? 'page' : undefined} />;
}
