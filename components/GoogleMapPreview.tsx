
import React, { useEffect, useRef, useState } from 'react';
import { useGoogleMaps } from '../hooks/useGoogleMaps';
import { NavLink } from 'react-router-dom';
import Loader from './Loader';

declare global {
  interface Window {
    google: any;
  }
}

interface GoogleMapPreviewProps {
  stops: string[];
  campusAddress?: string;
}

const API_KEY_STORAGE_KEY = 'googleMapsApiKey';

const GoogleMapPreview: React.FC<GoogleMapPreviewProps> = ({ stops, campusAddress }) => {
  const { isReady, error } = useGoogleMaps();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any | null>(null);
  const directionsService = useRef<any | null>(null);
  const directionsRenderer = useRef<any | null>(null);
  const [directionsError, setDirectionsError] = useState<string | null>(null);
  const apiKey = localStorage.getItem(API_KEY_STORAGE_KEY);

  // Effect to initialize the map and services once
  useEffect(() => {
    if (!apiKey || !isReady || !mapRef.current || !window.google) {
      return;
    }

    // Initialize only if they haven't been created yet
    if (!mapInstance.current) {
      mapInstance.current = new window.google.maps.Map(mapRef.current, {
        center: { lat: 20.5937, lng: 78.9629 }, // Center of India
        zoom: 5,
        disableDefaultUI: true,
        zoomControl: true,
        mapTypeControl: false,
        streetViewControl: false,
      });
    }

    if (!directionsService.current) {
      directionsService.current = new window.google.maps.DirectionsService();
    }

    if (!directionsRenderer.current) {
      directionsRenderer.current = new window.google.maps.DirectionsRenderer({
        suppressMarkers: false,
        polylineOptions: {
          strokeColor: '#28a745',
          strokeWeight: 5,
          strokeOpacity: 0.8,
        }
      });
      directionsRenderer.current.setMap(mapInstance.current);
    }
  }, [isReady, apiKey]);

  // Effect to update route when stops change
  useEffect(() => {
    if (!isReady || !directionsService.current || !directionsRenderer.current) {
      return;
    }

    // Clear previous error and route
    setDirectionsError(null);
    directionsRenderer.current.setDirections({ routes: [] });

    if (stops.length < 2) {
      return;
    }
    
    const qualifiedStops = campusAddress 
      ? stops.map(stop => `${stop}, ${campusAddress}`)
      : stops;

    const origin = qualifiedStops[0];
    const destination = qualifiedStops[qualifiedStops.length - 1];
    const waypoints = qualifiedStops.slice(1, -1).map(stop => ({
      location: stop,
      stopover: true,
    }));

    directionsService.current.route(
      {
        origin: origin,
        destination: destination,
        waypoints: waypoints,
        travelMode: window.google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === window.google.maps.DirectionsStatus.OK) {
          directionsRenderer.current!.setDirections(result);
          setDirectionsError(null);
        } else {
          console.error(`Directions request failed due to ${status}`);
          if (status === 'NOT_FOUND') {
            setDirectionsError('A stop could not be found. Check if stop names are valid and exist within the campus area.');
          } else {
            setDirectionsError(`Map Error: ${status}. Please try again.`);
          }
          directionsRenderer.current!.setDirections({ routes: [] });
        }
      }
    );
  }, [isReady, stops, campusAddress]);

  if (!apiKey) {
      return (
        <div className="flex flex-col items-center justify-center h-full bg-yellow-100 text-yellow-800 p-4 rounded-lg text-center" style={{ minHeight: '400px' }}>
            <h4 className="font-bold mb-2">Google Maps API Key Missing</h4>
            <p className="text-sm mb-4">Please set your API Key in the settings to view map previews.</p>
            <NavLink to="/settings" className="bg-accent text-white font-bold py-2 px-4 rounded-lg hover:bg-orange-500 transition-colors">
                Go to Settings
            </NavLink>
        </div>
      );
  }

  if (error) {
    return <div className="flex items-center justify-center h-full bg-red-100 text-red-700 p-4 rounded-lg text-center" style={{ minHeight: '400px' }}>Error: {error.message}</div>;
  }

  if (!isReady) {
    return <div className="flex items-center justify-center h-full bg-gray-200 rounded-lg" style={{ minHeight: '400px' }}><Loader size="sm" /></div>;
  }

  return (
    <div className="relative w-full h-full rounded-lg" style={{ minHeight: '400px' }}>
        <div ref={mapRef} className="w-full h-full" aria-label="Route map preview" />
        {directionsError && (
             <div className="absolute inset-0 flex items-center justify-center bg-red-50 bg-opacity-90 p-4 text-center rounded-lg">
                <div className="p-4 rounded-md text-red-800">
                    <h4 className="font-bold">Could Not Calculate Route</h4>
                    <p className="text-sm">{directionsError}</p>
                </div>
            </div>
        )}
        {!directionsError && stops.length < 2 && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 bg-opacity-80 text-text-secondary p-4 text-center rounded-lg">
                At least 2 stops are needed to draw a route on the map.
            </div>
        )}
    </div>
  );
};

export default GoogleMapPreview;
