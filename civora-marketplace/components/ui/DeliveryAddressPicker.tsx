'use client';

import React, { useState } from 'react';
import { MapPin, ChevronDown, AlertCircle, Map } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { DeliveryLocationDialog } from '@/components/ui/DeliveryLocationDialog';

export function DeliveryAddressPicker({ compact = false }: { compact?: boolean }) {
  const { addresses, selectedAddress, setSelectedAddressId } = useMarketplace();
  const [mapOpen, setMapOpen] = useState(false);
  const activeAddresses = addresses.filter((a) => !a.archived);

  if (compact) {
    return (
      <>
        <div className="flex items-center gap-2 w-full min-w-0">
          <MapPin className="w-4 h-4 text-[#4FAAA7] shrink-0" aria-hidden="true" />
          <div className="relative flex-1 min-w-0 flex items-center">
            <label htmlFor="header-delivery-address" className="sr-only">
              Select delivery destination
            </label>
            <select
              id="header-delivery-address"
              value={selectedAddress.id}
              onChange={(e) => setSelectedAddressId(e.target.value)}
              className="w-full appearance-none bg-transparent pr-5 text-xs font-semibold text-[#001237] focus:outline-none cursor-pointer truncate"
            >
              {activeAddresses.map((addr) => (
                <option key={addr.id} value={addr.id}>
                  {addr.locality}, {addr.state} — {addr.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-3.5 h-3.5 text-slate-500 pointer-events-none absolute right-0 shrink-0"
              aria-hidden="true"
            />
          </div>
          <button
            type="button"
            onClick={() => setMapOpen(true)}
            title="Add custom location or pick closest vendors on map"
            aria-label="Open map location picker"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#001237] text-white text-[10px] font-bold hover:bg-[#18243D] shrink-0 transition-colors"
          >
            <Map className="w-3 h-3 text-[#4FAAA7]" aria-hidden="true" />
            <span>Map</span>
          </button>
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

  return (
    <>
      <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 w-full min-w-0">
        <MapPin className="w-4 h-4 text-[#4FAAA7] shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate">
              Delivering to (any address or map pin)
            </span>
            <button
              type="button"
              onClick={() => setMapOpen(true)}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#3B68DE] hover:underline whitespace-nowrap shrink-0"
            >
              <Map className="w-3 h-3" aria-hidden="true" />
              <span>Add / Pin on Map</span>
            </button>
          </div>
          <div className="relative flex items-center">
            <label htmlFor="inline-delivery-address" className="sr-only">
              Select delivery destination
            </label>
            <select
              id="inline-delivery-address"
              value={selectedAddress.id}
              onChange={(e) => setSelectedAddressId(e.target.value)}
              className="w-full appearance-none bg-transparent pr-6 text-sm font-semibold text-[#001237] focus:outline-none cursor-pointer truncate"
            >
              {activeAddresses.map((addr) => (
                <option key={addr.id} value={addr.id}>
                  {addr.locality}, {addr.state} — {addr.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-3.5 h-3.5 text-slate-500 pointer-events-none absolute right-0 shrink-0"
              aria-hidden="true"
            />
          </div>
          {!selectedAddress.hasPin && (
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
