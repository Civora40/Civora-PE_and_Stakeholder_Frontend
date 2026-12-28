'use client';

import React, { useEffect, useState } from 'react';
import { MapPin, X, Navigation, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';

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
  const { addresses, selectedAddressId, addAddress } = useMarketplace();
  const activeAddresses = addresses.filter((a) => !a.archived);

  const [draftAddressId, setDraftAddressId] = useState(selectedAddressId);
  const [draftRadius, setDraftRadius] = useState(radiusKm);
  const [manualMode, setManualMode] = useState(false);
  const [manualLocality, setManualLocality] = useState('');
  const [manualState, setManualState] = useState('Lagos');
  const [manualLabel, setManualLabel] = useState('');
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

  if (!open) return null;

  const handleUseMyLocation = () => {
    setErrorMsg(null);
    setGeoMessage(
      'Location access requires explicit browser permission and verified coordinates. For this preview, select a saved project area or enter your state and locality manually.'
    );
  };

  const handleApply = () => {
    setErrorMsg(null);
    if (manualMode) {
      if (!manualLocality.trim()) {
        setErrorMsg("We couldn't locate that address. Select your area or enter another address.");
        return;
      }
      const created = addAddress({
        label: manualLabel.trim() || `${manualLocality.trim()} Project Site`,
        projectName: manualLabel.trim() || `${manualLocality.trim()} Site`,
        street: `${manualLocality.trim()}, ${manualState.trim()}`,
        locality: manualLocality.trim(),
        state: manualState.trim(),
        lat: manualLocality.toLowerCase().includes('ikeja')
          ? 6.5833
          : manualLocality.toLowerCase().includes('lekki')
            ? 6.4474
            : 6.4972,
        lng: manualLocality.toLowerCase().includes('lekki') ? 3.4723 : 3.3566,
        contactName: 'Site Receiver',
        contactPhone: '',
        isDefault: false,
        serviceable: true,
        archived: false,
        hasPin: false,
      });
      onApply({ addressId: created.id, radiusKm: draftRadius, locationSelected: true });
      onClose();
      return;
    }

    onApply({ addressId: draftAddressId, radiusKm: draftRadius, locationSelected: true });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delivery-location-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="delivery-location-dialog-title"
              className="text-lg font-extrabold text-[#18243D] font-['Encode_Sans_Condensed',sans-serif]"
            >
              Choose Delivery Location &amp; Search Radius
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Your delivery location is independent of your registration and billing address.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close delivery location dialog"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Consent-based geolocation option */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3">
          <button
            type="button"
            onClick={handleUseMyLocation}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#18243D] hover:text-[#3B68DE] min-h-[36px]"
          >
            <Navigation className="w-4 h-4 text-[#4FAAA7]" aria-hidden="true" />
            <span>Use my location (with permission)</span>
          </button>
          <button
            type="button"
            onClick={() => setManualMode((v) => !v)}
            className="text-xs font-bold text-[#3B68DE] hover:underline"
          >
            {manualMode ? 'Choose saved project site' : 'Enter state & locality manually'}
          </button>
        </div>

        {geoMessage && (
          <div className="flex items-start gap-2 bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-950">
            <AlertCircle className="w-4 h-4 text-[#3B68DE] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{geoMessage}</span>
          </div>
        )}

        {errorMsg && (
          <div role="alert" className="flex items-start gap-2 bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-900 font-medium">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {!manualMode ? (
          <fieldset className="space-y-2">
            <legend className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Saved project delivery locations
            </legend>
            {activeAddresses.map((addr) => {
              const selected = draftAddressId === addr.id;
              return (
                <label
                  key={addr.id}
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                    selected ? 'border-[#18243D] bg-[#18243D]/5' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="delivery-site"
                    checked={selected}
                    onChange={() => setDraftAddressId(addr.id)}
                    className="mt-1"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#18243D] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#4FAAA7] shrink-0" aria-hidden="true" />
                      <span>{addr.locality}, {addr.state} — {addr.label}</span>
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{addr.projectName}</p>
                    {!addr.hasPin && (
                      <p className="text-[11px] text-amber-800 mt-0.5">
                        Locality-level search (no verified coordinate pin)
                      </p>
                    )}
                  </div>
                </label>
              );
            })}
          </fieldset>
        ) : (
          <div className="space-y-3">
            <div>
              <label htmlFor="manual-state" className="block text-xs font-semibold text-slate-700 mb-1">
                State *
              </label>
              <input
                id="manual-state"
                value={manualState}
                onChange={(e) => setManualState(e.target.value)}
                placeholder="e.g. Lagos"
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl"
              />
            </div>
            <div>
              <label htmlFor="manual-locality" className="block text-xs font-semibold text-slate-700 mb-1">
                Locality / Area *
              </label>
              <input
                id="manual-locality"
                value={manualLocality}
                onChange={(e) => setManualLocality(e.target.value)}
                placeholder="e.g. Surulere, Ikeja, Yaba, Lekki"
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl"
              />
            </div>
            <div>
              <label htmlFor="manual-label" className="block text-xs font-semibold text-slate-700 mb-1">
                Project label (optional)
              </label>
              <input
                id="manual-label"
                value={manualLabel}
                onChange={(e) => setManualLabel(e.target.value)}
                placeholder="e.g. Yaba Culvert Site"
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl"
              />
            </div>
          </div>
        )}

        {/* Radio Radius Options */}
        <fieldset className="space-y-2 pt-2 border-t border-slate-100">
          <legend className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Search radius (straight-line)
          </legend>
          <div className="flex flex-wrap gap-2">
            {RADIUS_OPTIONS.map((km) => (
              <label
                key={km}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer min-h-[40px] ${
                  draftRadius === km
                    ? 'bg-[#18243D] text-white border-[#18243D]'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="search-radius"
                  value={km}
                  checked={draftRadius === km}
                  onChange={() => setDraftRadius(km)}
                  className="sr-only"
                />
                <span>{km} km</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 min-h-[44px]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#18243D] text-white hover:bg-[#001237] min-h-[44px]"
          >
            <CheckCircle2 className="w-4 h-4 text-[#4FAAA7]" aria-hidden="true" />
            <span>Apply location</span>
          </button>
        </div>
      </div>
    </div>
  );
}
