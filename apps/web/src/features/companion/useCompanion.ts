import { useSyncExternalStore } from 'react';
import { defaultCompanionClient } from './companion-client';

export function useCompanion(userId: string) {
  return useSyncExternalStore(defaultCompanionClient.subscribe, () =>
    defaultCompanionClient.getState(userId),
  );
}
