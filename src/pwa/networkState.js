import { useEffect, useState } from 'react';

const NETWORK_ROUTE = /^\/(?:auth|login|signup|forgot-password|reset-password|account|community|messages|notifications|u)(?:\/|$)/i;

export function needsNetwork(path) {
  return NETWORK_ROUTE.test(path);
}

const isOnline = () => typeof navigator === 'undefined' || navigator.onLine !== false;

export function useNetworkOnline() {
  const [online, setOnline] = useState(isOnline);
  useEffect(() => {
    const sync = () => setOnline(isOnline());
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    sync();
    return () => {
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);
  return online;
}
