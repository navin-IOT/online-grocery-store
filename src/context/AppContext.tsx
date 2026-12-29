import React, { createContext, useContext, useState, useMemo, useEffect, useCallback, useRef } from 'react';
import {
  AppView,
  Product,
  CartItem,
  SavedAddress,
  OrderHistoryItem,
  DriverAssignment,
  CustomerReview,
  DeliveryPartner,
  SaladSubscription,
  StoreConfig,
  UserProfile,
  UserRole,
  HubRecord,
} from '../types';
import { HOTLINKED_IMAGES, INITIAL_PRODUCTS, MOCK_REVIEWS } from '../data/mockData';
import { DEFAULT_STORE_CONFIG, DEFAULT_HUB_SEEDS } from '../data/storeConfigDefaults';
import { Language, t as translate } from '../data/translations';
import { useSupabaseStore, mapProductToRow } from '../hooks/useSupabaseStore';
import { supabase, isSupabaseConfigured, supabaseConfigError } from '../lib/supabase';

interface Toast {
  id: string;
  message: string;
  type?: 'success' | 'info' | 'warning';
}

export type { UserRole };

interface AppContextType {
  currentView: AppView;
  setCurrentView: (view: AppView) => void;

  // Supabase Status & Loading / Error States
  isSupabaseConfigured: boolean;
  supabaseConfigError: string | null;
  authLoading: boolean;
  authError: string | null;
  dataLoading: boolean;
  dataError: string | null;
  retrySync: () => Promise<void>;

  // Auth State (Supabase Auth + public.profiles.role)
  userId: string | null;
  profile: UserProfile | null;
  currentUserRole: UserRole | null;
  currentUserEmail: string;
  setCurrentUserEmail: (email: string) => void;
  userName: string;
  setUserName: (name: string) => void;
  userAvatar: string;
  setUserAvatar: (avatar: string) => void;
  currentDriver: DeliveryPartner | null;
  userPhone: string;
  setUserPhone: (phone: string) => void;
  signInWithSupabase: (
    email: string,
    password: string,
    expectedRole?: UserRole
  ) => Promise<{ ok: boolean; role?: UserRole; error?: string }>;
  signUpWithSupabase: (payload: {
    email: string;
    password: string;
    fullName: string;
    phone: string;
  }) => Promise<{ ok: boolean; needsEmailConfirm?: boolean; error?: string }>;
  updateProfileDetails: (
    updates: Partial<Pick<UserProfile, 'fullName' | 'phone' | 'avatarUrl' | 'language' | 'activeHub'>>
  ) => Promise<boolean>;
  logout: () => Promise<void>;

  // Delivery Partners Management (Drivers)
  deliveryPartners: DeliveryPartner[];
  addDeliveryPartner: (partner: Omit<DeliveryPartner, 'id'>) => Promise<void>;
  updateDeliveryPartner: (id: string, updatedFields: Partial<DeliveryPartner>) => Promise<void>;
  deleteDeliveryPartner: (id: string) => Promise<void>;

  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  addProduct: (newProd: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: string, updatedFields: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  reactivateProduct: (id: string) => Promise<void>;
  permanentDeleteProduct: (id: string) => Promise<void>;

  // Customer Reviews & Auto-calculated Ratings
  reviews: CustomerReview[];
  addReview: (
    reviewData: Omit<CustomerReview, 'id' | 'status'> & {
      status?: 'approved' | 'pending' | 'flagged';
    }
  ) => Promise<void>;
  deleteReview: (id: string) => Promise<void>;

  cart: CartItem[];
  addToCart: (product: Product, qty?: number) => void;
  updateQuantity: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartSubtotal: number;
  cartCount: number;
  directBuyItem: CartItem | null;
  buyNow: (product: Product, qty?: number) => void;
  updateDirectBuyQuantity: (qty: number) => void;
  clearDirectBuyItem: () => void;

  // Slide-over Quick Cart Drawer
  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;

  // Wishlist Favorites (persisted to Supabase profiles.favorites when signed in)
  favorites: string[];
  toggleFavorite: (productId: string) => Promise<void>;
  isFavorite: (productId: string) => boolean;

  // Filtering & Search
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;

  // Checkout & Orders
  savedAddresses: SavedAddress[];
  selectedAddress: SavedAddress | null;
  setSelectedAddress: (addr: SavedAddress | null) => void;
  isAddAddressModalOpen: boolean;
  openAddAddressModal: () => void;
  closeAddAddressModal: () => void;
  addAddress: (newAddr: SavedAddress) => Promise<boolean>;
  removeAddress: (id: string) => Promise<void>;
  orders: OrderHistoryItem[];
  addOrder: (newOrder: OrderHistoryItem) => Promise<boolean>;
  updateOrderStatus: (orderId: string, status: OrderHistoryItem['status']) => Promise<void>;
  latestOrderId: string;
  setLatestOrderId: (id: string) => void;

  // Language & Translations
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;

  // Location / Delivery Hub selector (persisted to Supabase hubs table)
  currentLocation: string;
  setCurrentLocation: (loc: string) => void;
  hubs: string[];
  hubRecords: HubRecord[];
  addHub: (newHubName: string) => Promise<boolean>;
  deleteHub: (hubName: string) => Promise<void>;
  updateHubKml: (hubName: string, filename: string, pointCount: number) => Promise<void>;

  // Driver Portal state
  driverOnline: boolean;
  setDriverOnline: (online: boolean) => void;
  driverAssignments: DriverAssignment[];
  acceptAssignment: (id: string) => Promise<void>;
  rejectAssignment: (id: string) => Promise<void>;
  activeDriverRouteStep: number;
  setActiveDriverRouteStep: React.Dispatch<React.SetStateAction<number>>;

  // Toast notifications
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'info' | 'warning') => void;

  // Quick navigation helper
  navigateToProduct: (product: Product) => void;

  // Fruit Salad Subscriptions
  saladSubscriptions: SaladSubscription[];
  addSaladSubscription: (sub: {
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    customerLocationLink?: string;
    variety: 'fruits_only' | 'fruits_dates_almonds';
    varietyLabel: string;
    varietyLabelTa?: string;
    plan: 'weekly' | 'monthly';
    planLabel: string;
    weightGrams?: number;
    pricePerDay: number;
    totalAmount: number;
  }) => Promise<boolean>;
  toggleSaladDeliveryForToday: (
    subId: string,
    isDelivered: boolean,
    partnerName?: string
  ) => Promise<void>;
  updateSaladSubscription: (
    id: string,
    updatedFields: Partial<SaladSubscription>
  ) => Promise<void>;

  // Storefront Live CMS Configuration (persisted in Supabase store_config)
  storeConfig: StoreConfig;
  updateStoreConfig: (
    updater: StoreConfig | ((prev: StoreConfig) => StoreConfig),
    silent?: boolean
  ) => Promise<boolean>;
  resetStoreConfig: (section?: keyof StoreConfig) => Promise<void>;

  // Admin-only master catalog seeding (products, hubs, store_config, reviews if empty)
  seedingCatalog: boolean;
  seedCatalogData: () => Promise<{ ok: boolean; seeded: string[]; error?: string }>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

function mapProfileRow(row: Record<string, any>): UserProfile {
  return {
    id: row.id,
    email: row.email || '',
    fullName: row.full_name || '',
    phone: row.phone || '',
    avatarUrl:
      row.avatar_url && row.avatar_url !== HOTLINKED_IMAGES.alexFarmerAvatar
        ? row.avatar_url
        : '',
    role: row.role === 'admin' || row.role === 'driver' ? row.role : 'customer',
    language: row.language === 'ta' ? 'ta' : 'en',
    favorites: Array.isArray(row.favorites) ? row.favorites : [],
    activeHub: row.active_hub ?? null,
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setCurrentView] = useState<AppView>('splash');

  // Toast notifications
  const [toasts, setToasts] = useState<Toast[]>([]);
  const showToast = useCallback(
    (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((toastItem) => toastItem.id !== id));
      }, 3500);
    },
    []
  );

  // Supabase Auth & Profile state
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [authError, setAuthError] = useState<string | null>(
    isSupabaseConfigured ? null : supabaseConfigError
  );

  const [language, setLanguageState] = useState<Language>('en');
  const [favorites, setFavorites] = useState<string[]>([]);

  const loadUserProfile = useCallback(async (uid: string, fallbackEmail = '') => {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, phone, avatar_url, role, language, favorites, active_hub')
      .eq('id', uid)
      .maybeSingle();

    if (error) {
      setAuthError(error.message);
      setProfile(null);
      return null;
    }

    if (!data) {
      setAuthError(
        `Authenticated user (${fallbackEmail || uid}) has no profile row in public.profiles.`
      );
      setProfile(null);
      return null;
    }

    const mapped = mapProfileRow(data);
    setAuthError(null);
    setProfile(mapped);
    setLanguageState(mapped.language);
    setFavorites(mapped.favorites);
    return mapped;
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      setAuthError(supabaseConfigError);
      return;
    }

    let isMounted = true;

    const initAuth = async () => {
      setAuthLoading(true);
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (!isMounted) return;
        if (error) {
          setAuthError(error.message);
          setUserId(null);
          setProfile(null);
        } else if (session?.user) {
          setUserId(session.user.id);
          await loadUserProfile(session.user.id, session.user.email || '');
        } else {
          setUserId(null);
          setProfile(null);
          setAuthError(null);
        }
      } catch (err) {
        if (isMounted) {
          setAuthError(err instanceof Error ? err.message : 'Failed to initialize session.');
        }
      } finally {
        if (isMounted) setAuthLoading(false);
      }
    };

    initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      if (session?.user) {
        setUserId(session.user.id);
        setAuthLoading(true);
        loadUserProfile(session.user.id, session.user.email || '').finally(() => {
          if (isMounted) setAuthLoading(false);
        });
      } else {
        setUserId(null);
        setProfile(null);
        setFavorites([]);
        setAuthError(null);
        setAuthLoading(false);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [loadUserProfile]);

  const currentUserRole: UserRole | null = profile?.role ?? null;
  const currentUserEmail = profile?.email ?? '';
  const userName = profile?.fullName || (currentUserEmail ? currentUserEmail.split('@')[0] : 'Guest');
  const userAvatar =
    profile?.avatarUrl && profile.avatarUrl !== HOTLINKED_IMAGES.alexFarmerAvatar
      ? profile.avatarUrl
      : '';
  const userPhone = profile?.phone ?? '';

  // Supabase-backed domain store
  const {
    products,
    setProductsState: setProducts,
    orders,
    setOrdersState: setOrders,
    savedAddresses,
    setSavedAddressesState: setSavedAddresses,
    driverAssignments,
    setDriverAssignmentsState: setDriverAssignments,
    reviews,
    setReviewsState: setReviews,
    deliveryPartners,
    setDeliveryPartnersState: setDeliveryPartners,
    saladSubscriptions,
    setSaladSubscriptionsState: setSaladSubscriptions,
    hubRecords,
    setHubRecordsState: setHubRecords,
    storeConfig,
    setStoreConfigState: setStoreConfig,
    storeLoading,
    storeError,
    refetchStore,
  } = useSupabaseStore(userId, currentUserRole);

  const retrySync = useCallback(async () => {
    if (userId) {
      await loadUserProfile(userId, currentUserEmail);
    }
    await refetchStore();
  }, [userId, currentUserEmail, loadUserProfile, refetchStore]);

  const hubs = useMemo(
    () => hubRecords.filter((h) => h.isActive !== false).map((h) => h.name),
    [hubRecords]
  );

  const [currentLocation, setCurrentLocationState] = useState<string>('');

  useEffect(() => {
    if (profile?.activeHub && hubs.includes(profile.activeHub)) {
      setCurrentLocationState(profile.activeHub);
    } else if (!currentLocation && hubs.length > 0) {
      setCurrentLocationState(hubs[0]);
    } else if (currentLocation && hubs.length > 0 && !hubs.includes(currentLocation)) {
      setCurrentLocationState(hubs[0]);
    }
  }, [profile?.activeHub, hubs, currentLocation]);

  const updateProfileDetails = useCallback(
    async (
      updates: Partial<
        Pick<UserProfile, 'fullName' | 'phone' | 'avatarUrl' | 'language' | 'activeHub'>
      >
    ): Promise<boolean> => {
      if (!supabase || !userId) {
        showToast('Please sign in to save profile changes', 'warning');
        return false;
      }

      const payload: Record<string, any> = {};
      if (updates.fullName !== undefined) payload.full_name = updates.fullName;
      if (updates.phone !== undefined) payload.phone = updates.phone;
      if (updates.avatarUrl !== undefined) payload.avatar_url = updates.avatarUrl;
      if (updates.language !== undefined) payload.language = updates.language;
      if (updates.activeHub !== undefined) payload.active_hub = updates.activeHub;

      const { error } = await supabase.from('profiles').update(payload).eq('id', userId);
      if (error) {
        showToast(`Failed to update profile: ${error.message}`, 'warning');
        return false;
      }

      setProfile((prev) => (prev ? { ...prev, ...updates } : prev));
      if (updates.language) setLanguageState(updates.language);
      return true;
    },
    [userId, showToast]
  );

  const setCurrentUserEmail = (email: string) => {
    setProfile((prev) => (prev ? { ...prev, email } : prev));
  };

  const setUserName = (name: string) => {
    void updateProfileDetails({ fullName: name });
  };

  const setUserAvatar = (avatar: string) => {
    void updateProfileDetails({ avatarUrl: avatar });
  };

  const setUserPhone = (phone: string) => {
    void updateProfileDetails({ phone });
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (userId) {
      void updateProfileDetails({ language: lang });
    }
  };

  const setCurrentLocation = (loc: string) => {
    setCurrentLocationState(loc);
    if (userId) {
      void updateProfileDetails({ activeHub: loc });
    }
  };

  const signInWithSupabase = async (
    email: string,
    password: string,
    expectedRole?: UserRole
  ): Promise<{ ok: boolean; role?: UserRole; error?: string }> => {
    if (!isSupabaseConfigured || !supabase) {
      const msg = supabaseConfigError || 'Supabase is not configured.';
      return { ok: false, error: msg };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      return { ok: false, error: error?.message || 'Invalid email or password.' };
    }

    const loadedProfile = await loadUserProfile(data.user.id, data.user.email || '');
    if (!loadedProfile) {
      return {
        ok: false,
        error:
          'Account authenticated, but no row exists in public.profiles. Ensure your database trigger/profile is set up.',
      };
    }

    if (expectedRole && loadedProfile.role !== expectedRole) {
      return {
        ok: false,
        role: loadedProfile.role,
        error: `Access denied: your account has role "${loadedProfile.role}", but "${expectedRole}" access is required in profiles.role.`,
      };
    }

    return { ok: true, role: loadedProfile.role };
  };

  const signUpWithSupabase = async ({
    email,
    password,
    fullName,
    phone,
  }: {
    email: string;
    password: string;
    fullName: string;
    phone: string;
  }): Promise<{ ok: boolean; needsEmailConfirm?: boolean; error?: string }> => {
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, error: supabaseConfigError || 'Supabase is not configured.' };
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          phone: phone.trim(),
        },
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    if (data.session && data.user) {
      setUserId(data.user.id);
      await loadUserProfile(data.user.id, data.user.email || '');
      // Fire-and-forget no-reply registration confirmation email via Supabase Edge Function
      void supabase.functions
        .invoke('send-welcome-email', {
          body: { fullName: fullName.trim() },
        })
        .catch(() => {});
      return { ok: true, needsEmailConfirm: false };
    }

    return { ok: true, needsEmailConfirm: true };
  };

  const logout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUserId(null);
    setProfile(null);
    setFavorites([]);
    setOrders([]);
    setSavedAddresses([]);
    setSaladSubscriptions([]);
    setDeliveryPartners([]);
    setDriverAssignments([]);
    setCurrentView('login');
  };

  const currentDriver = useMemo<DeliveryPartner | null>(() => {
    if (currentUserRole !== 'driver') return null;
    return (
      deliveryPartners.find(
        (dp) =>
          (profile?.id && dp.profileId === profile.id) ||
          (currentUserEmail && dp.loginId.toLowerCase() === currentUserEmail.toLowerCase())
      ) || null
    );
  }, [currentUserRole, deliveryPartners, profile?.id, currentUserEmail]);

  // Selected product & selected address safely bound to loaded Supabase records
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (products.length > 0 && !selectedProduct) {
      setSelectedProduct(products[0]);
    } else if (selectedProduct) {
      const updated = products.find((p) => p.id === selectedProduct.id);
      if (updated && updated !== selectedProduct) {
        setSelectedProduct(updated);
      }
    }
  }, [products, selectedProduct]);

  const [selectedAddress, setSelectedAddress] = useState<SavedAddress | null>(null);

  useEffect(() => {
    if (savedAddresses.length === 0) {
      setSelectedAddress(null);
      return;
    }
    if (!selectedAddress || !savedAddresses.some((a) => a.id === selectedAddress.id)) {
      setSelectedAddress(savedAddresses.find((a) => a.isDefault) || savedAddresses[0]);
    }
  }, [savedAddresses, selectedAddress]);

  // Delivery Partners CRUD
  const addDeliveryPartner = async (partnerData: Omit<DeliveryPartner, 'id'>) => {
    if (!supabase) {
      showToast('Supabase is not configured', 'warning');
      return;
    }
    const newPartner: DeliveryPartner = {
      ...partnerData,
      id: `DRV-${Math.floor(100 + Math.random() * 900)}`,
      joinedDate: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      totalDeliveries: partnerData.totalDeliveries || 0,
      rating: partnerData.rating || 5.0,
    };

    const { error } = await supabase.from('delivery_partners').insert({
      id: newPartner.id,
      profile_id: newPartner.profileId || null,
      name: newPartner.name,
      login_id: newPartner.loginId,
      mobile: newPartner.mobile,
      vehicle_type: newPartner.vehicleType,
      hub: newPartner.hub,
      status: newPartner.status,
      joined_date: newPartner.joinedDate,
      total_deliveries: newPartner.totalDeliveries,
      rating: newPartner.rating,
    });

    if (error) {
      showToast(`Failed to register driver: ${error.message}`, 'warning');
      return;
    }

    setDeliveryPartners((prev) => [newPartner, ...prev]);
    showToast(`Registered delivery partner "${newPartner.name}" (${newPartner.loginId})`, 'success');
  };

  const updateDeliveryPartner = async (id: string, updatedFields: Partial<DeliveryPartner>) => {
    if (!supabase) return;
    const row: Record<string, any> = {};
    if (updatedFields.name !== undefined) row.name = updatedFields.name;
    if (updatedFields.loginId !== undefined) row.login_id = updatedFields.loginId;
    if (updatedFields.mobile !== undefined) row.mobile = updatedFields.mobile;
    if (updatedFields.vehicleType !== undefined) row.vehicle_type = updatedFields.vehicleType;
    if (updatedFields.hub !== undefined) row.hub = updatedFields.hub;
    if (updatedFields.status !== undefined) row.status = updatedFields.status;
    if (updatedFields.totalDeliveries !== undefined) {
      row.total_deliveries = updatedFields.totalDeliveries;
    }
    if (updatedFields.rating !== undefined) row.rating = updatedFields.rating;

    const { error } = await supabase.from('delivery_partners').update(row).eq('id', id);
    if (error) {
      showToast(`Failed to update driver: ${error.message}`, 'warning');
      return;
    }

    setDeliveryPartners((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updatedFields } : p))
    );
    showToast(`Updated driver details for ${updatedFields.name || id}`, 'success');
  };

  const deleteDeliveryPartner = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('delivery_partners').delete().eq('id', id);
    if (error) {
      showToast(`Failed to remove driver: ${error.message}`, 'warning');
      return;
    }
    setDeliveryPartners((prev) => prev.filter((p) => p.id !== id));
    showToast('Delivery partner record removed', 'info');
  };

  // Storefront CMS Config (race-free ref + debounced silent autosave + explicit flush)
  const storeConfigRef = useRef<StoreConfig>(storeConfig);
  const storeConfigSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [seedingCatalog, setSeedingCatalog] = useState(false);

  useEffect(() => {
    storeConfigRef.current = storeConfig;
  }, [storeConfig]);

  useEffect(() => {
    return () => {
      if (storeConfigSaveTimerRef.current) {
        clearTimeout(storeConfigSaveTimerRef.current);
      }
    };
  }, []);

  const persistStoreConfig = useCallback(
    async (configToSave: StoreConfig, silent: boolean): Promise<boolean> => {
      if (!supabase) {
        showToast('Supabase is not configured', 'warning');
        return false;
      }

      const { error } = await supabase
        .from('store_config')
        .upsert({ id: 'default', config: configToSave, updated_at: new Date().toISOString() });

      if (error) {
        showToast(`Failed to save storefront settings: ${error.message}`, 'warning');
        return false;
      }

      if (!silent) {
        showToast('Storefront settings saved to Supabase!', 'success');
      }
      return true;
    },
    [showToast]
  );

  const updateStoreConfig = async (
    updater: StoreConfig | ((prev: StoreConfig) => StoreConfig),
    silent = false
  ): Promise<boolean> => {
    const nextConfig =
      typeof updater === 'function' ? updater(storeConfigRef.current) : updater;
    storeConfigRef.current = nextConfig;
    setStoreConfig(nextConfig);

    if (storeConfigSaveTimerRef.current) {
      clearTimeout(storeConfigSaveTimerRef.current);
      storeConfigSaveTimerRef.current = null;
    }

    if (silent) {
      storeConfigSaveTimerRef.current = setTimeout(() => {
        storeConfigSaveTimerRef.current = null;
        void persistStoreConfig(storeConfigRef.current, true);
      }, 400);
      return true;
    }

    return persistStoreConfig(nextConfig, false);
  };

  const resetStoreConfig = async (section?: keyof StoreConfig) => {
    const nextConfig = section
      ? { ...storeConfigRef.current, [section]: DEFAULT_STORE_CONFIG[section] }
      : DEFAULT_STORE_CONFIG;
    const ok = await updateStoreConfig(nextConfig, false);
    if (ok) {
      showToast(
        section
          ? `Reset ${section} to default storefront presets`
          : 'Reset entire storefront content to default presets',
        'info'
      );
    }
  };

  const seedCatalogData = async (): Promise<{
    ok: boolean;
    seeded: string[];
    error?: string;
  }> => {
    if (!supabase || !isSupabaseConfigured) {
      const msg = supabaseConfigError || 'Supabase is not configured.';
      showToast(msg, 'warning');
      return { ok: false, seeded: [], error: msg };
    }
    if (currentUserRole !== 'admin') {
      const msg = 'Admin privileges (profiles.role = "admin") are required to seed catalog data.';
      showToast(msg, 'warning');
      return { ok: false, seeded: [], error: msg };
    }

    setSeedingCatalog(true);
    const seeded: string[] = [];

    try {
      const [productsCountRes, hubsCountRes, configRowRes, reviewsCountRes] = await Promise.all([
        supabase.from('products').select('id', { count: 'exact', head: true }),
        supabase.from('hubs').select('name', { count: 'exact', head: true }),
        supabase.from('store_config').select('id').eq('id', 'default').maybeSingle(),
        supabase.from('reviews').select('id', { count: 'exact', head: true }),
      ]);

      if (productsCountRes.error) throw new Error(productsCountRes.error.message);
      if (hubsCountRes.error) throw new Error(hubsCountRes.error.message);
      if (configRowRes.error) throw new Error(configRowRes.error.message);
      if (reviewsCountRes.error) throw new Error(reviewsCountRes.error.message);

      if ((productsCountRes.count ?? 0) === 0) {
        const { error } = await supabase
          .from('products')
          .insert(INITIAL_PRODUCTS.map((prod) => mapProductToRow(prod)));
        if (error) throw new Error(error.message);
        seeded.push(`products (${INITIAL_PRODUCTS.length})`);
      }

      if ((hubsCountRes.count ?? 0) === 0) {
        const { error } = await supabase.from('hubs').insert(
          DEFAULT_HUB_SEEDS.map((h) => ({
            name: h.name,
            kml_filename: h.kmlFilename ?? null,
            kml_point_count: h.kmlPointCount ?? null,
            is_active: h.isActive !== false,
          }))
        );
        if (error) throw new Error(error.message);
        seeded.push(`hubs (${DEFAULT_HUB_SEEDS.length})`);
      }

      if (!configRowRes.data) {
        const { error } = await supabase.from('store_config').insert({
          id: 'default',
          config: DEFAULT_STORE_CONFIG,
          updated_at: new Date().toISOString(),
        });
        if (error) throw new Error(error.message);
        seeded.push('store_config (default)');
      }

      if ((reviewsCountRes.count ?? 0) === 0) {
        const { error } = await supabase.from('reviews').insert(
          MOCK_REVIEWS.map((r) => ({
            id: r.id,
            product_id: r.productId ?? null,
            product_name: r.productName ?? null,
            user_id: null,
            author: r.author,
            rating: r.rating,
            comment: r.comment,
            date: r.date ?? null,
            status: r.status,
          }))
        );
        if (error) throw new Error(error.message);
        seeded.push(`reviews (${MOCK_REVIEWS.length})`);
      }

      await refetchStore();

      if (seeded.length > 0) {
        showToast(`Seeded empty Supabase tables: ${seeded.join(', ')}`, 'success');
      } else {
        showToast('Catalog & master tables already contain data — nothing overwritten.', 'info');
      }

      return { ok: true, seeded };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to seed catalog data.';
      showToast(`Catalog seed failed: ${msg}`, 'warning');
      return { ok: false, seeded, error: msg };
    } finally {
      setSeedingCatalog(false);
    }
  };

  // Reviews & Product Ratings
  const recalculateProductRating = async (
    targetProdId: string,
    currentReviews: CustomerReview[]
  ) => {
    const prodReviews = currentReviews.filter((r) => r.productId === targetProdId);
    const count = prodReviews.length;
    const avg =
      count > 0
        ? parseFloat(
            (prodReviews.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1)
          )
        : 5.0;

    setProducts((prev) =>
      prev.map((p) => (p.id === targetProdId ? { ...p, rating: avg, reviewsCount: count } : p))
    );
    setSelectedProduct((prev) =>
      prev && prev.id === targetProdId ? { ...prev, rating: avg, reviewsCount: count } : prev
    );

    if (supabase && currentUserRole === 'admin') {
      await supabase
        .from('products')
        .update({ rating: avg, reviews_count: count })
        .eq('id', targetProdId);
    }
  };

  const addReview = async (
    reviewData: Omit<CustomerReview, 'id' | 'status'> & {
      status?: 'approved' | 'pending' | 'flagged';
    }
  ) => {
    if (!supabase) {
      showToast('Supabase is not configured', 'warning');
      return;
    }
    if (!userId) {
      showToast('Please sign in to submit a review', 'warning');
      setCurrentView('login');
      return;
    }

    const newRev: CustomerReview = {
      id: `rev-${Date.now()}`,
      status: 'approved',
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      ...reviewData,
    };

    const { error } = await supabase.from('reviews').insert({
      id: newRev.id,
      product_id: newRev.productId || null,
      product_name: newRev.productName || null,
      user_id: userId,
      author: newRev.author,
      rating: newRev.rating,
      comment: newRev.comment,
      date: newRev.date || null,
      status: newRev.status,
    });

    if (error) {
      showToast(`Failed to submit review: ${error.message}`, 'warning');
      return;
    }

    const updatedReviews = [newRev, ...reviews];
    setReviews(updatedReviews);

    if (newRev.productId) {
      await recalculateProductRating(newRev.productId, updatedReviews);
    }
    showToast('Review submitted!', 'success');
  };

  const deleteReview = async (revId: string) => {
    if (!supabase) return;
    const targetRev = reviews.find((r) => r.id === revId);

    const { error } = await supabase.from('reviews').delete().eq('id', revId);
    if (error) {
      showToast(`Failed to remove review: ${error.message}`, 'warning');
      return;
    }

    const updatedReviews = reviews.filter((r) => r.id !== revId);
    setReviews(updatedReviews);

    if (targetRev?.productId) {
      await recalculateProductRating(targetRev.productId, updatedReviews);
    }
    showToast('Review removed', 'info');
  };

  // Product CRUD
  const addProduct = async (newProdData: Omit<Product, 'id'>) => {
    if (!supabase) return;
    const newProd: Product = {
      ...newProdData,
      id: `prod-${Date.now()}`,
      rating: newProdData.rating || 5.0,
      reviewsCount: newProdData.reviewsCount || 0,
    };

    const { error } = await supabase.from('products').insert(mapProductToRow(newProd));
    if (error) {
      showToast(`Failed to create product: ${error.message}`, 'warning');
      return;
    }

    setProducts((prev) => [newProd, ...prev]);
    showToast(`Added "${newProd.name}" to Supabase inventory!`, 'success');
  };

  const updateProduct = async (id: string, updatedFields: Partial<Product>) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('products')
      .update(mapProductToRow(updatedFields))
      .eq('id', id);

    if (error) {
      showToast(`Failed to update product: ${error.message}`, 'warning');
      return;
    }

    setProducts((prev) =>
      prev.map((prod) => (prod.id === id ? { ...prod, ...updatedFields } : prod))
    );
    setSelectedProduct((prev) =>
      prev && prev.id === id ? { ...prev, ...updatedFields } : prev
    );
    showToast('Updated product details!', 'success');
  };

  const deleteProduct = async (id: string) => {
    const target = products.find((p) => p.id === id);
    await updateProduct(id, { isInactive: true });
    setCart((prev) => prev.filter((item) => item.product.id !== id));
    showToast(`"${target?.name || 'Product'}" moved to Inactive Products`, 'info');
  };

  const reactivateProduct = async (id: string) => {
    const target = products.find((p) => p.id === id);
    await updateProduct(id, { isInactive: false });
    showToast(`"${target?.name || 'Product'}" restored to Active Products!`, 'success');
  };

  const permanentDeleteProduct = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
      showToast(`Failed to delete product: ${error.message}`, 'warning');
      return;
    }
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((item) => item.product.id !== id));
    showToast('Product permanently deleted', 'info');
  };

  // Cart & Favorites
  const [cart, setCart] = useState<CartItem[]>([]);
  const [directBuyItem, setDirectBuyItem] = useState<CartItem | null>(null);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  const openCartDrawer = () => setIsCartDrawerOpen(true);
  const closeCartDrawer = () => setIsCartDrawerOpen(false);

  const toggleFavorite = async (productId: string) => {
    const exists = favorites.includes(productId);
    const next = exists
      ? favorites.filter((id) => id !== productId)
      : [...favorites, productId];
    setFavorites(next);

    if (supabase && userId) {
      const { error } = await supabase
        .from('profiles')
        .update({ favorites: next })
        .eq('id', userId);
      if (error) {
        showToast(`Could not sync wishlist: ${error.message}`, 'warning');
        return;
      }
    }
    showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist!', exists ? 'info' : 'success');
  };

  const isFavorite = (productId: string) => favorites.includes(productId);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Addresses
  const [isAddAddressModalOpen, setIsAddAddressModalOpen] = useState(false);
  const openAddAddressModal = () => setIsAddAddressModalOpen(true);
  const closeAddAddressModal = () => setIsAddAddressModalOpen(false);

  const addAddress = async (newAddrData: SavedAddress): Promise<boolean> => {
    if (!supabase) {
      showToast('Supabase is not configured', 'warning');
      return false;
    }
    if (!userId) {
      showToast('Please sign in to save delivery addresses', 'warning');
      setIsAddAddressModalOpen(false);
      setCurrentView('login');
      return false;
    }

    const { error } = await supabase.from('saved_addresses').insert({
      id: newAddrData.id,
      user_id: userId,
      type: newAddrData.type,
      address: newAddrData.address,
      location_link: newAddrData.locationLink || null,
      is_default: Boolean(newAddrData.isDefault),
    });

    if (error) {
      showToast(`Failed to save address: ${error.message}`, 'warning');
      return false;
    }

    setSavedAddresses((prev) => [newAddrData, ...prev]);
    setSelectedAddress(newAddrData);
    setIsAddAddressModalOpen(false);
    showToast(`Added new ${newAddrData.type} address!`, 'success');
    return true;
  };

  const removeAddress = async (id: string) => {
    if (!supabase || !userId) return;
    const { error } = await supabase
      .from('saved_addresses')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      showToast(`Failed to remove address: ${error.message}`, 'warning');
      return;
    }

    const remaining = savedAddresses.filter((a) => a.id !== id);
    setSavedAddresses(remaining);
    showToast('Address removed', 'info');
    if (selectedAddress?.id === id) {
      setSelectedAddress(remaining[0] || null);
    }
  };

  const [latestOrderId, setLatestOrderId] = useState('');

  // Hubs Management
  const addHub = async (newHubName: string): Promise<boolean> => {
    const trimmed = newHubName.trim();
    if (!trimmed) {
      showToast('Please enter a valid city / location name', 'warning');
      return false;
    }
    if (hubs.some((h) => h.toLowerCase() === trimmed.toLowerCase())) {
      showToast(`Location "${trimmed}" already exists in active hubs`, 'warning');
      return false;
    }
    if (!supabase) return false;

    const { error } = await supabase.from('hubs').insert({
      name: trimmed,
      is_active: true,
    });
    if (error) {
      showToast(`Failed to add hub: ${error.message}`, 'warning');
      return false;
    }

    setHubRecords((prev) => [...prev, { name: trimmed, isActive: true }]);
    showToast(`Added new location: ${trimmed}`, 'success');
    return true;
  };

  const deleteHub = async (hubName: string) => {
    if (hubs.length <= 1) {
      showToast('At least one active delivery hub must remain', 'warning');
      return;
    }
    if (!supabase) return;

    const { error } = await supabase.from('hubs').delete().eq('name', hubName);
    if (error) {
      showToast(`Failed to remove hub: ${error.message}`, 'warning');
      return;
    }

    const updatedRecords = hubRecords.filter((h) => h.name !== hubName);
    setHubRecords(updatedRecords);

    if (currentLocation === hubName) {
      const fallback = updatedRecords[0]?.name || '';
      setCurrentLocation(fallback);
      showToast(`Deleted ${hubName}. Switched active hub to ${fallback}`, 'info');
    } else {
      showToast(`Removed location: ${hubName}`, 'info');
    }
  };

  const updateHubKml = async (hubName: string, filename: string, pointCount: number) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('hubs')
      .update({ kml_filename: filename, kml_point_count: pointCount })
      .eq('name', hubName);

    if (error) {
      showToast(`Failed to save KML boundary: ${error.message}`, 'warning');
      return;
    }

    setHubRecords((prev) =>
      prev.map((h) =>
        h.name === hubName
          ? { ...h, kmlFilename: filename, kmlPointCount: pointCount }
          : h
      )
    );
    showToast(`Imported KML range for ${hubName}: ${filename}`, 'success');
  };

  const t = (key: string) => translate(key, language);

  // Driver state
  const [driverOnline, setDriverOnline] = useState(true);
  const [activeDriverRouteStep, setActiveDriverRouteStep] = useState(0);

  // Salad Subscriptions
  const addSaladSubscription = async (subData: {
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    customerLocationLink?: string;
    variety: 'fruits_only' | 'fruits_dates_almonds';
    varietyLabel: string;
    varietyLabelTa?: string;
    plan: 'weekly' | 'monthly';
    planLabel: string;
    weightGrams?: number;
    pricePerDay: number;
    totalAmount: number;
  }): Promise<boolean> => {
    if (!supabase) {
      showToast('Supabase is not configured', 'warning');
      return false;
    }
    if (!userId) {
      showToast('Please sign in to start a salad subscription', 'warning');
      setCurrentView('login');
      return false;
    }

    const totalDays = subData.plan === 'weekly' ? 7 : 30;
    const now = new Date();
    const startDate = now.toISOString().split('T')[0];
    const end = new Date(now.getTime() + totalDays * 24 * 60 * 60 * 1000);
    const endDate = end.toISOString().split('T')[0];

    const newSub: SaladSubscription = {
      id: `SUB-${Math.floor(700 + Math.random() * 299)}`,
      customerName: subData.customerName || userName,
      customerPhone: subData.customerPhone || userPhone,
      customerAddress: subData.customerAddress || selectedAddress?.address || 'Hub Delivery Address',
      customerLocationLink: subData.customerLocationLink || selectedAddress?.locationLink || '',
      variety: subData.variety,
      varietyLabel: subData.varietyLabel,
      varietyLabelTa: subData.varietyLabelTa,
      plan: subData.plan,
      planLabel: subData.planLabel,
      weightGrams: subData.weightGrams || 200,
      pricePerDay: subData.pricePerDay,
      totalAmount: subData.totalAmount,
      startDate,
      endDate,
      totalDays,
      deliveredDays: 0,
      remainingDays: totalDays,
      status: 'active',
      deliveryHistory: [],
      isDeliveredToday: false,
    };

    const { error } = await supabase.from('salad_subscriptions').insert({
      id: newSub.id,
      user_id: userId,
      customer_name: newSub.customerName,
      customer_phone: newSub.customerPhone,
      customer_address: newSub.customerAddress,
      customer_location_link: newSub.customerLocationLink || null,
      variety: newSub.variety,
      variety_label: newSub.varietyLabel,
      variety_label_ta: newSub.varietyLabelTa || null,
      plan: newSub.plan,
      plan_label: newSub.planLabel,
      weight_grams: newSub.weightGrams,
      price_per_day: newSub.pricePerDay,
      total_amount: newSub.totalAmount,
      start_date: newSub.startDate,
      end_date: newSub.endDate,
      total_days: newSub.totalDays,
      delivered_days: newSub.deliveredDays,
      remaining_days: newSub.remainingDays,
      status: newSub.status,
      delivery_history: newSub.deliveryHistory,
      is_delivered_today: newSub.isDeliveredToday,
    });

    if (error) {
      showToast(`Failed to create subscription: ${error.message}`, 'warning');
      return false;
    }

    setSaladSubscriptions((prev) => [newSub, ...prev]);
    showToast(`Subscribed to ${newSub.planLabel} of ${newSub.varietyLabel}!`, 'success');
    return true;
  };

  const toggleSaladDeliveryForToday = async (
    subId: string,
    isDelivered: boolean,
    partnerName?: string
  ) => {
    const sub = saladSubscriptions.find((s) => s.id === subId);
    if (!sub || !supabase) return;

    const todayStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const deliverer = partnerName || currentDriver?.name || userName || 'Delivery Partner';

    const updatedHistory = [...(sub.deliveryHistory || [])];
    let newDeliveredDays = sub.deliveredDays;
    const existingTodayIndex = updatedHistory.findIndex((h) => h.date === todayStr);

    if (isDelivered) {
      if (existingTodayIndex >= 0) {
        updatedHistory[existingTodayIndex] = {
          date: todayStr,
          isDelivered: true,
          deliveredAt: timeStr,
          deliveredBy: deliverer,
        };
      } else {
        updatedHistory.push({
          date: todayStr,
          isDelivered: true,
          deliveredAt: timeStr,
          deliveredBy: deliverer,
        });
        newDeliveredDays = Math.min(sub.totalDays, sub.deliveredDays + 1);
      }
    } else if (existingTodayIndex >= 0) {
      updatedHistory.splice(existingTodayIndex, 1);
      newDeliveredDays = Math.max(0, sub.deliveredDays - 1);
    }

    const newRemainingDays = Math.max(0, sub.totalDays - newDeliveredDays);
    const newStatus: SaladSubscription['status'] =
      newDeliveredDays >= sub.totalDays ? 'completed' : 'active';

    const { error } = await supabase
      .from('salad_subscriptions')
      .update({
        is_delivered_today: isDelivered,
        delivered_days: newDeliveredDays,
        remaining_days: newRemainingDays,
        status: newStatus,
        delivery_history: updatedHistory,
      })
      .eq('id', subId);

    if (error) {
      showToast(`Failed to update subscription: ${error.message}`, 'warning');
      return;
    }

    const updatedSub: SaladSubscription = {
      ...sub,
      isDeliveredToday: isDelivered,
      deliveredDays: newDeliveredDays,
      remainingDays: newRemainingDays,
      status: newStatus,
      deliveryHistory: updatedHistory,
    };

    setSaladSubscriptions((prev) => prev.map((s) => (s.id === subId ? updatedSub : s)));
    showToast(
      isDelivered
        ? `Marked fruit salad delivered for ${sub.customerName}! (${newRemainingDays} days remaining)`
        : `Marked fruit salad delivery pending for ${sub.customerName}`,
      isDelivered ? 'success' : 'info'
    );
  };

  const updateSaladSubscription = async (
    id: string,
    updatedFields: Partial<SaladSubscription>
  ) => {
    if (!supabase) return;
    const row: Record<string, any> = {};
    if (updatedFields.status !== undefined) row.status = updatedFields.status;
    if (updatedFields.isDeliveredToday !== undefined) {
      row.is_delivered_today = updatedFields.isDeliveredToday;
    }

    const { error } = await supabase
      .from('salad_subscriptions')
      .update(row)
      .eq('id', id);

    if (error) {
      showToast(`Failed to update subscription: ${error.message}`, 'warning');
      return;
    }

    setSaladSubscriptions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updatedFields } : s))
    );
    showToast('Updated subscription details', 'success');
  };

  // Cart Operations
  const addToCart = (product: Product, qty = 1) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (existing) {
        return prevCart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + qty }
            : item
        );
      }
      return [...prevCart, { product, quantity: qty }];
    });
    showToast(`Added ${product.name} to cart!`);
  };

  const updateQuantity = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.product.id === productId ? { ...item, quantity: qty } : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
    showToast('Item removed from cart', 'info');
  };

  const clearCart = () => {
    setCart([]);
  };

  const buyNow = (product: Product, qty = 1) => {
    setDirectBuyItem({ product, quantity: Math.max(1, qty) });
    setCurrentView('checkout');
  };

  const updateDirectBuyQuantity = (qty: number) => {
    const nextQty = Math.max(1, qty);
    setDirectBuyItem((prev) => (prev ? { ...prev, quantity: nextQty } : prev));
  };

  const clearDirectBuyItem = () => {
    setDirectBuyItem(null);
  };

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  }, [cart]);

  const cartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  // Orders
  const addOrder = async (newOrder: OrderHistoryItem): Promise<boolean> => {
    if (!supabase) {
      showToast('Supabase is not configured', 'warning');
      return false;
    }
    if (!userId) {
      showToast('Please sign in to place your order', 'warning');
      setCurrentView('login');
      return false;
    }

    const { error } = await supabase.from('orders').insert({
      id: newOrder.id,
      user_id: userId,
      date: newOrder.date,
      time: newOrder.time,
      customer_name: newOrder.customerName,
      customer_phone: newOrder.customerPhone || null,
      items_count: newOrder.itemsCount,
      total_amount: newOrder.totalAmount,
      delivery_fee: newOrder.deliveryFee ?? 0,
      status: newOrder.status,
      address: newOrder.address,
      location_link: newOrder.locationLink || null,
      payment_status: newOrder.paymentStatus,
      payment_method: newOrder.paymentMethod || null,
      delivery_instructions: newOrder.deliveryInstructions || null,
      slot_label: newOrder.slotLabel || null,
      items: newOrder.items || [],
    });

    if (error) {
      showToast(`Failed to place order: ${error.message}`, 'warning');
      return false;
    }

    setOrders((prev) => [newOrder, ...prev]);
    setLatestOrderId(newOrder.id);
    return true;
  };

  const updateOrderStatus = async (
    orderId: string,
    status: OrderHistoryItem['status']
  ) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId);

    if (error) {
      showToast(`Failed to update order status: ${error.message}`, 'warning');
      return;
    }

    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    if (status === 'DELIVERED') {
      showToast(`Order ${orderId} marked as DELIVERED!`, 'success');
    } else {
      showToast(`Order ${orderId} status updated to ${status}`, 'info');
    }
  };

  const acceptAssignment = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('driver_assignments')
      .update({ status: 'accepted', driver_id: userId })
      .eq('id', id);

    if (error) {
      showToast(`Failed to accept assignment: ${error.message}`, 'warning');
      return;
    }

    setDriverAssignments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'accepted' } : a))
    );
    showToast('Assignment accepted! Route activated.', 'success');
    setCurrentView('driver-active-route');
  };

  const rejectAssignment = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('driver_assignments')
      .update({ status: 'rejected' })
      .eq('id', id);

    if (error) {
      showToast(`Failed to update assignment: ${error.message}`, 'warning');
      return;
    }

    setDriverAssignments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'rejected' } : a))
    );
    showToast('Assignment status updated.', 'info');
  };

  const navigateToProduct = (product: Product) => {
    setSelectedProduct(product);
    setCurrentView('product-detail');
  };

  return (
    <AppContext.Provider
      value={{
        currentView,
        setCurrentView,
        isSupabaseConfigured,
        supabaseConfigError,
        authLoading,
        authError,
        dataLoading: storeLoading,
        dataError: storeError,
        retrySync,
        userId,
        profile,
        currentUserRole,
        currentUserEmail,
        setCurrentUserEmail,
        userName,
        setUserName,
        userAvatar,
        setUserAvatar,
        currentDriver,
        userPhone,
        setUserPhone,
        signInWithSupabase,
        signUpWithSupabase,
        updateProfileDetails,
        logout,
        deliveryPartners,
        addDeliveryPartner,
        updateDeliveryPartner,
        deleteDeliveryPartner,
        selectedProduct,
        setSelectedProduct,
        products,
        setProducts,
        addProduct,
        updateProduct,
        deleteProduct,
        reactivateProduct,
        permanentDeleteProduct,
        reviews,
        addReview,
        deleteReview,
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartSubtotal,
        cartCount,
        directBuyItem,
        buyNow,
        updateDirectBuyQuantity,
        clearDirectBuyItem,
        isCartDrawerOpen,
        openCartDrawer,
        closeCartDrawer,
        favorites,
        toggleFavorite,
        isFavorite,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        savedAddresses,
        selectedAddress,
        setSelectedAddress,
        isAddAddressModalOpen,
        openAddAddressModal,
        closeAddAddressModal,
        addAddress,
        removeAddress,
        orders,
        addOrder,
        updateOrderStatus,
        latestOrderId,
        setLatestOrderId,
        language,
        setLanguage,
        t,
        currentLocation,
        setCurrentLocation,
        hubs,
        hubRecords,
        addHub,
        deleteHub,
        updateHubKml,
        driverOnline,
        setDriverOnline,
        driverAssignments,
        acceptAssignment,
        rejectAssignment,
        activeDriverRouteStep,
        setActiveDriverRouteStep,
        toasts,
        showToast,
        navigateToProduct,
        saladSubscriptions,
        addSaladSubscription,
        toggleSaladDeliveryForToday,
        updateSaladSubscription,
        storeConfig,
        updateStoreConfig,
        resetStoreConfig,
        seedingCatalog,
        seedCatalogData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
