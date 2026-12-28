'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Wrench,
  HardHat,
  Truck,
  MapPin,
  ShieldCheck,
  Clock,
  Plus,
  CheckCircle2,
} from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { calculateStraightLineKm } from '@/lib/mock-data/fixtures';
import { DeliveryAddressPicker } from '@/components/ui/DeliveryAddressPicker';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PublicHeroFrame } from '@/components/layout/PublicHeroFrame';

interface ServiceOffering {
  id: string;
  idx: string;
  kind: 'equipment' | 'specialist' | 'haulage';
  title: string;
  vendorId: string;
  unitLabel: string;
  spec: string;
  complianceNote: string;
  leadTime: string;
  image: string;
  productId?: string;
}

const PREVIEW_SERVICES: ServiceOffering[] = [
  {
    id: 'srv-boom-pump',
    idx: '01',
    kind: 'equipment',
    title: 'Boom Concrete Pump Hire (36 m Reach)',
    vendorId: 'vnd-ikeja-prime',
    unitLabel: 'Full Day (8 hrs) / Half Day (4 hrs)',
    spec: 'Output up to 90 m³/hr; certified operator included; mobilisation within 25 km.',
    complianceNote: 'HSE Plant Certification available on quotation',
    leadTime: '1–2 days notice',
    image: '/images/hero_tower.jpg',
    productId: 'prod-pump-service',
  },
  {
    id: 'srv-flatbed',
    idx: '02',
    kind: 'haulage',
    title: 'Palletized Flatbed Material Haulage',
    vendorId: 'vnd-lagos-core',
    unitLabel: 'Per trip (10T / 20T flatbed)',
    spec: 'Dedicated cement, rebar, and block transport with optional site offloading labour.',
    complianceNote: 'Waybill issued on dispatch',
    leadTime: 'Same-day / Next-day',
    image: '/images/structural_facade.jpg',
  },
  {
    id: 'srv-weighbridge',
    idx: '03',
    kind: 'haulage',
    title: 'Tipper Aggregate Haulage with Weighbridge Ticket',
    vendorId: 'vnd-apapa-bulk',
    unitLabel: '15T / 30T tipper load',
    spec: 'Bulk granite, sharp sand, and laterite delivery to mainland Lagos project sites.',
    complianceNote: 'Weighbridge slip attached to delivery note',
    leadTime: '1–2 days notice',
    image: '/images/skyline_telemetry.jpg',
  },
  {
    id: 'srv-admixture-consult',
    idx: '04',
    kind: 'specialist',
    title: 'On-Site Waterproofing & Admixture Consultation',
    vendorId: 'vnd-vi-chem',
    unitLabel: 'Per site visit / specification review',
    spec: 'Technical dosage guidance for crystalline waterproofing, plasticisers, and structural grouts.',
    complianceNote: 'BS EN 934-2 datasheet supplied',
    leadTime: '24–48 hours',
    image: '/images/architectural_model.jpg',
  },
];

export default function EquipmentAndServicesPage() {
  const { vendors, selectedAddress, protectedHref } = useMarketplace();
  const [filterKind, setFilterKind] = useState<'all' | 'equipment' | 'specialist' | 'haulage'>('all');
  const [radiusKm, setRadiusKm] = useState<number>(25);

  const enrichedServices = useMemo(() => {
    return PREVIEW_SERVICES.map((srv) => {
      const vendor = vendors.find((v) => v.id === srv.vendorId)!;
      const distanceKm = calculateStraightLineKm(
        selectedAddress.lat,
        selectedAddress.lng,
        vendor.lat,
        vendor.lng
      );
      const deliversHere = !vendor.excludedLocalities.includes(selectedAddress.locality);
      return { srv, vendor, distanceKm, deliversHere };
    })
      .filter((item) => filterKind === 'all' || item.srv.kind === filterKind)
      .filter((item) => item.distanceKm <= radiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [vendors, selectedAddress, filterKind, radiusKm]);

  return (
    <div className="w-full pb-12">
      <PublicHeroFrame
        imageSrc="/images/skyline_telemetry.jpg"
        imageAlt="Construction equipment and specialist field services"
        eyebrow="Plant Hire, Haulage & Specialist Services"
        titleLine1="Site Equipment."
        titleLine2="Specialist Field Support."
        subtitle="Request quotations for concrete pumps, weighbridge-ticketed tippers, flatbed haulage, and technical construction services near your active delivery site."
        metaLeft="[ QUOTE-REQUIRED SERVICE RATES ]"
        metaRight={`[ ACTIVE SITE: ${selectedAddress.locality.toUpperCase()} ]`}
      >
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
          <Link
            href={protectedHref('/buyer/rfqs/new?productId=prod-pump-service&qty=1', 'buyer')}
            className="inline-flex items-center justify-between sm:justify-start gap-3.5 pl-5 pr-1.5 py-1.5 rounded-xl bg-[#D8F2F0] hover:bg-[#4FAAA7] text-[#001237] text-sm font-bold transition-colors group min-h-[48px]"
          >
            <span>Request Service RFQ</span>
            <span className="w-9 h-9 rounded-lg bg-[#001237] text-white flex items-center justify-center transition-transform group-hover:rotate-90 shrink-0">
              <Plus className="w-4 h-4" aria-hidden="true" />
            </span>
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center justify-between sm:justify-start gap-3.5 pl-5 pr-1.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold transition-colors group min-h-[48px]"
          >
            <span>Browse Materials</span>
            <span className="w-9 h-9 rounded-lg bg-white text-[#001237] flex items-center justify-center transition-transform group-hover:rotate-90 shrink-0">
              <Plus className="w-4 h-4" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </PublicHeroFrame>

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-10">

      {/* Section Micro-Header */}
      <div className="border-t border-slate-200 pt-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500">
        <span>{'// AVAILABLE OFFERINGS'}</span>
        <span>[ 02 ]</span>
      </div>

      {/* Filter Bar */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by service type">
          {(
            [
              { id: 'all', label: 'All Offerings', icon: CheckCircle2 },
              { id: 'equipment', label: 'Plant & Machinery Hire', icon: Wrench },
              { id: 'haulage', label: 'Haulage & Logistics', icon: Truck },
              { id: 'specialist', label: 'Specialist Services', icon: HardHat },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilterKind(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors min-h-[40px] ${
                  filterKind === t.id
                    ? 'bg-[#001237] text-white'
                    : 'bg-[#EEF2F7] text-[#001237] hover:bg-[#D8F2F0]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-60">
            <DeliveryAddressPicker compact />
          </div>
          <select
            aria-label="Service search radius"
            value={radiusKm}
            onChange={(e) => setRadiusKm(Number(e.target.value))}
            className="px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-[#F6F8FB] text-[#001237] min-h-[40px]"
          >
            <option value={10}>Within 10 km</option>
            <option value={25}>Within 25 km</option>
            <option value={50}>Within 50 km</option>
            <option value={100}>Within 100 km</option>
          </select>
        </div>
      </section>

      {/* Ferrovant Stone Offering Cards */}
      {enrichedServices.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center space-y-3">
          <Wrench className="w-9 h-9 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-[#001237]">
            No equipment or services within {radiusKm} km of {selectedAddress.locality}.
          </p>
          <button
            type="button"
            onClick={() => setRadiusKm(50)}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#001237] text-white"
          >
            Expand radius to 50 km
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {enrichedServices.map(({ srv, vendor, distanceKm, deliversHere }) => (
            <article
              key={srv.id}
              className="group bg-[#EEF2F7] rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-5 hover:bg-[#E5ECF5] transition-colors"
            >
              <div className="space-y-4">
                <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-[#001237]">
                  <Image
                    src={srv.image}
                    alt={srv.title}
                    fill
                    loading="lazy"
                    unoptimized
                    className="object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white text-[#001237] text-xs font-mono font-bold">
                    {srv.idx}
                  </span>
                  <div className="absolute top-3 right-3">
                    {!deliversHere ? (
                      <StatusBadge label={`Not covering ${selectedAddress.locality}`} tone="danger" icon="warn" />
                    ) : (
                      <span className="px-2.5 py-1 rounded-md bg-[#D8F2F0] text-[#001237] text-[10px] font-bold uppercase tracking-wider">
                        Quote Required
                      </span>
                    )}
                  </div>
                </div>

                <div className="px-1 space-y-2.5">
                  <div>
                    <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#001237]">
                      {srv.title}
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Provider:{' '}
                      <Link href={`/vendors/${vendor.id}`} className="font-bold text-[#3B68DE] hover:underline">
                        {vendor.name} ({vendor.code})
                      </Link>
                    </p>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">{srv.spec}</p>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-white rounded-2xl p-3.5 border border-slate-200/70">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#4FAAA7] shrink-0" />
                      <span>
                        <strong>~{distanceKm} km</strong> ({vendor.locality})
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-[#3B68DE] shrink-0" />
                      <span>Lead: <strong>{srv.leadTime}</strong></span>
                    </div>
                    <div className="sm:col-span-2 flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{srv.complianceNote} • <strong>{srv.unitLabel}</strong></span>
                    </div>
                  </dl>
                </div>
              </div>

              <div className="pt-3.5 border-t border-slate-300/60 px-1 flex items-center justify-between gap-3">
                <Link
                  href={`/vendors/${vendor.id}`}
                  className="text-xs font-bold text-[#001237] hover:text-[#3B68DE]"
                >
                  View provider storefront
                </Link>
                <Link
                  href={protectedHref(
                    srv.productId
                      ? `/buyer/rfqs/new?productId=${srv.productId}&vendorId=${vendor.id}&qty=1`
                      : `/buyer/rfqs/new?vendorId=${vendor.id}`,
                    'buyer'
                  )}
                  className="inline-flex items-center gap-3 pl-4 pr-1.5 py-1.5 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D] group/btn"
                >
                  <span>Request Quote</span>
                  <span className="w-7 h-7 rounded-lg bg-white text-[#001237] flex items-center justify-center transition-transform group-hover/btn:rotate-90">
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
      </div>
    </div>
  );
}
