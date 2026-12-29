'use client';

import React, { useState } from 'react';
import { MapPin, ChevronDown, AlertCircle, Map } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { DeliveryLocationDialog } from '@/components/ui/DeliveryLocationDialog';

export function DeliveryAddressPicker({ compact = false }: { compact?: boolean }) {
  const { addresses, selectedAddress, setSelectedAddressId } = useMarketplace();
  const [mapOpen, setMapOpen] = useState(false);
  const activeAddresses = addresses.filter((a) => !a.archived);

  return (
    <>
      <div
        className={`flex items-center gap-2 ${
          compact ? '' : 'bg-slate-50 border border-slate-200 rounded-lg px-3 py-2'
        }`}
      >
        <MapPin className="w-4 h-4 text-[#4FAAA7] shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          {!compact && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Delivering to (any address or map pin)
              </span>
              <button
                type="button"
                onClick={() => setMapOpen(true)}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#3B68DE] hover:underline whitespace-nowrap"
              >
                <Map className="w-3 h-3" aria-hidden="true" />
                <span>Add / Pin on Map</span>
              </button>
            </div>
          )}
          <div className="relative flex items-center gap-1.5">
            <label
              htmlFor={compact ? 'header-delivery-address' : 'inline-delivery-address'}
              className="sr-only"
            >
              Select delivery destination
            </label>
            <select
              id={compact ? 'header-delivery-address' : 'inline-delivery-address'}
              value={selectedAddress.id}
              onChange={(e) => setSelectedAddressId(e.target.value)}
              className={`appearance-none bg-transparent pr-6 font-semibold text-[#001237] focus:outline-none cursor-pointer truncate max-w-[180px] sm:max-w-[240px] ${
                compact ? 'text-xs' : 'text-sm w-full'
              }`}
            >
              {activeAddresses.map((addr) => (
                <option key={addr.id} value={addr.id}>
                  {addr.locality}, {addr.state} — {addr.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-3.5 h-3.5 text-slate-500 pointer-events-none -ml-6 shrink-0"
              aria-hidden="true"
            />
            {compact && (
              <button
                type="button"
                onClick={() => setMapOpen(true)}
                title="Add custom location or pick closest vendors on map"
                aria-label="Open map location picker"
                className="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#001237] text-white text-[10px] font-bold hover:bg-[#18243D] shrink-0"
              >
                <Map className="w-3 h-3 text-[#4FAAA7]" aria-hidden="true" />
                <span>Map</span>
              </button>
            )}
          </div>
          {!compact && !selectedAddress.hasPin && (
            <p className="mt-1 flex items-center gap-1 text-[11px] text-amber-700">
              <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>Map pin not verified — click &ldquo;Add / Pin on Map&rdquo; to set exact coordinates.</span>
            </p>
          )}
        </div>
      </div>

      <DeliveryLocationDialog
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        radiusKm={25}
        onApply={({ addressId }) => {
          setSelectedAddressId(addressId);
        }}
      />
    </>
  );
}
