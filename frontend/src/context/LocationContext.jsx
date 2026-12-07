import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../services/api';

const LocationContext = createContext(null);

export function LocationProvider({ children }) {
  const [countries, setCountries] = useState([]);
  const [viewMode, setViewMode] = useState('global'); // 'global' | 'country' | 'city'
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const [detecting, setDetecting] = useState(false);
  const [geoError, setGeoError] = useState('');

  useEffect(() => {
    apiRequest('/locations/countries')
      .then((res) => setCountries(res.countries || []))
      .catch(() => {});
  }, []);

  const selectGlobalView = useCallback(() => {
    setViewMode('global');
    setSelectedCountry(null);
    setSelectedCity(null);
    setGeoError('');
  }, []);

  const selectCountry = useCallback(
    (countryCodeOrObj) => {
      const target =
        typeof countryCodeOrObj === 'string'
          ? countries.find((c) => c.code === countryCodeOrObj.toUpperCase())
          : countryCodeOrObj;

      if (!target) {
        selectGlobalView();
        return;
      }
      setSelectedCountry(target);
      setSelectedCity(null);
      setViewMode('country');
      setGeoError('');
    },
    [countries, selectGlobalView]
  );

  const selectCityLocation = useCallback(
    (loc) => {
      if (!loc) return;
      const matchedCountry = countries.find((c) => c.code === (loc.countryCode || '').toUpperCase());
      if (matchedCountry) {
        setSelectedCountry(matchedCountry);
      } else if (loc.country) {
        setSelectedCountry({
          code: loc.countryCode || '',
          name: loc.country,
          lat: loc.lat,
          lng: loc.lng,
          gridFactorKgPerKwh: 0.475
        });
      }
      setSelectedCity({
        city: loc.city || loc.name || '',
        stateProvince: loc.stateProvince || '',
        country: loc.country || matchedCountry?.name || '',
        countryCode: (loc.countryCode || matchedCountry?.code || '').toUpperCase(),
        lat: Number(loc.lat),
        lng: Number(loc.lng),
        timezone: loc.timezone || 'UTC'
      });
      setViewMode('city');
      setGeoError('');
    },
    [countries]
  );

  const searchWorldwide = useCallback(async (query, countryCode = '') => {
    if (!query || query.trim().length < 2) return [];
    const params = new URLSearchParams({ q: query.trim() });
    if (countryCode) params.set('countryCode', countryCode);
    const data = await apiRequest(`/locations/search?${params.toString()}`);
    return data.results || [];
  }, []);

  const detectCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoError('Browser geolocation is not supported on this device.');
      return;
    }
    setDetecting(true);
    setGeoError('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await apiRequest(`/locations/reverse?lat=${latitude}&lng=${longitude}`);
          if (res.location) {
            selectCityLocation(res.location);
          }
        } catch (err) {
          setGeoError(err.message || 'Could not resolve your coordinates.');
        } finally {
          setDetecting(false);
        }
      },
      (err) => {
        setDetecting(false);
        setGeoError(
          err.code === 1
            ? 'Location permission was declined. You can search any city manually above.'
            : 'Unable to determine your current position.'
        );
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  }, [selectCityLocation]);

  // Active coordinates for environmental queries & map centering
  const activeCoordinates =
    viewMode === 'city' && selectedCity
      ? { lat: selectedCity.lat, lng: selectedCity.lng }
      : viewMode === 'country' && selectedCountry
        ? { lat: selectedCountry.lat, lng: selectedCountry.lng }
        : { lat: 20, lng: 10 }; // Global map center

  const activeLabel =
    viewMode === 'city' && selectedCity
      ? [selectedCity.city, selectedCity.stateProvince, selectedCity.country].filter(Boolean).join(', ')
      : viewMode === 'country' && selectedCountry
        ? selectedCountry.name
        : 'Global Overview (All Countries)';

  return (
    <LocationContext.Provider
      value={{
        countries,
        viewMode,
        setViewMode,
        selectedCountry,
        selectedCity,
        activeCoordinates,
        activeLabel,
        detecting,
        geoError,
        selectGlobalView,
        selectCountry,
        selectCityLocation,
        searchWorldwide,
        detectCurrentLocation
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocationContext must be used within LocationProvider');
  return ctx;
}
