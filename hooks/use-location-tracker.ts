import { useEffect, useState, useRef } from 'react';
import * as Location from 'expo-location';
import { Platform } from 'react-native';

export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  altitude: number | null;
  heading: number | null;
  speed: number | null;
  address: string | null;
  timestamp: number;
}

export interface LocationState {
  location: LocationData | null;
  isLoading: boolean;
  error: string | null;
  isTracking: boolean;
  gpsStatus: 'searching' | 'connected' | 'error' | 'denied';
}

const DEFAULT_STATE: LocationState = {
  location: null,
  isLoading: true,
  error: null,
  isTracking: false,
  gpsStatus: 'searching',
};

export function useLocationTracker() {
  const [state, setState] = useState<LocationState>(DEFAULT_STATE);
  const subscriberRef = useRef<Location.LocationSubscription | null>(null);

  useEffect(() => {
    let isMounted = true;

    const initializeLocation = async () => {
      try {
        // Request location permissions
        const { status } = await Location.requestForegroundPermissionsAsync();
        
        if (status !== 'granted') {
          if (isMounted) {
            setState((prev) => ({
              ...prev,
              isLoading: false,
              error: 'Location permission denied',
              gpsStatus: 'denied',
            }));
          }
          return;
        }

        // Check if location services are enabled
        const servicesEnabled = await Location.hasServicesEnabledAsync();
        if (!servicesEnabled) {
          if (isMounted) {
            setState((prev) => ({
              ...prev,
              isLoading: false,
              error: 'Location services are disabled',
              gpsStatus: 'error',
            }));
          }
          return;
        }

        // Start watching location
        subscriberRef.current = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 1000, // Update every 1 second
            distanceInterval: 5, // Or every 5 meters
          },
          async (newLocation) => {
            if (!isMounted) return;

            const { coords } = newLocation;
            let address: string | null = null;

            try {
              // Reverse geocode to get address
              const reverseGeocode = await Location.reverseGeocodeAsync({
                latitude: coords.latitude,
                longitude: coords.longitude,
              });

              if (reverseGeocode.length > 0) {
                const geo = reverseGeocode[0];
                const parts = [geo.street, geo.city, geo.region, geo.country].filter(Boolean);
                address = parts.join(', ');
              }
            } catch (err) {
              console.warn('Reverse geocoding failed:', err);
              // Continue without address
            }

            const locationData: LocationData = {
              latitude: coords.latitude,
              longitude: coords.longitude,
              accuracy: coords.accuracy,
              altitude: coords.altitude,
              heading: coords.heading,
              speed: coords.speed,
              address,
              timestamp: newLocation.timestamp,
            };

            setState((prev) => ({
              ...prev,
              location: locationData,
              isLoading: false,
              isTracking: true,
              gpsStatus: 'connected',
              error: null,
            }));
          }
        );

        // Get initial location
        const initialLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

        const { coords } = initialLocation;
        let address: string | null = null;

        try {
          const reverseGeocode = await Location.reverseGeocodeAsync({
            latitude: coords.latitude,
            longitude: coords.longitude,
          });

          if (reverseGeocode.length > 0) {
            const geo = reverseGeocode[0];
            const parts = [geo.street, geo.city, geo.region, geo.country].filter(Boolean);
            address = parts.join(', ');
          }
        } catch (err) {
          console.warn('Reverse geocoding failed:', err);
        }

        if (isMounted) {
          setState((prev) => ({
            ...prev,
            location: {
              latitude: coords.latitude,
              longitude: coords.longitude,
              accuracy: coords.accuracy,
              altitude: coords.altitude,
              heading: coords.heading,
              speed: coords.speed,
              address,
              timestamp: initialLocation.timestamp,
            },
            isLoading: false,
            isTracking: true,
            gpsStatus: 'connected',
            error: null,
          }));
        }
      } catch (err) {
        if (isMounted) {
          setState((prev) => ({
            ...prev,
            isLoading: false,
            error: err instanceof Error ? err.message : 'Unknown error',
            gpsStatus: 'error',
          }));
        }
      }
    };

    initializeLocation();

    return () => {
      isMounted = false;
      if (subscriberRef.current) {
        subscriberRef.current.remove();
      }
    };
  }, []);

  const stopTracking = () => {
    if (subscriberRef.current) {
      subscriberRef.current.remove();
      subscriberRef.current = null;
      setState((prev) => ({
        ...prev,
        isTracking: false,
      }));
    }
  };

  const resumeTracking = async () => {
    try {
      subscriberRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 1000,
          distanceInterval: 5,
        },
        async (newLocation) => {
          const { coords } = newLocation;
          let address: string | null = null;

          try {
            const reverseGeocode = await Location.reverseGeocodeAsync({
              latitude: coords.latitude,
              longitude: coords.longitude,
            });

            if (reverseGeocode.length > 0) {
              const geo = reverseGeocode[0];
              const parts = [geo.street, geo.city, geo.region, geo.country].filter(Boolean);
              address = parts.join(', ');
            }
          } catch (err) {
            console.warn('Reverse geocoding failed:', err);
          }

          setState((prev) => ({
            ...prev,
            location: {
              latitude: coords.latitude,
              longitude: coords.longitude,
              accuracy: coords.accuracy,
              altitude: coords.altitude,
              heading: coords.heading,
              speed: coords.speed,
              address,
              timestamp: newLocation.timestamp,
            },
            isTracking: true,
            gpsStatus: 'connected',
          }));
        }
      );
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: err instanceof Error ? err.message : 'Failed to resume tracking',
        gpsStatus: 'error',
      }));
    }
  };

  return {
    ...state,
    stopTracking,
    resumeTracking,
  };
}
