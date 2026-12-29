'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Vendor } from '@/types';

export interface MapVendorPin {
  vendor: Vendor;
  distanceKm: number;
  inRange: boolean;
  deliversHere: boolean;
  totalStockUnits?: number;
}

export interface LocationVendorMapProps {
  centerLat: number;
  centerLng: number;
  siteLabel: string;
  radiusKm: number;
  vendors: MapVendorPin[];
  selectedVendorId?: string | null;
  interactivePin?: boolean;
  heightClassName?: string;
  onSelectCoordinates?: (lat: number, lng: number) => void;
  onSelectVendor?: (vendorId: string) => void;
}

function createSiteIcon(label: string) {
  const safeLabel = label.replace(/[<>&"]/g, '');
  return L.divIcon({
    className: 'civora-site-marker',
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);pointer-events:auto;">
        <div style="background:#001237;color:#D8F2F0;font-family:Inter,sans-serif;font-size:11px;font-weight:700;padding:3px 8px;border-radius:9999px;white-space:nowrap;border:1.5px solid #4FAAA7;box-shadow:0 4px 12px rgba(0,18,55,0.28);margin-bottom:4px;">
          ${safeLabel}
        </div>
        <div style="width:18px;height:18px;border-radius:9999px;background:#4FAAA7;border:3px solid #001237;box-shadow:0 0 0 5px rgba(79,170,167,0.32);"></div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

function createVendorIcon(pin: MapVendorPin, isSelected: boolean) {
  const shortCode = pin.vendor.code.replace('CVM-', '');
  const bg = isSelected
    ? '#4FAAA7'
    : pin.inRange && pin.deliversHere
      ? '#001237'
      : '#64748B';
  const color = isSelected ? '#001237' : '#FFFFFF';
  const border = isSelected ? '#001237' : pin.inRange ? '#4FAAA7' : '#CBD5E1';
  const scale = isSelected ? 'transform:translate(-50%,-50%) scale(1.08);z-index:400;' : 'transform:translate(-50%,-50%);';

  return L.divIcon({
    className: 'civora-vendor-marker',
    html: `
      <div style="${scale}background:${bg};color:${color};border:1.5px solid ${border};font-family:ui-monospace,monospace;font-size:10px;font-weight:700;padding:4px 8px;border-radius:10px;white-space:nowrap;box-shadow:0 4px 10px rgba(0,18,55,0.22);cursor:pointer;display:inline-flex;align-items:center;gap:4px;">
        <span style="width:6px;height:6px;border-radius:9999px;background:${pin.vendor.verified ? '#34D399' : '#FBBF24'};display:inline-block;"></span>
        <span>${shortCode} • ${pin.distanceKm}km</span>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export default function LocationVendorMapInner({
  centerLat,
  centerLng,
  siteLabel,
  radiusKm,
  vendors,
  selectedVendorId,
  interactivePin = true,
  heightClassName = 'h-[320px]',
  onSelectCoordinates,
  onSelectVendor,
}: LocationVendorMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const onSelectCoordsRef = useRef(onSelectCoordinates);
  const onSelectVendorRef = useRef(onSelectVendor);

  useEffect(() => {
    onSelectCoordsRef.current = onSelectCoordinates;
    onSelectVendorRef.current = onSelectVendor;
  }, [onSelectCoordinates, onSelectVendor]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [centerLat, centerLng],
      zoom: 11,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    if (interactivePin) {
      map.on('click', (e: L.LeafletMouseEvent) => {
        onSelectCoordsRef.current?.(
          Number(e.latlng.lat.toFixed(5)),
          Number(e.latlng.lng.toFixed(5))
        );
      });
    }

    // Ensure proper sizing inside modals or flex containers
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-render site marker, radius circle, and vendor pins whenever inputs change
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // Search radius circle
    L.circle([centerLat, centerLng], {
      radius: radiusKm * 1000,
      color: '#4FAAA7',
      weight: 1.5,
      dashArray: '6 4',
      fillColor: '#4FAAA7',
      fillOpacity: 0.1,
    }).addTo(group);

    // Site pin (draggable when interactivePin is enabled)
    const siteMarker = L.marker([centerLat, centerLng], {
      icon: createSiteIcon(siteLabel),
      draggable: interactivePin,
      zIndexOffset: 500,
    }).addTo(group);

    if (interactivePin) {
      siteMarker.on('dragend', () => {
        const pos = siteMarker.getLatLng();
        onSelectCoordsRef.current?.(
          Number(pos.lat.toFixed(5)),
          Number(pos.lng.toFixed(5))
        );
      });
    }

    // Vendor pins
    vendors.forEach((pin) => {
      const isSelected = selectedVendorId === pin.vendor.id;
      const marker = L.marker([pin.vendor.lat, pin.vendor.lng], {
        icon: createVendorIcon(pin, isSelected),
        zIndexOffset: isSelected ? 450 : pin.inRange ? 200 : 50,
      }).addTo(group);

      const safeName = pin.vendor.name.replace(/[<>&"]/g, '');
      const safeLocality = `${pin.vendor.locality}, ${pin.vendor.state}`.replace(/[<>&"]/g, '');
      const stockText =
        pin.totalStockUnits !== undefined ? ` • ${pin.totalStockUnits} units stocked` : '';

      marker.bindTooltip(
        `<div style="font-family:Inter,sans-serif;font-size:11px;line-height:1.35;">
          <strong>${safeName}</strong><br/>
          <span>${safeLocality} • ~${pin.distanceKm} km${stockText}</span><br/>
          <span style="color:${pin.deliversHere ? '#047857' : '#B91C1C'};font-weight:600;">
            ${pin.deliversHere ? 'Delivers to this location' : 'Outside delivery zone'}
          </span>
        </div>`,
        { direction: 'top', offset: [0, -14] }
      );

      marker.on('click', () => {
        onSelectVendorRef.current?.(pin.vendor.id);
      });
    });

    // Smoothly adjust view to center on the user's location with appropriate zoom for radius
    const targetZoom =
      radiusKm <= 5 ? 13 : radiusKm <= 10 ? 12 : radiusKm <= 25 ? 11 : radiusKm <= 50 ? 10 : 9;
    map.setView([centerLat, centerLng], targetZoom, { animate: true });
    map.invalidateSize();
  }, [centerLat, centerLng, siteLabel, radiusKm, vendors, selectedVendorId, interactivePin]);

  return (
    <div className={`relative w-full ${heightClassName} rounded-xl overflow-hidden border border-slate-200 bg-slate-100`}>
      <div ref={containerRef} className="w-full h-full z-0" />
      {interactivePin && (
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-[400] bg-[#001237]/88 backdrop-blur-xs text-white text-[11px] font-medium px-2.5 py-1 rounded-lg shadow-sm border border-white/15">
          Click anywhere on the map or drag pin to set location
        </div>
      )}
    </div>
  );
}
