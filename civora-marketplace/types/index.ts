/**
 * Civora Vendor Marketplace — Domain Contracts (Phase 01 Prototype)
 * Strictly isolated from Amijad-Civora core domain types.
 */

export type MarketplaceRole = 'mkt_buyer' | 'mkt_vendor' | 'mkt_admin';

export interface MarketplaceUser {
  id: string;
  name: string;
  email: string;
  role: MarketplaceRole;
  organizationName: string;
  registrationAddress: string;
  billingAddress: string;
  vendorId?: string;
  vendorCode?: string;
}

export interface DeliveryAddress {
  id: string;
  label: string;
  projectName: string;
  street: string;
  locality: string;
  state: string;
  lat: number;
  lng: number;
  contactName: string;
  contactPhone: string;
  isDefault: boolean;
  serviceable: boolean;
  archived: boolean;
  hasPin: boolean;
}

export interface Brand {
  id: string;
  name: string;
  code: string;
  country: string;
  verifiedManufacturer: boolean;
  assetApproved: boolean;
  tagline: string;
  description: string;
  categories: string[];
}

export interface ProductVariant {
  id: string;
  label: string; // e.g., "50 kg bag", "2 kg tub"
  unitWeightKg?: number;
  unitOfMeasure: string; // "bag", "tub", "pail", "tonne", "length", "day"
  isCustom?: boolean;
  skuSpec: string;
}

export type ProductCategory =
  | 'Cement & Binders'
  | 'Waterproofing & Admixtures'
  | 'Reinforcement & Steel'
  | 'Aggregates & Sand'
  | 'Equipment & Services'
  | 'Others';

export interface Product {
  id: string;
  name: string;
  brandId: string;
  category: ProductCategory;
  summary: string;
  technicalSpec: string;
  standardRef: string;
  imageUrl?: string;
  variants: ProductVariant[];
  registryStatus: 'verified' | 'pending_moderation';
  isCustomRegistry?: boolean;
  submittedBy?: string;
}

export interface VendorMetrics {
  completedOrders: number;
  verifiedReviewsCount: number;
  qualityRating: number | null; // null when unrated
  onTimeDeliveryRate: number | null; // percentage 0-100
  cancellationRate: number | null; // percentage 0-100
  returnRate: number | null; // percentage 0-100
  medianResponseHours: number | null;
}

export interface Vendor {
  id: string;
  code: string; // e.g., CVM-LAG-104
  name: string;
  logoUrl?: string;
  locality: string;
  state: string;
  address: string;
  lat: number;
  lng: number;
  verified: boolean;
  verificationStatus: 'verified' | 'pending_review';
  serviceableStates: string[];
  excludedLocalities: string[];
  contactPolicyNote: string;
  contactPhone: string;
  servicesOffered: string[];
  metrics: VendorMetrics;
}

export interface VendorOffer {
  id: string;
  vendorId: string;
  productId: string;
  variantId: string;
  availableQty: number;
  reservedQty: number;
  returnedQty: number;
  unitOfMeasure: string;
  indicativeUnitPriceNgn: number | null; // null = "Quote required"
  shippingEstimateNgn: number | null; // illustrative estimate only
  shippingBasis: 'illustrative_estimate' | 'quote_required';
  estimatedLeadTimeDays: number;
  stockUpdatedAt: string; // ISO date string
  deliverableToLocalities?: string[];
}

export interface RFQLineItem {
  id: string;
  productId: string;
  productName: string;
  brandName: string;
  variantId: string;
  variantLabel: string;
  unitOfMeasure: string;
  quantity: number;
  notes?: string;
  isCustomProduct?: boolean;
}

export type RFQStatus =
  | 'draft'
  | 'submitted'
  | 'acknowledged'
  | 'quoted'
  | 'accepted'
  | 'cancelled';

export interface RFQPermissions {
  canEdit: boolean;
  canDelete: boolean;
  canCancel: boolean;
  lockReason?: string;
  editWindowExpiresAt?: string;
}

export interface VendorQuote {
  id: string;
  rfqId: string;
  vendorId: string;
  vendorCode: string;
  vendorName: string;
  rfqVersion: number;
  status: 'pending' | 'submitted' | 'accepted' | 'rejected' | 'expired';
  unitPriceNgn: number;
  offeredQty: number;
  isPartialOffer: boolean;
  subtotalNgn: number;
  shippingNgn: number;
  shippingType: 'illustrative_estimate' | 'confirmed_quote';
  landedTotalNgn: number;
  leadTimeDays: number;
  validUntil: string;
  notes: string;
  submittedAt: string;
}

export interface RFQ {
  id: string;
  reference: string;
  version: number;
  title: string;
  status: RFQStatus;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
  acknowledgedAt?: string;
  acknowledgedByVendorId?: string;
  deliveryAddressSnapshot: DeliveryAddress;
  targetVendorIds: string[];
  splitSourcingApproved: boolean;
  splitAllocationPlan?: { vendorId: string; vendorName: string; qty: number }[];
  items: RFQLineItem[];
  buyerNotes: string;
  permissions: RFQPermissions;
  quotes: VendorQuote[];
  cancelReason?: string;
}

export type OrderStage =
  | 'submitted'
  | 'acknowledged'
  | 'quoted'
  | 'accepted'
  | 'dispatched'
  | 'partial_delivery'
  | 'delivered'
  | 'delayed'
  | 'cancelled'
  | 'returned'
  | 'dispute';

export interface TrackingEvent {
  id: string;
  stage: OrderStage;
  title: string;
  description: string;
  timestamp: string | null; // null if upcoming/planned
  plannedDate?: string;
  actualDate?: string;
  actor: string;
  status: 'completed' | 'current' | 'upcoming' | 'exception';
}

export interface Order {
  id: string;
  orderNumber: string;
  rfqReference: string;
  vendorId: string;
  vendorCode: string;
  vendorName: string;
  currentStage: OrderStage;
  deliveryAddress: DeliveryAddress;
  itemsSummary: string;
  orderedQty: number;
  deliveredQty: number;
  unitOfMeasure: string;
  confirmedTotalNgn: number;
  shippingNgn: number;
  createdAt: string;
  expectedDeliveryDate: string;
  actualDeliveryDate?: string;
  documents: { id: string; name: string; type: string; uploadedAt: string }[];
  timeline: TrackingEvent[];
  reviewSubmitted: boolean;
  eligibleForReview: boolean;
}

export interface VendorReview {
  id: string;
  orderId: string;
  orderNumber: string;
  vendorId: string;
  buyerName: string;
  qualityScore: number;
  speedScore: number;
  communicationScore: number;
  comment: string;
  createdAt: string;
  moderationStatus: 'published' | 'pending_moderation' | 'disputed';
}

export interface KYCSubmission {
  id: string;
  reference: string;
  role: 'mkt_buyer' | 'mkt_vendor';
  fullName: string;
  email: string;
  phone: string;
  organizationName: string;
  locality: string;
  state: string;
  idType: string;
  cacNumber?: string;
  tinNumber?: string;
  professionalId?: string;
  uploadedDocs: string[];
  status: 'not_started' | 'in_progress' | 'submitted_pending_review' | 'verified' | 'rejected';
  submittedAt?: string;
  reviewedAt?: string;
  reviewReason?: string;
}

export interface ModerationItem {
  id: string;
  type: 'custom_product' | 'vendor_approval' | 'review_dispute';
  title: string;
  subtitle: string;
  submittedBy: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  decisionReason?: string;
  details: string;
}

export interface MarketplaceNotification {
  id: string;
  role: MarketplaceRole;
  title: string;
  body: string;
  href: string;
  createdAt: string;
  read: boolean;
  tone: 'info' | 'success' | 'warning';
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  actorRole: MarketplaceRole;
  action: string;
  target: string;
  reference: string;
  reason?: string;
  timestamp: string;
}

export interface MarketplacePolicySetting {
  id: string;
  key: string;
  name: string;
  value: string;
  allowedValues: string;
  version: number;
  updatedBy: string;
  updatedAt: string;
  pendingDecision?: boolean;
}
