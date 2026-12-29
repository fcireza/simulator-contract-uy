import { createContext, useContext, useSyncExternalStore } from 'react';
import { ROUTE_PATHS, type RoutePath } from '../seo/routes';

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

export function navigate(path: RoutePath): void {
  if (path !== window.location.pathname) window.history.pushState(null, '', path);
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
