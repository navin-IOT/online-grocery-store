-- FrutGo Supabase Seed Data (Catalog & Master Configuration ONLY)
-- Run this AFTER /supabase/schema.sql in the Supabase SQL Editor.
-- Contains ONLY: public.products, public.hubs, and public.store_config.
-- Intentionally excludes all customer profiles, saved addresses, orders, subscriptions, and driver accounts.

begin;

-- 1. Products Catalog (11 items)
insert into public.products (
  id, name, name_ta, category, price, unit, unit_ta, rating, reviews_count,
  in_stock, stock_count, sku, image, gallery, tag, tag_ta,
  description, description_ta, origin, origin_ta, benefits, benefits_ta,
  brix_score, harvest_window, is_inactive, is_fruit_salad_subscription_product
) values
  ('prod-1', 'Alphonso Mangoes', 'தேவ்காட் அல்போன்சா மாம்பழங்கள்', 'Mango', 450, 'Dozen', 'டஜன்', 4.8, 124, true, 450, 'FR-MNG-001', '/images/catalog/bannerMango.jpg', '["/images/catalog/alphonsoMangoesDetail.jpg","/images/catalog/mangoSliceThumb.jpg","/images/catalog/mangoBasketThumb.jpg","/images/catalog/mangoBoxThumb.jpg"]'::jsonb, 'BEST SELLER', 'அதிக விற்பனை', 'The King of Mangoes, world-renowned for its sunshine yellow skin and rich, fiberless pulp. Each mango is hand-picked at peak maturity to ensure an unparalleled buttery texture and aromatic sweetness.', 'மாம்பழங்களின் அரசன்! அதன் தங்க மஞ்சள் தோல் மற்றும் நார் இல்லாத சுவையான சதைப்பற்றுக்காக உலகம் முழுவதும் புகழ்பெற்றது. உச்சக்கட்ட முதிர்ச்சியில் கையால் பறிக்கப்படுகிறது.', 'Direct from Devgad', 'தேவ்காட்டிலிருந்து நேரடியாக', '["Rich in Vitamin A","Naturally Sweetened","Direct from Devgad"]'::jsonb, '["வைட்டமின் ஏ நிறைந்தது","இயற்கையான இனிப்பு","தேவ்காட்டிலிருந்து நேரடியாக"]'::jsonb, NULL, NULL, false, false),
  ('prod-2', 'Shimla Apples', 'சிம்லா ஆப்பிள்கள்', 'Apple', 180, 'kg', 'கிலோ', 4.7, 98, true, 220, 'FR-APP-001', '/images/catalog/shimlaApplesMain.jpg', '["/images/catalog/shimlaApplesGrid.jpg","/images/catalog/shimlaApplesGrid.jpg"]'::jsonb, 'Top Rated', 'உயர் மதிப்பீடு', 'Crisp, juicy red Shimla apples harvested directly from mountain orchards. Perfectly balanced tartness and natural sweetness in every bite.', 'மலைத் தோட்டங்களிலிருந்து நேரடியாக அறுவடை செய்யப்பட்ட புதிய சிம்லா ஆப்பிள்கள். ஒவ்வொரு கடியிலும் சரியான இயற்கை இனிப்பு மற்றும் சாறு.', 'Shimla Orchards', 'சிம்லா தோட்டங்கள்', '["High Fiber","Antioxidant Rich","100% Organic"]'::jsonb, '["அதிக நார்ச்சத்து","ஆன்டிஆக்ஸிடன்ட் நிறைந்தது","100% இயற்கை"]'::jsonb, NULL, NULL, false, false),
  ('prod-3', 'Green Grapes', 'பச்சை விதை இல்லாத திராட்சை', 'Grapes', 80, '500g', '500கி', 4.6, 65, true, 180, 'FR-GRP-002', '/images/catalog/greenGrapesMain.jpg', '["/images/catalog/greenGrapesGrid.jpg"]'::jsonb, NULL, NULL, 'Fresh, seedless green grapes with a delicate natural bloom and crisp crunch. Packed with refreshing hydration and clean flavor.', 'விதை இல்லாத புதிய பச்சை திராட்சை. புத்துணர்ச்சியூட்டும் சுவை மற்றும் மிருதுவான கடி.', 'Nashik Vineyards', 'நாசிக் திராட்சைத் தோட்டங்கள்', '["Seedless","Hydrating","Vine Fresh"]'::jsonb, '["விதை இல்லாதது","நீர்ச்சத்து நிறைந்தது","தோட்டத்திலிருந்து புதியது"]'::jsonb, NULL, NULL, false, false),
  ('prod-4', 'Citrus Mix', 'சிட்ரஸ் பழங்கள் கலவை', 'Citrus', 120, 'kg', 'கிலோ', 4.5, 42, true, 140, 'FR-CTR-003', '/images/catalog/citrusMix.jpg', '[]'::jsonb, NULL, NULL, 'An energetic blend of sun-drenched Valencia oranges, juicy limes, and tangy grapefruits rich in Vitamin C.', 'வேலன்சியா ஆரஞ்சு, ஜூசி எலுமிச்சை மற்றும் வைட்டமின் சி நிறைந்த நறுமண பழங்களின் சக்திவாய்ந்த கலவை.', 'Nagpur Groves', 'நாக்பூர் தோட்டங்கள்', '["Immunity Booster","Vitamin C Loaded","Fresh Squeezable"]'::jsonb, '["நோய் எதிர்ப்பு சக்தி மேம்படுத்தி","வைட்டமின் சி நிறைந்தது","சாறு பிழிய ஏற்றது"]'::jsonb, NULL, NULL, false, false),
  ('prod-5', 'Black Grapes (Seedless)', 'கருப்பு திராட்சை (விதை இல்லாதது)', 'Grapes', 140, 'kg', 'கிலோ', 4.9, 112, true, 95, 'FR-GRP-005', '/images/catalog/blackGrapes.jpg', '[]'::jsonb, 'Top Rated', 'உயர் மதிப்பீடு', 'Plump, dark purple seedless grapes with maximum sweetness and a natural dusting of bloom.', 'அதிக இனிப்பு மற்றும் இயற்கை சுவை கொண்ட விதை இல்லாத இருண்ட ஊதா திராட்சை.', 'Nashik Vineyards', 'நாசிக் திராட்சைத் தோட்டங்கள்', '["Super Sweet","Rich in Resveratrol","Organically Grown"]'::jsonb, '["மிகுந்த இனிப்பு","ரெஸ்வெராட்ரோல் நிறைந்தது","இயற்கையாக வளர்க்கப்பட்டது"]'::jsonb, NULL, NULL, false, false),
  ('prod-6', 'Mahabaleshwar Berries', 'மகாபலேஸ்வர் பெர்ரிகள்', 'Berries', 210, 'box', 'பெட்டி', 4.8, 88, true, 60, 'FR-BER-006', '/images/catalog/mahabaleshwarBerries.jpg', '[]'::jsonb, 'Seasonal Deal', 'பருவகால சலுகை', 'A succulent assortment of freshly picked red strawberries and mountain berries packed in sustainable boxes.', 'புதிதாக பறிக்கப்பட்ட சிவப்பு ஸ்ட்ராபெர்ரிகள் மற்றும் மலை பெர்ரிகளின் சுவையான கலவை.', 'Mahabaleshwar Farms', 'மகாபலேஸ்வர் பண்ணைகள்', '["Hand Picked","Farm Fresh","Limited Stock"]'::jsonb, '["கையால் பறிக்கப்பட்டது","பண்ணை புதியது","வரம்பிற்குட்பட்ட இருப்பு"]'::jsonb, NULL, NULL, false, false),
  ('prod-7', 'Honeycrisp Apples', 'ஹனிகிரிஸ்ப்ப் ஆப்பிள்கள்', 'Apple', 220, 'kg', 'கிலோ', 4.7, 54, true, 310, 'FR-APP-007', '/images/catalog/shimlaApplesGrid.jpg', '[]'::jsonb, NULL, NULL, 'Ultra-crisp Honeycrisp apples known for their snapping crunch and honeyed juice.', 'தேன் போன்ற சாறு மற்றும் மொறுமொறுப்பான சுவை கொண்ட அல்ட்ரா-கிரிஸ்ப்ப் ஆப்பிள்கள்.', 'Kashmir Valley', 'காஷ்மீர் பள்ளத்தாக்கு', '["Super Crunchy","Sweet & Tart","Kid Favorite"]'::jsonb, '["அதி மொறுமொறுப்பு","இனிப்பு & புளிப்பு","குழந்தைகளுக்கு பிடித்தது"]'::jsonb, NULL, NULL, false, false),
  ('prod-8', 'Organic Baby Spinach', 'இயற்கை கீரை (Baby Spinach)', 'Vegetables', 90, 'bag', 'பைகெட்', 4.4, 31, true, 12, 'VG-SPI-082', '/images/catalog/babySpinach.jpg', '[]'::jsonb, 'Low Stock', 'குறைந்த இருப்பு', 'Tender, washed hydroponic baby spinach leaves bursting with iron and clean green flavor.', 'இரும்புச்சத்து மற்றும் சுத்தமான பசுமை சுவையுடன் கூடிய புதிய ஹைட்ரோபோனிக் குழந்தை பாலக்கீரை.', 'Local Hydroponic Farm', 'உள்ளூர் பண்ணை', '["Iron Rich","Pre-washed","Chemical Free"]'::jsonb, '["இரும்புச்சத்து நிறைந்தது","கழுவப்பட்டது","ரசாயனமற்றது"]'::jsonb, NULL, NULL, false, false),
  ('prod-ruby-pomegranate', 'Ruby Bhagwa Pomegranates', 'ரூபி பக்வா மாதுளை பழங்கள்', 'Exotic', 195, 'kg', 'கிலோ', 4.9, 74, true, 85, 'FR-POM-009', '/images/store/ruby_pomegranate_crate_1797581596605.jpg', '["/images/store/ruby_pomegranate_crate_1797581596605.jpg","/images/store/orchard_harvest_banner_1797581595879.jpg"]'::jsonb, 'Direct From Farm', 'பண்ணையிலிருந்து நேரடியாக', 'Deep crimson Solapur Bhagwa pomegranates packed with soft-seeded, jewel-like sweet arils. Hand-graded for high juice yield and rich antioxidant density.', 'மென்மையான விதைகள் மற்றும் அதிக சாறு நிறைந்த சோலாப்பூர் ரூபி பக்வா மாதுளை பழங்கள்.', 'Solapur Dryland Orchards', 'சோலாப்பூர் தோட்டங்கள்', '["Rich in Iron & Antioxidants","Soft Edible Seeds","Zero Wax Coating"]'::jsonb, '["இரும்புச்சத்து நிறைந்தது","மென்மையான விதைகள்","மெழுகு பூச்சு இல்லாதது"]'::jsonb, '16.5° Brix', 'Picked 5:30 AM', false, false),
  ('prod-exotic-hamper', 'Curated Orchard Harvest Crate', 'சிறப்பு பழத்தோட்ட பரிசுப் பெட்டி', 'Exotic', 580, '2.5 kg Crate', '2.5 கிலோ பெட்டி', 4.9, 52, true, 34, 'FR-HMP-010', '/images/store/exotic_fruit_hamper_1797581597430.jpg', '["/images/store/exotic_fruit_hamper_1797581597430.jpg","/images/store/orchard_harvest_banner_1797581595879.jpg"]'::jsonb, 'Premium Selection', 'சிறப்பு தேர்வு', 'An eco-friendly wooden crate featuring golden mangoes, dragon fruit, green kiwi, Mahabaleshwar strawberries, and crisp seedless grapes—ideal for family tables and gifting.', 'மாம்பழம், டிராகன் பழம், கிவி, ஸ்ட்ராபெர்ரி மற்றும் பச்சை திராட்சை அடங்கிய சுற்றுச்சூழல் நட்பு மரப் பெட்டி.', 'Multi-Orchard Assortment', 'பல தோட்டங்களின் தேர்வு', '["Reusable Wooden Crate","5 Exotic & Seasonal Varieties","Gift-Ready Natural Twine"]'::jsonb, '["மறுபயன்பாட்டு மரப் பெட்டி","5 வகையான புதிய பழங்கள்","பரிசு வழங்க ஏற்றது"]'::jsonb, 'Peak Seasonal Mix', 'Packed Dawn Today', false, false),
  ('prod-special-fruit-salad', 'Special Fresh Fruit Salad Bowl (200g)', 'சிறப்பு புதிய பழ சாலட் கிண்ணம் (200g)', 'Salads', 30, '200g Bowl', '200g கிண்ணம்', 4.9, 164, true, 150, 'SLD-FS-200', '/images/catalog/fruitBowl.jpg', '["/images/catalog/fruitBowl.jpg","/images/catalog/bannerBerries.jpg"]'::jsonb, 'BEST SELLER', 'சிறப்பு சலுகை', 'Freshly diced morning fruit salad bowl (approx. 200g) featuring sweet apples, crisp pomegranates, ripe papaya, grapes & bananas. Available in 2 varieties: Pure Fruit Salad (₹30) or Deluxe with 5 Arabian dates & 5 California almonds (₹45). Subscribe for weekly (7 days) or monthly (30 days) daily delivery!', 'தினமும் காலையில் நறுக்கப்பட்ட புதிய 200g பழ சாலட் கிண்ணம். ஆப்பிள், மாதுளை, பப்பாளி, திராட்சை மற்றும் வாழைப்பழம் உள்ளடக்கியது. 2 சிறப்பு தேர்வுகள்: வெறும் பழ சாலட் (₹30) அல்லது 5 பேரீச்சம்பழம் & 5 பாதாம் பருப்புகள் சேர்த்தது (₹45). வாராந்திர மற்றும் மாதாந்திர சந்தாக்கள் உண்டு!', 'Daily Fresh Kitchen (Approx. 200g)', 'தினசரி புதிய சமையலறை (தோராயமாக 200g)', '["Approx. 200g Fresh Cut Fruits","Choice 1: Only Fruit Salad (₹30/day)","Choice 2: Fruit Salad + 5 Dates & 5 Almonds (₹45/day)","Weekly & Monthly Doorstep Subscriptions"]'::jsonb, '["சுமார் 200g புதிய நறுக்கிய பழங்கள்","தேர்வு 1: வெறும் பழ சாலட் (₹30/நாள்)","தேர்வு 2: பழங்கள் + 5 பேரீச்சை & 5 பாதாம் (₹45/நாள்)","வாராந்திர & மாதாந்திர வாசற்படி சந்தா"]'::jsonb, 'Prepared 5:45 AM', '6:00 AM – 8:30 AM Drop', false, true)
on conflict (id) do nothing;

-- 2. Delivery Hubs (6 hubs)
insert into public.hubs (name, kml_filename, kml_point_count, is_active) values
  ('perundurai, TN', 'perundurai_6km.kml', 100, true),
  ('Salem, TN', NULL, NULL, true),
  ('Chennai, TN', NULL, NULL, true),
  ('Coimbatore, TN', NULL, NULL, true),
  ('Bengaluru, KA', NULL, NULL, true),
  ('Hyderabad, TS', NULL, NULL, true)
on conflict (name) do nothing;

-- 3. Storefront Master Configuration
insert into public.store_config (id, config, updated_at) values (
  'default',
  '{
  "brand": {
    "name": "FrutGo",
    "tagline": "FRESH & VIBRANT",
    "logoImage": "/images/store/frutgo_app_logo_1786091530331.jpg"
  },
  "splash": {
    "backgroundImage": "/images/store/frutgo_mango_harvest_1797494613471.jpg",
    "logoImage": "/images/store/frutgo_app_logo_1786091530331.jpg",
    "headlinePrefix": "Orchard Fresh,",
    "headlineHighlight": "Delivered at Dawn.",
    "subtitle": "Hand-picked seasonal fruits & daily 200g salad bowls delivered within 6 km.",
    "ctaText": "Enter Fresh Store",
    "loadingText": "Opening today''s fresh harvest...",
    "skipText": "Skip →",
    "durationMs": 2600
  },
  "hero": {
    "autoRotateSeconds": 5.5,
    "zoneLabel": "Max 6 km Zone",
    "trustBadgeLeft": "Zero Artificial Ripening",
    "trustBadgeRight": "Live Hub Tracking",
    "slides": [
      {
        "id": "ad-doorstep-delivery",
        "badge": "LIVE DOORSTEP DELIVERY · 6KM EXPRESS HUB",
        "title": "Hand-Delivered Fresh in a",
        "highlight": "FrutGo Eco Box",
        "subtitle": "Verified FrutGo delivery partners bring dawn-harvested fruits straight from your local hub within 60 minutes.",
        "ctaText": "Order Fresh Harvest",
        "secondaryText": "Explore 200g Salad Plan",
        "image": "/images/store/frutgo_doorstep_delivery_1797494612822.jpg",
        "imageAlt": "Friendly FrutGo delivery partner in green FrutGo t-shirt delivering a fresh box of fruits at home doorstep",
        "targetProductId": "prod-1",
        "pillMetric": "Under 60 Mins"
      },
      {
        "id": "ad-orchard-table",
        "badge": "DAWN ORCHARD MARKET · ZERO CARBIDE",
        "title": "Sunlit Farm Harvest &",
        "highlight": "Curated Crates",
        "subtitle": "Devgad Alphonso mangoes, Solapur ruby pomegranates, Nashik grapes, and mountain apples picked fresh at sunrise.",
        "ctaText": "Explore Gift Crate",
        "secondaryText": "Browse All Produce",
        "image": "/images/store/orchard_harvest_banner_1797581595879.jpg",
        "imageAlt": "Overhead editorial spread of golden Alphonso mangoes, apples, grapes, oranges, and fresh mint on linen and stone",
        "targetProductId": "prod-exotic-hamper",
        "pillMetric": "100% Farm Direct"
      },
      {
        "id": "ad-orchard-basket",
        "badge": "SEASONAL PEAK HARVEST · ZERO CARBIDE",
        "title": "Sun-Ripened Alphonso &",
        "highlight": "Mountain Apples",
        "subtitle": "Naturally sweetened Devgad mangoes, crisp Shimla apples, and Nashik grapes picked fresh every morning.",
        "ctaText": "Shop Alphonso Mangoes",
        "secondaryText": "View All Fruits",
        "image": "/images/store/frutgo_mango_harvest_1797494613471.jpg",
        "imageAlt": "Sunlit woven orchard basket brimming with golden Alphonso mangoes, red apples, green grapes, and citrus",
        "targetProductId": "prod-1",
        "pillMetric": "Peak Sweetness"
      },
      {
        "id": "ad-salad-subscription",
        "badge": "DAILY NUTRITION · WEEKLY & MONTHLY PLANS",
        "title": "200g Fresh Morning",
        "highlight": "Fruit Salad Bowls",
        "subtitle": "Pure Fresh Fruit Salad at ₹30/day or Deluxe with 5 Arabian Dates & 5 California Almonds at ₹45/day.",
        "ctaText": "Start Salad Subscription",
        "secondaryText": "Try Single Bowl",
        "image": "/images/store/frutgo_salad_bowl_1797494613780.jpg",
        "imageAlt": "Fresh 200g rainbow fruit salad bowl topped with 5 glossy dates and 5 almonds in morning sunlight",
        "targetProductId": "prod-special-fruit-salad",
        "pillMetric": "From ₹30 / Day"
      }
    ]
  },
  "ticker": {
    "enabled": true,
    "items": [
      "🚚 Live FrutGo Home Delivery in Eco Produce Crates",
      "🥭 Peak Devgad Alphonso Mangoes — 100% Carbide-Free",
      "🥗 200g Daily Fruit Salad Plans: Pure (₹30) or +5 Dates & Almonds (₹45)",
      "📍 Express Dispatch Within Max 6 km of Your Active Hub",
      "🍎 Dawn-Picked Shimla Crisp & Nashik Seedless Grapes"
    ]
  },
  "saladPlan": {
    "bannerBadge": "Weekly & Monthly Salad Subscriptions",
    "bannerTitle": "Special 200g Fresh Fruit Salad Bowl",
    "bannerCta": "View Salad Plans",
    "bannerImage": "/images/store/frutgo_salad_bowl_1797494613780.jpg",
    "weightGrams": 200,
    "pureTitle": "Pure Fresh Fruit Salad Bowl (200g)",
    "pureTag": "Fruits Only",
    "pureDesc": "Fresh cut watermelon, papaya, apple, pomegranate & kiwi",
    "purePricePerDay": 30,
    "deluxeTitle": "Fruit Salad + 5 Dates & 5 Almonds (200g)",
    "deluxeTag": "+Dates & Almonds",
    "deluxeDesc": "Fresh fruit salad bowl + 5 Arabian dates & 5 California almonds",
    "deluxePricePerDay": 45,
    "weeklyDays": 7,
    "monthlyDays": 30,
    "morningWindowLabel": "6:00 AM – 8:30 AM Morning Drop"
  },
  "schedules": {
    "storeHours": "6:00 AM – 9:30 PM Daily",
    "expressEtaLabel": "Under 60 Mins",
    "maxRadiusLabel": "Max 6 km Zone",
    "freeDeliveryThreshold": 300,
    "standardDeliveryFee": 40,
    "deliverySlots": [
      {
        "id": "slot-express",
        "label": "Express Hub Dispatch",
        "window": "Within 60 Mins (Now)",
        "active": true
      },
      {
        "id": "slot-morning",
        "label": "Dawn Orchard Morning Slot",
        "window": "6:30 AM – 8:30 AM",
        "active": true
      },
      {
        "id": "slot-midday",
        "label": "Afternoon Fresh Drop",
        "window": "12:00 PM – 2:30 PM",
        "active": true
      },
      {
        "id": "slot-evening",
        "label": "Evening Basket Slot",
        "window": "5:00 PM – 8:00 PM",
        "active": true
      }
    ]
  },
  "homeSections": {
    "categoriesTitle": "Fresh Harvest Categories",
    "catalogKicker": "Today''s Harvest Market",
    "catalogHeading": "Fresh From Partner Orchards",
    "checkoutMapPreviewImage": "/images/catalog/mapSanFrancisco.jpg",
    "categoryLabels": [
      {
        "key": "All",
        "label": "All Produce",
        "icon": "🧺"
      },
      {
        "key": "Mango",
        "label": "Mangoes",
        "icon": "🥭"
      },
      {
        "key": "Apple",
        "label": "Apples & Pears",
        "icon": "🍎"
      },
      {
        "key": "Grapes",
        "label": "Grapes",
        "icon": "🍇"
      },
      {
        "key": "Citrus",
        "label": "Citrus",
        "icon": "🍊"
      },
      {
        "key": "Berries",
        "label": "Berries",
        "icon": "🍓"
      },
      {
        "key": "Exotic",
        "label": "Exotic & Crates",
        "icon": "✨"
      },
      {
        "key": "Salads",
        "label": "Daily Salads",
        "icon": "🥗"
      },
      {
        "key": "Vegetables",
        "label": "Organic Veggies",
        "icon": "🥬"
      }
    ],
    "trustSignals": [
      {
        "id": "trust-1",
        "title": "1-Hour Express Delivery",
        "description": "Temperature-controlled EV fleet within 6 km"
      },
      {
        "id": "trust-2",
        "title": "Direct Orchards Sourcing",
        "description": "No middleman, picked fresh every morning"
      },
      {
        "id": "trust-3",
        "title": "100% Quality Replacement",
        "description": "Instant replacement or refund if not fresh"
      }
    ]
  },
  "orchardJourney": {
    "showcaseBadge": "Sunlit Orchard Showcase",
    "autoRotateSeconds": 6,
    "sectionKicker": "Harvest-to-Home Live Journey",
    "sectionHeading": "Every Crated Fruit Tracked From Farm to Doorstep",
    "stages": [
      {
        "id": "stage-harvest",
        "step": "01",
        "badge": "STEP 01",
        "title": "Dawn Orchard Harvest",
        "shortDesc": "Direct picking at partner farms",
        "subtitle": "Hand-picked Devgad Alphonso mangoes & crisp mountain apples at peak sweetness.",
        "detail": "Active farm varieties sourced straight from Devgad, Shimla, Nashik & Mahabaleshwar without cold-storage aging.",
        "ctaLabel": "Explore Alphonso Mangoes",
        "metricLabel": "Harvest Window",
        "metricValue": "5:00 AM – 8:00 AM",
        "targetCategory": "Mango",
        "targetProductId": "prod-1",
        "image": "/images/store/frutgo_mango_harvest_1797494613471.jpg",
        "imageAlt": "Woven harvest basket brimming with golden Alphonso mangoes, apples, grapes, and oranges"
      },
      {
        "id": "stage-brix",
        "step": "02",
        "badge": "STEP 02",
        "title": "Natural Brix & Purity Check",
        "shortDesc": "Zero artificial ripening",
        "subtitle": "Zero carbide ripening, cold-chain packed directly from partner growers.",
        "detail": "Every incoming crate undergoes natural sugar-brix tasting, stem inspection, and clean eco-crate sorting before listing.",
        "ctaLabel": "Explore Shimla Apples",
        "metricLabel": "Avg Catalog Rating",
        "metricValue": "4.8 / 5",
        "targetCategory": "Apple",
        "targetProductId": "prod-2",
        "image": "/images/catalog/shimlaApplesMain.jpg",
        "imageAlt": "Fresh red organic Shimla apples arranged in rustic orchard basket"
      },
      {
        "id": "stage-salad",
        "step": "03",
        "badge": "STEP 03",
        "title": "200g Daily Fruit Salad Bar",
        "shortDesc": "Morning fresh-cut bowls",
        "subtitle": "Freshly cut 200g bowls: Pure Fruit (₹30) or Deluxe 5 Dates & 5 Almonds (₹45).",
        "detail": "Approx. 200g daily bowls prepared fresh each morning with curated fruit cuts and optional Arabian dates & California almonds.",
        "ctaLabel": "View 200g Salad Plans",
        "metricLabel": "Morning Slot",
        "metricValue": "6:00 AM – 8:30 AM",
        "targetCategory": "All",
        "targetProductId": "prod-special-fruit-salad",
        "image": "/images/store/frutgo_salad_bowl_1797494613780.jpg",
        "imageAlt": "200g bowl of freshly diced mango, apple, pomegranate, kiwi, and banana topped with 5 dates and almonds"
      },
      {
        "id": "stage-express",
        "step": "04",
        "badge": "STEP 04",
        "title": "6km Chilled Hub Express",
        "shortDesc": "Dispatched from active local hub",
        "subtitle": "Hub-verified 6km radius dispatch with live GPS order tracking to your doorstep.",
        "detail": "Strict max 6 km hub radius check with verified EV partners handling doorstep delivery & subscription check-offs.",
        "ctaLabel": "Explore Fresh Berries",
        "metricLabel": "Delivery Window",
        "metricValue": "Under 60 Mins",
        "targetCategory": "Berries",
        "targetProductId": "prod-6",
        "image": "/images/store/frutgo_doorstep_delivery_1797494612822.jpg",
        "imageAlt": "FrutGo delivery partner in green FrutGo t-shirt delivering a fresh fruit box at home doorstep"
      }
    ]
  }
}'::jsonb,
  now()
)
on conflict (id) do nothing;

commit;
