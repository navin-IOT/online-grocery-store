export type AppView =
  | 'splash'
  | 'home'
  | 'product-detail'
  | 'cart'
  | 'checkout'
  | 'order-success'
  | 'profile'
  | 'login'
  | 'register'
  | 'admin-login'
  | 'admin-dashboard'
  | 'admin-products'
  | 'admin-orders'
  | 'driver-login'
  | 'driver-dashboard'
  | 'driver-assignments'
  | 'driver-active-route';

export interface Product {
  id: string;
  name: string;
  nameTa?: string;
  category: 'Apple' | 'Banana' | 'Mango' | 'Grapes' | 'Citrus' | 'Berries' | 'Vegetables' | 'Salads' | 'Exotic';
  price: number;
  unit: string;
  unitTa?: string;
  rating: number;
  reviewsCount: number;
  inStock: boolean;
  stockCount: number;
  sku: string;
  image: string;
  gallery?: string[];
  tag?: 'BEST SELLER' | 'Seasonal Deal' | 'Direct From Farm' | 'Top Rated' | 'Premium Selection' | 'Low Stock';
  tagTa?: string;
  description?: string;
  descriptionTa?: string;
  origin?: string;
  originTa?: string;
  benefits?: string[];
  benefitsTa?: string[];
  brixScore?: string;
  harvestWindow?: string;
  isInactive?: boolean;
  isFruitSaladSubscriptionProduct?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface SavedAddress {
  id: string;
  type: 'Home' | 'Work' | 'Other';
  address: string;
  locationLink?: string;
  isDefault?: boolean;
}

export interface OrderItemSummary {
  id: string;
  name: string;
  nameTa?: string;
  price: number;
  quantity: number;
  unit: string;
  image?: string;
  category?: string;
}

export interface OrderHistoryItem {
  id: string;
  date: string;
  time: string;
  customerName: string;
  customerPhone?: string;
  itemsCount: number;
  totalAmount: number;
  status: 'OUT FOR DELIVERY' | 'DELIVERED' | 'PACKED' | 'PROCESSING' | 'CANCELLED';
  address: string;
  locationLink?: string;
  paymentStatus: 'COD Pending' | 'Paid' | 'Pending';
  items?: OrderItemSummary[];
  deliveryFee?: number;
  paymentMethod?: string;
  deliveryInstructions?: string;
  slotLabel?: string;
}

export interface CustomerReview {
  id: string;
  productId?: string;
  productName?: string;
  author: string;
  rating: number;
  comment: string;
  date?: string;
  status: 'pending' | 'approved' | 'flagged';
}

export interface DriverAssignment {
  id: string;
  customerName: string;
  distanceKm: number;
  estimatedMinutes: number;
  earningsPotential: number;
  isExpress?: boolean;
  image: string;
  locationLink?: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface DeliveryPartner {
  id: string; // e.g. DRV-101
  profileId?: string;
  name: string;
  loginId: string; // e.g. driver101 or driver@freshfruits.com
  password?: string;
  mobile: string;
  vehicleType: string; // e.g. 'EV Cargo Scooter', 'Three Wheeler Van', 'E-Bike'
  hub: string; // e.g. 'Salem, TN'
  status: 'active' | 'inactive';
  joinedDate?: string;
  totalDeliveries?: number;
  rating?: number;
}

export type UserRole = 'customer' | 'admin' | 'driver';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  avatarUrl: string;
  role: UserRole;
  language: 'en' | 'ta';
  favorites: string[];
  activeHub?: string | null;
}

export interface HubRecord {
  name: string;
  kmlFilename?: string | null;
  kmlPointCount?: number | null;
  isActive: boolean;
}

export type SaladVariety = 'fruits_only' | 'fruits_dates_almonds';
export type SubscriptionPlan = 'weekly' | 'monthly';

export interface SaladDeliveryLog {
  date: string; // YYYY-MM-DD
  isDelivered: boolean;
  deliveredAt?: string;
  deliveredBy?: string;
}

export interface SaladSubscription {
  id: string; // e.g. 'SUB-701'
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  customerLocationLink?: string;
  variety: SaladVariety;
  varietyLabel: string; // e.g. 'Only Fruit Salad (200g)' | 'Fruit Salad + 5 Dates & 5 Almonds (200g)'
  varietyLabelTa?: string;
  plan: SubscriptionPlan;
  planLabel: string; // e.g. 'Weekly (7 Days)' | 'Monthly (30 Days)'
  weightGrams: number; // 200
  pricePerDay: number; // 30 | 45
  totalAmount: number; // 210 | 315 | 900 | 1350
  startDate: string;
  endDate: string;
  totalDays: number; // 7 | 30
  deliveredDays: number;
  remainingDays: number;
  status: 'active' | 'completed' | 'paused';
  deliveryHistory: SaladDeliveryLog[];
  isDeliveredToday: boolean;
}

export interface SalesReportData {
  period: 'daily' | 'monthly' | 'yearly';
  label: string; // e.g., 'Mon', 'Jan', '2024'
  salesVolume: number; // units sold
  revenue: number; // in ₹
  ordersCount: number;
}

export interface HeroAdSlideConfig {
  id: string;
  badge: string;
  title: string;
  highlight: string;
  subtitle: string;
  ctaText: string;
  secondaryText: string;
  image: string;
  imageAlt: string;
  targetProductId?: string;
  targetCategory?: string;
  pillMetric: string;
}

export interface DeliverySlotConfig {
  id: string;
  label: string;
  window: string;
  active: boolean;
}

export interface CategoryDisplayConfig {
  key: string;
  label: string;
  icon: string;
}

export interface TrustSignalConfig {
  id: string;
  title: string;
  description: string;
}

export interface OrchardStageConfig {
  id: string;
  step: string;
  badge: string;
  title: string;
  shortDesc: string;
  subtitle: string;
  detail: string;
  ctaLabel: string;
  metricLabel: string;
  metricValue: string;
  targetCategory: string;
  targetProductId?: string;
  image: string;
  imageAlt: string;
}

export interface StoreConfig {
  brand: {
    name: string;
    tagline: string;
    logoImage: string;
    supportPhone?: string;
    supportHours?: string;
  };
  splash: {
    backgroundImage: string;
    logoImage: string;
    headlinePrefix: string;
    headlineHighlight: string;
    subtitle: string;
    ctaText: string;
    loadingText: string;
    skipText: string;
    durationMs: number;
  };
  hero: {
    autoRotateSeconds: number;
    zoneLabel: string;
    trustBadgeLeft: string;
    trustBadgeRight: string;
    slides: HeroAdSlideConfig[];
  };
  ticker: {
    enabled: boolean;
    items: string[];
  };
  saladPlan: {
    bannerBadge: string;
    bannerTitle: string;
    bannerCta: string;
    bannerImage: string;
    weightGrams: number;
    pureTitle: string;
    pureTag: string;
    pureDesc: string;
    purePricePerDay: number;
    deluxeTitle: string;
    deluxeTag: string;
    deluxeDesc: string;
    deluxePricePerDay: number;
    weeklyDays: number;
    monthlyDays: number;
    morningWindowLabel: string;
  };
  schedules: {
    storeHours: string;
    expressEtaLabel: string;
    maxRadiusLabel: string;
    freeDeliveryThreshold: number;
    standardDeliveryFee: number;
    deliverySlots: DeliverySlotConfig[];
  };
  homeSections: {
    categoriesTitle: string;
    catalogKicker: string;
    catalogHeading: string;
    checkoutMapPreviewImage: string;
    categoryLabels: CategoryDisplayConfig[];
    trustSignals: TrustSignalConfig[];
  };
  orchardJourney: {
    showcaseBadge: string;
    autoRotateSeconds: number;
    sectionKicker: string;
    sectionHeading: string;
    stages: OrchardStageConfig[];
  };
}


