'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import type { LocationVendorMapProps, MapVendorPin } from './LocationVendorMapInner';

export type { LocationVendorMapProps, MapVendorPin };

const LocationVendorMapInner = dynamic(() => import('./LocationVendorMapInner'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[320px] rounded-xl border border-slate-200 bg-slate-100 animate-pulse flex items-center justify-center text-xs font-medium text-slate-500">
      Loading interactive location &amp; vendor map...
    </div>
  ),
});

export function LocationVendorMap(props: LocationVendorMapProps) {
  return <LocationVendorMapInner {...props} />;
}
