'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import {
  MapPin,
  X,
  Navigation,
  AlertCircle,
  CheckCircle2,
  Search,
  Loader2,
  ShieldCheck,
  Store,
  Plus,
} from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { calculateStraightLineKm } from '@/lib/mock-data/fixtures';
import {
  GeocodedPlace,
  NIGERIAN_LOCATIONS,
  reverseGeocodeCoords,
  searchLocationSuggestions,
} from '@/lib/location/geocoding';
import { LocationVendorMap } from '@/components/ui/LocationVendorMap';

const RADIUS_OPTIONS = [5, 10, 25, 50, 100];

interface DeliveryLocationDialogProps {
  open: boolean;
  onClose: () => void;
  radiusKm: number;
  onApply: (options: { addressId: string; radiusKm: number; locationSelected: boolean }) => void;
}

export function DeliveryLocationDialog({
  open,
  onClose,
  radiusKm,
  onApply,
}: DeliveryLocationDialogProps) {
  const {
    addresses,
    selectedAddress,
    selectedAddressId,
    addAddress,
    vendors,
    offers,
    protectedHref,
  } = useMarketplace();
  const activeAddresses = addresses.filter((a) => !a.archived);

  const [mode, setMode] = useState<'map' | 'saved'>('map');
  const [draftAddressId, setDraftAddressId] = useState(selectedAddressId);
  const [draftRadius, setDraftRadius] = useState(radiusKm);

  // Dynamic map pin & search state
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeocodedPlace[]>([]);
  const [searching, setSearching] = useState(false);
  const [locatingGps, setLocatingGps] = useState(false);

  const [pinLat, setPinLat] = useState(selectedAddress.lat);
  const [pinLng, setPinLng] = useState(selectedAddress.lng);
  const [pinStreet, setPinStreet] = useState(selectedAddress.street);
  const [pinLocality, setPinLocality] = useState(selectedAddress.locality);
  const [pinState, setPinState] = useState(selectedAddress.state);
  const [pinLabel, setPinLabel] = useState('');
  const [hasCustomPin, setHasCustomPin] = useState(false);
  const [focusedVendorId, setFocusedVendorId] = useState<string | null>(null);

  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setDraftAddressId(selectedAddressId);
    setDraftRadius(radiusKm);
    setPinLat(selectedAddress.lat);
    setPinLng(selectedAddress.lng);
    setPinStreet(selectedAddress.street);
    setPinLocality(selectedAddress.locality);
    setPinState(selectedAddress.state);
    setPinLabel('');
    setHasCustomPin(false);
    setErrorMsg(null);
    setGeoStatus(null);
  }, [open, selectedAddress, selectedAddressId, radiusKm]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  // Debounced live address search via Nominatim + Nigerian directory
  useEffect(() => {
    if (!open || mode !== 'map') return;
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSuggestions([]);
      setSearching(false);
      return;
    }
    let cancelled = false;
    setSearching(true);
    const timer = setTimeout(async () => {
      const results = await searchLocationSuggestions(q);
      if (!cancelled) {
        setSuggestions(results);
        setSearching(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, open, mode]);

  // Active center coordinates depending on mode
  const activeCenter = useMemo(() => {
    if (mode === 'saved') {
      const found = activeAddresses.find((a) => a.id === draftAddressId) || selectedAddress;
      return {
        lat: found.lat,
        lng: found.lng,
        locality: found.locality,
        state: found.state,
        label: found.label,
      };
    }
    return {
      lat: pinLat,
      lng: pinLng,
      locality: pinLocality || 'Selected Site',
      state: pinState || 'Lagos',
      label: pinLabel.trim() || `${pinLocality || 'Pinned Site'}, ${pinState || 'Lagos'}`,
    };
  }, [mode, activeAddresses, draftAddressId, selectedAddress, pinLat, pinLng, pinLocality, pinState, pinLabel]);

  // Compute closest vendors dynamically from the active pinned location
  const enrichedVendors = useMemo(() => {
    return vendors
      .map((vendor) => {
        const distanceKm = calculateStraightLineKm(
          activeCenter.lat,
          activeCenter.lng,
          vendor.lat,
          vendor.lng
        );
        const totalStockUnits = offers
          .filter((o) => o.vendorId === vendor.id)
          .reduce((sum, o) => sum + o.availableQty, 0);
        const deliversHere = !vendor.excludedLocalities.some(
          (ex) => ex.toLowerCase() === activeCenter.locality.toLowerCase()
        );
        const inRange = distanceKm <= draftRadius;
        return { vendor, distanceKm, inRange, deliversHere, totalStockUnits };
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [vendors, offers, activeCenter.lat, activeCenter.lng, activeCenter.locality, draftRadius]);

  const closestInRangeCount = enrichedVendors.filter((v) => v.inRange && v.deliversHere).length;

  if (!open || typeof document === 'undefined') return null;

  const handleSelectSuggestion = (place: GeocodedPlace) => {
    setPinLat(place.lat);
    setPinLng(place.lng);
    setPinStreet(place.street);
    setPinLocality(place.locality);
    setPinState(place.state);
    setSearchQuery(place.displayName);
    setSuggestions([]);
    setHasCustomPin(true);
    setErrorMsg(null);
    setGeoStatus(`Pinned ${place.locality}, ${place.state} (${place.lat.toFixed(4)}, ${place.lng.toFixed(4)})`);
  };

  const handleMapClickCoords = async (lat: number, lng: number) => {
    setPinLat(lat);
    setPinLng(lng);
    setHasCustomPin(true);
    setErrorMsg(null);
    setGeoStatus(`Pin placed at ${lat.toFixed(4)}, ${lng.toFixed(4)} — resolving address...`);
    const resolved = await reverseGeocodeCoords(lat, lng);
    setPinStreet(resolved.street);
    setPinLocality(resolved.locality);
    setPinState(resolved.state);
    setGeoStatus(`Pinned ${resolved.locality}, ${resolved.state} (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
  };

  const handleUseMyLocation = () => {
    setErrorMsg(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setErrorMsg('Browser geolocation is unavailable on this device. Search an address or click the map to drop a pin.');
      return;
    }
    setLocatingGps(true);
    setGeoStatus('Requesting your current GPS location...');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        setMode('map');
        setPinLat(lat);
        setPinLng(lng);
        setHasCustomPin(true);
        const resolved = await reverseGeocodeCoords(lat, lng);
        setPinStreet(resolved.street);
        setPinLocality(resolved.locality);
        setPinState(resolved.state);
        setSearchQuery(resolved.displayName);
        setLocatingGps(false);
        setGeoStatus(`Current GPS location locked: ${resolved.locality}, ${resolved.state}`);
      },
      () => {
        setLocatingGps(false);
        setGeoStatus(null);
        setErrorMsg(
          'Location permission was denied or timed out. Search any Nigerian address above or click directly on the map to pin your site.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const commitActiveLocation = (): string => {
    if (mode === 'saved') {
      return draftAddressId;
    }
    if (!hasCustomPin && pinLocality === selectedAddress.locality && pinLat === selectedAddress.lat) {
      return selectedAddress.id;
    }
    const cleanLocality = pinLocality.trim() || 'Pinned Location';
    const cleanState = pinState.trim() || 'Lagos';
    const created = addAddress({
      label: pinLabel.trim() || `${cleanLocality} Project Site`,
      projectName: pinLabel.trim() || `${cleanLocality} Delivery Location`,
      street: pinStreet.trim() || `${cleanLocality}, ${cleanState}`,
      locality: cleanLocality,
      state: cleanState,
      lat: pinLat,
      lng: pinLng,
      contactName: 'Site Receiver',
      contactPhone: '',
      isDefault: false,
      serviceable: true,
      archived: false,
      hasPin: true,
    });
    return created.id;
  };

  const handleApply = () => {
    setErrorMsg(null);
    if (mode === 'map' && !pinLocality.trim()) {
      setErrorMsg('Search an address, use GPS, or click on the map to select your delivery location.');
      return;
    }
    const addressId = commitActiveLocation();
    onApply({ addressId, radiusKm: draftRadius, locationSelected: true });
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delivery-location-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl max-w-4xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[88vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="delivery-location-dialog-title"
              className="text-lg sm:text-xl font-extrabold text-[#001237] font-['Encode_Sans_Condensed',sans-serif]"
            >
              Choose Delivery Location &amp; Closest Vendors
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Search any address, use your GPS location, or click the map to pin your site and view the nearest available suppliers.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close delivery location dialog"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs + GPS Button */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F4F6F9] border border-slate-200 rounded-xl p-2">
          <div className="inline-flex rounded-lg bg-white border border-slate-200 p-0.5">
            <button
              type="button"
              onClick={() => setMode('map')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
                mode === 'map'
                  ? 'bg-[#001237] text-white'
                  : 'text-slate-600 hover:text-[#001237]'
              }`}
            >
              Search &amp; Pin on Map
            </button>
            <button
              type="button"
              onClick={() => setMode('saved')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
                mode === 'saved'
                  ? 'bg-[#001237] text-white'
                  : 'text-slate-600 hover:text-[#001237]'
              }`}
            >
              Saved Sites ({activeAddresses.length})
            </button>
          </div>

          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={locatingGps}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-[#001237] hover:border-[#4FAAA7] hover:text-[#001237] disabled:opacity-60"
          >
            {locatingGps ? (
              <Loader2 className="w-3.5 h-3.5 text-[#4FAAA7] animate-spin" aria-hidden="true" />
            ) : (
              <Navigation className="w-3.5 h-3.5 text-[#4FAAA7]" aria-hidden="true" />
            )}
            <span>{locatingGps ? 'Locating...' : 'Use my current location'}</span>
          </button>
        </div>

        {geoStatus && (
          <div className="flex items-center gap-2 bg-[#D8F2F0]/55 border border-[#4FAAA7]/60 rounded-xl px-3.5 py-2 text-xs text-[#001237] font-medium">
            <MapPin className="w-3.5 h-3.5 text-[#001237] shrink-0" aria-hidden="true" />
            <span>{geoStatus}</span>
          </div>
        )}

        {errorMsg && (
          <div role="alert" className="flex items-start gap-2 bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-900 font-medium">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Two-Column Body: Left = Search/Saved + Interactive Map, Right = Closest Vendors */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 space-y-3">
            {mode === 'map' ? (
              <>
                {/* Address Search Input + Live Autocomplete */}
                <div className="relative">
                  <label htmlFor="dynamic-location-search" className="sr-only">
                    Search street address, estate, locality, or city
                  </label>
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="dynamic-location-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search any address, estate, or area (e.g. Lekki, Yaba, Wuse II, Ikeja)..."
                    className="w-full pl-10 pr-9 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-[#001237] placeholder:text-slate-400 focus:border-[#001237]"
                  />
                  {searching && (
                    <Loader2 className="w-4 h-4 text-[#4FAAA7] animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
                  )}

                  {suggestions.length > 0 && (
                    <ul className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-[500] max-h-56 overflow-y-auto divide-y divide-slate-100">
                      {suggestions.map((place) => (
                        <li key={place.id}>
                          <button
                            type="button"
                            onClick={() => handleSelectSuggestion(place)}
                            className="w-full text-left px-3.5 py-2.5 hover:bg-[#F4F6F9] flex items-start gap-2.5 transition-colors"
                          >
                            <MapPin className="w-4 h-4 text-[#4FAAA7] shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#001237] truncate">
                                {place.locality}, {place.state}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">{place.displayName}</p>
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Quick Area Chips */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                    Quick areas:
                  </span>
                  {NIGERIAN_LOCATIONS.slice(0, 6).map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => handleSelectSuggestion(loc)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                        pinLocality.toLowerCase() === loc.locality.toLowerCase()
                          ? 'bg-[#001237] text-white border-[#001237]'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {loc.locality}
                    </button>
                  ))}
                </div>

                {/* Editable Site Label / Locality Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    value={pinLabel}
                    onChange={(e) => {
                      setPinLabel(e.target.value);
                      setHasCustomPin(true);
                    }}
                    placeholder="Site label (optional)"
                    aria-label="Site label"
                    className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white"
                  />
                  <input
                    value={pinLocality}
                    onChange={(e) => {
                      setPinLocality(e.target.value);
                      setHasCustomPin(true);
                    }}
                    placeholder="Locality / Area *"
                    aria-label="Locality"
                    className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white"
                  />
                  <input
                    value={pinState}
                    onChange={(e) => {
                      setPinState(e.target.value);
                      setHasCustomPin(true);
                    }}
                    placeholder="State *"
                    aria-label="State"
                    className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white"
                  />
                </div>
              </>
            ) : (
              <fieldset className="space-y-2 max-h-44 overflow-y-auto pr-1">
                <legend className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Saved delivery sites
                </legend>
                {activeAddresses.map((addr) => {
                  const selected = draftAddressId === addr.id;
                  return (
                    <label
                      key={addr.id}
                      className={`flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-colors ${
                        selected ? 'border-[#001237] bg-[#001237]/5' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="delivery-site"
                        checked={selected}
                        onChange={() => setDraftAddressId(addr.id)}
                        className="mt-0.5"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#001237] truncate">
                          {addr.locality}, {addr.state} — {addr.label}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">{addr.street}</p>
                      </div>
                    </label>
                  );
                })}
              </fieldset>
            )}

            {/* Live Interactive Map */}
            <LocationVendorMap
              centerLat={activeCenter.lat}
              centerLng={activeCenter.lng}
              siteLabel={activeCenter.locality}
              radiusKm={draftRadius}
              vendors={enrichedVendors}
              selectedVendorId={focusedVendorId}
              interactivePin={mode === 'map'}
              heightClassName="h-[270px] sm:h-[300px]"
              onSelectCoordinates={handleMapClickCoords}
              onSelectVendor={(id) => setFocusedVendorId(id)}
            />

            {/* Radius Selector */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Search radius:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {RADIUS_OPTIONS.map((km) => (
                  <button
                    key={km}
                    type="button"
                    onClick={() => setDraftRadius(km)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                      draftRadius === km
                        ? 'bg-[#001237] text-white border-[#001237]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {km} km
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Closest Available Vendors List */}
          <div className="lg:col-span-5 bg-[#F4F6F9] border border-slate-200/80 rounded-2xl p-3.5 flex flex-col justify-between gap-3">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#001237] flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-[#4FAAA7]" />
                  <span>Closest Vendors ({closestInRangeCount} in range)</span>
                </h3>
                <span className="text-[10px] font-mono text-slate-500">
                  Sorted nearest
                </span>
              </div>

              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-0.5">
                {enrichedVendors.map(({ vendor, distanceKm, inRange, deliversHere, totalStockUnits }) => {
                  const isFocused = focusedVendorId === vendor.id;
                  return (
                    <div
                      key={vendor.id}
                      onClick={() => setFocusedVendorId(vendor.id)}
                      className={`p-3 rounded-xl border bg-white cursor-pointer transition-all space-y-2 ${
                        isFocused
                          ? 'border-[#001237] ring-1 ring-[#001237]/15 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#001237] truncate flex items-center gap-1">
                            <span>{vendor.name}</span>
                            {vendor.verified && (
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            )}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {vendor.code} • {vendor.locality}, {vendor.state}
                          </p>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold shrink-0 ${
                            inRange && deliversHere
                              ? 'bg-[#D8F2F0] text-[#001237]'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          ~{distanceKm} km
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className={deliversHere ? 'text-emerald-700 font-semibold' : 'text-rose-700 font-semibold'}>
                          {deliversHere
                            ? inRange
                              ? `Available • ${totalStockUnits} units`
                              : `Outside ${draftRadius} km radius`
                            : `Excluded in ${activeCenter.locality}`}
                        </span>
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/vendors/${vendor.id}`}
                            onClick={() => {
                              const id = commitActiveLocation();
                              onApply({ addressId: id, radiusKm: draftRadius, locationSelected: true });
                              onClose();
                            }}
                            className="font-semibold text-slate-600 hover:text-[#001237]"
                          >
                            View
                          </Link>
                          <Link
                            href={protectedHref(`/buyer/rfqs/new?vendorId=${vendor.id}`, 'buyer')}
                            onClick={() => {
                              const id = commitActiveLocation();
                              onApply({ addressId: id, radiusKm: draftRadius, locationSelected: true });
                              onClose();
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#001237] text-white font-bold hover:bg-[#18243D]"
                          >
                            <Plus className="w-3 h-3" /> Select
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <p className="text-[11px] text-slate-500 font-mono">
            Active pin: {activeCenter.locality}, {activeCenter.state} ({activeCenter.lat.toFixed(4)}, {activeCenter.lng.toFixed(4)})
          </p>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 min-h-[42px]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#001237] text-white hover:bg-[#18243D] min-h-[42px]"
            >
              <CheckCircle2 className="w-4 h-4 text-[#4FAAA7]" aria-hidden="true" />
              <span>Save &amp; Use This Location</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
