'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { buildLoginRedirectHref } from '@/lib/auth/redirects';
import {
  Brand,
  DeliveryAddress,
  KYCSubmission,
  MarketplaceRole,
  MarketplaceUser,
  ModerationItem,
  Order,
  Product,
  RFQ,
  Vendor,
  VendorOffer,
  VendorQuote,
  VendorReview,
} from '@/types';
import {
  INITIAL_ADDRESSES,
  INITIAL_BRANDS,
  INITIAL_MODERATION_QUEUE,
  INITIAL_OFFERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_RFQS,
  INITIAL_VENDORS,
  MOCK_USERS,
} from '@/lib/mock-data/fixtures';

interface SignInProfile {
  name?: string;
  email?: string;
  organizationName?: string;
}

interface StoredAuthSession {
  role: MarketplaceRole;
  name?: string;
  email?: string;
  organizationName?: string;
}

interface MarketplaceContextValue {
  isPreviewMode: boolean;
  isAuthenticated: boolean;
  isAdminAuthenticated: boolean;
  adminEmail: string | null;
  currentRole: MarketplaceRole;
  currentUser: MarketplaceUser;
  signIn: (role: MarketplaceRole, profile?: SignInProfile) => void;
  signOut: () => void;
  signInAdmin: (email: string) => void;
  signOutAdmin: () => void;
  switchRole: (role: MarketplaceRole) => void;
  protectedHref: (targetPath: string, role?: 'buyer' | 'vendor') => string;

  addresses: DeliveryAddress[];
  selectedAddressId: string;
  selectedAddress: DeliveryAddress;
  setSelectedAddressId: (id: string) => void;
  addAddress: (addr: Omit<DeliveryAddress, 'id'>) => DeliveryAddress;
  updateAddress: (id: string, patch: Partial<DeliveryAddress>) => void;
  archiveAddress: (id: string) => void;

  brands: Brand[];
  products: Product[];
  addCustomProduct: (product: Omit<Product, 'id' | 'registryStatus' | 'isCustomRegistry'>) => Product;

  vendors: Vendor[];
  offers: VendorOffer[];
  updateOfferStock: (offerId: string, patch: Partial<Pick<VendorOffer, 'availableQty' | 'reservedQty' | 'returnedQty' | 'indicativeUnitPriceNgn'>>) => void;

  rfqs: RFQ[];
  createRFQ: (rfq: Omit<RFQ, 'id' | 'reference' | 'createdAt' | 'updatedAt' | 'version' | 'quotes'>) => RFQ;
  updateRFQ: (id: string, patch: Partial<RFQ>) => { ok: boolean; error?: string };
  deleteDraftRFQ: (id: string) => { ok: boolean; error?: string };
  cancelSubmittedRFQ: (id: string, reason: string) => { ok: boolean; error?: string };
  acknowledgeRFQ: (id: string, vendorId: string) => void;
  submitVendorQuote: (rfqId: string, quote: Omit<VendorQuote, 'id' | 'submittedAt' | 'status'>) => void;
  acceptQuote: (rfqId: string, quoteId: string) => Order | null;

  orders: Order[];
  confirmOrderDelivery: (orderId: string) => void;
  reportOrderException: (orderId: string, stage: 'delayed' | 'dispute' | 'returned', note: string) => void;

  reviews: VendorReview[];
  submitVendorReview: (review: Omit<VendorReview, 'id' | 'createdAt' | 'moderationStatus'>) => void;

  moderationQueue: ModerationItem[];
  decideModerationItem: (id: string, status: 'approved' | 'rejected', reason: string) => void;

  kycDraft: KYCSubmission;
  kycApplications: KYCSubmission[];
  updateKycDraft: (patch: Partial<KYCSubmission>) => void;
  submitKycApplication: () => KYCSubmission;
  reviewKycApplication: (
    kycId: string,
    decision: 'verified' | 'rejected',
    reason: string
  ) => void;
  simulateApproveKyc: () => void;
}

const KYC_STORAGE_KEY = 'civora_mkt_kyc_apps_v1';
const ADMIN_AUTH_STORAGE_KEY = 'civora_mkt_admin_auth_v1';
const USER_AUTH_STORAGE_KEY = 'civora_mkt_user_auth_v1';

function deriveNameFromEmail(email: string): string {
  const local = email.split('@')[0]?.trim() || '';
  if (!local) return '';
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

const SEEDED_KYC_APPLICATIONS: KYCSubmission[] = [
  {
    id: 'kyc-seed-vendor-01',
    reference: 'KYC-2026-0412',
    role: 'mkt_vendor',
    fullName: 'Ibrahim Musa',
    email: 'ibrahim@ekobulk.example',
    phone: '+234 800 000 0312',
    organizationName: 'Eko Bulk Materials & Logistics',
    locality: 'Orile / Apapa',
    state: 'Lagos',
    idType: 'NIN Slip',
    cacNumber: 'RC-1904421',
    tinNumber: '22048192-0001',
    uploadedDocs: [
      'Government_ID_Director.pdf',
      'CAC_Registration_Certificate.pdf',
      'Depot_Utility_Bill_Proof.pdf',
    ],
    status: 'submitted_pending_review',
    submittedAt: '2026-12-27T16:40:00+01:00',
  },
  {
    id: 'kyc-seed-buyer-01',
    reference: 'KYC-2026-0415',
    role: 'mkt_buyer',
    fullName: 'Engr. Tola Ogunleye',
    email: 'tola@mainlandcivil.example',
    phone: '+234 800 000 4419',
    organizationName: 'Mainland Civil Works Ltd',
    locality: 'Surulere',
    state: 'Lagos',
    idType: 'International Passport',
    professionalId: 'COREN R.51204',
    uploadedDocs: [
      'Government_ID_NIN_Passport.pdf',
      'Corporate_or_COREN_Credential.pdf',
    ],
    status: 'submitted_pending_review',
    submittedAt: '2026-12-28T07:15:00+01:00',
  },
];

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [authSession, setAuthSession] = useState<StoredAuthSession | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(USER_AUTH_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredAuthSession;
        if (parsed && parsed.role) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return null;
  });
  const isAuthenticated = Boolean(authSession);
  const [adminEmail, setAdminEmail] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      return window.sessionStorage.getItem(ADMIN_AUTH_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const isAdminAuthenticated = Boolean(adminEmail);
  const [currentRole, setCurrentRole] = useState<MarketplaceRole>(
    () => authSession?.role || 'mkt_buyer'
  );
  const [addresses, setAddresses] = useState<DeliveryAddress[]>(INITIAL_ADDRESSES);
  const [selectedAddressId, setSelectedAddressId] = useState<string>(INITIAL_ADDRESSES[0].id);
  const [brands] = useState<Brand[]>(INITIAL_BRANDS);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [vendors, setVendors] = useState<Vendor[]>(INITIAL_VENDORS);
  const [offers, setOffers] = useState<VendorOffer[]>(INITIAL_OFFERS);
  const [rfqs, setRfqs] = useState<RFQ[]>(INITIAL_RFQS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [reviews, setReviews] = useState<VendorReview[]>(INITIAL_REVIEWS);
  const [moderationQueue, setModerationQueue] = useState<ModerationItem[]>(INITIAL_MODERATION_QUEUE);
  const [kycApplications, setKycApplications] = useState<KYCSubmission[]>(() => {
    if (typeof window === 'undefined') return SEEDED_KYC_APPLICATIONS;
    try {
      const raw = window.localStorage.getItem(KYC_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { applications?: KYCSubmission[] };
        if (Array.isArray(parsed.applications) && parsed.applications.length > 0) {
          return parsed.applications;
        }
      }
    } catch {
      // Ignore storage errors
    }
    return SEEDED_KYC_APPLICATIONS;
  });

  const [kycDraft, setKycDraft] = useState<KYCSubmission>(() => {
    const defaultDraft: KYCSubmission = {
      id: 'kyc-draft-01',
      reference: 'KYC-2026-0418',
      role: 'mkt_buyer',
      fullName: '',
      email: '',
      phone: '',
      organizationName: '',
      locality: 'Surulere',
      state: 'Lagos',
      idType: 'NIN Slip',
      uploadedDocs: [],
      status: 'not_started',
    };
    if (typeof window === 'undefined') return defaultDraft;
    try {
      const raw = window.localStorage.getItem(KYC_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { draft?: KYCSubmission };
        if (parsed.draft) return parsed.draft;
      }
    } catch {
      // Ignore storage errors
    }
    return defaultDraft;
  });

  // Sync KYC applications and user session across browser tabs via storage event
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === USER_AUTH_STORAGE_KEY) {
        if (!e.newValue) {
          setAuthSession(null);
          return;
        }
        try {
          const parsed = JSON.parse(e.newValue) as StoredAuthSession;
          if (parsed && parsed.role) {
            setAuthSession(parsed);
            setCurrentRole(parsed.role);
          }
        } catch {
          // Ignore
        }
        return;
      }
      if (e.key !== KYC_STORAGE_KEY || !e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue) as {
          applications?: KYCSubmission[];
          draft?: KYCSubmission;
        };
        if (Array.isArray(parsed.applications)) setKycApplications(parsed.applications);
        if (parsed.draft) setKycDraft(parsed.draft);
      } catch {
        // Ignore
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const persistUserSession = (session: StoredAuthSession | null) => {
    try {
      if (session) {
        window.localStorage.setItem(USER_AUTH_STORAGE_KEY, JSON.stringify(session));
      } else {
        window.localStorage.removeItem(USER_AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  };

  const persistKycState = (applications: KYCSubmission[], draft: KYCSubmission) => {
    try {
      window.localStorage.setItem(
        KYC_STORAGE_KEY,
        JSON.stringify({ applications, draft })
      );
    } catch {
      // Ignore storage quota errors
    }
  };

  const baseUser = MOCK_USERS[currentRole];
  const currentUser: MarketplaceUser = authSession
    ? {
        ...baseUser,
        name:
          authSession.name?.trim() ||
          (kycDraft.fullName.trim() && kycDraft.role === currentRole
            ? kycDraft.fullName.trim()
            : '') ||
          baseUser.name,
        email: authSession.email?.trim() || baseUser.email,
        organizationName:
          authSession.organizationName?.trim() ||
          (kycDraft.organizationName.trim() && kycDraft.role === currentRole
            ? kycDraft.organizationName.trim()
            : '') ||
          baseUser.organizationName,
      }
    : baseUser;

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) ||
    addresses.find((a) => !a.archived) ||
    addresses[0];

  const signIn = (role: MarketplaceRole, profile?: SignInProfile) => {
    const cleanEmail = profile?.email?.trim();
    const cleanName =
      profile?.name?.trim() ||
      (kycDraft.fullName.trim() &&
      (!cleanEmail || kycDraft.email.toLowerCase() === cleanEmail.toLowerCase())
        ? kycDraft.fullName.trim()
        : '') ||
      (cleanEmail ? deriveNameFromEmail(cleanEmail) : '') ||
      MOCK_USERS[role].name;
    const cleanOrg =
      profile?.organizationName?.trim() ||
      (kycDraft.organizationName.trim() && kycDraft.role === role
        ? kycDraft.organizationName.trim()
        : undefined);

    const nextSession: StoredAuthSession = {
      role,
      name: cleanName,
      email: cleanEmail || MOCK_USERS[role].email,
      organizationName: cleanOrg,
    };
    setCurrentRole(role);
    setAuthSession(nextSession);
    persistUserSession(nextSession);
  };

  const signOut = () => {
    setAuthSession(null);
    setCurrentRole('mkt_buyer');
    persistUserSession(null);
  };

  const signInAdmin = (email: string) => {
    const clean = email.trim();
    setAdminEmail(clean);
    try {
      window.sessionStorage.setItem(ADMIN_AUTH_STORAGE_KEY, clean);
    } catch {
      // Ignore storage errors
    }
  };

  const signOutAdmin = () => {
    setAdminEmail(null);
    try {
      window.sessionStorage.removeItem(ADMIN_AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const switchRole = (role: MarketplaceRole) => {
    setCurrentRole(role);
    const nextSession: StoredAuthSession = authSession
      ? { ...authSession, role }
      : { role, name: MOCK_USERS[role].name, email: MOCK_USERS[role].email };
    setAuthSession(nextSession);
    persistUserSession(nextSession);
  };

  const protectedHref = (targetPath: string, role: 'buyer' | 'vendor' = 'buyer') => {
    if (isAuthenticated) return targetPath;
    return buildLoginRedirectHref(targetPath, role);
  };

  const addAddress = (addr: Omit<DeliveryAddress, 'id'>): DeliveryAddress => {
    const created: DeliveryAddress = { ...addr, id: `addr-${Date.now()}` };
    setAddresses((prev) => {
      const base = addr.isDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev;
      return [created, ...base];
    });
    setSelectedAddressId(created.id);
    return created;
  };

  const updateAddress = (id: string, patch: Partial<DeliveryAddress>) => {
    setAddresses((prev) =>
      prev.map((a) => {
        if (a.id === id) return { ...a, ...patch };
        if (patch.isDefault) return { ...a, isDefault: false };
        return a;
      })
    );
  };

  const archiveAddress = (id: string) => {
    setAddresses((prev) => prev.map((a) => (a.id === id ? { ...a, archived: true, isDefault: false } : a)));
    if (selectedAddressId === id) {
      const next = addresses.find((a) => a.id !== id && !a.archived);
      if (next) setSelectedAddressId(next.id);
    }
  };

  const addCustomProduct = (
    product: Omit<Product, 'id' | 'registryStatus' | 'isCustomRegistry'>
  ): Product => {
    const created: Product = {
      ...product,
      id: `prod-custom-${Date.now()}`,
      registryStatus: 'pending_moderation',
      isCustomRegistry: true,
      submittedBy: currentUser.name,
    };
    setProducts((prev) => [created, ...prev]);
    setModerationQueue((prev) => [
      {
        id: `mod-${Date.now()}`,
        type: 'custom_product',
        title: created.name,
        subtitle: `Category: ${created.category} • Variant: ${created.variants[0]?.label || 'Custom'}`,
        submittedBy: currentUser.name,
        submittedAt: new Date().toISOString(),
        status: 'pending',
        details: `Buyer-registered custom item (${created.technicalSpec}). Immediately available for buyer's own RFQ while pending shared catalogue approval.`,
      },
      ...prev,
    ]);
    return created;
  };

  const updateOfferStock = (
    offerId: string,
    patch: Partial<Pick<VendorOffer, 'availableQty' | 'reservedQty' | 'returnedQty' | 'indicativeUnitPriceNgn'>>
  ) => {
    setOffers((prev) =>
      prev.map((o) =>
        o.id === offerId
          ? {
              ...o,
              ...patch,
              stockUpdatedAt: new Date().toISOString(),
            }
          : o
      )
    );
  };

  const createRFQ = (
    rfq: Omit<RFQ, 'id' | 'reference' | 'createdAt' | 'updatedAt' | 'version' | 'quotes'>
  ): RFQ => {
    const now = new Date().toISOString();
    const num = 143 + rfqs.length;
    const created: RFQ = {
      ...rfq,
      id: `rfq-${Date.now()}`,
      reference: `RFQ-2026-0${num}`,
      version: 1,
      createdAt: now,
      updatedAt: now,
      submittedAt: rfq.status === 'submitted' ? now : undefined,
      quotes: [],
    };
    setRfqs((prev) => [created, ...prev]);
    return created;
  };

  const updateRFQ = (id: string, patch: Partial<RFQ>) => {
    const existing = rfqs.find((r) => r.id === id);
    if (!existing) return { ok: false, error: 'RFQ not found.' };
    if (!existing.permissions.canEdit) {
      return {
        ok: false,
        error: existing.permissions.lockReason || 'This RFQ is locked and cannot be edited.',
      };
    }
    setRfqs((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              ...patch,
              version: r.status === 'submitted' ? r.version + 1 : r.version,
              updatedAt: new Date().toISOString(),
            }
          : r
      )
    );
    return { ok: true };
  };

  const deleteDraftRFQ = (id: string) => {
    const existing = rfqs.find((r) => r.id === id);
    if (!existing) return { ok: false, error: 'RFQ not found.' };
    if (existing.status !== 'draft' || !existing.permissions.canDelete) {
      return { ok: false, error: 'Only unsubmitted drafts may be deleted. Use Cancel with reason for submitted RFQs.' };
    }
    setRfqs((prev) => prev.filter((r) => r.id !== id));
    return { ok: true };
  };

  const cancelSubmittedRFQ = (id: string, reason: string) => {
    const existing = rfqs.find((r) => r.id === id);
    if (!existing) return { ok: false, error: 'RFQ not found.' };
    if (!existing.permissions.canCancel) {
      return { ok: false, error: 'Cancellation is not permitted in this state.' };
    }
    setRfqs((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status: 'cancelled',
              cancelReason: reason,
              updatedAt: new Date().toISOString(),
              permissions: {
                canEdit: false,
                canDelete: false,
                canCancel: false,
                lockReason: `Cancelled by buyer: ${reason}`,
              },
            }
          : r
      )
    );
    return { ok: true };
  };

  const acknowledgeRFQ = (id: string, vendorId: string) => {
    const now = new Date().toISOString();
    const vendor = vendors.find((v) => v.id === vendorId);
    setRfqs((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status: r.status === 'submitted' ? 'acknowledged' : r.status,
              acknowledgedAt: now,
              acknowledgedByVendorId: vendorId,
              updatedAt: now,
              permissions: {
                canEdit: false,
                canDelete: false,
                canCancel: true,
                lockReason: `Editing locked: acknowledged by ${vendor?.code || vendorId} at ${new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} WAT.`,
              },
            }
          : r
      )
    );
  };

  const submitVendorQuote = (
    rfqId: string,
    quote: Omit<VendorQuote, 'id' | 'submittedAt' | 'status'>
  ) => {
    const now = new Date().toISOString();
    const createdQuote: VendorQuote = {
      ...quote,
      id: `qt-${Date.now()}`,
      status: 'submitted',
      submittedAt: now,
    };
    setRfqs((prev) =>
      prev.map((r) =>
        r.id === rfqId
          ? {
              ...r,
              status: 'quoted',
              acknowledgedAt: r.acknowledgedAt || now,
              updatedAt: now,
              permissions: {
                canEdit: false,
                canDelete: false,
                canCancel: true,
                lockReason: 'Locked because a vendor quotation has been submitted.',
              },
              quotes: [createdQuote, ...r.quotes],
            }
          : r
      )
    );
  };

  const acceptQuote = (rfqId: string, quoteId: string): Order | null => {
    const rfq = rfqs.find((r) => r.id === rfqId);
    const quote = rfq?.quotes.find((q) => q.id === quoteId);
    if (!rfq || !quote) return null;

    const now = new Date().toISOString();
    const orderNum = `ORD-2026-00${89 + orders.length}`;
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: orderNum,
      rfqReference: rfq.reference,
      vendorId: quote.vendorId,
      vendorCode: quote.vendorCode,
      vendorName: quote.vendorName,
      currentStage: 'accepted',
      deliveryAddress: rfq.deliveryAddressSnapshot,
      itemsSummary: rfq.items.map((i) => `${i.productName} (${i.variantLabel})`).join(', '),
      orderedQty: quote.offeredQty,
      deliveredQty: 0,
      unitOfMeasure: rfq.items[0]?.unitOfMeasure || 'unit',
      confirmedTotalNgn: quote.landedTotalNgn,
      shippingNgn: quote.shippingNgn,
      createdAt: now,
      expectedDeliveryDate: new Date(Date.now() + quote.leadTimeDays * 86400000).toISOString(),
      documents: [],
      timeline: [
        {
          id: `ev-${Date.now()}-1`,
          stage: 'submitted',
          title: 'RFQ Submitted',
          description: `${rfq.reference} submitted by buyer.`,
          timestamp: rfq.submittedAt || rfq.createdAt,
          actor: currentUser.name,
          status: 'completed',
        },
        {
          id: `ev-${Date.now()}-2`,
          stage: 'accepted',
          title: 'Quotation Accepted (Preview Order Created)',
          description: `Accepted ${quote.vendorCode} quotation. Payment workflow is out of Phase 01 scope.`,
          timestamp: now,
          actor: currentUser.name,
          status: 'current',
        },
        {
          id: `ev-${Date.now()}-3`,
          stage: 'dispatched',
          title: 'Pending Vendor Dispatch',
          description: 'Awaiting vehicle loading and waybill upload.',
          timestamp: null,
          plannedDate: new Date(Date.now() + quote.leadTimeDays * 86400000).toISOString(),
          actor: quote.vendorName,
          status: 'upcoming',
        },
      ],
      reviewSubmitted: false,
      eligibleForReview: false,
    };

    setRfqs((prev) =>
      prev.map((r) =>
        r.id === rfqId
          ? {
              ...r,
              status: 'accepted',
              updatedAt: now,
              permissions: {
                canEdit: false,
                canDelete: false,
                canCancel: false,
                lockReason: `Quotation accepted — converted to ${orderNum}.`,
              },
              quotes: r.quotes.map((q) => ({
                ...q,
                status: q.id === quoteId ? 'accepted' : 'rejected',
              })),
            }
          : r
      )
    );
    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const confirmOrderDelivery = (orderId: string) => {
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              currentStage: 'delivered',
              deliveredQty: o.orderedQty,
              actualDeliveryDate: now,
              eligibleForReview: !o.reviewSubmitted,
              timeline: [
                ...o.timeline.map((e) =>
                  e.status === 'current' || e.status === 'upcoming'
                    ? { ...e, status: 'completed' as const, timestamp: e.timestamp || now }
                    : e
                ),
                {
                  id: `ev-del-${Date.now()}`,
                  stage: 'delivered',
                  title: 'Full Delivery Confirmed by Buyer',
                  description: `Buyer confirmed receipt of ${o.orderedQty} ${o.unitOfMeasure}(s). Vendor review unlocked.`,
                  timestamp: now,
                  actualDate: now,
                  actor: currentUser.name,
                  status: 'completed',
                },
              ],
            }
          : o
      )
    );
  };

  const reportOrderException = (
    orderId: string,
    stage: 'delayed' | 'dispute' | 'returned',
    note: string
  ) => {
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              currentStage: stage,
              timeline: [
                ...o.timeline,
                {
                  id: `ev-exc-${Date.now()}`,
                  stage,
                  title:
                    stage === 'delayed'
                      ? 'Delivery Delay Logged'
                      : stage === 'returned'
                        ? 'Return Requested'
                        : 'Order Dispute Opened',
                  description: note,
                  timestamp: now,
                  actor: currentUser.name,
                  status: 'exception',
                },
              ],
            }
          : o
      )
    );
  };

  const submitVendorReview = (
    review: Omit<VendorReview, 'id' | 'createdAt' | 'moderationStatus'>
  ) => {
    const created: VendorReview = {
      ...review,
      id: `rev-${Date.now()}`,
      createdAt: new Date().toISOString(),
      moderationStatus: 'pending_moderation',
    };
    setReviews((prev) => [created, ...prev]);
    setOrders((prev) =>
      prev.map((o) =>
        o.id === review.orderId ? { ...o, reviewSubmitted: true, eligibleForReview: false } : o
      )
    );
  };

  const decideModerationItem = (id: string, status: 'approved' | 'rejected', reason: string) => {
    setModerationQueue((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status, decisionReason: reason } : item
      )
    );
    const target = moderationQueue.find((m) => m.id === id);
    if (target?.type === 'vendor_approval' && status === 'approved') {
      setVendors((prev) =>
        prev.map((v) =>
          v.code === 'CVM-APA-312'
            ? { ...v, verified: true, verificationStatus: 'verified' }
            : v
        )
      );
    }
  };

  const updateKycDraft = (patch: Partial<KYCSubmission>) => {
    setKycDraft((prev) => {
      const next: KYCSubmission = {
        ...prev,
        ...patch,
        status: prev.status === 'not_started' ? 'in_progress' : prev.status,
      };
      persistKycState(kycApplications, next);
      return next;
    });
  };

  const submitKycApplication = (): KYCSubmission => {
    const now = new Date().toISOString();
    const id = `kyc-${Date.now()}`;
    const reference = `KYC-2026-0${418 + kycApplications.length}`;
    const submitted: KYCSubmission = {
      ...kycDraft,
      id,
      reference,
      status: 'submitted_pending_review',
      submittedAt: now,
    };
    const nextApps = [submitted, ...kycApplications.filter((a) => a.id !== submitted.id)];
    setKycDraft(submitted);
    setKycApplications(nextApps);
    persistKycState(nextApps, submitted);

    setModerationQueue((prev) => [
      {
        id: `mod-kyc-${Date.now()}`,
        type: 'vendor_approval',
        title: `${submitted.role === 'mkt_vendor' ? 'Vendor' : 'Buyer'} KYC: ${submitted.organizationName || submitted.fullName || 'New Applicant'}`,
        subtitle: `Ref: ${submitted.reference} • ${submitted.idType}${submitted.cacNumber ? ` • CAC: ${submitted.cacNumber}` : ''}`,
        submittedBy: submitted.fullName || 'Marketplace Applicant',
        submittedAt: now,
        status: 'pending',
        details: `Submitted ${submitted.uploadedDocs.length} verification document(s) for ${submitted.role === 'mkt_vendor' ? 'supplier storefront' : 'buyer procurement'} onboarding (${submitted.locality}, ${submitted.state}).`,
      },
      ...prev,
    ]);
    return submitted;
  };

  const reviewKycApplication = (
    kycId: string,
    decision: 'verified' | 'rejected',
    reason: string
  ) => {
    const now = new Date().toISOString();
    const nextApps = kycApplications.map((app) =>
      app.id === kycId
        ? { ...app, status: decision, reviewedAt: now, reviewReason: reason }
        : app
    );
    const nextDraft =
      kycDraft.id === kycId
        ? { ...kycDraft, status: decision, reviewedAt: now, reviewReason: reason }
        : kycDraft;

    setKycApplications(nextApps);
    setKycDraft(nextDraft);
    persistKycState(nextApps, nextDraft);
  };

  const simulateApproveKyc = () => {
    reviewKycApplication(
      kycDraft.id,
      'verified',
      'Approved via preview walkthrough.'
    );
  };

  return (
    <MarketplaceContext.Provider
      value={{
        isPreviewMode: true,
        isAuthenticated,
        isAdminAuthenticated,
        adminEmail,
        currentRole,
        currentUser,
        signIn,
        signOut,
        signInAdmin,
        signOutAdmin,
        switchRole,
        protectedHref,
        addresses,
        selectedAddressId,
        selectedAddress,
        setSelectedAddressId,
        addAddress,
        updateAddress,
        archiveAddress,
        brands,
        products,
        addCustomProduct,
        vendors,
        offers,
        updateOfferStock,
        rfqs,
        createRFQ,
        updateRFQ,
        deleteDraftRFQ,
        cancelSubmittedRFQ,
        acknowledgeRFQ,
        submitVendorQuote,
        acceptQuote,
        orders,
        confirmOrderDelivery,
        reportOrderException,
        reviews,
        submitVendorReview,
        moderationQueue,
        decideModerationItem,
        kycDraft,
        kycApplications,
        updateKycDraft,
        submitKycApplication,
        reviewKycApplication,
        simulateApproveKyc,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) throw new Error('useMarketplace must be used inside MarketplaceProvider');
  return ctx;
}
