'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Search,
  MapPin,
  Plus,
  Check,
  ShieldCheck,
  Store,
  FileText,
  Clock,
  Star,
  CheckCircle2,
  AlertCircle,
  Package,
  Scale,
  Truck,
  PhoneCall,
} from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { getPortalHref } from '@/lib/auth/subdomains';
import { calculateStraightLineKm } from '@/lib/mock-data/fixtures';
import { DeliveryLocationDialog } from '@/components/ui/DeliveryLocationDialog';

const CATEGORY_CARDS_6 = [
  {
    idx: '01',
    title: 'Cement & binders',
    description:
      'Portland limestone cement, rapid-setting binders, mortar and crystalline waterproofing admixtures in 2 kg to 1,000 kg packs.',
    image: '/images/products/cement-50kg.jpg',
    href: '/shop?category=Cement+%26+Binders',
  },
  {
    idx: '02',
    title: 'Steel & reinforcement',
    description:
      'High-tensile deformed rebars, BRC mesh and structural steel sections with mill test certificate requests.',
    image: '/images/products/rebar-16mm.svg',
    href: '/shop?category=Reinforcement+%26+Steel',
  },
  {
    idx: '03',
    title: 'Sand & aggregates',
    description:
      'Washed 20 mm granite chippings, sharp sand, gravel and laterite supplied in weighbridge-ticketed tipper loads.',
    image: '/images/products/granite-20mm.svg',
    href: '/shop?category=Aggregates+%26+Sand',
  },
  {
    idx: '04',
    title: 'Construction equipment',
    description:
      'Boom concrete pumps, compactors, generators and site plant hire with operator and mobilisation details.',
    image: '/images/products/boom-pump.svg',
    href: '/equipment-services',
  },
  {
    idx: '05',
    title: 'Specialist services',
    description:
      'Haulage fleets, on-site admixture dosage consultation and technical construction support services.',
    image: '/images/products/waterproofing-2kg.svg',
    href: '/equipment-services',
  },
  {
    idx: '06',
    title: 'Other requirements',
    description:
      'Need an unlisted material or custom packaging size? Register it once to use immediately in your RFQ.',
    image: '/images/products/cement-supaset.svg',
    href: '/shop?custom=true',
  },
];

const EXTRA_CATEGORIES = [
  { label: 'Blocks & masonry', href: '/shop?q=blocks' },
  { label: 'Plumbing & drainage', href: '/shop?q=drainage' },
  { label: 'Electrical supplies', href: '/shop?q=electrical' },
  { label: 'Paints & finishes', href: '/shop?q=waterproofing' },
];

const SAFEGUARD_CARDS = [
  {
    tone: 'teal' as const,
    tag: 'PROXIMITY',
    title: 'Source closer to site',
    body: 'Search within your preferred 5–100 km radius and widen it only when you confirm. Compare delivery options rather than choosing on distance alone.',
    meta: 'Site-First Delivery',
  },
  {
    tone: 'dark' as const,
    tag: 'SPECIFICATION',
    title: 'Request the right materials',
    body: 'Specify exact quantities, package weights (2 kg, 5 kg, 25 kg, 50 kg) and units; request unlisted products under Other requirements when necessary.',
    meta: 'Flexible Packaging',
  },
  {
    tone: 'teal' as const,
    tag: 'STOCK CLARITY',
    title: 'Opt-in split sourcing only',
    body: 'When a single supplier holds less than your requested quantity, Civora surfaces the shortage transparently—split allocation applies only if you approve.',
    meta: 'Zero Silent Allocation',
  },
  {
    tone: 'dark' as const,
    tag: 'RFQ CONTROL',
    title: 'Auditable lock on acknowledgement',
    body: 'Edit or delete drafts freely. Submitted requests remain editable only where marketplace rules permit, locking cleanly once a vendor acknowledges.',
    meta: 'Versioned Snapshots',
  },
  {
    tone: 'teal' as const,
    tag: 'RELIABILITY',
    title: 'Compare supplier performance',
    body: 'Review verified buyer feedback, product quality, delivery speed, returns and cancellations where records are available. New vendors are labeled honestly.',
    meta: 'Verified-Order Reviews',
  },
  {
    tone: 'dark' as const,
    tag: 'EXAMPLE TIMELINE',
    title: 'Know where your request stands',
    body: 'RFQ submitted → Vendor acknowledged → Quotation received → Order processing → Delivered. Track milestones and waybills in one workspace.',
    meta: 'End-to-End Visibility',
  },
];

const FAQS = [
  {
    q: 'What is Civora Vendor Marketplace?',
    a: 'Civora helps construction professionals discover materials, equipment and services, find suppliers and manage procurement requests from quotation to delivery.',
  },
  {
    q: 'How do I find vendors near my project?',
    a: 'Choose your delivery location, search for a product and select a search radius. You can expand the radius to discover suppliers farther away.',
  },
  {
    q: 'Is my delivery address the same as my registration address?',
    a: 'No. You can select a delivery address for your project independently of your registration address.',
  },
  {
    q: "What if the product or package size isn't listed?",
    a: 'Use the Other requirements option to describe the material, quantity, unit and specifications. New catalogue entries may be reviewed before shared publication.',
  },
  {
    q: 'Can I edit or cancel my request?',
    a: 'Draft requests can be edited or deleted. Submitted requests can only be changed or cancelled where the current request status and marketplace rules permit. The interface shows available actions.',
  },
  {
    q: 'How will I know whether a vendor has responded?',
    a: 'Your request history shows acknowledgement and quotation updates when available. After an order is confirmed you can follow delivery milestones.',
  },
  {
    q: 'How are vendors rated?',
    a: 'Vendor ratings and performance indicators are based on eligible procurement records and verified feedback where available. New vendors may not have sufficient history to display a rating.',
  },
  {
    q: 'What happens if a supplier does not have enough stock?',
    a: 'You can search other suppliers, expand your radius or request revised availability. Split procurement applies only if supported and you approve the allocation.',
  },
  {
    q: 'How much does transportation cost?',
    a: 'Delivery costs depend on the supplier, destination, quantities and agreed arrangements. Estimates are identified separately from confirmed quotations.',
  },
  {
    q: 'How can I join as a vendor?',
    a: 'Use Become a vendor to start the approved onboarding process.',
  },
];

const VENDOR_PORTRAIT_IMAGES = [
  '/images/hero_tower.jpg',
  '/images/structural_facade.jpg',
  '/images/curved_glass_facade.jpg',
];

export default function FerrovantCivoraLandingPage() {
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { selectedAddress, setSelectedAddressId, vendors, protectedHref } = useMarketplace();

  const [query, setQuery] = useState('');
  const [radiusKm, setRadiusKm] = useState<number>(25);
  const [locationSelected, setLocationSelected] = useState<boolean>(true);
  const [locationDialogOpen, setLocationDialogOpen] = useState<boolean>(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Section 07 Quick Enquiry form state
  const [enqName, setEnqName] = useState('');
  const [enqEmail, setEnqEmail] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqType, setEnqType] = useState('Buyer Procurement Support');
  const [enqLocation, setEnqLocation] = useState('');
  const [enqDetails, setEnqDetails] = useState('');
  const [enqError, setEnqError] = useState<string | null>(null);
  const [enqSent, setEnqSent] = useState(false);

  const featuredVendors = useMemo(() => {
    return vendors
      .map((vendor) => ({
        vendor,
        distanceKm: calculateStraightLineKm(
          selectedAddress.lat,
          selectedAddress.lng,
          vendor.lat,
          vendor.lng
        ),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 3);
  }, [vendors, selectedAddress]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (query.trim()) qs.set('q', query.trim());
    qs.set('radius', String(radiusKm));
    router.push(`/shop?${qs.toString()}`);
  };

  const handleScrollToHero = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => searchInputRef.current?.focus(), 350);
  };

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setEnqError(null);
    if (!enqName.trim() || !enqEmail.trim() || !enqDetails.trim()) {
      setEnqError('Please enter your name, email address, and project or vendor details.');
      return;
    }
    setEnqSent(true);
  };

  return (
    <div className="w-full">
      {/* ================================================================= */}
      {/* 1. FRAMED FULL-BLEED DARK HERO (Exact Ferrovant Hero Geometry)    */}
      {/* ================================================================= */}
      <section className="p-0 sm:p-3.5 bg-[#F6F8FB]">
        <div className="relative rounded-none sm:rounded-[28px] overflow-hidden bg-[#001237] min-h-[640px] sm:min-h-[720px] lg:min-h-[820px] flex flex-col justify-between">
          {/* Full-bleed background photography */}
          <Image
            src="/images/hero_tower.jpg"
            alt="Construction materials and structural site procurement"
            fill
            priority
            unoptimized
            className="object-cover object-center"
          />
          {/* Deep Civora Navy directional scrim (heavier left & bottom like Ferrovant) */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#001237]/92 via-[#001237]/72 to-[#001237]/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#001237]/95 via-transparent to-[#001237]/50" />

          {/* Top spacer for floating fixed navbar */}
          <div className="h-24 sm:h-28 shrink-0" />

          {/* Left-Aligned Vertical Hero Stack */}
          <div className="relative z-10 max-w-[1200px] w-full mx-auto px-4 sm:px-8 py-5 sm:py-6 space-y-5">
            {/* Eyebrow Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 backdrop-blur-xs max-w-full">
              <span className="w-2 h-2 rounded-full bg-[#4FAAA7] shrink-0" />
              <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] text-white/90 truncate">
                Built for Site Procurement. Delivered Closer.
              </span>
            </div>

            {/* Clean 2-Line Neo-Grotesque H1 (matching Ferrovant proportion) */}
            <h1 className="text-[32px] sm:text-[52px] lg:text-[66px] font-normal tracking-[-0.03em] leading-[1.06] text-white max-w-4xl break-words">
              Source Construction Materials.
              <br />
              <span className="text-[#D8F2F0]">Find Suppliers Closer.</span>
            </h1>

            {/* Subheadline */}
            <p className="text-base sm:text-[17px] text-white/80 leading-relaxed max-w-[560px]">
              Search building materials, equipment and construction services, compare suppliers near your delivery location, request quotations and follow your procurement from request to delivery.
            </p>

            {/* Compact Dark-Glass Proximity Search Strip (directly actionable) */}
            <form
              onSubmit={handleHeroSearch}
              className="max-w-3xl bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-2.5 sm:p-3 grid grid-cols-1 sm:grid-cols-12 gap-2"
            >
              <div className="sm:col-span-5 relative flex items-center bg-white rounded-xl px-3">
                <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2" aria-hidden="true" />
                <label htmlFor="hero-search-input" className="sr-only">
                  What are you looking for?
                </label>
                <input
                  ref={searchInputRef}
                  id="hero-search-input"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search cement, steel, equipment..."
                  className="w-full py-2.5 text-sm text-[#001237] placeholder:text-slate-400 focus:outline-none bg-transparent min-h-[42px]"
                />
              </div>

              <button
                type="button"
                onClick={() => setLocationDialogOpen(true)}
                className="sm:col-span-4 bg-white/95 hover:bg-white rounded-xl px-3 py-2.5 text-left flex items-center gap-2 text-sm text-[#001237] min-h-[42px] transition-colors"
              >
                <MapPin className="w-4 h-4 text-[#4FAAA7] shrink-0" aria-hidden="true" />
                <span className="truncate font-medium">
                  {locationSelected
                    ? `${selectedAddress.locality} (${radiusKm} km)`
                    : 'Select delivery location'}
                </span>
              </button>

              <button
                type="submit"
                className="sm:col-span-3 inline-flex items-center justify-between gap-2 pl-4 pr-1.5 py-1.5 rounded-xl bg-[#D8F2F0] hover:bg-[#4FAAA7] text-[#001237] text-sm font-bold transition-colors group min-h-[42px]"
              >
                <span>Find Suppliers</span>
                <span className="w-8 h-8 rounded-lg bg-[#001237] text-white flex items-center justify-center transition-transform group-hover:rotate-90">
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </span>
              </button>
            </form>

            {/* Ferrovant Dual CTA Row */}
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
                className="inline-flex items-center justify-between sm:justify-start gap-3.5 pl-5 pr-1.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold backdrop-blur-xs transition-colors group min-h-[48px]"
              >
                <span>Create an RFQ</span>
                <span className="w-9 h-9 rounded-lg bg-white text-[#001237] flex items-center justify-center transition-transform group-hover:rotate-90 shrink-0">
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
            </div>
          </div>

          {/* Bottom 2-Tier Anchor Strip (Exact Ferrovant Hero Footer) */}
          <div className="relative z-10 max-w-[1240px] w-full mx-auto px-5 sm:px-8 lg:px-10 pb-6 pt-8 space-y-4">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2.5 text-sm text-white/90">
              {[
                'Site-First Delivery Addresses',
                'Flexible 2–1,000 kg Packaging',
                'Auditable RFQ & Tracking',
              ].map((item) => (
                <div key={item} className="inline-flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-[#D8F2F0] text-[#001237] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                  </span>
                  <span className="font-medium">{item}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-white/15 pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.12em] text-white/65">
              <span>[ MATERIALS, EQUIPMENT &amp; SERVICES ]</span>
              <span>[ CIVORA PROCUREMENT ]</span>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION [ 02 ] — // HOW CIVORA WORKS (About + 4 Alternating Cards)*/}
      {/* ================================================================= */}
      <section className="bg-[#F6F8FB] py-16 sm:py-24">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Ferrovant Section Micro-Header */}
          <div className="border-t border-slate-200/90 pt-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500">
            <span>{'// HOW CIVORA WORKS'}</span>
            <span>[ 02 ]</span>
          </div>

          {/* 50/50 Editorial Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Portrait Photo + Floating Overlays */}
            <div className="lg:col-span-6 relative">
              <div className="relative aspect-[4/4.4] rounded-3xl overflow-hidden bg-[#001237] shadow-sm">
                <Image
                  src="/images/architectural_model.jpg"
                  alt="Construction engineering materials planning"
                  fill
                  loading="lazy"
                  unoptimized
                  className="object-cover"
                />
                {/* Top-Left White Pill */}
                <span className="absolute top-5 left-5 px-3 py-1.5 rounded-md bg-white text-[#001237] text-[11px] font-bold uppercase tracking-[0.1em] shadow-xs">
                  Procurement in Action
                </span>
                {/* Bottom-Left Dark Glass Overlay Card */}
                <div className="absolute bottom-5 left-5 right-5 sm:right-auto bg-[#001237]/90 backdrop-blur-md border border-white/15 rounded-2xl p-4 flex items-center gap-4 text-white">
                  <span className="w-12 h-12 rounded-full border-2 border-[#4FAAA7] text-[#D8F2F0] font-bold text-lg flex items-center justify-center shrink-0">
                    04
                  </span>
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#4FAAA7]">
                      Structured Stages
                    </p>
                    <p className="text-base font-semibold leading-tight">
                      Request to Site Delivery
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Editorial Copy */}
            <div className="lg:col-span-6 space-y-6">
              <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.08] text-[#001237]">
                Make Better Procurement Decisions Closer to Your Site.
              </h2>
              <div className="space-y-4 text-base text-slate-600 leading-relaxed">
                <p>
                  Civora brings location, inventory, quotations and verified vendor feedback into a single procurement experience—purpose-built for civil engineers, site buyers, and verified material suppliers.
                </p>
                <p>
                  An RFQ (Request for Quotation) tells nearby suppliers exactly what your project needs—quantities, package weights, and site delivery address—so they can respond with transparent pricing, availability and delivery terms.
                </p>
              </div>
              <div className="pt-2">
                <Link
                  href="/how-it-works"
                  className="inline-flex items-center gap-3.5 pl-5 pr-1.5 py-1.5 rounded-xl bg-[#001237] text-white text-sm font-semibold hover:bg-[#18243D] transition-colors group"
                >
                  <span>Explore How It Works</span>
                  <span className="w-9 h-9 rounded-lg bg-white text-[#001237] flex items-center justify-center transition-transform group-hover:rotate-90">
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </span>
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom 4-Column Alternating Capability Cards (Slate Mist <-> Soft Teal) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-4">
            {[
              { value: '5–100 km', label: 'Configurable straight-line search radius', tone: 'mist' },
              { value: '2–1,000 kg', label: 'Flexible packaging & custom unlisted specs', tone: 'teal' },
              { value: '4 Steps', label: 'Find, compare, request quote & track delivery', tone: 'mist' },
              { value: '100%', label: 'Reviews tied to verified completed orders', tone: 'teal' },
            ].map((card) => (
              <div
                key={card.value}
                className={`rounded-2xl p-7 flex flex-col justify-between min-h-[168px] ${
                  card.tone === 'teal' ? 'bg-[#D8F2F0] text-[#001237]' : 'bg-[#EEF2F7] text-[#001237]'
                }`}
              >
                <p className="text-4xl sm:text-5xl font-medium tracking-[-0.03em]">{card.value}</p>
                <p className="text-sm text-slate-700 mt-4 leading-snug">{card.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION [ 03 ] — // BROWSE CATEGORIES (3x2 Ferrovant Grid, White) */}
      {/* ================================================================= */}
      <section id="categories" className="bg-white py-16 sm:py-24 scroll-mt-20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="border-t border-slate-200/90 pt-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500">
            <span>{'// BROWSE CATEGORIES'}</span>
            <span>[ 03 ]</span>
          </div>

          {/* Split Intro Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7">
              <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.08] text-[#001237]">
                Find What Your Project Needs.
              </h2>
            </div>
            <div className="lg:col-span-5 space-y-4">
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Explore construction materials, equipment and specialist services by category, or register custom site specifications under Other requirements.
              </p>
              <Link
                href="/shop"
                className="inline-flex items-center gap-3.5 pl-5 pr-1.5 py-1.5 rounded-xl bg-[#001237] text-white text-sm font-semibold hover:bg-[#18243D] transition-colors group"
              >
                <span>Explore All Categories</span>
                <span className="w-8 h-8 rounded-lg bg-white text-[#001237] flex items-center justify-center transition-transform group-hover:rotate-90">
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
            </div>
          </div>

          {/* 3×2 Ferrovant Stone Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CATEGORY_CARDS_6.map((cat) => (
              <Link
                key={cat.idx}
                href={cat.href}
                className="group bg-[#EEF2F7] rounded-3xl p-4 flex flex-col justify-between gap-5 hover:bg-[#E5ECF5] transition-colors"
              >
                <div className="space-y-4">
                  {/* Inset Rounded Landscape Image + White Index Badge */}
                  <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#001237]">
                    <Image
                      src={cat.image}
                      alt={cat.title}
                      fill
                      loading="lazy"
                      unoptimized
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white text-[#001237] text-xs font-mono font-bold shadow-xs">
                      {cat.idx}
                    </span>
                  </div>

                  <div className="px-1 space-y-2">
                    <h3 className="text-xl font-semibold tracking-[-0.02em] text-[#001237]">
                      {cat.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {cat.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3.5 border-t border-slate-300/60 px-1 flex items-center justify-between">
                  <span className="text-sm font-bold text-[#001237]">Explore Category</span>
                  <span className="w-9 h-9 rounded-lg bg-[#001237] text-white flex items-center justify-center transition-transform group-hover:rotate-90">
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Additional 4 Phase 01A Category Shortcuts */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/80">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
              More categories:
            </span>
            <div className="flex flex-wrap gap-2">
              {EXTRA_CATEGORIES.map((c) => (
                <Link
                  key={c.label}
                  href={c.href}
                  className="px-3.5 py-2 rounded-xl bg-[#EEF2F7] hover:bg-[#D8F2F0] text-xs font-semibold text-[#001237] transition-colors"
                >
                  {c.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION [ 04 ] — // NEARBY SUPPLIERS (3 Tall Portrait Cards)      */}
      {/* ================================================================= */}
      <section id="suppliers" className="bg-[#F6F8FB] py-16 sm:py-24 scroll-mt-20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="border-t border-slate-200/90 pt-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500">
            <span>{'// NEARBY SUPPLIERS'}</span>
            <span>[ 04 ]</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7">
              <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.08] text-[#001237]">
                Suppliers Near {locationSelected ? selectedAddress.locality : 'Your Project'}.
              </h2>
            </div>
            <div className="lg:col-span-5 space-y-4">
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Compare nearby material depots based on your delivery location, stock freshness, and verified performance before requesting a quotation.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/vendors"
                  className="inline-flex items-center gap-3.5 pl-5 pr-1.5 py-1.5 rounded-xl bg-[#001237] text-white text-sm font-semibold hover:bg-[#18243D] transition-colors group"
                >
                  <span>Browse All Vendors</span>
                  <span className="w-8 h-8 rounded-lg bg-white text-[#001237] flex items-center justify-center transition-transform group-hover:rotate-90">
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setLocationDialogOpen(true)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-300 bg-white text-[#001237] hover:border-[#001237] min-h-[44px]"
                >
                  Change location ({radiusKm} km)
                </button>
              </div>
            </div>
          </div>

          {/* 3-Column Tall Portrait Supplier Cards (Exact Ferrovant Section 04 Geometry) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredVendors.map(({ vendor, distanceKm }, i) => (
              <Link
                key={vendor.id}
                href={`/vendors/${vendor.id}`}
                className="group relative aspect-[4/4.2] sm:aspect-[3/3.7] rounded-3xl overflow-hidden bg-[#001237] flex flex-col justify-between p-5 text-white shadow-sm"
              >
                <Image
                  src={VENDOR_PORTRAIT_IMAGES[i % VENDOR_PORTRAIT_IMAGES.length]}
                  alt={vendor.name}
                  fill
                  loading="lazy"
                  unoptimized
                  className="object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#001237]/95 via-[#001237]/30 to-[#001237]/45" />

                {/* Top Overlay */}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {vendor.logoUrl && (
                      <span className="w-9 h-9 rounded-xl bg-white p-1 flex items-center justify-center shadow-sm shrink-0 overflow-hidden">
                        <Image
                          src={vendor.logoUrl}
                          alt={`${vendor.name} brand icon`}
                          width={32}
                          height={32}
                          unoptimized
                          className="w-full h-full object-contain"
                        />
                      </span>
                    )}
                    <span className="px-3 py-1 rounded-md bg-[#D8F2F0] text-[#001237] text-[11px] font-bold uppercase tracking-wider">
                      {vendor.verified ? `${vendor.code} • Verified` : `${vendor.code} • New`}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-white/85">[ 0{i + 1} ]</span>
                </div>

                {/* Bottom Overlay */}
                <div className="relative z-10 space-y-3">
                  <h3 className="text-2xl font-medium tracking-[-0.02em] leading-snug">
                    {vendor.name}
                  </h3>
                  <div className="border-t border-white/20 pt-3 flex items-center justify-between text-xs text-white/85">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#4FAAA7]" aria-hidden="true" />
                      ~{distanceKm} km ({vendor.locality})
                    </span>
                    <span className="inline-flex items-center gap-1">
                      {vendor.metrics.qualityRating !== null ? (
                        <>
                          <Star className="w-3.5 h-3.5 text-[#4FAAA7] fill-[#4FAAA7]" aria-hidden="true" />
                          {vendor.metrics.qualityRating}/5 ({vendor.metrics.verifiedReviewsCount})
                        </>
                      ) : (
                        'New vendor'
                      )}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION [ 05 ] — // PROCUREMENT SAFEGUARDS (Framed Dark Container)*/}
      {/* ================================================================= */}
      <section className="p-2.5 sm:p-3.5 bg-[#F6F8FB]">
        <div className="rounded-[28px] bg-[#001237] text-white py-16 sm:py-24">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 space-y-12">
            <div className="border-t border-white/15 pt-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-white/60">
              <span>{'// PROCUREMENT SAFEGUARDS'}</span>
              <span>[ 05 ]</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
              <div className="lg:col-span-7">
                <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.08] text-white">
                  Built for Real Construction Accountability.
                </h2>
              </div>
              <p className="lg:col-span-5 text-sm sm:text-base text-white/75 leading-relaxed">
                Every workflow in Civora Marketplace is engineered around transparent stock, auditable quotations, and verified delivery milestones—no guesswork or hidden fees.
              </p>
            </div>

            {/* 3×2 Ferrovant Checkerboard Grid (Soft Teal <-> Elevated Navy) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {SAFEGUARD_CARDS.map((card, idx) => {
                const isTeal = card.tone === 'teal';
                const Icons = [MapPin, Package, Scale, ShieldCheck, Star, Truck];
                const Icon = Icons[idx % Icons.length];
                return (
                  <div
                    key={card.title}
                    className={`rounded-3xl p-7 flex flex-col justify-between gap-8 min-h-[260px] ${
                      isTeal
                        ? 'bg-[#D8F2F0] text-[#001237]'
                        : 'bg-[#0C214A] text-white border border-white/10'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-[10px] font-mono font-bold uppercase tracking-[0.14em] ${
                            isTeal ? 'text-[#001237]/70' : 'text-[#4FAAA7]'
                          }`}
                        >
                          {card.tag}
                        </span>
                        <Icon
                          className={`w-5 h-5 ${isTeal ? 'text-[#001237]' : 'text-[#4FAAA7]'}`}
                          aria-hidden="true"
                        />
                      </div>
                      <h3 className="text-xl font-semibold tracking-[-0.02em] leading-snug">
                        {card.title}
                      </h3>
                      <p
                        className={`text-sm leading-relaxed ${
                          isTeal ? 'text-[#001237]/80' : 'text-white/75'
                        }`}
                      >
                        {card.body}
                      </p>
                    </div>

                    <div
                      className={`pt-4 border-t flex items-center justify-between text-xs font-semibold ${
                        isTeal
                          ? 'border-[#001237]/15 text-[#001237]'
                          : 'border-white/10 text-[#D8F2F0]'
                      }`}
                    >
                      <span>{card.meta}</span>
                      <span className="font-mono text-[11px] opacity-70">0{idx + 1}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION [ 06 ] — // HAVE QUESTIONS? (Asymmetric FAQ Split, White) */}
      {/* ================================================================= */}
      <section id="faq" className="bg-white py-16 sm:py-24 scroll-mt-20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="border-t border-slate-200/90 pt-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500">
            <span>{'// HAVE QUESTIONS?'}</span>
            <span>[ 06 ]</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Column (~38%): Heading + Dark Support Card */}
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
              <div className="space-y-3">
                <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.08] text-[#001237]">
                  Everything You Need to Know.
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Clear answers on proximity search, independent project delivery addresses, custom materials, RFQ locks, and vendor onboarding.
                </p>
              </div>

              {/* Ferrovant Dark Support Card */}
              <div className="bg-[#001237] text-white rounded-3xl p-7 space-y-5">
                <span className="w-11 h-11 rounded-xl bg-[#D8F2F0] text-[#001237] flex items-center justify-center">
                  <PhoneCall className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-xl font-semibold">Still have questions?</h3>
                  <p className="text-sm text-white/75 leading-relaxed">
                    Reach our procurement operations desk for buyer support, vendor verification, or custom material inquiries.
                  </p>
                </div>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-3.5 pl-5 pr-1.5 py-1.5 rounded-xl bg-[#D8F2F0] hover:bg-[#4FAAA7] text-[#001237] text-sm font-bold transition-colors group"
                >
                  <span>Contact Our Team</span>
                  <span className="w-8 h-8 rounded-lg bg-[#001237] text-white flex items-center justify-center transition-transform group-hover:rotate-90">
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </span>
                </Link>
              </div>
            </div>

            {/* Right Column (~62%): 10 Accessible Accordion Cards */}
            <div className="lg:col-span-7 space-y-3.5">
              {FAQS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                const panelId = `faq-panel-${idx}`;
                const buttonId = `faq-btn-${idx}`;
                return (
                  <div
                    key={item.q}
                    className="bg-[#EEF2F7] rounded-2xl transition-colors"
                  >
                    <h3>
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 min-h-[64px]"
                      >
                        <span className="text-base font-semibold text-[#001237]">{item.q}</span>
                        <span
                          className={`w-9 h-9 rounded-lg bg-white text-[#001237] flex items-center justify-center shrink-0 transition-transform ${
                            isOpen ? 'rotate-45 bg-[#001237] text-white' : ''
                          }`}
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        </span>
                      </button>
                    </h3>
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      hidden={!isOpen}
                      className="px-6 pb-5 text-sm text-slate-600 leading-relaxed"
                    >
                      {item.a}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION [ 07 ] — // SUPPLY THROUGH CIVORA (Vendor + Enquiry Form) */}
      {/* ================================================================= */}
      <section id="become-a-vendor" className="bg-[#F6F8FB] py-16 sm:py-24 scroll-mt-20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="border-t border-slate-200/90 pt-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500">
            <span>{'// SUPPLY THROUGH CIVORA'}</span>
            <span>[ 07 ]</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Column (~42%): Vendor Acquisition + Stacked Info Cards */}
            <div className="lg:col-span-5 space-y-5">
              <div className="space-y-3">
                <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.08] text-[#001237]">
                  Supply Construction Projects Through Civora.
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Join the marketplace to showcase your materials, equipment and construction services. Manage your product listings, available stock and quotations, and respond to procurement requests from buyers.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    icon: Store,
                    label: 'STOREFRONT',
                    value: 'Create and manage your verified storefront',
                  },
                  {
                    icon: Package,
                    label: 'INVENTORY',
                    value: 'List products and real available quantities',
                  },
                  {
                    icon: FileText,
                    label: 'QUOTATIONS',
                    value: 'Receive RFQs and build verified history',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="bg-[#EEF2F7] rounded-2xl p-4 flex items-center gap-4"
                    >
                      <span className="w-11 h-11 rounded-xl bg-[#001237] text-[#D8F2F0] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-slate-500">
                          {item.label}
                        </p>
                        <p className="text-sm font-semibold text-[#001237]">{item.value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Soft Teal Eligibility & Portal Card (Ferrovant Opening Hours card slot) */}
              <div className="bg-[#D8F2F0] rounded-2xl p-6 space-y-3 text-[#001237]">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                  <span>Vendor Onboarding Policy</span>
                </div>
                <p className="text-xs leading-relaxed text-[#001237]/85">
                  Vendor registration and verification are subject to marketplace requirements.
                </p>
                <div className="pt-3 border-t border-[#001237]/15 flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href={getPortalHref('vendor', '/register')}
                    className="inline-flex items-center gap-3 pl-4 pr-1.5 py-1.5 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D] transition-colors group"
                  >
                    <span>Start Vendor Onboarding &amp; KYC</span>
                    <span className="w-7 h-7 rounded-lg bg-white text-[#001237] flex items-center justify-center transition-transform group-hover:rotate-90">
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                  <Link
                    href={getPortalHref('vendor', '/login')}
                    className="text-xs font-semibold text-[#001237]/80 hover:text-[#001237]"
                  >
                    Already a vendor? Sign in.
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Column (~58%): Pure White Elevated Enquiry Form Card */}
            <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-sm space-y-6">
              <div>
                <h3 className="text-2xl font-semibold tracking-[-0.02em] text-[#001237]">
                  Tell Us About Your Project or Depot
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Send a procurement support enquiry or start your vendor onboarding discussion.
                </p>
              </div>

              {enqSent ? (
                <div role="status" className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 space-y-3">
                  <div className="flex items-start gap-2.5 text-emerald-950">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="space-y-1">
                      <p className="text-sm font-bold">Preview enquiry captured locally</p>
                      <p className="text-xs text-emerald-900">
                        Thank you, <strong>{enqName}</strong>. Live email notifications are disabled in this preview build.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEnqSent(false);
                      setEnqDetails('');
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-[#001237] text-white"
                  >
                    Send another enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleEnquirySubmit} className="space-y-4" noValidate>
                  {enqError && (
                    <div role="alert" className="flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-900 rounded-xl px-4 py-3 text-xs font-semibold">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                      <span>{enqError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="enq-name" className="block text-[11px] font-mono font-bold uppercase tracking-[0.1em] text-slate-600 mb-1.5">
                        Full Name *
                      </label>
                      <input
                        id="enq-name"
                        required
                        value={enqName}
                        onChange={(e) => setEnqName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-4 py-3 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4FAAA7]"
                      />
                    </div>
                    <div>
                      <label htmlFor="enq-email" className="block text-[11px] font-mono font-bold uppercase tracking-[0.1em] text-slate-600 mb-1.5">
                        Email Address *
                      </label>
                      <input
                        id="enq-email"
                        type="email"
                        required
                        value={enqEmail}
                        onChange={(e) => setEnqEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="w-full px-4 py-3 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4FAAA7]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="enq-phone" className="block text-[11px] font-mono font-bold uppercase tracking-[0.1em] text-slate-600 mb-1.5">
                        Phone Number
                      </label>
                      <input
                        id="enq-phone"
                        value={enqPhone}
                        onChange={(e) => setEnqPhone(e.target.value)}
                        placeholder="Optional"
                        className="w-full px-4 py-3 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4FAAA7]"
                      />
                    </div>
                    <div>
                      <label htmlFor="enq-type" className="block text-[11px] font-mono font-bold uppercase tracking-[0.1em] text-slate-600 mb-1.5">
                        Enquiry Type
                      </label>
                      <select
                        id="enq-type"
                        value={enqType}
                        onChange={(e) => setEnqType(e.target.value)}
                        className="w-full px-4 py-3 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4FAAA7]"
                      >
                        <option>Buyer Procurement Support</option>
                        <option>Become a Verified Vendor</option>
                        <option>Equipment &amp; Specialist Services</option>
                        <option>Custom Material / Registry Request</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="enq-location" className="block text-[11px] font-mono font-bold uppercase tracking-[0.1em] text-slate-600 mb-1.5">
                      Project or Depot Location
                    </label>
                    <input
                      id="enq-location"
                      value={enqLocation}
                      onChange={(e) => setEnqLocation(e.target.value)}
                      placeholder="e.g. Surulere, Ikeja, Lekki — Lagos"
                      className="w-full px-4 py-3 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4FAAA7]"
                    />
                  </div>

                  <div>
                    <label htmlFor="enq-details" className="block text-[11px] font-mono font-bold uppercase tracking-[0.1em] text-slate-600 mb-1.5">
                      Project or Supply Details *
                    </label>
                    <textarea
                      id="enq-details"
                      required
                      rows={4}
                      value={enqDetails}
                      onChange={(e) => setEnqDetails(e.target.value)}
                      placeholder="Tell us what materials you are sourcing or supplying..."
                      className="w-full px-4 py-3 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4FAAA7]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-between pl-6 pr-2 py-2 rounded-xl bg-[#001237] text-white text-sm font-semibold hover:bg-[#18243D] transition-colors group"
                  >
                    <span>Send Your Enquiry</span>
                    <span className="w-9 h-9 rounded-lg bg-white text-[#001237] flex items-center justify-center transition-transform group-hover:rotate-90">
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 8 — FRAMED DARK PRE-FOOTER CTA BANNER                     */}
      {/* ================================================================= */}
      <section className="bg-[#F6F8FB] pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1240px] mx-auto relative rounded-3xl overflow-hidden bg-[#001237] text-white px-6 sm:px-12 py-16 sm:py-20 text-center">
          <Image
            src="/images/skyline_telemetry.jpg"
            alt=""
            fill
            loading="lazy"
            unoptimized
            className="object-cover opacity-25"
          />
          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <span className="inline-block px-3.5 py-1 rounded-lg bg-white/10 border border-white/20 text-[11px] font-mono uppercase tracking-[0.14em] text-[#D8F2F0]">
              Ready to Get Started?
            </span>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.08]">
              Start Sourcing for Your Next Project.
            </h2>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed">
              Find materials, identify nearby suppliers and request quotations for your construction requirements.
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={handleScrollToHero}
                className="inline-flex items-center justify-between sm:justify-start gap-3.5 pl-5 pr-1.5 py-1.5 rounded-xl bg-[#D8F2F0] hover:bg-[#4FAAA7] text-[#001237] text-sm font-bold transition-colors group min-h-[48px]"
              >
                <span>Find Suppliers</span>
                <span className="w-9 h-9 rounded-lg bg-[#001237] text-white flex items-center justify-center transition-transform group-hover:rotate-90 shrink-0">
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </span>
              </button>

              <Link
                href={getPortalHref('vendor', '/register')}
                className="inline-flex items-center justify-between sm:justify-start gap-3.5 pl-5 pr-1.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold transition-colors group min-h-[48px]"
              >
                <span>Become a Vendor</span>
                <span className="w-9 h-9 rounded-lg bg-white text-[#001237] flex items-center justify-center transition-transform group-hover:rotate-90 shrink-0">
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Accessible Delivery Location Dialog */}
      <DeliveryLocationDialog
        open={locationDialogOpen}
        onClose={() => setLocationDialogOpen(false)}
        radiusKm={radiusKm}
        onApply={({ addressId, radiusKm: nextRadius, locationSelected: isSelected }) => {
          setSelectedAddressId(addressId);
          setRadiusKm(nextRadius);
          setLocationSelected(isSelected);
        }}
      />
    </div>
  );
}
