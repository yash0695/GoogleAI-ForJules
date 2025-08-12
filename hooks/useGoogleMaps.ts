import { useState, useEffect } from 'react';

const API_KEY_STORAGE_KEY = 'googleMapsApiKey';
const LIBRARIES = 'places,routes';

let scriptLoaded = false;
let isLoading = false;
let loadError: Error | null = null;
const listeners: ((error?: Error) => void)[] = [];

const loadScript = () => {
  // If the script is already loaded and the google object is available, we're done.
  if (scriptLoaded && window.google && window.google.maps) {
    listeners.forEach(cb => cb());
    return;
  }

  // If we are already in the process of loading, don't do it again.
  if (isLoading) {
    return;
  }
  
  const GOOGLE_MAPS_API_KEY = localStorage.getItem(API_KEY_STORAGE_KEY);
  if (!GOOGLE_MAPS_API_KEY) {
    loadError = new Error('API Key is not configured. Please set it on the Settings page.');
    // Defer notifying listeners to ensure components can mount and receive the error
    setTimeout(() => listeners.forEach(cb => cb(loadError!)), 0);
    return;
  }

  isLoading = true;

  // Clean up any old script tags that might have failed to load
  const existingScript = document.querySelector(`script[src*="maps.googleapis.com"]`);
  if (existingScript) {
    existingScript.remove();
  }

  const script = document.createElement('script');
  script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=${LIBRARIES}`;
  script.async = true;
  script.defer = true;
  
  script.onload = () => {
    // The script may load, but the google object might not be there (e.g., bad API key).
    if (window.google && window.google.maps) {
      scriptLoaded = true;
      isLoading = false;
      listeners.forEach(cb => cb());
    } else {
      // Treat this as an error scenario.
      script.onerror?.(new Event('LoadError: window.google.maps not found'));
    }
  };

  script.onerror = () => {
    loadError = new Error('Could not load Google Maps script. Check the API key and console for errors.');
    isLoading = false;
    scriptLoaded = false;
    listeners.forEach(cb => cb(loadError!));
    if (document.head.contains(script)) {
        document.head.removeChild(script);
    }
  };
  
  document.head.appendChild(script);
};

export const useGoogleMaps = () => {
  const [isReady, setIsReady] = useState(scriptLoaded && !!window.google && !!window.google.maps);
  const [error, setError] = useState<Error | null>(loadError);

  useEffect(() => {
    if (isReady) {
      return;
    }
    
    const callback = (err?: Error) => {
      if (err) {
        setError(err);
        setIsReady(false);
      } else {
        setIsReady(true);
        setError(null);
      }
    };

    listeners.push(callback);
    loadScript();

    return () => {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    };
  }, [isReady]); // Depend on isReady to re-evaluate if needed

  return { isReady, error };
};
