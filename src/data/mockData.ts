import { Product, SavedAddress, OrderHistoryItem, CustomerReview, DriverAssignment, DeliveryPartner, SalesReportData, SaladSubscription } from '../types';
import { withBaseUrl } from '../lib/assetPath';

const ORCHARD_HARVEST_BANNER_URL = withBaseUrl('/images/store/orchard_harvest_banner_1797581595879.jpg');
const RUBY_POMEGRANATE_URL = withBaseUrl('/images/store/ruby_pomegranate_crate_1797581596605.jpg');
const EXOTIC_HAMPER_URL = withBaseUrl('/images/store/exotic_fruit_hamper_1797581597430.jpg');

export const HOTLINKED_IMAGES = {
  // Mangoes
  alphonsoMangoesMain: withBaseUrl('/images/catalog/bannerMango.jpg'),
  alphonsoMangoesDetail: withBaseUrl('/images/catalog/alphonsoMangoesDetail.jpg'),
  mangoSliceThumb: withBaseUrl('/images/catalog/mangoSliceThumb.jpg'),
  mangoBasketThumb: withBaseUrl('/images/catalog/mangoBasketThumb.jpg'),
  mangoBoxThumb: withBaseUrl('/images/catalog/mangoBoxThumb.jpg'),
  featuredMango: withBaseUrl('/images/catalog/bannerMango.jpg'),
  bannerMango: withBaseUrl('/images/catalog/bannerMango.jpg'),

  // Apples
  shimlaApplesMain: withBaseUrl('/images/catalog/shimlaApplesMain.jpg'),
  shimlaApplesGrid: withBaseUrl('/images/catalog/shimlaApplesGrid.jpg'),
  honeycrispApples: withBaseUrl('/images/catalog/shimlaApplesGrid.jpg'),

  // Grapes
  greenGrapesMain: withBaseUrl('/images/catalog/greenGrapesMain.jpg'),
  greenGrapesGrid: withBaseUrl('/images/catalog/greenGrapesGrid.jpg'),
  blackGrapes: withBaseUrl('/images/catalog/blackGrapes.jpg'),

  // Citrus & Berries
  citrusMix: withBaseUrl('/images/catalog/citrusMix.jpg'),
  mahabaleshwarBerries: withBaseUrl('/images/catalog/mahabaleshwarBerries.jpg'),
  bannerBerries: withBaseUrl('/images/catalog/bannerBerries.jpg'),

  // Vegetables
  babySpinach: withBaseUrl('/images/catalog/babySpinach.jpg'),
  registerHeroCrate: withBaseUrl('/images/catalog/registerHeroCrate.jpg'),

  // User Avatars & Map Assets
  customerServiceAvatar: withBaseUrl('/images/catalog/customerServiceAvatar.jpg'),
  adminUserAvatar: withBaseUrl('/images/catalog/adminUserAvatar.jpg'),
  alexFarmerAvatar: withBaseUrl('/images/catalog/alexFarmerAvatar.jpg'),
  driverPartnerAvatar: withBaseUrl('/images/catalog/driverPartnerAvatar.jpg'),
  driverMarusAvatar: withBaseUrl('/images/catalog/driverMarusAvatar.jpg'),
  customerEleanorAvatar: withBaseUrl('/images/catalog/customerEleanorAvatar.jpg'),

  // Maps
  mapSanFrancisco: withBaseUrl('/images/catalog/mapSanFrancisco.jpg'),
  mapOrderTracking: withBaseUrl('/images/catalog/mapOrderTracking.jpg'),
  mapSmallThumb: withBaseUrl('/images/catalog/mapSmallThumb.jpg'),
  mapRouteMission: withBaseUrl('/images/catalog/mapRouteMission.jpg'),
  mapDriverRoute: withBaseUrl('/images/catalog/mapDriverRoute.jpg'),

  // Driver Crate items & Bespoke Editorial Assets
  crateVeg: withBaseUrl('/images/catalog/crateVeg.jpg'),
  breadHoney: withBaseUrl('/images/catalog/breadHoney.jpg'),
  fruitBowl: withBaseUrl('/images/catalog/fruitBowl.jpg'),
  crateGreenLeafy: withBaseUrl('/images/catalog/crateGreenLeafy.jpg'),
  crateCitrus: withBaseUrl('/images/catalog/crateCitrus.jpg'),
  orchardHarvestBanner: ORCHARD_HARVEST_BANNER_URL,
  rubyPomegranate: RUBY_POMEGRANATE_URL,
  exoticHamper: EXOTIC_HAMPER_URL,
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Alphonso Mangoes',
    nameTa: 'தேவ்காட் அல்போன்சா மாம்பழங்கள்',
    category: 'Mango',
    price: 450,
    unit: 'Dozen',
    unitTa: 'டஜன்',
    rating: 4.8,
    reviewsCount: 124,
    inStock: true,
    stockCount: 450,
    sku: 'FR-MNG-001',
    image: HOTLINKED_IMAGES.alphonsoMangoesMain,
    gallery: [
      HOTLINKED_IMAGES.alphonsoMangoesDetail,
      HOTLINKED_IMAGES.mangoSliceThumb,
      HOTLINKED_IMAGES.mangoBasketThumb,
      HOTLINKED_IMAGES.mangoBoxThumb
    ],
    tag: 'BEST SELLER',
    tagTa: 'அதிக விற்பனை',
    origin: 'Direct from Devgad',
    originTa: 'தேவ்காட்டிலிருந்து நேரடியாக',
    description: 'The King of Mangoes, world-renowned for its sunshine yellow skin and rich, fiberless pulp. Each mango is hand-picked at peak maturity to ensure an unparalleled buttery texture and aromatic sweetness.',
    descriptionTa: 'மாம்பழங்களின் அரசன்! அதன் தங்க மஞ்சள் தோல் மற்றும் நார் இல்லாத சுவையான சதைப்பற்றுக்காக உலகம் முழுவதும் புகழ்பெற்றது. உச்சக்கட்ட முதிர்ச்சியில் கையால் பறிக்கப்படுகிறது.',
    benefits: ['Rich in Vitamin A', 'Naturally Sweetened', 'Direct from Devgad'],
    benefitsTa: ['வைட்டமின் ஏ நிறைந்தது', 'இயற்கையான இனிப்பு', 'தேவ்காட்டிலிருந்து நேரடியாக']
  },
  {
    id: 'prod-2',
    name: 'Shimla Apples',
    nameTa: 'சிம்லா ஆப்பிள்கள்',
    category: 'Apple',
    price: 180,
    unit: 'kg',
    unitTa: 'கிலோ',
    rating: 4.7,
    reviewsCount: 98,
    inStock: true,
    stockCount: 220,
    sku: 'FR-APP-001',
    image: HOTLINKED_IMAGES.shimlaApplesMain,
    gallery: [HOTLINKED_IMAGES.shimlaApplesGrid, HOTLINKED_IMAGES.honeycrispApples],
    tag: 'Top Rated',
    tagTa: 'உயர் மதிப்பீடு',
    origin: 'Shimla Orchards',
    originTa: 'சிம்லா தோட்டங்கள்',
    description: 'Crisp, juicy red Shimla apples harvested directly from mountain orchards. Perfectly balanced tartness and natural sweetness in every bite.',
    descriptionTa: 'மலைத் தோட்டங்களிலிருந்து நேரடியாக அறுவடை செய்யப்பட்ட புதிய சிம்லா ஆப்பிள்கள். ஒவ்வொரு கடியிலும் சரியான இயற்கை இனிப்பு மற்றும் சாறு.',
    benefits: ['High Fiber', 'Antioxidant Rich', '100% Organic'],
    benefitsTa: ['அதிக நார்ச்சத்து', 'ஆன்டிஆக்ஸிடன்ட் நிறைந்தது', '100% இயற்கை']
  },
  {
    id: 'prod-3',
    name: 'Green Grapes',
    nameTa: 'பச்சை விதை இல்லாத திராட்சை',
    category: 'Grapes',
    price: 80,
    unit: '500g',
    unitTa: '500கி',
    rating: 4.6,
    reviewsCount: 65,
    inStock: true,
    stockCount: 180,
    sku: 'FR-GRP-002',
    image: HOTLINKED_IMAGES.greenGrapesMain,
    gallery: [HOTLINKED_IMAGES.greenGrapesGrid],
    origin: 'Nashik Vineyards',
    originTa: 'நாசிக் திராட்சைத் தோட்டங்கள்',
    description: 'Fresh, seedless green grapes with a delicate natural bloom and crisp crunch. Packed with refreshing hydration and clean flavor.',
    descriptionTa: 'விதை இல்லாத புதிய பச்சை திராட்சை. புத்துணர்ச்சியூட்டும் சுவை மற்றும் மிருதுவான கடி.',
    benefits: ['Seedless', 'Hydrating', 'Vine Fresh'],
    benefitsTa: ['விதை இல்லாதது', 'நீர்ச்சத்து நிறைந்தது', 'தோட்டத்திலிருந்து புதியது']
  },
  {
    id: 'prod-4',
    name: 'Citrus Mix',
    nameTa: 'சிட்ரஸ் பழங்கள் கலவை',
    category: 'Citrus',
    price: 120,
    unit: 'kg',
    unitTa: 'கிலோ',
    rating: 4.5,
    reviewsCount: 42,
    inStock: true,
    stockCount: 140,
    sku: 'FR-CTR-003',
    image: HOTLINKED_IMAGES.citrusMix,
    origin: 'Nagpur Groves',
    originTa: 'நாக்பூர் தோட்டங்கள்',
    description: 'An energetic blend of sun-drenched Valencia oranges, juicy limes, and tangy grapefruits rich in Vitamin C.',
    descriptionTa: 'வேலன்சியா ஆரஞ்சு, ஜூசி எலுமிச்சை மற்றும் வைட்டமின் சி நிறைந்த நறுமண பழங்களின் சக்திவாய்ந்த கலவை.',
    benefits: ['Immunity Booster', 'Vitamin C Loaded', 'Fresh Squeezable'],
    benefitsTa: ['நோய் எதிர்ப்பு சக்தி மேம்படுத்தி', 'வைட்டமின் சி நிறைந்தது', 'சாறு பிழிய ஏற்றது']
  },
  {
    id: 'prod-5',
    name: 'Black Grapes (Seedless)',
    nameTa: 'கருப்பு திராட்சை (விதை இல்லாதது)',
    category: 'Grapes',
    price: 140,
    unit: 'kg',
    unitTa: 'கிலோ',
    rating: 4.9,
    reviewsCount: 112,
    inStock: true,
    stockCount: 95,
    sku: 'FR-GRP-005',
    image: HOTLINKED_IMAGES.blackGrapes,
    tag: 'Top Rated',
    tagTa: 'உயர் மதிப்பீடு',
    origin: 'Nashik Vineyards',
    originTa: 'நாசிக் திராட்சைத் தோட்டங்கள்',
    description: 'Plump, dark purple seedless grapes with maximum sweetness and a natural dusting of bloom.',
    descriptionTa: 'அதிக இனிப்பு மற்றும் இயற்கை சுவை கொண்ட விதை இல்லாத இருண்ட ஊதா திராட்சை.',
    benefits: ['Super Sweet', 'Rich in Resveratrol', 'Organically Grown'],
    benefitsTa: ['மிகுந்த இனிப்பு', 'ரெஸ்வெராட்ரோல் நிறைந்தது', 'இயற்கையாக வளர்க்கப்பட்டது']
  },
  {
    id: 'prod-6',
    name: 'Mahabaleshwar Berries',
    nameTa: 'மகாபலேஸ்வர் பெர்ரிகள்',
    category: 'Berries',
    price: 210,
    unit: 'box',
    unitTa: 'பெட்டி',
    rating: 4.8,
    reviewsCount: 88,
    inStock: true,
    stockCount: 60,
    sku: 'FR-BER-006',
    image: HOTLINKED_IMAGES.mahabaleshwarBerries,
    tag: 'Seasonal Deal',
    tagTa: 'பருவகால சலுகை',
    origin: 'Mahabaleshwar Farms',
    originTa: 'மகாபலேஸ்வர் பண்ணைகள்',
    description: 'A succulent assortment of freshly picked red strawberries and mountain berries packed in sustainable boxes.',
    descriptionTa: 'புதிதாக பறிக்கப்பட்ட சிவப்பு ஸ்ட்ராபெர்ரிகள் மற்றும் மலை பெர்ரிகளின் சுவையான கலவை.',
    benefits: ['Hand Picked', 'Farm Fresh', 'Limited Stock'],
    benefitsTa: ['கையால் பறிக்கப்பட்டது', 'பண்ணை புதியது', 'வரம்பிற்குட்பட்ட இருப்பு']
  },
  {
    id: 'prod-7',
    name: 'Honeycrisp Apples',
    nameTa: 'ஹனிகிரிஸ்ப்ப் ஆப்பிள்கள்',
    category: 'Apple',
    price: 220,
    unit: 'kg',
    unitTa: 'கிலோ',
    rating: 4.7,
    reviewsCount: 54,
    inStock: true,
    stockCount: 310,
    sku: 'FR-APP-007',
    image: HOTLINKED_IMAGES.honeycrispApples,
    origin: 'Kashmir Valley',
    originTa: 'காஷ்மீர் பள்ளத்தாக்கு',
    description: 'Ultra-crisp Honeycrisp apples known for their snapping crunch and honeyed juice.',
    descriptionTa: 'தேன் போன்ற சாறு மற்றும் மொறுமொறுப்பான சுவை கொண்ட அல்ட்ரா-கிரிஸ்ப்ப் ஆப்பிள்கள்.',
    benefits: ['Super Crunchy', 'Sweet & Tart', 'Kid Favorite'],
    benefitsTa: ['அதி மொறுமொறுப்பு', 'இனிப்பு & புளிப்பு', 'குழந்தைகளுக்கு பிடித்தது']
  },
  {
    id: 'prod-8',
    name: 'Organic Baby Spinach',
    nameTa: 'இயற்கை கீரை (Baby Spinach)',
    category: 'Vegetables',
    price: 90,
    unit: 'bag',
    unitTa: 'பைகெட்',
    rating: 4.4,
    reviewsCount: 31,
    inStock: true,
    stockCount: 12,
    sku: 'VG-SPI-082',
    image: HOTLINKED_IMAGES.babySpinach,
    tag: 'Low Stock',
    tagTa: 'குறைந்த இருப்பு',
    origin: 'Local Hydroponic Farm',
    originTa: 'உள்ளூர் பண்ணை',
    description: 'Tender, washed hydroponic baby spinach leaves bursting with iron and clean green flavor.',
    descriptionTa: 'இரும்புச்சத்து மற்றும் சுத்தமான பசுமை சுவையுடன் கூடிய புதிய ஹைட்ரோபோனிக் குழந்தை பாலக்கீரை.',
    benefits: ['Iron Rich', 'Pre-washed', 'Chemical Free'],
    benefitsTa: ['இரும்புச்சத்து நிறைந்தது', 'கழுவப்பட்டது', 'ரசாயனமற்றது']
  },
  {
    id: 'prod-ruby-pomegranate',
    name: 'Ruby Bhagwa Pomegranates',
    nameTa: 'ரூபி பக்வா மாதுளை பழங்கள்',
    category: 'Exotic',
    price: 195,
    unit: 'kg',
    unitTa: 'கிலோ',
    rating: 4.9,
    reviewsCount: 74,
    inStock: true,
    stockCount: 85,
    sku: 'FR-POM-009',
    image: RUBY_POMEGRANATE_URL,
    gallery: [RUBY_POMEGRANATE_URL, HOTLINKED_IMAGES.orchardHarvestBanner],
    tag: 'Direct From Farm',
    tagTa: 'பண்ணையிலிருந்து நேரடியாக',
    origin: 'Solapur Dryland Orchards',
    originTa: 'சோலாப்பூர் தோட்டங்கள்',
    brixScore: '16.5° Brix',
    harvestWindow: 'Picked 5:30 AM',
    description: 'Deep crimson Solapur Bhagwa pomegranates packed with soft-seeded, jewel-like sweet arils. Hand-graded for high juice yield and rich antioxidant density.',
    descriptionTa: 'மென்மையான விதைகள் மற்றும் அதிக சாறு நிறைந்த சோலாப்பூர் ரூபி பக்வா மாதுளை பழங்கள்.',
    benefits: ['Rich in Iron & Antioxidants', 'Soft Edible Seeds', 'Zero Wax Coating'],
    benefitsTa: ['இரும்புச்சத்து நிறைந்தது', 'மென்மையான விதைகள்', 'மெழுகு பூச்சு இல்லாதது']
  },
  {
    id: 'prod-exotic-hamper',
    name: 'Curated Orchard Harvest Crate',
    nameTa: 'சிறப்பு பழத்தோட்ட பரிசுப் பெட்டி',
    category: 'Exotic',
    price: 580,
    unit: '2.5 kg Crate',
    unitTa: '2.5 கிலோ பெட்டி',
    rating: 4.9,
    reviewsCount: 52,
    inStock: true,
    stockCount: 34,
    sku: 'FR-HMP-010',
    image: EXOTIC_HAMPER_URL,
    gallery: [EXOTIC_HAMPER_URL, ORCHARD_HARVEST_BANNER_URL],
    tag: 'Premium Selection',
    tagTa: 'சிறப்பு தேர்வு',
    origin: 'Multi-Orchard Assortment',
    originTa: 'பல தோட்டங்களின் தேர்வு',
    brixScore: 'Peak Seasonal Mix',
    harvestWindow: 'Packed Dawn Today',
    description: 'An eco-friendly wooden crate featuring golden mangoes, dragon fruit, green kiwi, Mahabaleshwar strawberries, and crisp seedless grapes—ideal for family tables and gifting.',
    descriptionTa: 'மாம்பழம், டிராகன் பழம், கிவி, ஸ்ட்ராபெர்ரி மற்றும் பச்சை திராட்சை அடங்கிய சுற்றுச்சூழல் நட்பு மரப் பெட்டி.',
    benefits: ['Reusable Wooden Crate', '5 Exotic & Seasonal Varieties', 'Gift-Ready Natural Twine'],
    benefitsTa: ['மறுபயன்பாட்டு மரப் பெட்டி', '5 வகையான புதிய பழங்கள்', 'பரிசு வழங்க ஏற்றது']
  },
  {
    id: 'prod-special-fruit-salad',
    name: 'Special Fresh Fruit Salad Bowl (200g)',
    nameTa: 'சிறப்பு புதிய பழ சாலட் கிண்ணம் (200g)',
    category: 'Salads',
    price: 30,
    unit: '200g Bowl',
    unitTa: '200g கிண்ணம்',
    rating: 4.9,
    reviewsCount: 164,
    inStock: true,
    stockCount: 150,
    sku: 'SLD-FS-200',
    image: HOTLINKED_IMAGES.fruitBowl,
    gallery: [HOTLINKED_IMAGES.fruitBowl, HOTLINKED_IMAGES.bannerBerries],
    tag: 'BEST SELLER',
    tagTa: 'சிறப்பு சலுகை',
    origin: 'Daily Fresh Kitchen (Approx. 200g)',
    originTa: 'தினசரி புதிய சமையலறை (தோராயமாக 200g)',
    brixScore: 'Prepared 5:45 AM',
    harvestWindow: '6:00 AM – 8:30 AM Drop',
    description: 'Freshly diced morning fruit salad bowl (approx. 200g) featuring sweet apples, crisp pomegranates, ripe papaya, grapes & bananas. Available in 2 varieties: Pure Fruit Salad (₹30) or Deluxe with 5 Arabian dates & 5 California almonds (₹45). Subscribe for weekly (7 days) or monthly (30 days) daily delivery!',
    descriptionTa: 'தினமும் காலையில் நறுக்கப்பட்ட புதிய 200g பழ சாலட் கிண்ணம். ஆப்பிள், மாதுளை, பப்பாளி, திராட்சை மற்றும் வாழைப்பழம் உள்ளடக்கியது. 2 சிறப்பு தேர்வுகள்: வெறும் பழ சாலட் (₹30) அல்லது 5 பேரீச்சம்பழம் & 5 பாதாம் பருப்புகள் சேர்த்தது (₹45). வாராந்திர மற்றும் மாதாந்திர சந்தாக்கள் உண்டு!',
    benefits: [
      'Approx. 200g Fresh Cut Fruits',
      'Choice 1: Only Fruit Salad (₹30/day)',
      'Choice 2: Fruit Salad + 5 Dates & 5 Almonds (₹45/day)',
      'Weekly & Monthly Doorstep Subscriptions'
    ],
    benefitsTa: [
      'சுமார் 200g புதிய நறுக்கிய பழங்கள்',
      'தேர்வு 1: வெறும் பழ சாலட் (₹30/நாள்)',
      'தேர்வு 2: பழங்கள் + 5 பேரீச்சை & 5 பாதாம் (₹45/நாள்)',
      'வாராந்திர & மாதாந்திர வாசற்படி சந்தா'
    ],
    isFruitSaladSubscriptionProduct: true
  }
];

export const SAVED_ADDRESSES: SavedAddress[] = [
  {
    id: 'addr-1',
    type: 'Home',
    address: '123 Orchard Lane, Sunnyvale, CA 94087',
    isDefault: true
  },
  {
    id: 'addr-2',
    type: 'Work',
    address: 'Global Tech Hub, Bldg 4, Suite 200, San Francisco, CA 94105'
  }
];

export const MOCK_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    productId: 'prod-1',
    productName: 'Alphonso Mangoes',
    author: 'Tahani Al-Jamil',
    rating: 5,
    comment: 'The Alphonso mangoes were perfectly ripe. Packaging was eco-friendly and sturdy!',
    date: 'Oct 10, 2024',
    status: 'approved'
  },
  {
    id: 'rev-2',
    productId: 'prod-1',
    productName: 'Alphonso Mangoes',
    author: 'Chidi Anagonye',
    rating: 4,
    comment: 'Delivery was a bit late due to rain, but the fruit quality and fragrance is unmatched.',
    date: 'Oct 11, 2024',
    status: 'approved'
  },
  {
    id: 'rev-3',
    productId: 'prod-3',
    productName: 'Green Grapes',
    author: 'Eleanor Shellstrop',
    rating: 5,
    comment: 'Green grapes were super crunchy and sweet! Will definitely order weekly.',
    date: 'Oct 12, 2024',
    status: 'approved'
  }
];

export const INITIAL_ORDERS: OrderHistoryItem[] = [
  {
    id: 'ORD-8821',
    date: 'Oct 12',
    time: '09:45 AM',
    customerName: 'Eleanor Shellstrop',
    customerPhone: '+91 98765 43210',
    itemsCount: 3,
    totalAmount: 420.00,
    status: 'OUT FOR DELIVERY',
    address: '123 Market St, Apt 4B, San Francisco, CA 94103',
    paymentStatus: 'COD Pending',
    paymentMethod: 'Cash on Delivery',
    deliveryFee: 0,
    items: [
      {
        id: 'prod-1',
        name: 'Alphonso Mangoes',
        nameTa: 'அல்போன்சா மாம்பழம்',
        price: 180,
        quantity: 1,
        unit: 'kg',
        image: HOTLINKED_IMAGES.alphonsoMangoesMain,
        category: 'Mango'
      },
      {
        id: 'prod-2',
        name: 'Shimla Royal Delicious Apples',
        nameTa: 'சிம்லா ராயல் டெலிசியஸ் ஆப்பிள்',
        price: 160,
        quantity: 1,
        unit: 'kg',
        image: HOTLINKED_IMAGES.shimlaApplesMain,
        category: 'Apple'
      },
      {
        id: 'prod-4',
        name: 'Nagpur Sweet Oranges',
        nameTa: 'நாக்பூர் இனிப்பு ஆரஞ்சு',
        price: 80,
        quantity: 1,
        unit: 'kg',
        image: HOTLINKED_IMAGES.citrusMix,
        category: 'Citrus'
      }
    ]
  },
  {
    id: 'ORD-8822',
    date: 'Oct 12',
    time: '10:12 AM',
    customerName: 'Chidi Anagonye',
    customerPhone: '+91 99887 76655',
    itemsCount: 5,
    totalAmount: 730.00,
    status: 'DELIVERED',
    address: '742 Evergreen Ter, San Francisco, CA 94110',
    paymentStatus: 'Paid',
    paymentMethod: 'UPI / Online',
    deliveryFee: 0,
    items: [
      {
        id: 'prod-3',
        name: 'Crisp Green Seedless Grapes',
        nameTa: 'விதை இல்லாத பச்சை திராட்சை',
        price: 120,
        quantity: 2,
        unit: 'box',
        image: HOTLINKED_IMAGES.greenGrapesMain,
        category: 'Grapes'
      },
      {
        id: 'prod-5',
        name: 'Black Grapes (Seedless)',
        nameTa: 'கருப்பு திராட்சை (விதை இல்லாதது)',
        price: 140,
        quantity: 2,
        unit: 'kg',
        image: HOTLINKED_IMAGES.blackGrapes,
        category: 'Grapes'
      },
      {
        id: 'prod-6',
        name: 'Mahabaleshwar Berries',
        nameTa: 'மகாபலேஸ்வர் பெர்ரிகள்',
        price: 210,
        quantity: 1,
        unit: 'box',
        image: HOTLINKED_IMAGES.mahabaleshwarBerries,
        category: 'Berries'
      }
    ]
  },
  {
    id: 'ORD-8823',
    date: 'Oct 12',
    time: '10:30 AM',
    customerName: 'Tahani Al-Jamil',
    customerPhone: '+91 91234 56789',
    itemsCount: 12,
    totalAmount: 1960.00,
    status: 'PACKED',
    address: '1000 High Tower Rd, Beverly Hills, CA 90210',
    paymentStatus: 'Paid',
    paymentMethod: 'UPI / Online',
    deliveryFee: 0,
    items: [
      {
        id: 'prod-7',
        name: 'Honeycrisp Apples',
        nameTa: 'ஹனிகிரிஸ்ப்ப் ஆப்பிள்கள்',
        price: 220,
        quantity: 4,
        unit: 'kg',
        image: HOTLINKED_IMAGES.honeycrispApples,
        category: 'Apple'
      },
      {
        id: 'prod-1',
        name: 'Alphonso Mangoes',
        nameTa: 'அல்போன்சா மாம்பழம்',
        price: 180,
        quantity: 4,
        unit: 'kg',
        image: HOTLINKED_IMAGES.alphonsoMangoesMain,
        category: 'Mango'
      },
      {
        id: 'prod-8',
        name: 'Organic Baby Spinach',
        nameTa: 'இயற்கை கீரை (Baby Spinach)',
        price: 90,
        quantity: 4,
        unit: 'bag',
        image: HOTLINKED_IMAGES.babySpinach,
        category: 'Vegetables'
      }
    ]
  },
  {
    id: 'ORD-8824',
    date: 'Oct 12',
    time: '11:05 AM',
    customerName: 'Jason Mendoza',
    customerPhone: '+91 98760 12345',
    itemsCount: 1,
    totalAmount: 120.00,
    status: 'PROCESSING',
    address: '55 Jacksonville Way, San Francisco, CA 94107',
    paymentStatus: 'Paid',
    paymentMethod: 'Cash on Delivery',
    deliveryFee: 40,
    items: [
      {
        id: 'prod-4',
        name: 'Nagpur Sweet Oranges',
        nameTa: 'நாக்பூர் இனிப்பு ஆரஞ்சு',
        price: 80,
        quantity: 1,
        unit: 'kg',
        image: HOTLINKED_IMAGES.citrusMix,
        category: 'Citrus'
      }
    ]
  },
  {
    id: 'ORD-2638',
    date: 'Aug 14',
    time: '09:32 AM',
    customerName: 'Alex Sengunthar',
    customerPhone: '+91 98765 43210',
    itemsCount: 1,
    totalAmount: 250.00,
    status: 'OUT FOR DELIVERY',
    address: 'erode sengunthar, anna nagar, perundurai 636001',
    paymentStatus: 'COD Pending',
    paymentMethod: 'Cash on Delivery',
    deliveryFee: 40,
    items: [
      {
        id: 'prod-6',
        name: 'Mahabaleshwar Berries',
        nameTa: 'மகாபலேஸ்வர் பெர்ரிகள்',
        price: 210,
        quantity: 1,
        unit: 'box',
        image: HOTLINKED_IMAGES.mahabaleshwarBerries,
        category: 'Berries'
      }
    ]
  },
  {
    id: 'ORD-5252',
    date: 'Aug 14',
    time: '09:28 AM',
    customerName: 'Alex Sengunthar',
    customerPhone: '+91 98765 43210',
    itemsCount: 3,
    totalAmount: 840.00,
    status: 'OUT FOR DELIVERY',
    address: 'erode sengunthar, anna nagar, perundurai 636001',
    paymentStatus: 'Paid',
    paymentMethod: 'UPI / Online',
    deliveryFee: 0,
    items: [
      {
        id: 'prod-1',
        name: 'Alphonso Mangoes',
        nameTa: 'அல்போன்சா மாம்பழம்',
        price: 180,
        quantity: 2,
        unit: 'kg',
        image: HOTLINKED_IMAGES.alphonsoMangoesMain,
        category: 'Mango'
      },
      {
        id: 'prod-2',
        name: 'Shimla Royal Delicious Apples',
        nameTa: 'சிம்லா ராயல் டெலிசியஸ் ஆப்பிள்',
        price: 160,
        quantity: 2,
        unit: 'kg',
        image: HOTLINKED_IMAGES.shimlaApplesMain,
        category: 'Apple'
      },
      {
        id: 'prod-4',
        name: 'Nagpur Sweet Oranges',
        nameTa: 'நாக்பூர் இனிப்பு ஆரஞ்சு',
        price: 80,
        quantity: 2,
        unit: 'kg',
        image: HOTLINKED_IMAGES.citrusMix,
        category: 'Citrus'
      }
    ]
  },
  {
    id: 'ORD-9243',
    date: 'Aug 11',
    time: '03:28 PM',
    customerName: 'Alex Farmer',
    customerPhone: '+91 98765 43210',
    itemsCount: 2,
    totalAmount: 900.00,
    status: 'OUT FOR DELIVERY',
    address: '123 Orchard Lane, Sunnyvale, CA 94087',
    paymentStatus: 'Paid',
    paymentMethod: 'UPI / Online',
    deliveryFee: 0,
    items: [
      {
        id: 'prod-1',
        name: 'Alphonso Mangoes',
        nameTa: 'அல்போன்சா மாம்பழம்',
        price: 180,
        quantity: 3,
        unit: 'kg',
        image: HOTLINKED_IMAGES.alphonsoMangoesMain,
        category: 'Mango'
      },
      {
        id: 'prod-2',
        name: 'Shimla Royal Delicious Apples',
        nameTa: 'சிம்லா ராயல் டெலிசியஸ் ஆப்பிள்',
        price: 180,
        quantity: 2,
        unit: 'kg',
        image: HOTLINKED_IMAGES.shimlaApplesMain,
        category: 'Apple'
      }
    ]
  },
  {
    id: 'ORD-6398',
    date: 'Aug 10',
    time: '01:02 PM',
    customerName: 'Alex Sengunthar',
    customerPhone: '+91 98765 43210',
    itemsCount: 3,
    totalAmount: 710.00,
    status: 'OUT FOR DELIVERY',
    address: 'erode sengunthar, anna nagar, perundurai 636001',
    paymentStatus: 'Paid',
    paymentMethod: 'UPI / Online',
    deliveryFee: 0,
    items: [
      {
        id: 'prod-6',
        name: 'Mahabaleshwar Berries',
        nameTa: 'மகாபலேஸ்வர் பெர்ரிகள்',
        price: 210,
        quantity: 3,
        unit: 'box',
        image: HOTLINKED_IMAGES.mahabaleshwarBerries,
        category: 'Berries'
      },
      {
        id: 'prod-4',
        name: 'Nagpur Sweet Oranges',
        nameTa: 'நாக்பூர் இனிப்பு ஆரஞ்சு',
        price: 80,
        quantity: 1,
        unit: 'kg',
        image: HOTLINKED_IMAGES.citrusMix,
        category: 'Citrus'
      }
    ]
  },
  {
    id: 'ORD-5817',
    date: 'Aug 9',
    time: '12:42 PM',
    customerName: 'Alex Farmer',
    customerPhone: '+91 98765 43210',
    itemsCount: 3,
    totalAmount: 710.00,
    status: 'OUT FOR DELIVERY',
    address: '123 Orchard Lane, Sunnyvale, CA 94087',
    paymentStatus: 'Paid',
    paymentMethod: 'UPI / Online',
    deliveryFee: 0,
    items: [
      {
        id: 'prod-2',
        name: 'Shimla Royal Delicious Apples',
        nameTa: 'சிம்லா ராயல் டெலிசியஸ் ஆப்பிள்',
        price: 160,
        quantity: 3,
        unit: 'kg',
        image: HOTLINKED_IMAGES.shimlaApplesMain,
        category: 'Apple'
      },
      {
        id: 'prod-6',
        name: 'Mahabaleshwar Berries',
        nameTa: 'மகாபலேஸ்வர் பெர்ரிகள்',
        price: 210,
        quantity: 1,
        unit: 'box',
        image: HOTLINKED_IMAGES.mahabaleshwarBerries,
        category: 'Berries'
      },
      {
        id: 'prod-4',
        name: 'Nagpur Sweet Oranges',
        nameTa: 'நாக்பூர் இனிப்பு ஆரஞ்சு',
        price: 20,
        quantity: 1,
        unit: 'kg',
        image: HOTLINKED_IMAGES.citrusMix,
        category: 'Citrus'
      }
    ]
  }
];

export const MOCK_DRIVER_ASSIGNMENTS: DriverAssignment[] = [
  {
    id: 'DM-9942',
    customerName: 'Sarah Jenkins',
    distanceKm: 2.4,
    estimatedMinutes: 15,
    earningsPotential: 18.50,
    isExpress: true,
    image: HOTLINKED_IMAGES.crateVeg,
    status: 'pending'
  },
  {
    id: 'DM-8821',
    customerName: 'Michael Chen',
    distanceKm: 4.1,
    estimatedMinutes: 28,
    earningsPotential: 24.20,
    image: HOTLINKED_IMAGES.breadHoney,
    status: 'pending'
  },
  {
    id: 'DM-7704',
    customerName: 'Lisa Rodriguez',
    distanceKm: 1.2,
    estimatedMinutes: 9,
    earningsPotential: 12.00,
    image: HOTLINKED_IMAGES.fruitBowl,
    status: 'pending'
  }
];

export const INITIAL_DELIVERY_PARTNERS: DeliveryPartner[] = [
  {
    id: 'DRV-101',
    name: 'Ramesh Kumar',
    loginId: 'driver101@example.com',
    mobile: '+91 98765 11111',
    vehicleType: 'EV Cargo Scooter',
    hub: 'Salem, TN',
    status: 'active',
    joinedDate: 'Jan 15, 2025',
    totalDeliveries: 342,
    rating: 4.9
  },
  {
    id: 'DRV-102',
    name: 'Priya Sharma',
    loginId: 'driver102@example.com',
    mobile: '+91 98765 22222',
    vehicleType: 'Three Wheeler Van',
    hub: 'San Francisco, CA',
    status: 'active',
    joinedDate: 'Feb 01, 2025',
    totalDeliveries: 218,
    rating: 4.8
  },
  {
    id: 'DRV-103',
    name: 'Suresh Patel',
    loginId: 'driver103@example.com',
    mobile: '+91 98765 33333',
    vehicleType: 'E-Bike Delivery Box',
    hub: 'Mumbai, MH',
    status: 'active',
    joinedDate: 'Mar 10, 2025',
    totalDeliveries: 185,
    rating: 4.9
  }
];

export const DAILY_SALES_REPORT: SalesReportData[] = [
  { period: 'daily', label: 'Mon', salesVolume: 120, revenue: 14500, ordersCount: 38 },
  { period: 'daily', label: 'Tue', salesVolume: 165, revenue: 19800, ordersCount: 52 },
  { period: 'daily', label: 'Wed', salesVolume: 210, revenue: 24200, ordersCount: 65 },
  { period: 'daily', label: 'Thu', salesVolume: 140, revenue: 16900, ordersCount: 42 },
  { period: 'daily', label: 'Fri', salesVolume: 280, revenue: 32500, ordersCount: 88 },
  { period: 'daily', label: 'Sat', salesVolume: 340, revenue: 41200, ordersCount: 110 },
  { period: 'daily', label: 'Sun', salesVolume: 290, revenue: 35800, ordersCount: 94 }
];

export const MONTHLY_SALES_REPORT: SalesReportData[] = [
  { period: 'monthly', label: 'Jan', salesVolume: 3200, revenue: 384000, ordersCount: 980 },
  { period: 'monthly', label: 'Feb', salesVolume: 3500, revenue: 420000, ordersCount: 1050 },
  { period: 'monthly', label: 'Mar', salesVolume: 4100, revenue: 492000, ordersCount: 1230 },
  { period: 'monthly', label: 'Apr', salesVolume: 4800, revenue: 576000, ordersCount: 1420 },
  { period: 'monthly', label: 'May', salesVolume: 5600, revenue: 672000, ordersCount: 1680 },
  { period: 'monthly', label: 'Jun', salesVolume: 6200, revenue: 744000, ordersCount: 1850 },
  { period: 'monthly', label: 'Jul', salesVolume: 5900, revenue: 708000, ordersCount: 1760 },
  { period: 'monthly', label: 'Aug', salesVolume: 6400, revenue: 768000, ordersCount: 1910 },
  { period: 'monthly', label: 'Sep', salesVolume: 5800, revenue: 696000, ordersCount: 1710 },
  { period: 'monthly', label: 'Oct', salesVolume: 6100, revenue: 732000, ordersCount: 1820 },
  { period: 'monthly', label: 'Nov', salesVolume: 6900, revenue: 828000, ordersCount: 2050 },
  { period: 'monthly', label: 'Dec', salesVolume: 7800, revenue: 936000, ordersCount: 2310 }
];

export const YEARLY_SALES_REPORT: SalesReportData[] = [
  { period: 'yearly', label: '2022', salesVolume: 28000, revenue: 3360000, ordersCount: 8400 },
  { period: 'yearly', label: '2023', salesVolume: 42000, revenue: 5040000, ordersCount: 12600 },
  { period: 'yearly', label: '2024', salesVolume: 58000, revenue: 6960000, ordersCount: 17400 },
  { period: 'yearly', label: '2025', salesVolume: 74300, revenue: 8916000, ordersCount: 22100 }
];

export const INITIAL_SALAD_SUBSCRIPTIONS: SaladSubscription[] = [
  {
    id: 'SUB-701',
    customerName: 'Eleanor Shellstrop',
    customerPhone: '+91 98451 22334',
    customerAddress: '42 Jasmine Nagar, Near Perundurai Bus Stand, Perundurai, TN',
    customerLocationLink: 'https://maps.google.com/?q=11.2742,77.5828',
    variety: 'fruits_only',
    varietyLabel: 'Only Fruit Salad (200g)',
    varietyLabelTa: 'வெறும் பழ சாலட் (200g)',
    plan: 'weekly',
    planLabel: 'Weekly (7 Days)',
    weightGrams: 200,
    pricePerDay: 30,
    totalAmount: 210,
    startDate: '2026-08-10',
    endDate: '2026-08-16',
    totalDays: 7,
    deliveredDays: 4,
    remainingDays: 3,
    status: 'active',
    isDeliveredToday: true,
    deliveryHistory: [
      { date: '2026-08-10', isDelivered: true, deliveredAt: '08:15 AM', deliveredBy: 'Ramesh Kumar (DRV-101)' },
      { date: '2026-08-11', isDelivered: true, deliveredAt: '08:20 AM', deliveredBy: 'Ramesh Kumar (DRV-101)' },
      { date: '2026-08-12', isDelivered: true, deliveredAt: '08:10 AM', deliveredBy: 'Ramesh Kumar (DRV-101)' },
      { date: '2026-08-13', isDelivered: true, deliveredAt: '08:05 AM', deliveredBy: 'Ramesh Kumar (DRV-101)' }
    ]
  },
  {
    id: 'SUB-702',
    customerName: 'Sarah Jenkins',
    customerPhone: '+91 97890 44556',
    customerAddress: '15 Gandhi Road, Fairlands, Salem, TN 636016',
    customerLocationLink: 'https://maps.google.com/?q=11.6643,78.1460',
    variety: 'fruits_dates_almonds',
    varietyLabel: 'Fruit Salad + 5 Dates & 5 Almonds (200g)',
    varietyLabelTa: 'பழங்கள் + 5 பேரீச்சை & 5 பாதாம் (200g)',
    plan: 'monthly',
    planLabel: 'Monthly (30 Days)',
    weightGrams: 200,
    pricePerDay: 45,
    totalAmount: 1350,
    startDate: '2026-08-01',
    endDate: '2026-08-30',
    totalDays: 30,
    deliveredDays: 12,
    remainingDays: 18,
    status: 'active',
    isDeliveredToday: false,
    deliveryHistory: [
      { date: '2026-08-10', isDelivered: true, deliveredAt: '07:45 AM', deliveredBy: 'Ramesh Kumar (DRV-101)' },
      { date: '2026-08-11', isDelivered: true, deliveredAt: '07:50 AM', deliveredBy: 'Ramesh Kumar (DRV-101)' },
      { date: '2026-08-12', isDelivered: true, deliveredAt: '08:00 AM', deliveredBy: 'Ramesh Kumar (DRV-101)' }
    ]
  },
  {
    id: 'SUB-703',
    customerName: 'Michael Chen',
    customerPhone: '+91 94432 88990',
    customerAddress: '78 College Road, Erode Bypass, Perundurai, TN',
    customerLocationLink: 'https://maps.google.com/?q=11.2790,77.5850',
    variety: 'fruits_only',
    varietyLabel: 'Only Fruit Salad (200g)',
    varietyLabelTa: 'வெறும் பழ சாலட் (200g)',
    plan: 'monthly',
    planLabel: 'Monthly (30 Days)',
    weightGrams: 200,
    pricePerDay: 30,
    totalAmount: 900,
    startDate: '2026-08-05',
    endDate: '2026-09-04',
    totalDays: 30,
    deliveredDays: 9,
    remainingDays: 21,
    status: 'active',
    isDeliveredToday: true,
    deliveryHistory: [
      { date: '2026-08-11', isDelivered: true, deliveredAt: '08:30 AM', deliveredBy: 'Ramesh Kumar (DRV-101)' },
      { date: '2026-08-12', isDelivered: true, deliveredAt: '08:25 AM', deliveredBy: 'Ramesh Kumar (DRV-101)' },
      { date: '2026-08-13', isDelivered: true, deliveredAt: '08:15 AM', deliveredBy: 'Ramesh Kumar (DRV-101)' }
    ]
  },
  {
    id: 'SUB-704',
    customerName: 'Lisa Rodriguez',
    customerPhone: '+91 99940 12345',
    customerAddress: '31 Anna Avenue, Alagapuram, Salem, TN',
    customerLocationLink: 'https://maps.google.com/?q=11.6700,78.1400',
    variety: 'fruits_dates_almonds',
    varietyLabel: 'Fruit Salad + 5 Dates & 5 Almonds (200g)',
    varietyLabelTa: 'பழங்கள் + 5 பேரீச்சை & 5 பாதாம் (200g)',
    plan: 'weekly',
    planLabel: 'Weekly (7 Days)',
    weightGrams: 200,
    pricePerDay: 45,
    totalAmount: 315,
    startDate: '2026-08-12',
    endDate: '2026-08-18',
    totalDays: 7,
    deliveredDays: 2,
    remainingDays: 5,
    status: 'active',
    isDeliveredToday: false,
    deliveryHistory: [
      { date: '2026-08-12', isDelivered: true, deliveredAt: '08:40 AM', deliveredBy: 'Suresh Patel (DRV-103)' }
    ]
  },
  {
    id: 'SUB-705',
    customerName: 'Alex Farmer',
    customerPhone: '+91 98765 43210',
    customerAddress: '123 Orchard Lane, Perundurai, TN',
    customerLocationLink: 'https://maps.google.com/?q=11.2750,77.5830',
    variety: 'fruits_dates_almonds',
    varietyLabel: 'Fruit Salad + 5 Dates & 5 Almonds (200g)',
    varietyLabelTa: 'பழங்கள் + 5 பேரீச்சை & 5 பாதாம் (200g)',
    plan: 'weekly',
    planLabel: 'Weekly (7 Days)',
    weightGrams: 200,
    pricePerDay: 45,
    totalAmount: 315,
    startDate: '2026-08-11',
    endDate: '2026-08-17',
    totalDays: 7,
    deliveredDays: 3,
    remainingDays: 4,
    status: 'active',
    isDeliveredToday: true,
    deliveryHistory: [
      { date: '2026-08-11', isDelivered: true, deliveredAt: '08:00 AM', deliveredBy: 'Ramesh Kumar (DRV-101)' },
      { date: '2026-08-12', isDelivered: true, deliveredAt: '08:05 AM', deliveredBy: 'Ramesh Kumar (DRV-101)' },
      { date: '2026-08-13', isDelivered: true, deliveredAt: '07:55 AM', deliveredBy: 'Ramesh Kumar (DRV-101)' }
    ]
  }
];

