import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** True while prerendering and in the render that hydrates that HTML, which must match it */
export function useHydrating(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => false,
    () => true,
  );
}
