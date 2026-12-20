import { useCallback, useEffect, useState } from 'react';
import { loadUbsState, saveUbsState, type UbsState } from './ubsState';

// Estado central compartilhado: carrega do localStorage uma vez e salva a cada mudança
export function useUbsState(): [UbsState, (updater: (prev: UbsState) => UbsState) => void] {
  const [state, setState] = useState<UbsState>(() => loadUbsState());

  useEffect(() => {
    saveUbsState(state);
  }, [state]);

  const update = useCallback((updater: (prev: UbsState) => UbsState) => {
    setState(updater);
  }, []);

  return [state, update];
}
