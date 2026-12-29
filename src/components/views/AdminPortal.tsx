import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { HOTLINKED_IMAGES, DAILY_SALES_REPORT, MONTHLY_SALES_REPORT, YEARLY_SALES_REPORT } from '../../data/mockData';
import { Product, CustomerReview, DeliveryPartner } from '../../types';
import { AuthScreens } from './AuthScreens';
import { HarvestWorkflowMonitor } from '../common/HarvestWorkflowMonitor';
import { StorefrontEditorPanel } from '../admin/StorefrontEditorPanel';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { 
  ShieldCheck, 
  TrendingUp, 
  Package, 
  ShoppingBag, 
  AlertTriangle, 
  Search, 
  Plus, 
  Minus, 
  CheckCircle2, 
  XCircle, 
  MapPin, 
  Users, 
  DollarSign, 
  BarChart3, 
  RefreshCw,
  Star,
  MessageSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Building2,
  Pencil,
  Phone,
  X,
  Save,
  RotateCcw,
  Power,
  EyeOff,
  Eye,
  Truck,
  Download,
  Key,
  Lock,
  Mail,
  UserCheck,
  FileSpreadsheet,
  Calendar,
  Sparkles,
  CheckSquare,
  Square,
  Navigation,
  PhoneCall,
  ClipboardCheck,
  LayoutGrid,
  AlertCircle,
  Loader2,
  Database,
} from 'lucide-react';

export const AdminPortal: React.FC = () => {
  const {
    userId,
    currentUserEmail,
    currentUserRole,
    authLoading,
    authError,
    dataLoading,
    dataError,
    retrySync,
    isSupabaseConfigured,
    supabaseConfigError,
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    reactivateProduct,
    permanentDeleteProduct,
    reviews,
    deleteReview,
    orders,
    updateOrderStatus,
    setCurrentView,
    currentLocation,
    setCurrentLocation,
    hubs,
    hubRecords,
    addHub,
    deleteHub,
    updateHubKml,
    deliveryPartners,
    addDeliveryPartner,
    updateDeliveryPartner,
    deleteDeliveryPartner,
    saladSubscriptions,
    toggleSaladDeliveryForToday,
    showToast,
    logout,
    seedingCatalog,
    seedCatalogData,
    t,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'dashboard' | 'storefront' | 'audit' | 'drivers' | 'subscriptions' | 'inventory' | 'orders' | 'reviews' | 'hubs'>('dashboard');
  const tabsScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollTabsLeft, setCanScrollTabsLeft] = useState(false);
  const [canScrollTabsRight, setCanScrollTabsRight] = useState(false);

  const updateTabScrollState = useCallback(() => {
    const el = tabsScrollRef.current;
    if (!el) return;
    setCanScrollTabsLeft(el.scrollLeft > 2);
    setCanScrollTabsRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);

  useEffect(() => {
    updateTabScrollState();
    const el = tabsScrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateTabScrollState, { passive: true });
    window.addEventListener('resize', updateTabScrollState);
    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(updateTabScrollState)
      : null;
    resizeObserver?.observe(el);
    return () => {
      el.removeEventListener('scroll', updateTabScrollState);
      window.removeEventListener('resize', updateTabScrollState);
      resizeObserver?.disconnect();
    };
  }, [updateTabScrollState, authLoading, userId, currentUserRole, products.length, orders.length, hubs.length, deliveryPartners.length, saladSubscriptions.length]);

  const scrollTabsBy = (direction: 'left' | 'right') => {
    const el = tabsScrollRef.current;
    if (!el) return;
    const distance = Math.max(240, Math.round(el.clientWidth * 0.6));
    el.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  const [salesTimeframe, setSalesTimeframe] = useState<'daily' | 'monthly' | 'yearly'>('daily');
  const [orderFilter, setOrderFilter] = useState<'all' | 'active' | 'delivered'>('all');
  const [subPlanFilter, setSubPlanFilter] = useState<'all' | 'weekly' | 'monthly'>('all');
  const [subStatusFilter, setSubStatusFilter] = useState<'all' | 'active' | 'completed'>('all');

  // Drag left-right horizontal scroll for Navigation Tabs
  const navTabsRef = useRef<HTMLDivElement>(null);
  const [isDraggingTabs, setIsDraggingTabs] = useState(false);
  const [tabsStartX, setTabsStartX] = useState(0);
  const [tabsScrollLeft, setTabsScrollLeft] = useState(0);

  const handleTabsMouseDown = (e: React.MouseEvent) => {
    if (!navTabsRef.current) return;
    setIsDraggingTabs(true);
    setTabsStartX(e.pageX - navTabsRef.current.offsetLeft);
    setTabsScrollLeft(navTabsRef.current.scrollLeft);
  };

  const handleTabsMouseLeaveOrUp = () => {
    setIsDraggingTabs(false);
  };

  const handleTabsMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingTabs || !navTabsRef.current) return;
    e.preventDefault();
    const x = e.pageX - navTabsRef.current.offsetLeft;
    const walk = (x - tabsStartX) * 1.5;
    navTabsRef.current.scrollLeft = tabsScrollLeft - walk;
  };

  const setStockValue = (productId: string, value: number) => {
    const validCount = Math.max(0, value);
    updateProduct(productId, { stockCount: validCount, inStock: validCount > 0 });
  };

  // Delivery Partner Modal state
  const [isDriverModalOpen, setIsDriverModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<DeliveryPartner | null>(null);
  const [driverName, setDriverName] = useState('');
  const [driverLoginId, setDriverLoginId] = useState('');
  const [driverMobile, setDriverMobile] = useState('');
  const [driverVehicle, setDriverVehicle] = useState('EV Cargo Scooter');
  const [driverHub, setDriverHub] = useState(hubs[0] || '');

  // Hub KML ranges derived from Supabase hubs table
  const hubKmls = hubRecords.reduce<Record<string, { filename: string; pointCount: number }>>(
    (acc, h) => {
      if (h.kmlFilename) {
        acc[h.name] = { filename: h.kmlFilename, pointCount: h.kmlPointCount || 0 };
      }
      return acc;
    },
    {}
  );

  const handleKmlUpload = (hubName: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const coordMatch = content.match(/<coordinates>([\s\S]*?)<\/coordinates>/i);
      let pointCount = 0;
      if (coordMatch && coordMatch[1]) {
        const rawCoords = coordMatch[1].trim().split(/\s+/);
        pointCount = rawCoords.length;
      } else {
        pointCount = 15;
      }
      void updateHubKml(hubName, file.name, Math.max(pointCount, 8));
    };
    reader.readAsText(file);
  };
  const [driverStatus, setDriverStatus] = useState<'active' | 'inactive'>('active');

  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryStatusFilter, setInventoryStatusFilter] = useState<'active' | 'inactive'>('active');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [newHubInput, setNewHubInput] = useState('');

  // Product Add / Edit Modal state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Modal Form Inputs
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState('Mango');
  const [prodPrice, setProdPrice] = useState('180');
  const [prodUnit, setProdUnit] = useState('kg');
  const [prodStock, setProdStock] = useState('50');
  const [prodSku, setProdSku] = useState('FRT-101');
  const [prodTag, setProdTag] = useState('BEST SELLER');
  const [prodOrigin, setProdOrigin] = useState('Salem, Tamil Nadu');
  const [prodImage, setProdImage] = useState(HOTLINKED_IMAGES.alphonsoMangoesMain);
  const [prodDesc, setProdDesc] = useState('Naturally sweetened fresh harvest.');

  const openAddDriverModal = () => {
    setEditingDriver(null);
    setDriverName('');
    setDriverLoginId('');
    setDriverMobile('+91 98765 00000');
    setDriverVehicle('EV Cargo Scooter');
    setDriverHub(currentLocation || hubs[0] || 'Salem, TN');
    setDriverStatus('active');
    setIsDriverModalOpen(true);
  };

  const openEditDriverModal = (partner: DeliveryPartner) => {
    setEditingDriver(partner);
    setDriverName(partner.name);
    setDriverLoginId(partner.loginId);
    setDriverMobile(partner.mobile);
    setDriverVehicle(partner.vehicleType);
    setDriverHub(partner.hub);
    setDriverStatus(partner.status);
    setIsDriverModalOpen(true);
  };

  const handleSaveDriver = (e: React.FormEvent) => {
    e.preventDefault();
    if (!driverName.trim() || !driverLoginId.trim() || !driverMobile.trim()) {
      showToast('Please fill all driver email/ID and contact details', 'warning');
      return;
    }

    if (editingDriver) {
      void updateDeliveryPartner(editingDriver.id, {
        name: driverName.trim(),
        loginId: driverLoginId.trim(),
        mobile: driverMobile.trim(),
        vehicleType: driverVehicle,
        hub: driverHub,
        status: driverStatus,
      });
    } else {
      void addDeliveryPartner({
        name: driverName.trim(),
        loginId: driverLoginId.trim(),
        mobile: driverMobile.trim(),
        vehicleType: driverVehicle,
        hub: driverHub,
        status: driverStatus,
        totalDeliveries: 0,
        rating: 5.0,
      });
    }
    setIsDriverModalOpen(false);
  };

  const handleDownloadSalesReport = (timeframe: 'daily' | 'monthly' | 'yearly') => {
    const data = timeframe === 'daily' ? DAILY_SALES_REPORT : timeframe === 'monthly' ? MONTHLY_SALES_REPORT : YEARLY_SALES_REPORT;
    
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += `Fresh Harvest Market Sales Report - ${timeframe.toUpperCase()}\n`;
    csvContent += `Generated On: ${new Date().toLocaleString()}\n`;
    csvContent += `Active Hub Location: ${currentLocation}\n\n`;
    csvContent += "Period,Sales Volume (Units/Boxes),Total Revenue (INR),Total Orders\n";

    data.forEach((row) => {
      csvContent += `"${row.label}",${row.salesVolume},${row.revenue},${row.ordersCount}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `FreshHarvest_Sales_Report_${timeframe}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast(`Downloaded ${timeframe.toUpperCase()} sales report CSV successfully!`, 'success');
  };

  const openAddProductModal = () => {
    setEditingProduct(null);
    setProdName('');
    setProdCategory('Mango');
    setProdPrice('180');
    setProdUnit('kg');
    setProdStock('50');
    setProdSku(`FRT-${Math.floor(100 + Math.random() * 900)}`);
    setProdTag('Fresh Harvest');
    setProdOrigin('Salem, Tamil Nadu');
    setProdImage(HOTLINKED_IMAGES.alphonsoMangoesMain);
    setProdDesc('Naturally grown fresh organic fruit sourced directly from local farms.');
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (product: Product) => {
    setEditingProduct(product);
    setProdName(product.name);
    setProdCategory(product.category);
    setProdPrice(product.price.toString());
    setProdUnit(product.unit);
    setProdStock(product.stockCount.toString());
    setProdSku(product.sku);
    setProdTag(product.tag || 'Popular');
    setProdOrigin(product.origin || 'Organic Farms');
    setProdImage(product.image);
    setProdDesc(product.description || '');
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim() || !prodPrice || !prodSku) {
      showToast('Please fill all required product details', 'warning');
      return;
    }

    const priceNum = parseFloat(prodPrice) || 100;
    const stockNum = parseInt(prodStock, 10) || 10;

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: prodName.trim(),
        category: prodCategory,
        price: priceNum,
        unit: prodUnit,
        stockCount: stockNum,
        sku: prodSku.trim(),
        tag: prodTag,
        origin: prodOrigin,
        image: prodImage,
        description: prodDesc
      });
    } else {
      addProduct({
        name: prodName.trim(),
        category: prodCategory,
        price: priceNum,
        unit: prodUnit,
        stockCount: stockNum,
        sku: prodSku.trim(),
        tag: prodTag,
        origin: prodOrigin,
        image: prodImage,
        description: prodDesc,
        rating: 5.0,
        reviewsCount: 0
      });
    }

    setIsProductModalOpen(false);
  };

  // Enforce Supabase Auth + profiles.role === 'admin'
  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-[75dvh] bg-[#fcf9f8] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-amber-200 p-8 text-center space-y-4 shadow-sm">
          <AlertCircle className="w-10 h-10 text-amber-600 mx-auto" />
          <h2 className="font-extrabold text-base text-[#1c1b1b]">Supabase Configuration Required</h2>
          <p className="text-xs text-[#6f7a70] leading-relaxed">{supabaseConfigError}</p>
          <button
            type="button"
            onClick={() => setCurrentView('home')}
            className="px-5 py-2.5 rounded-xl bg-[#006a3b] text-white text-xs font-bold cursor-pointer"
          >
            Back to Storefront
          </button>
        </div>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="min-h-[75dvh] bg-[#fcf9f8] flex items-center justify-center p-6">
        <div className="max-w-sm w-full bg-white rounded-3xl border border-[#e5e2e1] p-8 text-center space-y-3 shadow-sm">
          <Loader2 className="w-8 h-8 text-[#006a3b] animate-spin mx-auto" />
          <h2 className="font-extrabold text-sm text-[#1c1b1b]">Verifying Admin Access</h2>
          <p className="text-xs text-[#6f7a70]">Checking Supabase session &amp; profiles.role...</p>
        </div>
      </div>
    );
  }

  if (authError) {
    return (
      <div className="min-h-[75dvh] bg-[#fcf9f8] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-rose-200 p-8 text-center space-y-4 shadow-sm">
          <AlertCircle className="w-10 h-10 text-rose-600 mx-auto" />
          <h2 className="font-extrabold text-base text-[#1c1b1b]">Authentication Error</h2>
          <p className="text-xs text-[#6f7a70] leading-relaxed">{authError}</p>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => void retrySync()}
              className="px-4 py-2 rounded-xl bg-[#006a3b] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="px-4 py-2 rounded-xl border border-[#e5e2e1] text-[#1c1b1b] text-xs font-bold cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!userId || currentUserRole !== 'admin') {
    return null;
  }

  const handleAddHubSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (await addHub(newHubInput)) {
      setNewHubInput('');
    }
  };

  // Filter products for inventory manager
  const activeProducts = products.filter((p) => !p.isInactive);
  const inactiveProducts = products.filter((p) => p.isInactive);

  const displayedListByStatus = inventoryStatusFilter === 'active' ? activeProducts : inactiveProducts;

  const filteredProducts = displayedListByStatus.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(inventorySearch.toLowerCase()) ||
                          p.sku.toLowerCase().includes(inventorySearch.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const updateStock = (productId: string, delta: number) => {
    const p = products.find(prod => prod.id === productId);
    if (p) updateProduct(productId, { stockCount: Math.max(0, p.stockCount + delta) });
  };

  const handleReviewAction = (id: string, status: 'approved' | 'flagged') => {
    deleteReview(id);
    showToast(`Review marked as ${status}`, 'info');
  };

  return (
    <div className="min-h-[100dvh] bg-[#fcf9f8] pb-24 md:pb-12">
      
      {/* Top Admin Header */}
      <div className="bg-[#006a3b] text-white py-4 px-4 sm:px-8 shadow-md sticky top-16 z-30">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 text-emerald-200 flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-extrabold text-base sm:text-lg">{t('admin.title')}</h1>
              <p className="text-[11px] text-emerald-100">{t('admin.subtitle')}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
            <button
              onClick={() => setCurrentView('home')}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              ← Customer App
            </button>

            <button
              onClick={logout}
              className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/40 text-xs font-bold text-rose-100 transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1"
            >
              <Power className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {(dataLoading || dataError) && (
          <div
            className={`p-4 rounded-2xl border flex items-center justify-between gap-3 text-xs ${
              dataError
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-emerald-50 border-emerald-200 text-[#006a3b]'
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {dataError ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              )}
              <span>{dataError || 'Syncing admin dashboard data with Supabase...'}</span>
            </div>
            {dataError && (
              <button
                type="button"
                onClick={() => void retrySync()}
                className="px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-700 font-bold cursor-pointer"
              >
                Retry
              </button>
            )}
          </div>
        )}

        {!dataLoading && !dataError && (products.length === 0 || hubs.length === 0 || reviews.length === 0) && (
          <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900">
            <div className="flex items-start gap-2.5">
              <Database className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold">Master catalog tables are empty</p>
                <p className="text-[11px] text-amber-800 mt-0.5">
                  Seed only products, delivery hubs, default storefront config, and initial reviews (if empty). No customer profiles, addresses, orders, or subscriptions will be created.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={seedingCatalog}
              onClick={() => void seedCatalogData()}
              className="px-4 py-2 rounded-xl bg-[#006a3b] hover:bg-[#005730] disabled:opacity-60 text-white font-extrabold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-colors"
            >
              {seedingCatalog ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Database className="w-3.5 h-3.5" />
              )}
              <span>{seedingCatalog ? 'Seeding...' : 'Seed Catalog Data'}</span>
            </button>
          </div>
        )}
        
        {/* Navigation Tabs with Left / Right Scroll Controls */}
        <div className="flex items-center gap-2 border-b border-[#e5e2e1] pb-2 max-w-full">
          <button
            type="button"
            onClick={() => scrollTabsBy('left')}
            disabled={!canScrollTabsLeft}
            aria-label="Scroll tabs left"
            title="Scroll left"
            className={`w-9 h-9 rounded-xl border border-[#e5e2e1] bg-white flex items-center justify-center shrink-0 transition-all shadow-2xs ${
              canScrollTabsLeft
                ? 'text-[#006a3b] hover:bg-[#006a3b] hover:text-white hover:border-[#006a3b] cursor-pointer active:scale-95'
                : 'text-[#b5b8b4] opacity-50 cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div
            ref={tabsScrollRef}
            className="flex-1 min-w-0 flex items-center gap-2 overflow-x-auto overflow-y-hidden no-scrollbar scroll-smooth touch-pan-x"
          >
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 whitespace-nowrap ${
              activeTab === 'dashboard' ? 'bg-[#006a3b] text-white shadow-sm' : 'bg-white text-[#3f4941] hover:bg-[#f6f3f2] border border-[#e5e2e1]'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Sales Reports & Graphs</span>
          </button>

          <button
            onClick={() => setActiveTab('storefront')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 whitespace-nowrap ${
              activeTab === 'storefront' ? 'bg-[#006a3b] text-white shadow-sm' : 'bg-white text-[#3f4941] hover:bg-[#f6f3f2] border border-[#e5e2e1]'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span>Storefront CMS</span>
          </button>

          <button
            onClick={() => setActiveTab('drivers')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 whitespace-nowrap ${
              activeTab === 'drivers' ? 'bg-[#006a3b] text-white shadow-sm' : 'bg-white text-[#3f4941] hover:bg-[#f6f3f2] border border-[#e5e2e1]'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Delivery Partners ({deliveryPartners.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('subscriptions')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 whitespace-nowrap ${
              activeTab === 'subscriptions' ? 'bg-[#006a3b] text-white shadow-sm' : 'bg-white text-[#3f4941] hover:bg-[#f6f3f2] border border-[#e5e2e1]'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>🥗 Salad Subscriptions ({saladSubscriptions.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('inventory')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 whitespace-nowrap ${
              activeTab === 'inventory' ? 'bg-[#006a3b] text-white shadow-sm' : 'bg-white text-[#3f4941] hover:bg-[#f6f3f2] border border-[#e5e2e1]'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Inventory & SKU Manager</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 whitespace-nowrap ${
              activeTab === 'orders' ? 'bg-[#006a3b] text-white shadow-sm' : 'bg-white text-[#3f4941] hover:bg-[#f6f3f2] border border-[#e5e2e1]'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Live Customer Orders ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 whitespace-nowrap ${
              activeTab === 'reviews' ? 'bg-[#006a3b] text-white shadow-sm' : 'bg-white text-[#3f4941] hover:bg-[#f6f3f2] border border-[#e5e2e1]'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Customer Reviews</span>
          </button>

          <button
            onClick={() => setActiveTab('hubs')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 whitespace-nowrap ${
              activeTab === 'hubs' ? 'bg-[#006a3b] text-white shadow-sm' : 'bg-white text-[#3f4941] hover:bg-[#f6f3f2] border border-[#e5e2e1]'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Manage Hubs / Cities ({hubs.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 whitespace-nowrap ${
              activeTab === 'audit' ? 'bg-[#006a3b] text-white shadow-sm' : 'bg-white text-[#3f4941] hover:bg-[#f6f3f2] border border-[#e5e2e1]'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>Workflow &amp; Audit Log</span>
          </button>
          </div>

          <button
            type="button"
            onClick={() => scrollTabsBy('right')}
            disabled={!canScrollTabsRight}
            aria-label="Scroll tabs right"
            title="Scroll right"
            className={`w-9 h-9 rounded-xl border border-[#e5e2e1] bg-white flex items-center justify-center shrink-0 transition-all shadow-2xs ${
              canScrollTabsRight
                ? 'text-[#006a3b] hover:bg-[#006a3b] hover:text-white hover:border-[#006a3b] cursor-pointer active:scale-95'
                : 'text-[#b5b8b4] opacity-50 cursor-not-allowed'
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Tab 1: Dashboard Insights & Sales Analytics */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            
            {/* Sales Reports & Downloads Action Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gradient-to-r from-[#006a3b] to-[#268451] p-6 rounded-3xl text-white shadow-md">
              <div>
                <h2 className="text-lg font-black flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-emerald-200" />
                  <span>Sales Volume & Revenue Analytics</span>
                </h2>
                <p className="text-xs text-emerald-100 mt-0.5">
                  Real-time sales performance for {currentLocation}. Filter by Daily, Monthly, or Yearly trends.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Time period filter buttons */}
                <div className="flex bg-black/20 p-1 rounded-2xl border border-white/20">
                  <button
                    onClick={() => setSalesTimeframe('daily')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                      salesTimeframe === 'daily' ? 'bg-white text-[#006a3b] shadow-xs' : 'text-emerald-100 hover:text-white'
                    }`}
                  >
                    Daily
                  </button>
                  <button
                    onClick={() => setSalesTimeframe('monthly')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                      salesTimeframe === 'monthly' ? 'bg-white text-[#006a3b] shadow-xs' : 'text-emerald-100 hover:text-white'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    onClick={() => setSalesTimeframe('yearly')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                      salesTimeframe === 'yearly' ? 'bg-white text-[#006a3b] shadow-xs' : 'text-emerald-100 hover:text-white'
                    }`}
                  >
                    Yearly
                  </button>
                </div>

                <button
                  onClick={() => handleDownloadSalesReport(salesTimeframe)}
                  className="px-4 py-2 rounded-2xl bg-[#fb7800] hover:bg-[#e06b00] active:scale-95 text-white font-extrabold text-xs shadow-md transition-all cursor-pointer flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download {salesTimeframe.toUpperCase()} Report</span>
                </button>
              </div>
            </div>

            {/* Bento Grid Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-3xl p-5 border border-[#e5e2e1] shadow-xs">
                <span className="text-[10px] font-bold text-[#6f7a70] uppercase">
                  {salesTimeframe === 'daily' ? "Today's Orders" : salesTimeframe === 'monthly' ? "This Month's Orders" : "Total Annual Orders"}
                </span>
                <div className="text-2xl sm:text-3xl font-black text-[#1c1b1b] my-1">
                  {salesTimeframe === 'daily' ? '48' : salesTimeframe === 'monthly' ? '2,310' : '22,100'}
                </div>
                <span className="text-[11px] text-[#006a3b] font-bold flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" /> +18.4% growth rate
                </span>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-[#e5e2e1] shadow-xs">
                <span className="text-[10px] font-bold text-[#6f7a70] uppercase">
                  {salesTimeframe === 'daily' ? 'Daily Gross Revenue' : salesTimeframe === 'monthly' ? 'Monthly Gross Revenue' : 'Yearly Gross Revenue'}
                </span>
                <div className="text-2xl sm:text-3xl font-black text-[#006a3b] my-1">
                  {salesTimeframe === 'daily' ? '₹35,800' : salesTimeframe === 'monthly' ? '₹9,36,000' : '₹89,16,000'}
                </div>
                <span className="text-[11px] text-[#006a3b] font-bold">Verified Direct Farm Sales</span>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-[#e5e2e1] shadow-xs">
                <span className="text-[10px] font-bold text-[#6f7a70] uppercase">Low Stock Alerts</span>
                <div className="text-2xl sm:text-3xl font-black text-rose-600 my-1">2 SKUs</div>
                <span className="text-[11px] text-rose-600 font-bold flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Direct reorder needed
                </span>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-[#e5e2e1] shadow-xs">
                <span className="text-[10px] font-bold text-[#6f7a70] uppercase">Active Delivery Fleet</span>
                <div className="text-2xl sm:text-3xl font-black text-[#fb7800] my-1">{deliveryPartners.filter(d => d.status === 'active').length} Drivers</div>
                <span className="text-[11px] text-[#6f7a70]">Express 15-Min Delivery Hub</span>
              </div>
            </div>

            {/* Sales Graphs (Recharts) & Top Performers */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Interactive Recharts Graph */}
              <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-extrabold text-sm text-[#1c1b1b] flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-[#006a3b]" />
                      <span>
                        {salesTimeframe === 'daily' ? 'Daily Harvest Sales Volume & Revenue (Weekly View)' : salesTimeframe === 'monthly' ? 'Monthly Sales & Revenue Breakdown (12 Months)' : 'Yearly Growth & Revenue Trend'}
                      </span>
                    </h3>
                    <p className="text-[11px] text-[#6f7a70]">Values in Units Sold & Revenue (₹ INR)</p>
                  </div>
                  <span className="text-xs font-bold text-[#006a3b] bg-emerald-50 px-3 py-1 rounded-full flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#006a3b] animate-pulse"></span>
                    Live Data
                  </span>
                </div>

                <div className="h-64 pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={salesTimeframe === 'daily' ? DAILY_SALES_REPORT : salesTimeframe === 'monthly' ? MONTHLY_SALES_REPORT : YEARLY_SALES_REPORT}
                      margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0edea" />
                      <XAxis dataKey="label" tickLine={false} tick={{ fontSize: 11, fill: '#6f7a70', fontWeight: 'bold' }} />
                      <YAxis tickLine={false} tick={{ fontSize: 11, fill: '#6f7a70' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1c1b1b', color: '#fff', borderRadius: '12px', border: 'none', fontSize: '12px' }}
                        formatter={(val: any, name: any) => [name === 'revenue' ? `₹${val.toLocaleString()}` : `${val} units`, name === 'revenue' ? 'Revenue' : 'Sales Volume']}
                      />
                      <Bar dataKey="salesVolume" fill="#006a3b" radius={[6, 6, 0, 0]} name="salesVolume" />
                      <Bar dataKey="revenue" fill="#fb7800" radius={[6, 6, 0, 0]} name="revenue" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex items-center justify-center gap-6 border-t border-[#f6f3f2] pt-3 text-xs font-bold text-[#6f7a70]">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-md bg-[#006a3b]"></span>
                    <span>Sales Volume (Units)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-md bg-[#fb7800]"></span>
                    <span>Gross Revenue (₹)</span>
                  </div>
                </div>
              </div>

              {/* Top Performers */}
              <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-sm text-[#1c1b1b]">Top Performing Produce</h3>
                  <span className="text-[11px] text-[#6f7a70] font-bold">This Season</span>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-[#f6f3f2] border border-[#e5e2e1]">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">🥭</span>
                      <div>
                        <div className="text-xs font-bold text-[#1c1b1b]">Alphonso Mangoes</div>
                        <div className="text-[10px] text-[#6f7a70]">Devgad Direct Farm</div>
                      </div>
                    </div>
                    <span className="text-xs font-black text-[#006a3b]">450 Dozen Sold</span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-2xl bg-[#f6f3f2] border border-[#e5e2e1]">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">🍎</span>
                      <div>
                        <div className="text-xs font-bold text-[#1c1b1b]">Shimla Apples</div>
                        <div className="text-[10px] text-[#6f7a70]">Orchard Grade A</div>
                      </div>
                    </div>
                    <span className="text-xs font-black text-[#006a3b]">220 kg Sold</span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-2xl bg-[#f6f3f2] border border-[#e5e2e1]">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">🍇</span>
                      <div>
                        <div className="text-xs font-bold text-[#1c1b1b]">Green Grapes</div>
                        <div className="text-[10px] text-[#6f7a70]">Nashik Vineyards</div>
                      </div>
                    </div>
                    <span className="text-xs font-black text-[#006a3b]">180 Packs Sold</span>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => handleDownloadSalesReport(salesTimeframe)}
                      className="w-full py-2.5 rounded-xl bg-[#f6f3f2] hover:bg-[#e5e2e1] text-[#006a3b] font-extrabold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <FileSpreadsheet className="w-4 h-4" />
                      <span>Export Full CSV Spreadsheet</span>
                    </button>
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* Tab 2: Delivery Partners / Fleet Drivers Management */}
        {activeTab === 'drivers' && (
          <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#f6f3f2] pb-4">
              <div>
                <h3 className="font-extrabold text-base text-[#1c1b1b] flex items-center gap-2">
                  <Truck className="w-5 h-5 text-[#006a3b]" />
                  <span>Delivery Partner Login IDs & Fleet Credentials</span>
                </h3>
                <p className="text-xs text-[#6f7a70] mt-0.5">
                  Manage driver registration details. Drivers log in using their Driver Login ID / Mobile No and Password.
                </p>
              </div>

              <button
                onClick={openAddDriverModal}
                className="px-4 py-2.5 rounded-2xl bg-[#006a3b] hover:bg-[#268451] active:scale-95 text-white font-extrabold text-xs shadow-md transition-all cursor-pointer flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>+ Register New Delivery Partner</span>
              </button>
            </div>

            {/* Drivers Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {deliveryPartners.map((partner) => {
                return (
                  <div
                    key={partner.id}
                    className="p-5 rounded-2xl border border-[#e5e2e1] bg-[#fdfbfb] hover:border-[#006a3b] transition-all space-y-4 shadow-2xs"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#006a3b] font-black flex items-center justify-center text-sm">
                          <Truck className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-black text-sm text-[#1c1b1b]">{partner.name}</h4>
                          <span className="text-[10px] font-bold text-[#6f7a70] bg-[#f6f3f2] px-2 py-0.5 rounded-md border border-[#e5e2e1]">
                            ID: {partner.id}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase ${
                          partner.status === 'active' ? 'bg-emerald-100 text-[#006a3b]' : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {partner.status}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs bg-white p-3 rounded-xl border border-[#e5e2e1]">
                      <div className="flex items-center justify-between">
                        <span className="text-[#6f7a70] font-semibold">Driver Email / ID:</span>
                        <span className="font-extrabold text-[#006a3b] bg-emerald-50 px-2 py-0.5 rounded-md">
                          {partner.loginId}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-[#6f7a70] font-semibold">Auth Provider:</span>
                        <span className="font-bold text-[#1c1b1b]">Supabase Auth (profiles.role = driver)</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-[#6f7a70] font-semibold">Mobile No:</span>
                        <span className="font-bold text-[#1c1b1b]">{partner.mobile}</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-[#6f7a70] font-semibold">Vehicle:</span>
                        <span className="font-bold text-[#1c1b1b]">{partner.vehicleType}</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-[#6f7a70] font-semibold">Assigned Hub:</span>
                        <span className="font-bold text-[#006a3b] flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {partner.hub}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-[#e5e2e1]">
                      <div className="text-[11px] text-[#6f7a70]">
                        <span className="font-bold text-[#1c1b1b]">{partner.totalDeliveries || 0}</span> Deliveries • ⭐ {partner.rating || 5.0}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditDriverModal(partner)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#f6f3f2] hover:bg-emerald-50 text-[#006a3b] font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            deleteDeliveryPartner(partner.id);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1"
                          title="Delete Delivery Partner"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}


        {/* Tab 3: Salad Subscriptions Manager */}
        {activeTab === 'subscriptions' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#f6f3f2] pb-4">
                <div>
                  <h3 className="font-extrabold text-base text-[#1c1b1b] flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-[#006a3b]" />
                    <span>🥗 Fruit Salad Subscriptions ({saladSubscriptions.length})</span>
                  </h3>
                  <p className="text-xs text-[#6f7a70] mt-0.5">
                    Weekly & Monthly ~200g Fruit Salad plans (Pure Fruits ₹30/day & Dates + Almonds ₹45/day). Mark daily deliveries and monitor remaining days.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={subPlanFilter}
                    onChange={(e) => setSubPlanFilter(e.target.value as 'all' | 'weekly' | 'monthly')}
                    className="px-3 py-2 rounded-xl bg-[#f6f3f2] border border-[#e5e2e1] text-xs font-bold text-[#1c1b1b] focus:outline-hidden"
                  >
                    <option value="all">All Plans</option>
                    <option value="weekly">Weekly (7 Days)</option>
                    <option value="monthly">Monthly (30 Days)</option>
                  </select>

                  <select
                    value={subStatusFilter}
                    onChange={(e) => setSubStatusFilter(e.target.value as 'all' | 'active' | 'completed')}
                    className="px-3 py-2 rounded-xl bg-[#f6f3f2] border border-[#e5e2e1] text-xs font-bold text-[#1c1b1b] focus:outline-hidden"
                  >
                    <option value="all">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                {saladSubscriptions
                  .filter((sub) => (subPlanFilter === 'all' ? true : sub.plan === subPlanFilter))
                  .filter((sub) => (subStatusFilter === 'all' ? true : sub.status === subStatusFilter))
                  .map((sub) => {
                    const todayStr = new Date().toISOString().split('T')[0];
                    const deliveredToday =
                      sub.deliveryHistory?.some((h) => h.date === todayStr && h.isDelivered) || sub.isDeliveredToday;

                    return (
                      <div
                        key={sub.id}
                        className={`p-4 rounded-2xl border transition-all space-y-3 ${
                          deliveredToday ? 'bg-emerald-50/30 border-[#006a3b]/40' : 'bg-[#fcf9f8] border-[#e5e2e1]'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-extrabold text-sm text-[#1c1b1b]">{sub.customerName}</span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#e5e2e1] text-[#6f7a70]">
                                {sub.id}
                              </span>
                              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-[#006a3b]">
                                {sub.planLabel}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-bold text-[#006a3b] flex items-center gap-1">
                                <Sparkles className="w-3.5 h-3.5" />
                                {sub.varietyLabel}
                              </span>
                              <span className="text-[#6f7a70]">• ₹{sub.pricePerDay}/day • Total: ₹{sub.totalAmount}</span>
                            </div>

                            <p className="text-[11px] text-[#6f7a70] flex items-center gap-1.5">
                              <MapPin className="w-3 h-3 text-[#006a3b]" />
                              <span>{sub.customerAddress}</span>
                              <span>•</span>
                              <PhoneCall className="w-3 h-3 text-[#006a3b]" />
                              <span>{sub.customerPhone}</span>
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleSaladDeliveryForToday(sub.id, !deliveredToday, 'Admin Dispatch')}
                              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all ${
                                deliveredToday
                                  ? 'bg-[#006a3b] text-white hover:bg-[#268451]'
                                  : 'bg-[#fb7800] text-white hover:bg-[#e06b00]'
                              }`}
                            >
                              {deliveredToday ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                              <span>{deliveredToday ? 'Delivered Today ✓' : 'Mark Delivered Today'}</span>
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[#e5e2e1] text-xs">
                          <div>
                            <span className="text-[10px] font-bold text-[#6f7a70] uppercase block">Delivered Days</span>
                            <span className="font-extrabold text-[#006a3b]">{sub.deliveredDays} / {sub.totalDays} Days</span>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-[#6f7a70] uppercase block">Remaining Days</span>
                            <span className="font-extrabold text-[#fb7800]">{sub.remainingDays} Days Left</span>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-[#6f7a70] uppercase block">Period</span>
                            <span className="font-bold text-[#1c1b1b]">{sub.startDate} → {sub.endDate}</span>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-[#6f7a70] uppercase block">Plan Status</span>
                            <span className="font-black uppercase text-[10px] text-[#006a3b]">{sub.status}</span>
                          </div>
                        </div>

                        {sub.deliveryHistory && sub.deliveryHistory.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {sub.deliveryHistory.map((log) => (
                              <span
                                key={log.date}
                                className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-emerald-200 text-emerald-800"
                              >
                                ✓ {log.date} {log.deliveredAt ? `(${log.deliveredAt})` : ''}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Inventory Manager */}
        {activeTab === 'inventory' && (
          <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#f6f3f2] pb-4">
              <div>
                <h3 className="font-extrabold text-base text-[#1c1b1b] flex items-center gap-2">
                  <Package className="w-5 h-5 text-[#006a3b]" />
                  <span>Inventory & Produce Catalog ({products.length} Total SKUs)</span>
                </h3>
                <p className="text-xs text-[#6f7a70] mt-0.5">
                  Manage produce listings. Deleted products move to Inactive list and can be restored anytime.
                </p>
              </div>

              <button
                onClick={openAddProductModal}
                className="px-4 py-2.5 rounded-2xl bg-[#006a3b] hover:bg-[#268451] active:scale-95 text-white font-extrabold text-xs shadow-md transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add New Product</span>
              </button>
            </div>

            {/* Active vs Inactive Toggle Sub-tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f6f3f2] pb-3">
              <div className="flex items-center gap-2 bg-[#f6f3f2] p-1 rounded-2xl border border-[#e5e2e1]">
                <button
                  type="button"
                  onClick={() => setInventoryStatusFilter('active')}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-all flex items-center gap-1.5 ${
                    inventoryStatusFilter === 'active'
                      ? 'bg-[#006a3b] text-white shadow-xs'
                      : 'text-[#6f7a70] hover:text-[#1c1b1b]'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Active Products ({activeProducts.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setInventoryStatusFilter('inactive')}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-all flex items-center gap-1.5 ${
                    inventoryStatusFilter === 'inactive'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'text-[#6f7a70] hover:text-[#1c1b1b]'
                  }`}
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Inactive Products ({inactiveProducts.length})</span>
                </button>
              </div>

              {inventoryStatusFilter === 'inactive' && (
                <div className="text-xs text-amber-800 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200 font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  <span>Inactive products are hidden from customers. Click "Make Active" to restore them to store.</span>
                </div>
              )}
            </div>
            
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6f7a70]" />
                <input
                  type="text"
                  value={inventorySearch}
                  onChange={(e) => setInventorySearch(e.target.value)}
                  placeholder="Search SKU or fruit name..."
                  className="w-full pl-10 pr-4 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-full text-[#1c1b1b]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {Array.from(new Set(['All', 'Mango', 'Apple', 'Grapes', 'Berries', 'Vegetables', ...products.map(p => p.category)])).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                      selectedCategory === cat ? 'bg-[#006a3b] text-white' : 'bg-[#f6f3f2] text-[#3f4941] hover:bg-gray-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Inventory Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left text-xs">
                <thead className="bg-[#f6f3f2] text-[#6f7a70] uppercase font-bold border-b border-[#e5e2e1]">
                  <tr>
                    <th className="p-3">Produce</th>
                    <th className="p-3">SKU</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Avg Rating</th>
                    <th className="p-3">Stock Units</th>
                    <th className="p-3 text-right">
                      {inventoryStatusFilter === 'active' ? 'Actions / Stock Control' : 'Restore / Delete Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f6f3f2]">
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-[#fcf9f8]">
                        <td className="p-3 font-bold text-[#1c1b1b] flex items-center gap-2">
                          <img src={p.image} alt={p.name} className="w-9 h-9 rounded-xl object-contain bg-[#f6f3f2] p-1 border border-[#e5e2e1]" />
                          <div>
                            <span className="block font-bold text-[#1c1b1b]">{p.name}</span>
                            <span className="text-[10px] text-[#6f7a70] font-normal">{p.origin || 'Farm Direct'}</span>
                          </div>
                        </td>
                        <td className="p-3 font-mono text-[#6f7a70]">{p.sku}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            inventoryStatusFilter === 'inactive' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-50 text-[#006a3b]'
                          }`}>
                            {p.category}
                          </span>
                        </td>
                        <td className="p-3 font-bold text-[#006a3b]">₹{p.price}/{p.unit}</td>
                        <td className="p-3">
                          <div className="flex items-center gap-1 text-amber-500 font-extrabold">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            <span>{p.rating}</span>
                            <span className="text-[10px] text-[#6f7a70] font-normal">({p.reviewsCount})</span>
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <span className={`font-bold ${p.stockCount < 20 ? 'text-rose-600 font-black' : 'text-[#1c1b1b]'}`}>
                              {p.stockCount} units
                            </span>
                            {p.stockCount < 20 && (
                              <span className="bg-rose-100 text-rose-700 text-[9px] font-extrabold px-1.5 py-0.5 rounded">
                                LOW
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-3 text-right">
                          {inventoryStatusFilter === 'active' ? (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditProductModal(p)}
                                className="p-1.5 rounded-xl bg-emerald-50 text-[#006a3b] hover:bg-emerald-100 font-bold cursor-pointer transition-colors"
                                title="Edit Product Details"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  deleteProduct(p.id);
                                }}
                                className="p-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 font-bold cursor-pointer transition-colors"
                                title="Deactivate / Move to Inactive"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>

                              <div className="inline-flex items-center gap-1 bg-[#f6f3f2] p-1 rounded-xl ml-1">
                                <button
                                  type="button"
                                  onClick={() => setStockValue(p.id, p.stockCount - 1)}
                                  className="w-7 h-7 rounded-lg bg-white border border-[#e5e2e1] font-black text-rose-600 flex items-center justify-center hover:bg-rose-50 cursor-pointer text-xs shrink-0"
                                  title="Decrease stock by 1"
                                >
                                  -1
                                </button>
                                <input
                                  type="number"
                                  min="0"
                                  value={p.stockCount}
                                  onChange={(e) => setStockValue(p.id, parseInt(e.target.value) || 0)}
                                  className="w-14 text-center font-extrabold text-xs bg-white border border-[#e5e2e1] rounded-lg py-1 text-[#1c1b1b] focus:outline-hidden focus:border-[#006a3b]"
                                  title="Type exact stock count"
                                />
                                <button
                                  type="button"
                                  onClick={() => setStockValue(p.id, p.stockCount + 1)}
                                  className="w-7 h-7 rounded-lg bg-[#006a3b] text-white font-black flex items-center justify-center hover:bg-[#268451] cursor-pointer text-xs shrink-0"
                                  title="Increase stock by 1"
                                >
                                  +1
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => reactivateProduct(p.id)}
                                className="px-3 py-1.5 rounded-xl bg-[#006a3b] hover:bg-[#268451] text-white font-extrabold text-xs shadow-xs flex items-center gap-1.5 cursor-pointer transition-all"
                                title="Make Active (Restore product to customer store)"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Make Active</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm(`Permanently remove "${p.name}" from database?`)) {
                                    permanentDeleteProduct(p.id);
                                  }
                                }}
                                className="p-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 font-bold cursor-pointer transition-colors"
                                title="Permanently Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="p-8 text-center bg-[#f6f3f2]">
                        <p className="text-xs font-bold text-[#6f7a70]">
                          {inventoryStatusFilter === 'inactive'
                            ? 'No inactive products found. When you delete active products, they will be stored here and can be made active again at any time!'
                            : 'No active products match your search or category filter.'}
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* Tab 3: Live Customer Orders & Delivery Partner Notifications */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#f6f3f2] pb-4 gap-3">
              <div>
                <h3 className="font-extrabold text-base text-[#1c1b1b] flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-[#006a3b]" />
                  <span>Live Customer Orders & Delivery Notifications ({orders.length})</span>
                </h3>
                <p className="text-xs text-[#6f7a70]">
                  Track live orders, delivery partner dispatch statuses, and customer delivery notifications in real-time.
                </p>
              </div>

              {/* Status Filter Tabs */}
              <div className="flex items-center gap-1.5 bg-[#f6f3f2] p-1 rounded-2xl shrink-0">
                <button
                  onClick={() => setOrderFilter('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    orderFilter === 'all' ? 'bg-[#006a3b] text-white shadow-xs' : 'text-[#6f7a70] hover:text-[#1c1b1b]'
                  }`}
                >
                  All ({orders.length})
                </button>
                <button
                  onClick={() => setOrderFilter('active')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    orderFilter === 'active' ? 'bg-[#006a3b] text-white shadow-xs' : 'text-[#6f7a70] hover:text-[#1c1b1b]'
                  }`}
                >
                  Active Queue ({orders.filter(o => o.status !== 'DELIVERED').length})
                </button>
                <button
                  onClick={() => setOrderFilter('delivered')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    orderFilter === 'delivered' ? 'bg-emerald-700 text-white shadow-xs' : 'text-[#6f7a70] hover:text-[#1c1b1b]'
                  }`}
                >
                  Delivered ({orders.filter(o => o.status === 'DELIVERED').length})
                </button>
              </div>
            </div>

            {/* Delivery Partner Delivery Notification Alert */}
            {orders.some(o => o.status === 'DELIVERED') && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#006a3b] flex items-center justify-between gap-3 animate-in fade-in duration-200">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#006a3b] shrink-0" />
                  <div>
                    <h4 className="font-extrabold text-xs sm:text-sm">Delivery Partner Notification</h4>
                    <p className="text-xs text-emerald-800">
                      {orders.filter(o => o.status === 'DELIVERED').length} customer order(s) successfully delivered by partners!
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setOrderFilter('delivered')}
                  className="px-3 py-1.5 bg-[#006a3b] text-white rounded-xl font-bold text-xs hover:bg-[#268451] cursor-pointer shrink-0"
                >
                  View Delivered Orders
                </button>
              </div>
            )}

            <div className="space-y-3">
              {orders
                .filter((ord) => {
                  if (orderFilter === 'active') return ord.status !== 'DELIVERED';
                  if (orderFilter === 'delivered') return ord.status === 'DELIVERED';
                  return true;
                })
                .map((ord) => (
                  <div key={ord.id} className="p-4 rounded-2xl border border-[#e5e2e1] bg-white hover:border-[#006a3b]/30 transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-xs text-[#006a3b] bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                          {ord.id}
                        </span>
                        
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          ord.status === 'DELIVERED'
                            ? 'bg-emerald-100 text-[#006a3b] border border-emerald-300'
                            : 'bg-orange-100 text-[#994700] border border-orange-200'
                        }`}>
                          {ord.status === 'DELIVERED' ? '✓ DELIVERED' : ord.status}
                        </span>

                        <span className="text-xs font-extrabold text-[#1c1b1b]">
                          👤 {ord.customerName}
                        </span>

                        {/* Display Mobile Phone Number Prominently */}
                        <span className="inline-flex items-center gap-1 text-xs font-black text-[#006a3b] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-[#006a3b]/20">
                          <Phone className="w-3 h-3 text-[#006a3b]" />
                          <span>{ord.customerPhone || '+91 98765 43210'}</span>
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#3f4941]">
                        <span className="flex items-center gap-1 font-medium">
                          <MapPin className="w-3.5 h-3.5 text-[#6f7a70]" />
                          {ord.address}
                        </span>
                        {ord.locationLink && (
                          <a href={ord.locationLink} target="_blank" rel="noopener noreferrer" className="text-[#006a3b] underline font-bold flex items-center gap-1">
                            📍 View Map Link
                          </a>
                        )}
                        <span className="text-[#6f7a70]">• {ord.itemsCount} items</span>
                        <span className="text-[#6f7a70]">• {ord.date}, {ord.time}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-[#f6f3f2] pt-3 md:pt-0">
                      <div className="text-left md:text-right">
                        <span className="font-black text-sm text-[#006a3b] block">₹{ord.totalAmount}</span>
                        <span className="text-[10px] font-bold text-[#6f7a70] uppercase">{ord.paymentStatus}</span>
                      </div>

                      {ord.status !== 'DELIVERED' ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateOrderStatus(ord.id, 'OUT FOR DELIVERY')}
                            className="px-3 py-1.5 rounded-xl bg-orange-100 text-[#994700] font-extrabold text-xs hover:bg-orange-200 cursor-pointer transition-colors"
                            title="Mark Out for Delivery"
                          >
                            Out for Delivery
                          </button>
                          <button
                            onClick={() => updateOrderStatus(ord.id, 'DELIVERED')}
                            className="px-3.5 py-2 rounded-xl bg-[#006a3b] text-white font-extrabold text-xs hover:bg-[#268451] cursor-pointer shadow-xs transition-colors flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Mark Delivered</span>
                          </button>
                        </div>
                      ) : (
                        <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-[#006a3b] border border-emerald-200 font-extrabold text-xs flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Delivery Verified</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Tab 4: Customer Reviews Moderation & Auto-Average Stars */}
        {activeTab === 'reviews' && (
          <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#f6f3f2] pb-3">
              <div>
                <h3 className="font-extrabold text-base text-[#1c1b1b] flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-[#006a3b]" />
                  <span>Customer Reviews & Auto-Average Product Ratings</span>
                </h3>
                <p className="text-xs text-[#6f7a70]">
                  Reviews directly update product average ratings across the store. Manage or delete reviews as needed.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-[#006a3b] font-black text-xs">
                {reviews.length} Total Reviews
              </span>
            </div>

            <div className="space-y-3">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-4 rounded-2xl border border-[#e5e2e1] bg-[#fcf9f8] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-xs text-[#1c1b1b]">{rev.author}</span>
                      {rev.productName && (
                        <span className="text-[10px] font-bold bg-emerald-100 text-[#006a3b] px-2 py-0.5 rounded-full">
                          {rev.productName}
                        </span>
                      )}
                      <div className="flex text-amber-400">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-[#3f4941] italic">"{rev.comment}"</p>
                    {rev.date && (
                      <span className="text-[10px] text-[#6f7a70] block">{rev.date}</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => {
                        deleteReview(rev.id);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-rose-100 text-rose-700 hover:bg-rose-200 font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Review</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 5: Delivery Hubs & Cities Management */}
        {activeTab === 'hubs' && (
          <div className="space-y-6">
            
            {/* Top Add Location Card */}
            <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#f6f3f2] pb-4">
                <div>
                  <h3 className="font-extrabold text-base text-[#1c1b1b] flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-[#006a3b]" />
                    <span>Delivery Cities & Hub Network</span>
                  </h3>
                  <p className="text-xs text-[#6f7a70] mt-0.5">
                    Add new cities to expand your 15-minute express delivery reach, or remove inactive locations.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#006a3b]/10 text-[#006a3b] font-black text-xs">
                  {hubs.length} Active Hubs
                </span>
              </div>

              {/* Add Location Form */}
              <form onSubmit={handleAddHubSubmit} className="space-y-3 pt-2">
                <label className="text-xs font-bold text-[#1c1b1b] block">
                  Add New Service City / Hub Location
                </label>
                <div className="flex flex-col sm:flex-row items-stretch gap-2">
                  <div className="relative flex-1">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#006a3b]" />
                    <input
                      type="text"
                      value={newHubInput}
                      onChange={(e) => setNewHubInput(e.target.value)}
                      placeholder="e.g. Chennai, TN or Bengaluru, KA or Austin, TX"
                      className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-2xl text-[#1c1b1b] focus:bg-white focus:border-[#006a3b] outline-hidden font-medium"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-2xl bg-[#006a3b] hover:bg-[#268451] active:scale-95 text-white font-extrabold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add City Location</span>
                  </button>
                </div>

                {/* Quick Suggestion Chips */}
                <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[11px] font-bold text-[#6f7a70]">Quick Add Suggestions:</span>
                  {[
                    'Chennai, TN',
                    'Coimbatore, TN',
                    'Bengaluru, KA',
                    'Hyderabad, TS',
                    'Delhi, NCR',
                    'Austin, TX'
                  ].map((city) => {
                    const isAlreadyAdded = hubs.some((h) => h.toLowerCase() === city.toLowerCase());
                    return (
                      <button
                        key={city}
                        type="button"
                        disabled={isAlreadyAdded}
                        onClick={() => addHub(city)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                          isAlreadyAdded
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                            : 'bg-emerald-50 text-[#006a3b] hover:bg-emerald-100 border border-[#006a3b]/20 font-bold'
                        }`}
                      >
                        <span>+ {city}</span>
                        {isAlreadyAdded && <span className="text-[9px]">(Added)</span>}
                      </button>
                    );
                  })}
                </div>
              </form>
            </div>

            {/* Active Hubs List */}
            <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
              <h4 className="font-extrabold text-sm text-[#1c1b1b]">
                Active Network Cities ({hubs.length})
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {hubs.map((hubName) => {
                  const isCurrent = currentLocation === hubName;
                  return (
                    <div
                      key={hubName}
                      className={`p-4 rounded-2xl border-2 transition-all flex flex-col justify-between gap-3 ${
                        isCurrent
                          ? 'border-[#006a3b] bg-[#006a3b]/5 shadow-sm'
                          : 'border-[#e5e2e1] bg-white hover:border-[#becabe]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold ${
                            isCurrent ? 'bg-[#006a3b] text-white' : 'bg-[#f6f3f2] text-[#006a3b]'
                          }`}>
                            <MapPin className="w-5 h-5" />
                          </div>
                          <div>
                            <h5 className="font-extrabold text-sm text-[#1c1b1b]">{hubName}</h5>
                            <span className="text-[10px] font-bold text-[#6f7a70] uppercase">
                              15-Min EV Dispatch Hub
                            </span>
                          </div>
                        </div>

                        {isCurrent ? (
                          <span className="px-2 py-0.5 rounded-full bg-[#006a3b] text-white text-[10px] font-black uppercase">
                            Selected
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-[#006a3b] text-[10px] font-bold uppercase">
                            Active
                          </span>
                        )}
                      </div>

                      {/* KML Boundary Delivery Range Import */}
                      <div className="bg-[#f6f3f2] p-2.5 rounded-xl text-xs space-y-1.5 border border-[#e5e2e1]">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-[#1c1b1b]">KML Delivery Range:</span>
                          <span className="font-bold text-[#006a3b]">
                            {hubKmls[hubName] ? `Active (${hubKmls[hubName].pointCount} Points)` : 'Default 10km Radius'}
                          </span>
                        </div>
                        {hubKmls[hubName] && (
                          <p className="text-[10px] text-[#6f7a70] truncate">
                            File: {hubKmls[hubName].filename}
                          </p>
                        )}
                        <label className="block w-full text-center py-1.5 px-2 rounded-lg bg-white hover:bg-emerald-50 border border-[#006a3b]/30 text-[#006a3b] font-extrabold text-[11px] cursor-pointer shadow-2xs transition-all">
                          📂 Import KML Range (.kml)
                          <input
                            type="file"
                            accept=".kml,.xml"
                            onChange={(e) => handleKmlUpload(hubName, e)}
                            className="hidden"
                          />
                        </label>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-[#f6f3f2]">
                        <button
                          type="button"
                          onClick={() => {
                            setCurrentLocation(hubName);
                            showToast(`Selected ${hubName} as active admin hub`, 'success');
                          }}
                          className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-colors cursor-pointer ${
                            isCurrent
                              ? 'bg-[#006a3b]/10 text-[#006a3b] font-black'
                              : 'bg-[#f6f3f2] hover:bg-[#eae7e7] text-[#1c1b1b]'
                          }`}
                        >
                          {isCurrent ? '✓ Current Hub' : 'Set as Active'}
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteHub(hubName)}
                          className="p-2 rounded-xl text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer flex items-center gap-1 text-xs font-bold"
                          title={`Delete location ${hubName}`}
                        >
                          <Trash2 className="w-4 h-4 text-rose-500" />
                          <span className="text-rose-600">Delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-800 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Admin Note:</strong> Adding or deleting a city immediately updates the delivery hub options for all customers in the Header dropdown, address selector, and admin view.
                </p>
              </div>
            </div>

          </div>
        )}

        {/* Storefront CMS Editor */}
        {activeTab === 'storefront' && (
          <StorefrontEditorPanel />
        )}

        {/* Tab 8: Workflow Pipeline & Operational Audit Monitor */}
        {activeTab === 'audit' && (
          <HarvestWorkflowMonitor variant="admin" />
        )}

      </div>

      {/* Product Add / Edit Modal Overlay */}
      {isProductModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-[#e5e2e1] my-8">
            <div className="flex items-center justify-between border-b border-[#f6f3f2] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#006a3b]/10 text-[#006a3b] flex items-center justify-center font-bold">
                  {editingProduct ? <Pencil className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-[#1c1b1b]">
                    {editingProduct ? 'Edit Product Details' : 'Add New Produce Item'}
                  </h3>
                  <p className="text-xs text-[#6f7a70]">
                    {editingProduct ? `Modifying SKU: ${editingProduct.sku}` : 'List new organic produce in store inventory'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#f6f3f2] hover:bg-[#e5e2e1] text-[#1c1b1b] flex items-center justify-center font-bold cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar px-1">
              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Product Title / Name *</label>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="e.g. Malgova Mangoes"
                  className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#1c1b1b] block mb-1">
                    Category (Type custom or select) *
                  </label>
                  <input
                    type="text"
                    required
                    list="category-suggestions"
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    placeholder="e.g. Exotic Fruits, Mango, Melons..."
                    className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-medium focus:outline-hidden focus:border-[#006a3b]"
                  />
                  <datalist id="category-suggestions">
                    {Array.from(new Set(['Mango', 'Apple', 'Grapes', 'Berries', 'Vegetables', 'Citrus', 'Exotic', 'Melons', 'Dry Fruits', ...products.map(p => p.category)])).map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {['Mango', 'Apple', 'Grapes', 'Berries', 'Vegetables', 'Exotic'].map((suggestedCat) => (
                      <button
                        key={suggestedCat}
                        type="button"
                        onClick={() => setProdCategory(suggestedCat)}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md cursor-pointer transition-colors ${
                          prodCategory === suggestedCat
                            ? 'bg-[#006a3b] text-white'
                            : 'bg-[#e5e2e1] text-[#3f4941] hover:bg-[#d5d2d1]'
                        }`}
                      >
                        {suggestedCat}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#1c1b1b] block mb-1">SKU Code *</label>
                  <input
                    type="text"
                    required
                    value={prodSku}
                    onChange={(e) => setProdSku(e.target.value)}
                    placeholder="e.g. MNG-202"
                    className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-mono font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-extrabold"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Unit *</label>
                  <input
                    type="text"
                    required
                    value={prodUnit}
                    onChange={(e) => setProdUnit(e.target.value)}
                    placeholder="kg / pack / dozen"
                    className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-medium"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Stock Count *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-extrabold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Badge Tag</label>
                  <input
                    type="text"
                    value={prodTag}
                    onChange={(e) => setProdTag(e.target.value)}
                    placeholder="e.g. BEST SELLER"
                    className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-medium"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Origin / Farm</label>
                  <input
                    type="text"
                    value={prodOrigin}
                    onChange={(e) => setProdOrigin(e.target.value)}
                    placeholder="e.g. Salem, Tamil Nadu"
                    className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Image URL</label>
                <input
                  type="text"
                  value={prodImage}
                  onChange={(e) => setProdImage(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-medium text-[10px]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  placeholder="Fresh organic fruit harvest..."
                  className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-medium"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#f6f3f2]">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#f6f3f2] hover:bg-[#e5e2e1] text-[#1c1b1b] font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#006a3b] hover:bg-[#268451] text-white font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{editingProduct ? 'Save Changes' : 'Create Product'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Driver Modal (Add / Edit Delivery Partner) */}
      {isDriverModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-[#e5e2e1] animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#f6f3f2] pb-3">
              <h3 className="font-extrabold text-base text-[#1c1b1b] flex items-center gap-2">
                <Truck className="w-5 h-5 text-[#006a3b]" />
                <span>{editingDriver ? 'Edit Delivery Partner Details' : 'Register New Delivery Partner'}</span>
              </h3>
              <button
                onClick={() => setIsDriverModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#f6f3f2] hover:bg-[#e5e2e1] flex items-center justify-center text-[#1c1b1b] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDriver} className="space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar px-1">
              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Driver Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Kumar"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-bold focus:outline-hidden focus:border-[#006a3b]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Driver Account Email / ID *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. driver@example.com"
                  value={driverLoginId}
                  onChange={(e) => setDriverLoginId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#006a3b] font-black focus:outline-hidden focus:border-[#006a3b]"
                />
                <p className="text-[11px] text-[#6f7a70] mt-1">
                  Drivers authenticate with Supabase Auth using an account whose <span className="font-mono">profiles.role</span> is <span className="font-mono">driver</span>.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Mobile Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98765 00000"
                    value={driverMobile}
                    onChange={(e) => setDriverMobile(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-bold focus:outline-hidden focus:border-[#006a3b]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Vehicle Type</label>
                  <select
                    value={driverVehicle}
                    onChange={(e) => setDriverVehicle(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-bold focus:outline-hidden focus:border-[#006a3b]"
                  >
                    <option value="EV Cargo Scooter">EV Cargo Scooter</option>
                    <option value="Three-Wheeler EV Van">Three-Wheeler EV Van</option>
                    <option value="Refrigerated Van">Refrigerated Van</option>
                    <option value="Electric Bike">Electric Bike</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Assigned Hub</label>
                  <select
                    value={driverHub}
                    onChange={(e) => setDriverHub(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-bold focus:outline-hidden focus:border-[#006a3b]"
                  >
                    {hubs.map((hub) => (
                      <option key={hub} value={hub}>
                        {hub}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Status</label>
                  <select
                    value={driverStatus}
                    onChange={(e) => setDriverStatus(e.target.value as 'active' | 'inactive')}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-bold focus:outline-hidden focus:border-[#006a3b]"
                  >
                    <option value="active">Active Fleet</option>
                    <option value="inactive">Inactive / On Leave</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#f6f3f2]">
                <button
                  type="button"
                  onClick={() => setIsDriverModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#f6f3f2] hover:bg-[#e5e2e1] text-[#1c1b1b] font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#006a3b] hover:bg-[#268451] text-white font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingDriver ? 'Save Partner Details' : 'Register Driver'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
