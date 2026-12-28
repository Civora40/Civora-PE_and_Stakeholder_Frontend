'use client';

import React from 'react';
import Link from 'next/link';
import {
  MapPin,
  Scale,
  Layers,
  Lock,
  Truck,
  Store,
  ShieldCheck,
  Plus,
  Info,
} from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { PublicHeroFrame } from '@/components/layout/PublicHeroFrame';

const BUYER_JOURNEY = [
  {
    icon: MapPin,
    step: '01',
    title: 'Select Project Delivery Site (Independent of Registration)',
    detail:
      'Set your active construction site without altering your corporate billing profile. Choose a 5–100 km straight-line radius; Civora proposes expansion only with your confirmation.',
    href: '/buyer/addresses',
    cta: 'Open Address Book',
    tone: 'mist' as const,
  },
  {
    icon: Scale,
    step: '02',
    title: 'Choose Brand, Exact Variant & Custom Packaging',
    detail:
      'Manufacturer brands are distinct from vendors. Select 50 kg bags, 25 kg bags, or custom 2 kg waterproofing tubs—or register a custom material under Others for immediate RFQ use.',
    href: '/shop',
    cta: 'Browse Materials',
    tone: 'teal' as const,
  },
  {
    icon: Layers,
    step: '03',
    title: 'Detect Shortages & Opt Into Split Sourcing',
    detail:
      'When requesting 200 bags and the nearest depot holds 100, Civora surfaces nearby stock and requires explicit buyer approval before creating a split-sourcing RFQ—zero silent allocation.',
    href: '/products/prod-cement-3x?qty=200',
    cta: 'Try 200-Bag Split Flow',
    tone: 'mist' as const,
  },
  {
    icon: Lock,
    step: '04',
    title: 'Draft, Edit, Lock-on-Acknowledge & Compare Quotes',
    detail:
      'Drafts can be edited or deleted freely. Submitted RFQs remain editable only within the server window before a vendor acknowledges—locking edits so quotes match an immutable snapshot.',
    href: '/buyer/rfqs',
    cta: 'Inspect My RFQs',
    tone: 'teal' as const,
  },
  {
    icon: Truck,
    step: '05',
    title: 'Track Fulfilment & Submit Verified Reviews',
    detail:
      'Monitor timestamped dispatch, partial deliveries, waybills, and exceptions. Once full delivery is confirmed, verified buyer ratings unlock for quality, speed, and communication.',
    href: '/buyer/orders',
    cta: 'View Order Timelines',
    tone: 'mist' as const,
  },
];

export default function HowItWorksPage() {
  const { protectedHref } = useMarketplace();
  return (
    <div className="w-full pb-12">
      <PublicHeroFrame
        imageSrc="/images/architectural_model.jpg"
        imageAlt="Construction procurement workflow"
        eyebrow="End-to-End Procurement Process"
        titleLine1="From Sourcing"
        titleLine2="To Verified Delivery."
        subtitle="A straightforward, auditable process designed for civil engineers, site buyers, and verified construction material suppliers."
        metaLeft="[ 5-STAGE BUYER FLOW ]"
        metaRight="[ VENDOR & MODERATION GOVERNANCE ]"
      >
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
          <Link
            href="/shop"
            className="inline-flex items-center justify-between sm:justify-start gap-3.5 pl-5 pr-1.5 py-1.5 rounded-xl bg-[#D8F2F0] hover:bg-[#4FAAA7] text-[#001237] text-sm font-bold transition-colors group min-h-[48px]"
          >
            <span>Browse Materials</span>
            <span className="w-9 h-9 rounded-lg bg-[#001237] text-white flex items-center justify-center transition-transform group-hover:rotate-90 shrink-0">
              <Plus className="w-4 h-4" aria-hidden="true" />
            </span>
          </Link>
          <Link
            href={protectedHref('/buyer/rfqs/new', 'buyer')}
            className="inline-flex items-center justify-between sm:justify-start gap-3.5 pl-5 pr-1.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold transition-colors group min-h-[48px]"
          >
            <span>Create an RFQ</span>
            <span className="w-9 h-9 rounded-lg bg-white text-[#001237] flex items-center justify-center transition-transform group-hover:rotate-90 shrink-0">
              <Plus className="w-4 h-4" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </PublicHeroFrame>

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-12">

      {/* Section [02] — Buyer Journey */}
      <section className="space-y-6">
        <div className="border-t border-slate-200 pt-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500">
          <span>{'// BUYER PROCUREMENT JOURNEY'}</span>
          <span>[ 02 ]</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7">
            <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.08] text-[#001237]">
              How Buyers Source &amp; Track Materials.
            </h2>
          </div>
          <div className="lg:col-span-5 bg-[#EEF2F7] rounded-2xl p-4 flex items-start gap-2.5 text-xs text-[#001237]">
            <Info className="w-4 h-4 text-[#3B68DE] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong>What is an RFQ?</strong> An RFQ is a Request for Quotation. It tells suppliers what you need so they can respond with pricing, availability and delivery terms.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {BUYER_JOURNEY.map((item) => {
            const Icon = item.icon;
            const isTeal = item.tone === 'teal';
            return (
              <div
                key={item.step}
                className={`rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5 ${
                  isTeal ? 'bg-[#D8F2F0] text-[#001237]' : 'bg-[#EEF2F7] text-[#001237]'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#001237] text-[#D8F2F0] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#001237]/60">
                      STEP {item.step}
                    </span>
                    <h3 className="text-lg sm:text-xl font-semibold tracking-[-0.01em] text-[#001237]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#001237]/80 max-w-2xl leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
                <Link
                  href={item.href.startsWith('/buyer') ? protectedHref(item.href, 'buyer') : item.href}
                  className="inline-flex items-center gap-3 pl-4 pr-1.5 py-1.5 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D] shrink-0 group self-start md:self-center"
                >
                  <span>{item.cta}</span>
                  <span className="w-7 h-7 rounded-lg bg-white text-[#001237] flex items-center justify-center transition-transform group-hover:rotate-90">
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section [03] — Framed Dark Container: Vendors & Governance */}
      <section className="rounded-[28px] bg-[#001237] text-white p-6 sm:p-10 lg:p-12 space-y-8">
        <div className="border-t border-white/15 pt-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-white/60">
          <span>{'// VENDORS & GOVERNANCE'}</span>
          <span>[ 03 ]</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#D8F2F0] text-[#001237] rounded-3xl p-7 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <span className="w-11 h-11 rounded-xl bg-[#001237] text-[#D8F2F0] flex items-center justify-center">
                <Store className="w-5 h-5" aria-hidden="true" />
              </span>
              <h2 className="text-2xl font-semibold tracking-[-0.02em]">
                For Verified Vendors &amp; Depots
              </h2>
              <p className="text-sm text-[#001237]/80 leading-relaxed">
                Manage available, reserved, and returned stock with timestamped freshness, preview bulk CSV uploads before committing, acknowledge versioned RFQs, and build an event-verified delivery track record.
              </p>
            </div>
            <Link
              href={protectedHref('/vendor', 'vendor')}
              className="inline-flex items-center gap-3 pl-4 pr-1.5 py-1.5 rounded-xl bg-[#001237] text-white text-xs font-bold w-fit group"
            >
              <span>Open Vendor Portal</span>
              <span className="w-7 h-7 rounded-lg bg-white text-[#001237] flex items-center justify-center transition-transform group-hover:rotate-90">
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </Link>
          </div>

          <div className="bg-[#0C214A] border border-white/10 text-white rounded-3xl p-7 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <span className="w-11 h-11 rounded-xl bg-[#D8F2F0] text-[#001237] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </span>
              <h2 className="text-2xl font-semibold tracking-[-0.02em]">
                Catalogue Integrity &amp; Payment Scope
              </h2>
              <p className="text-sm text-white/75 leading-relaxed">
                Custom material entries, vendor identity checks, and review disputes follow an audited review process with mandatory written reasons—no manual score editing. Online payments remain outside the current preview scope.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center gap-3 pl-4 pr-1.5 py-1.5 rounded-xl bg-[#D8F2F0] text-[#001237] text-xs font-bold w-fit group"
            >
              <span>Contact Procurement Team</span>
              <span className="w-7 h-7 rounded-lg bg-[#001237] text-white flex items-center justify-center transition-transform group-hover:rotate-90">
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}
