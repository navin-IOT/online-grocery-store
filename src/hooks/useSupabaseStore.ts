import { useState, useEffect, useCallback } from 'react';
import {
  Product,
  OrderHistoryItem,
  SavedAddress,
  DriverAssignment,
  CustomerReview,
  DeliveryPartner,
  SaladSubscription,
  StoreConfig,
  HubRecord,
  UserRole,
} from '../types';
import { DEFAULT_STORE_CONFIG } from '../data/storeConfigDefaults';
import { supabase, isSupabaseConfigured, supabaseConfigError } from '../lib/supabase';
import { withBaseUrl } from '../lib/assetPath';

function mergeStoreConfig(partial?: Partial<StoreConfig> | null): StoreConfig {
  if (!partial) return DEFAULT_STORE_CONFIG;
  const brand = { ...DEFAULT_STORE_CONFIG.brand, ...(partial.brand || {}) };
  brand.logoImage = withBaseUrl(brand.logoImage);

  const splash = { ...DEFAULT_STORE_CONFIG.splash, ...(partial.splash || {}) };
  splash.backgroundImage = withBaseUrl(splash.backgroundImage);
  splash.logoImage = withBaseUrl(splash.logoImage);

  const rawSlides =
    Array.isArray(partial.hero?.slides) && partial.hero.slides.length > 0
      ? partial.hero.slides
      : DEFAULT_STORE_CONFIG.hero.slides;

  const saladPlan = { ...DEFAULT_STORE_CONFIG.saladPlan, ...(partial.saladPlan || {}) };
  saladPlan.bannerImage = withBaseUrl(saladPlan.bannerImage);

  const schedules = {
    ...DEFAULT_STORE_CONFIG.schedules,
    ...(partial.schedules || {}),
    deliverySlots:
      Array.isArray(partial.schedules?.deliverySlots) &&
      partial.schedules.deliverySlots.length > 0
        ? partial.schedules.deliverySlots
        : DEFAULT_STORE_CONFIG.schedules.deliverySlots,
  };

  const homeSections = {
    ...DEFAULT_STORE_CONFIG.homeSections,
    ...(partial.homeSections || {}),
    categoryLabels:
      Array.isArray(partial.homeSections?.categoryLabels) &&
      partial.homeSections.categoryLabels.length > 0
        ? partial.homeSections.categoryLabels
        : DEFAULT_STORE_CONFIG.homeSections.categoryLabels,
    trustSignals:
      Array.isArray(partial.homeSections?.trustSignals) &&
      partial.homeSections.trustSignals.length > 0
        ? partial.homeSections.trustSignals
        : DEFAULT_STORE_CONFIG.homeSections.trustSignals,
  };
  homeSections.checkoutMapPreviewImage = withBaseUrl(homeSections.checkoutMapPreviewImage);

  const rawStages =
    Array.isArray(partial.orchardJourney?.stages) &&
    partial.orchardJourney.stages.length > 0
      ? partial.orchardJourney.stages
      : DEFAULT_STORE_CONFIG.orchardJourney.stages;

  return {
    brand,
    splash,
    hero: {
      ...DEFAULT_STORE_CONFIG.hero,
      ...(partial.hero || {}),
      slides: rawSlides.map((s) => ({ ...s, image: withBaseUrl(s.image) })),
    },
    ticker: {
      ...DEFAULT_STORE_CONFIG.ticker,
      ...(partial.ticker || {}),
      items: Array.isArray(partial.ticker?.items)
        ? partial.ticker.items
        : DEFAULT_STORE_CONFIG.ticker.items,
    },
    saladPlan,
    schedules,
    homeSections,
    orchardJourney: {
      ...DEFAULT_STORE_CONFIG.orchardJourney,
      ...(partial.orchardJourney || {}),
      stages: rawStages.map((st) => ({ ...st, image: withBaseUrl(st.image) })),
    },
  };
}

function mapProductFromRow(row: Record<string, any>): Product {
  return {
    id: row.id,
    name: row.name,
    nameTa: row.name_ta ?? undefined,
    category: row.category,
    price: Number(row.price),
    unit: row.unit,
    unitTa: row.unit_ta ?? undefined,
    rating: Number(row.rating ?? 5.0),
    reviewsCount: Number(row.reviews_count ?? 0),
    inStock: Boolean(row.in_stock),
    stockCount: Number(row.stock_count ?? 0),
    sku: row.sku,
    image: withBaseUrl(row.image) || '',
    gallery: Array.isArray(row.gallery)
      ? row.gallery.map((g: string) => withBaseUrl(g) || g)
      : undefined,
    tag: row.tag ?? undefined,
    tagTa: row.tag_ta ?? undefined,
    description: row.description ?? undefined,
    descriptionTa: row.description_ta ?? undefined,
    origin: row.origin ?? undefined,
    originTa: row.origin_ta ?? undefined,
    benefits: Array.isArray(row.benefits) ? row.benefits : undefined,
    benefitsTa: Array.isArray(row.benefits_ta) ? row.benefits_ta : undefined,
    brixScore: row.brix_score ?? undefined,
    harvestWindow: row.harvest_window ?? undefined,
    isInactive: Boolean(row.is_inactive),
    isFruitSaladSubscriptionProduct: Boolean(row.is_fruit_salad_subscription_product),
  };
}

export function mapProductToRow(prod: Partial<Product>): Record<string, any> {
  const row: Record<string, any> = {};
  if (prod.id !== undefined) row.id = prod.id;
  if (prod.name !== undefined) row.name = prod.name;
  if (prod.nameTa !== undefined) row.name_ta = prod.nameTa;
  if (prod.category !== undefined) row.category = prod.category;
  if (prod.price !== undefined) row.price = prod.price;
  if (prod.unit !== undefined) row.unit = prod.unit;
  if (prod.unitTa !== undefined) row.unit_ta = prod.unitTa;
  if (prod.rating !== undefined) row.rating = prod.rating;
  if (prod.reviewsCount !== undefined) row.reviews_count = prod.reviewsCount;
  if (prod.inStock !== undefined) row.in_stock = prod.inStock;
  if (prod.stockCount !== undefined) row.stock_count = prod.stockCount;
  if (prod.sku !== undefined) row.sku = prod.sku;
  if (prod.image !== undefined) row.image = prod.image;
  if (prod.gallery !== undefined) row.gallery = prod.gallery;
  if (prod.tag !== undefined) row.tag = prod.tag;
  if (prod.tagTa !== undefined) row.tag_ta = prod.tagTa;
  if (prod.description !== undefined) row.description = prod.description;
  if (prod.descriptionTa !== undefined) row.description_ta = prod.descriptionTa;
  if (prod.origin !== undefined) row.origin = prod.origin;
  if (prod.originTa !== undefined) row.origin_ta = prod.originTa;
  if (prod.benefits !== undefined) row.benefits = prod.benefits;
  if (prod.benefitsTa !== undefined) row.benefits_ta = prod.benefitsTa;
  if (prod.brixScore !== undefined) row.brix_score = prod.brixScore;
  if (prod.harvestWindow !== undefined) row.harvest_window = prod.harvestWindow;
  if (prod.isInactive !== undefined) row.is_inactive = prod.isInactive;
  if (prod.isFruitSaladSubscriptionProduct !== undefined) {
    row.is_fruit_salad_subscription_product = prod.isFruitSaladSubscriptionProduct;
  }
  return row;
}

function mapOrderFromRow(row: Record<string, any>): OrderHistoryItem {
  return {
    id: row.id,
    date: row.date,
    time: row.time,
    customerName: row.customer_name,
    customerPhone: row.customer_phone ?? undefined,
    itemsCount: Number(row.items_count ?? 0),
    totalAmount: Number(row.total_amount ?? 0),
    deliveryFee: row.delivery_fee !== null && row.delivery_fee !== undefined ? Number(row.delivery_fee) : undefined,
    status: row.status,
    address: row.address,
    locationLink: row.location_link ?? undefined,
    paymentStatus: row.payment_status,
    paymentMethod: row.payment_method ?? undefined,
    deliveryInstructions: row.delivery_instructions ?? undefined,
    slotLabel: row.slot_label ?? undefined,
    items: Array.isArray(row.items) ? row.items : undefined,
  };
}

function mapAddressFromRow(row: Record<string, any>): SavedAddress {
  return {
    id: row.id,
    type: row.type,
    address: row.address,
    locationLink: row.location_link ?? undefined,
    isDefault: Boolean(row.is_default),
  };
}

function mapReviewFromRow(row: Record<string, any>): CustomerReview {
  return {
    id: row.id,
    productId: row.product_id ?? undefined,
    productName: row.product_name ?? undefined,
    author: row.author,
    rating: Number(row.rating),
    comment: row.comment,
    date: row.date ?? undefined,
    status: row.status,
  };
}

function mapPartnerFromRow(row: Record<string, any>): DeliveryPartner {
  return {
    id: row.id,
    profileId: row.profile_id ?? undefined,
    name: row.name,
    loginId: row.login_id,
    mobile: row.mobile,
    vehicleType: row.vehicle_type,
    hub: row.hub,
    status: row.status,
    joinedDate: row.joined_date ?? undefined,
    totalDeliveries: Number(row.total_deliveries ?? 0),
    rating: Number(row.rating ?? 5.0),
  };
}

function mapAssignmentFromRow(row: Record<string, any>): DriverAssignment {
  return {
    id: row.id,
    customerName: row.customer_name,
    distanceKm: Number(row.distance_km),
    estimatedMinutes: Number(row.estimated_minutes),
    earningsPotential: Number(row.earnings_potential ?? 0),
    isExpress: Boolean(row.is_express),
    image: withBaseUrl(row.image) || '',
    locationLink: row.location_link ?? undefined,
    status: row.status,
  };
}

function mapSubscriptionFromRow(row: Record<string, any>): SaladSubscription {
  return {
    id: row.id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerAddress: row.customer_address,
    customerLocationLink: row.customer_location_link ?? undefined,
    variety: row.variety,
    varietyLabel: row.variety_label,
    varietyLabelTa: row.variety_label_ta ?? undefined,
    plan: row.plan,
    planLabel: row.plan_label,
    weightGrams: Number(row.weight_grams ?? 200),
    pricePerDay: Number(row.price_per_day),
    totalAmount: Number(row.total_amount),
    startDate: row.start_date,
    endDate: row.end_date,
    totalDays: Number(row.total_days),
    deliveredDays: Number(row.delivered_days ?? 0),
    remainingDays: Number(row.remaining_days),
    status: row.status,
    deliveryHistory: Array.isArray(row.delivery_history) ? row.delivery_history : [],
    isDeliveredToday: Boolean(row.is_delivered_today),
  };
}

function mapHubFromRow(row: Record<string, any>): HubRecord {
  return {
    name: row.name,
    kmlFilename: row.kml_filename ?? null,
    kmlPointCount: row.kml_point_count ?? null,
    isActive: row.is_active !== false,
  };
}

export function useSupabaseStore(userId: string | null, userRole: UserRole | null) {
  const [products, setProductsState] = useState<Product[]>([]);
  const [orders, setOrdersState] = useState<OrderHistoryItem[]>([]);
  const [savedAddresses, setSavedAddressesState] = useState<SavedAddress[]>([]);
  const [driverAssignments, setDriverAssignmentsState] = useState<DriverAssignment[]>([]);
  const [reviews, setReviewsState] = useState<CustomerReview[]>([]);
  const [deliveryPartners, setDeliveryPartnersState] = useState<DeliveryPartner[]>([]);
  const [saladSubscriptions, setSaladSubscriptionsState] = useState<SaladSubscription[]>([]);
  const [hubRecords, setHubRecordsState] = useState<HubRecord[]>([]);
  const [storeConfig, setStoreConfigState] = useState<StoreConfig>(DEFAULT_STORE_CONFIG);

  const [storeLoading, setStoreLoading] = useState<boolean>(true);
  const [storeError, setStoreError] = useState<string | null>(
    isSupabaseConfigured ? null : supabaseConfigError
  );

  const fetchAllData = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setStoreLoading(false);
      setStoreError(supabaseConfigError);
      return;
    }

    setStoreLoading(true);
    setStoreError(null);

    try {
      const [productsRes, reviewsRes, hubsRes, configRes] = await Promise.all([
        supabase.from('products').select('*').order('created_at', { ascending: false }),
        supabase.from('reviews').select('*').order('created_at', { ascending: false }),
        supabase.from('hubs').select('*').order('created_at', { ascending: true }),
        supabase.from('store_config').select('config').eq('id', 'default').maybeSingle(),
      ]);

      const publicErrors = [
        productsRes.error,
        reviewsRes.error,
        hubsRes.error,
        configRes.error,
      ].filter(Boolean);

      if (publicErrors.length > 0) {
        throw new Error(publicErrors[0]!.message);
      }

      setProductsState((productsRes.data || []).map(mapProductFromRow));
      setReviewsState((reviewsRes.data || []).map(mapReviewFromRow));
      setHubRecordsState((hubsRes.data || []).map(mapHubFromRow));
      if (configRes.data?.config) {
        setStoreConfigState(mergeStoreConfig(configRes.data.config as Partial<StoreConfig>));
      } else {
        setStoreConfigState(DEFAULT_STORE_CONFIG);
      }

      if (userId) {
        const [ordersRes, addressesRes, subscriptionsRes] = await Promise.all([
          supabase.from('orders').select('*').order('created_at', { ascending: false }),
          supabase.from('saved_addresses').select('*').order('created_at', { ascending: false }),
          supabase.from('salad_subscriptions').select('*').order('created_at', { ascending: false }),
        ]);

        if (ordersRes.error) throw new Error(ordersRes.error.message);
        if (addressesRes.error) throw new Error(addressesRes.error.message);
        if (subscriptionsRes.error) throw new Error(subscriptionsRes.error.message);

        setOrdersState((ordersRes.data || []).map(mapOrderFromRow));
        setSavedAddressesState((addressesRes.data || []).map(mapAddressFromRow));
        setSaladSubscriptionsState((subscriptionsRes.data || []).map(mapSubscriptionFromRow));

        if (userRole === 'admin' || userRole === 'driver') {
          const [partnersRes, assignmentsRes] = await Promise.all([
            supabase.from('delivery_partners').select('*').order('created_at', { ascending: false }),
            supabase.from('driver_assignments').select('*').order('created_at', { ascending: false }),
          ]);

          if (partnersRes.error) throw new Error(partnersRes.error.message);
          if (assignmentsRes.error) throw new Error(assignmentsRes.error.message);

          setDeliveryPartnersState((partnersRes.data || []).map(mapPartnerFromRow));
          setDriverAssignmentsState((assignmentsRes.data || []).map(mapAssignmentFromRow));
        } else {
          setDeliveryPartnersState([]);
          setDriverAssignmentsState([]);
        }
      } else {
        setOrdersState([]);
        setSavedAddressesState([]);
        setSaladSubscriptionsState([]);
        setDeliveryPartnersState([]);
        setDriverAssignmentsState([]);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load data from Supabase.';
      setStoreError(msg);
    } finally {
      setStoreLoading(false);
    }
  }, [userId, userRole]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  return {
    products,
    setProductsState,
    orders,
    setOrdersState,
    savedAddresses,
    setSavedAddressesState,
    driverAssignments,
    setDriverAssignmentsState,
    reviews,
    setReviewsState,
    deliveryPartners,
    setDeliveryPartnersState,
    saladSubscriptions,
    setSaladSubscriptionsState,
    hubRecords,
    setHubRecordsState,
    storeConfig,
    setStoreConfigState,
    storeLoading,
    storeError,
    refetchStore: fetchAllData,
  };
}
