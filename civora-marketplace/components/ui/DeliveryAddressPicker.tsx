'use client';

import React from 'react';
import Link from 'next/link';
import { MapPin, ChevronDown, AlertCircle } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';

export function DeliveryAddressPicker({ compact = false }: { compact?: boolean }) {
  const { addresses, selectedAddress, setSelectedAddressId } = useMarketplace();
  const activeAddresses = addresses.filter((a) => !a.archived);

  return (
    <div className={`flex items-center gap-2 ${compact ? '' : 'bg-slate-50 border border-slate-200 rounded-lg px-3 py-2'}`}>
      <MapPin className="w-4 h-4 text-[#4FAAA7] shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {!compact && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Delivering to (independent of registration)
            </span>
            <Link
              href="/buyer/addresses"
              className="text-[11px] font-semibold text-[#3B68DE] hover:underline whitespace-nowrap"
            >
              Manage addresses
            </Link>
          </div>
        )}
        <div className="relative flex items-center">
          <label htmlFor={compact ? 'header-delivery-address' : 'inline-delivery-address'} className="sr-only">
            Select delivery destination
          </label>
          <select
            id={compact ? 'header-delivery-address' : 'inline-delivery-address'}
            value={selectedAddress.id}
            onChange={(e) => setSelectedAddressId(e.target.value)}
            className={`appearance-none bg-transparent pr-6 font-semibold text-[#001237] focus:outline-none cursor-pointer truncate max-w-[200px] sm:max-w-[260px] ${
              compact ? 'text-xs' : 'text-sm w-full'
            }`}
          >
            {activeAddresses.map((addr) => (
              <option key={addr.id} value={addr.id}>
                {addr.locality}, {addr.state} — {addr.label}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-500 pointer-events-none -ml-5 shrink-0" aria-hidden="true" />
        </div>
        {!compact && !selectedAddress.hasPin && (
          <p className="mt-1 flex items-center gap-1 text-[11px] text-amber-700">
            <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Map pin not verified — distance is locality-level estimate.</span>
          </p>
        )}
      </div>
    </div>
  );
}
