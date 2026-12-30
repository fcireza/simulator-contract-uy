import { createContext, useContext, useSyncExternalStore } from 'react';
import { ROUTE_PATHS, ROUTES, type Locale, type RoutePath } from '../seo/routes';

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('popstate', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('popstate', listener);
  };
}

export function toRoutePath(pathname: string): RoutePath {
  const clean = pathname.replace(/(\.html|\/)$/, '');
  return ROUTE_PATHS.find((path) => path === clean) ?? '/';
}

export function navigate(path: RoutePath, hash?: string): void {
  const { pathname, hash: currentHash } = window.location;
  if (path !== pathname || (hash && `#${hash}` !== currentHash)) {
    window.history.pushState(null, '', hash ? `${path}#${hash}` : path);
  }
  window.scrollTo(0, 0);
  listeners.forEach((listener) => listener());
}

/** Current route read from the URL; `serverPath` is used while prerendering, where there is no URL. */
export function useLocationRoute(serverPath: RoutePath): RoutePath {
  return useSyncExternalStore(
    subscribe,
    () => toRoutePath(window.location.pathname),
    () => serverPath,
  );
}

export const RouteContext = createContext<RoutePath>('/');

export const useRoute = () => useContext(RouteContext);

export const useLocale = (): Locale => ROUTES[useRoute()].locale;
