import {
  Brand,
  DeliveryAddress,
  ModerationItem,
  Order,
  Product,
  RFQ,
  Vendor,
  VendorOffer,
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
} from '../mock-data/fixtures';

export interface MarketplaceDataset {
  addresses: DeliveryAddress[];
  brands: Brand[];
  products: Product[];
  vendors: Vendor[];
  offers: VendorOffer[];
  rfqs: RFQ[];
  orders: Order[];
  reviews: VendorReview[];
  moderationQueue: ModerationItem[];
}

export interface MarketplaceAdapter {
  readonly mode: 'fixture' | 'live';
  loadInitialData(): Promise<MarketplaceDataset>;
}

/**
 * Environment guard: prohibits mock fixture adapter in production runtime.
 */
export function isPreviewMockAllowed(): boolean {
  const isProdEnv =
    process.env.NODE_ENV === 'production' &&
    process.env.NEXT_PUBLIC_MARKETPLACE_ENV === 'production';
  if (isProdEnv) {
    return false;
  }
  return process.env.NEXT_PUBLIC_MARKETPLACE_USE_MOCKS !== 'false';
}

export class FixtureMarketplaceAdapter implements MarketplaceAdapter {
  readonly mode = 'fixture' as const;

  async loadInitialData(): Promise<MarketplaceDataset> {
    if (!isPreviewMockAllowed()) {
      throw new Error(
        'FixtureMarketplaceAdapter is prohibited in production. Configure MARKETPLACE_API_BASE_URL.'
      );
    }
    return {
      addresses: INITIAL_ADDRESSES,
      brands: INITIAL_BRANDS,
      products: INITIAL_PRODUCTS,
      vendors: INITIAL_VENDORS,
      offers: INITIAL_OFFERS,
      rfqs: INITIAL_RFQS,
      orders: INITIAL_ORDERS,
      reviews: INITIAL_REVIEWS,
      moderationQueue: INITIAL_MODERATION_QUEUE,
    };
  }
}

export class RealMarketplaceAdapter implements MarketplaceAdapter {
  readonly mode = 'live' as const;

  async loadInitialData(): Promise<MarketplaceDataset> {
    throw new Error(
      'Live backend API integration is scheduled for Phases 02–06. No endpoints are invoked in Phase 01.'
    );
  }
}

export function getMarketplaceAdapter(): MarketplaceAdapter {
  if (isPreviewMockAllowed()) {
    return new FixtureMarketplaceAdapter();
  }
  return new RealMarketplaceAdapter();
}
