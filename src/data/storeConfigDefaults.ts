import { StoreConfig, HubRecord } from '../types';
import { HOTLINKED_IMAGES } from './mockData';
import { withBaseUrl } from '../lib/assetPath';

const appLogoImg = withBaseUrl('/images/store/frutgo_app_logo_1786091530331.jpg');
const doorstepDeliveryImg = withBaseUrl('/images/store/frutgo_doorstep_delivery_1797494612822.jpg');
const mangoHarvestImg = withBaseUrl('/images/store/frutgo_mango_harvest_1797494613471.jpg');
const saladBowlImg = withBaseUrl('/images/store/frutgo_salad_bowl_1797494613780.jpg');
const orchardHarvestBannerImg = withBaseUrl('/images/store/orchard_harvest_banner_1797581595879.jpg');
const rubyPomegranateImg = withBaseUrl('/images/store/ruby_pomegranate_crate_1797581596605.jpg');
const exoticHamperImg = withBaseUrl('/images/store/exotic_fruit_hamper_1797581597430.jpg');

export const DEFAULT_HUB_SEEDS: HubRecord[] = [
  { name: 'perundurai, TN', kmlFilename: 'perundurai_6km.kml', kmlPointCount: 100, isActive: true },
  { name: 'Salem, TN', kmlFilename: null, kmlPointCount: null, isActive: true },
  { name: 'Chennai, TN', kmlFilename: null, kmlPointCount: null, isActive: true },
  { name: 'Coimbatore, TN', kmlFilename: null, kmlPointCount: null, isActive: true },
  { name: 'Bengaluru, KA', kmlFilename: null, kmlPointCount: null, isActive: true },
  { name: 'Hyderabad, TS', kmlFilename: null, kmlPointCount: null, isActive: true },
];

export const STORE_IMAGE_PRESETS: { label: string; url: string; group: string }[] = [
  { label: 'Orchard Harvest Market Table', url: orchardHarvestBannerImg, group: 'Hero & Brand' },
  { label: 'FrutGo Doorstep Delivery', url: doorstepDeliveryImg, group: 'Hero & Brand' },
  { label: 'Sunlit Mango & Fruit Harvest', url: mangoHarvestImg, group: 'Hero & Brand' },
  { label: '200g Salad Bowl (Dates & Almonds)', url: saladBowlImg, group: 'Hero & Brand' },
  { label: 'FrutGo Cart Logo', url: appLogoImg, group: 'Hero & Brand' },
  { label: 'Ruby Bhagwa Pomegranates', url: rubyPomegranateImg, group: 'Produce' },
  { label: 'Curated Orchard Harvest Crate', url: exoticHamperImg, group: 'Produce' },
  { label: 'Alphonso Mango Basket', url: HOTLINKED_IMAGES.bannerMango, group: 'Produce' },
  { label: 'Shimla Red Apples', url: HOTLINKED_IMAGES.shimlaApplesMain, group: 'Produce' },
  { label: 'Honeycrisp Apples', url: HOTLINKED_IMAGES.shimlaApplesGrid, group: 'Produce' },
  { label: 'Fresh Green Grapes', url: HOTLINKED_IMAGES.greenGrapesMain, group: 'Produce' },
  { label: 'Seedless Black Grapes', url: HOTLINKED_IMAGES.blackGrapes, group: 'Produce' },
  { label: 'Citrus Mix Assortment', url: HOTLINKED_IMAGES.citrusMix, group: 'Produce' },
  { label: 'Mahabaleshwar Berries', url: HOTLINKED_IMAGES.mahabaleshwarBerries, group: 'Produce' },
  { label: 'Organic Baby Spinach', url: HOTLINKED_IMAGES.babySpinach, group: 'Produce' },
  { label: 'Mixed Veg Crate', url: HOTLINKED_IMAGES.crateVeg, group: 'Produce' },
  { label: 'Fresh Harvest Map Preview', url: HOTLINKED_IMAGES.mapSanFrancisco, group: 'Maps' },
];

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  brand: {
    name: 'FrutGo',
    tagline: 'FRESH & VIBRANT',
    logoImage: appLogoImg,
    supportPhone: '',
    supportHours: 'Available for live order help',
  },
  splash: {
    backgroundImage: mangoHarvestImg,
    logoImage: appLogoImg,
    headlinePrefix: 'Orchard Fresh,',
    headlineHighlight: 'Delivered at Dawn.',
    subtitle: 'Hand-picked seasonal fruits & daily 200g salad bowls delivered within 6 km.',
    ctaText: 'Enter Fresh Store',
    loadingText: "Opening today's fresh harvest...",
    skipText: 'Skip →',
    durationMs: 2600,
  },
  hero: {
    autoRotateSeconds: 5.5,
    zoneLabel: 'Max 6 km Zone',
    trustBadgeLeft: 'Zero Artificial Ripening',
    trustBadgeRight: 'Live Hub Tracking',
    slides: [
      {
        id: 'ad-doorstep-delivery',
        badge: 'LIVE DOORSTEP DELIVERY · 6KM EXPRESS HUB',
        title: 'Hand-Delivered Fresh in a',
        highlight: 'FrutGo Eco Box',
        subtitle:
          'Verified FrutGo delivery partners bring dawn-harvested fruits straight from your local hub within 60 minutes.',
        ctaText: 'Order Fresh Harvest',
        secondaryText: 'Explore 200g Salad Plan',
        image: doorstepDeliveryImg,
        imageAlt:
          'Friendly FrutGo delivery partner in green FrutGo t-shirt delivering a fresh box of fruits at home doorstep',
        targetProductId: 'prod-1',
        pillMetric: 'Under 60 Mins',
      },
      {
        id: 'ad-orchard-table',
        badge: 'DAWN ORCHARD MARKET · ZERO CARBIDE',
        title: 'Sunlit Farm Harvest &',
        highlight: 'Curated Crates',
        subtitle:
          'Devgad Alphonso mangoes, Solapur ruby pomegranates, Nashik grapes, and mountain apples picked fresh at sunrise.',
        ctaText: 'Explore Gift Crate',
        secondaryText: 'Browse All Produce',
        image: orchardHarvestBannerImg,
        imageAlt:
          'Overhead editorial spread of golden Alphonso mangoes, apples, grapes, oranges, and fresh mint on linen and stone',
        targetProductId: 'prod-exotic-hamper',
        pillMetric: '100% Farm Direct',
      },
      {
        id: 'ad-orchard-basket',
        badge: 'SEASONAL PEAK HARVEST · ZERO CARBIDE',
        title: 'Sun-Ripened Alphonso &',
        highlight: 'Mountain Apples',
        subtitle:
          'Naturally sweetened Devgad mangoes, crisp Shimla apples, and Nashik grapes picked fresh every morning.',
        ctaText: 'Shop Alphonso Mangoes',
        secondaryText: 'View All Fruits',
        image: mangoHarvestImg,
        imageAlt:
          'Sunlit woven orchard basket brimming with golden Alphonso mangoes, red apples, green grapes, and citrus',
        targetProductId: 'prod-1',
        pillMetric: 'Peak Sweetness',
      },
      {
        id: 'ad-salad-subscription',
        badge: 'DAILY NUTRITION · WEEKLY & MONTHLY PLANS',
        title: '200g Fresh Morning',
        highlight: 'Fruit Salad Bowls',
        subtitle:
          'Pure Fresh Fruit Salad at ₹30/day or Deluxe with 5 Arabian Dates & 5 California Almonds at ₹45/day.',
        ctaText: 'Start Salad Subscription',
        secondaryText: 'Try Single Bowl',
        image: saladBowlImg,
        imageAlt:
          'Fresh 200g rainbow fruit salad bowl topped with 5 glossy dates and 5 almonds in morning sunlight',
        targetProductId: 'prod-special-fruit-salad',
        pillMetric: 'From ₹30 / Day',
      },
    ],
  },
  ticker: {
    enabled: true,
    items: [
      '🚚 Live FrutGo Home Delivery in Eco Produce Crates',
      '🥭 Peak Devgad Alphonso Mangoes — 100% Carbide-Free',
      '🥗 200g Daily Fruit Salad Plans: Pure (₹30) or +5 Dates & Almonds (₹45)',
      '📍 Express Dispatch Within Max 6 km of Your Active Hub',
      '🍎 Dawn-Picked Shimla Crisp & Nashik Seedless Grapes',
    ],
  },
  saladPlan: {
    bannerBadge: 'Weekly & Monthly Salad Subscriptions',
    bannerTitle: 'Special 200g Fresh Fruit Salad Bowl',
    bannerCta: 'View Salad Plans',
    bannerImage: saladBowlImg,
    weightGrams: 200,
    pureTitle: 'Pure Fresh Fruit Salad Bowl (200g)',
    pureTag: 'Fruits Only',
    pureDesc: 'Fresh cut watermelon, papaya, apple, pomegranate & kiwi',
    purePricePerDay: 30,
    deluxeTitle: 'Fruit Salad + 5 Dates & 5 Almonds (200g)',
    deluxeTag: '+Dates & Almonds',
    deluxeDesc: 'Fresh fruit salad bowl + 5 Arabian dates & 5 California almonds',
    deluxePricePerDay: 45,
    weeklyDays: 7,
    monthlyDays: 30,
    morningWindowLabel: '6:00 AM – 8:30 AM Morning Drop',
  },
  schedules: {
    storeHours: '6:00 AM – 9:30 PM Daily',
    expressEtaLabel: 'Under 60 Mins',
    maxRadiusLabel: 'Max 6 km Zone',
    freeDeliveryThreshold: 300,
    standardDeliveryFee: 40,
    deliverySlots: [
      {
        id: 'slot-express',
        label: 'Express Hub Dispatch',
        window: 'Within 60 Mins (Now)',
        active: true,
      },
      {
        id: 'slot-morning',
        label: 'Dawn Orchard Morning Slot',
        window: '6:30 AM – 8:30 AM',
        active: true,
      },
      {
        id: 'slot-midday',
        label: 'Afternoon Fresh Drop',
        window: '12:00 PM – 2:30 PM',
        active: true,
      },
      {
        id: 'slot-evening',
        label: 'Evening Basket Slot',
        window: '5:00 PM – 8:00 PM',
        active: true,
      },
    ],
  },
  homeSections: {
    categoriesTitle: 'Fresh Harvest Categories',
    catalogKicker: "Today's Harvest Market",
    catalogHeading: 'Fresh From Partner Orchards',
    checkoutMapPreviewImage: HOTLINKED_IMAGES.mapSanFrancisco,
    categoryLabels: [
      { key: 'All', label: 'All Produce', icon: '🧺' },
      { key: 'Mango', label: 'Mangoes', icon: '🥭' },
      { key: 'Apple', label: 'Apples & Pears', icon: '🍎' },
      { key: 'Grapes', label: 'Grapes', icon: '🍇' },
      { key: 'Citrus', label: 'Citrus', icon: '🍊' },
      { key: 'Berries', label: 'Berries', icon: '🍓' },
      { key: 'Exotic', label: 'Exotic & Crates', icon: '✨' },
      { key: 'Salads', label: 'Daily Salads', icon: '🥗' },
      { key: 'Vegetables', label: 'Organic Veggies', icon: '🥬' },
    ],
    trustSignals: [
      {
        id: 'trust-1',
        title: '1-Hour Express Delivery',
        description: 'Temperature-controlled EV fleet within 6 km',
      },
      {
        id: 'trust-2',
        title: 'Direct Orchards Sourcing',
        description: 'No middleman, picked fresh every morning',
      },
      {
        id: 'trust-3',
        title: '100% Quality Replacement',
        description: 'Instant replacement or refund if not fresh',
      },
    ],
  },
  orchardJourney: {
    showcaseBadge: 'Sunlit Orchard Showcase',
    autoRotateSeconds: 6,
    sectionKicker: 'Harvest-to-Home Live Journey',
    sectionHeading: 'Every Crated Fruit Tracked From Farm to Doorstep',
    stages: [
      {
        id: 'stage-harvest',
        step: '01',
        badge: 'STEP 01',
        title: 'Dawn Orchard Harvest',
        shortDesc: 'Direct picking at partner farms',
        subtitle:
          'Hand-picked Devgad Alphonso mangoes & crisp mountain apples at peak sweetness.',
        detail:
          'Active farm varieties sourced straight from Devgad, Shimla, Nashik & Mahabaleshwar without cold-storage aging.',
        ctaLabel: 'Explore Alphonso Mangoes',
        metricLabel: 'Harvest Window',
        metricValue: '5:00 AM – 8:00 AM',
        targetCategory: 'Mango',
        targetProductId: 'prod-1',
        image: mangoHarvestImg,
        imageAlt:
          'Woven harvest basket brimming with golden Alphonso mangoes, apples, grapes, and oranges',
      },
      {
        id: 'stage-brix',
        step: '02',
        badge: 'STEP 02',
        title: 'Natural Brix & Purity Check',
        shortDesc: 'Zero artificial ripening',
        subtitle: 'Zero carbide ripening, cold-chain packed directly from partner growers.',
        detail:
          'Every incoming crate undergoes natural sugar-brix tasting, stem inspection, and clean eco-crate sorting before listing.',
        ctaLabel: 'Explore Shimla Apples',
        metricLabel: 'Avg Catalog Rating',
        metricValue: '4.8 / 5',
        targetCategory: 'Apple',
        targetProductId: 'prod-2',
        image: HOTLINKED_IMAGES.shimlaApplesMain,
        imageAlt: 'Fresh red organic Shimla apples arranged in rustic orchard basket',
      },
      {
        id: 'stage-salad',
        step: '03',
        badge: 'STEP 03',
        title: '200g Daily Fruit Salad Bar',
        shortDesc: 'Morning fresh-cut bowls',
        subtitle:
          'Freshly cut 200g bowls: Pure Fruit (₹30) or Deluxe 5 Dates & 5 Almonds (₹45).',
        detail:
          'Approx. 200g daily bowls prepared fresh each morning with curated fruit cuts and optional Arabian dates & California almonds.',
        ctaLabel: 'View 200g Salad Plans',
        metricLabel: 'Morning Slot',
        metricValue: '6:00 AM – 8:30 AM',
        targetCategory: 'All',
        targetProductId: 'prod-special-fruit-salad',
        image: saladBowlImg,
        imageAlt:
          '200g bowl of freshly diced mango, apple, pomegranate, kiwi, and banana topped with 5 dates and almonds',
      },
      {
        id: 'stage-express',
        step: '04',
        badge: 'STEP 04',
        title: '6km Chilled Hub Express',
        shortDesc: 'Dispatched from active local hub',
        subtitle:
          'Hub-verified 6km radius dispatch with live GPS order tracking to your doorstep.',
        detail:
          'Strict max 6 km hub radius check with verified EV partners handling doorstep delivery & subscription check-offs.',
        ctaLabel: 'Explore Fresh Berries',
        metricLabel: 'Delivery Window',
        metricValue: 'Under 60 Mins',
        targetCategory: 'Berries',
        targetProductId: 'prod-6',
        image: doorstepDeliveryImg,
        imageAlt:
          'FrutGo delivery partner in green FrutGo t-shirt delivering a fresh fruit box at home doorstep',
      },
    ],
  },
};
