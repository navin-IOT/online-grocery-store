import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { STORE_IMAGE_PRESETS } from '../../data/storeConfigDefaults';
import {
  HeroAdSlideConfig,
  OrchardStageConfig,
  StoreConfig,
  DeliverySlotConfig,
} from '../../types';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Clock,
  Eye,
  Image as ImageIcon,
  LayoutGrid,
  Loader2,
  Megaphone,
  Plus,
  RotateCcw,
  Salad,
  Save,
  ShieldCheck,
  Sparkles,
  Sprout,
  Store,
  Trash2,
  Upload,
} from 'lucide-react';

type EditorSection =
  | 'brand'
  | 'hero'
  | 'ticker'
  | 'schedules'
  | 'salad'
  | 'journey'
  | 'trust';

function compressImageToDataUrl(file: File, maxDim = 1280): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result || ''));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('Failed reading file'));
    reader.readAsDataURL(file);
  });
}

interface ImageFieldEditorProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
}

const ImageFieldEditor: React.FC<ImageFieldEditorProps> = ({ label, value, onChange }) => {
  const { showToast } = useApp();
  const [showPresets, setShowPresets] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      onChange(dataUrl);
      showToast('Uploaded custom image to storefront!', 'success');
    } catch {
      showToast('Could not process selected image file', 'warning');
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-2 rounded-2xl bg-[#fcf9f8] border border-[#e5e2e1] p-3">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-bold text-[#1c1b1b] flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-[#006a3b]" />
          <span>{label}</span>
        </label>

        <div className="flex items-center gap-1.5">
          <label className="px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 border border-[#e5e2e1] text-[11px] font-bold text-[#006a3b] cursor-pointer inline-flex items-center gap-1 transition-colors">
            <Upload className="w-3 h-3" />
            <span>Upload</span>
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => setShowPresets(!showPresets)}
            className="px-2.5 py-1 rounded-lg bg-[#006a3b]/10 hover:bg-[#006a3b]/20 text-[11px] font-bold text-[#006a3b] cursor-pointer transition-colors"
          >
            {showPresets ? 'Hide Library' : 'Pick Photo'}
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <img
          src={value}
          alt={label}
          referrerPolicy="no-referrer"
          className="w-16 h-12 rounded-xl object-cover border border-[#e5e2e1] bg-white shrink-0"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/catalog/... or https://..."
          className="flex-1 min-w-0 px-3 py-2 text-xs bg-white border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-medium focus:outline-hidden focus:border-[#006a3b]"
        />
      </div>

      {showPresets && (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2 pt-2 border-t border-[#e5e2e1]">
          {STORE_IMAGE_PRESETS.map((preset) => (
            <button
              key={preset.label + preset.url}
              type="button"
              onClick={() => {
                onChange(preset.url);
                setShowPresets(false);
                showToast(`Selected "${preset.label}"`, 'info');
              }}
              className={`rounded-xl p-1.5 border text-left transition-all cursor-pointer bg-white hover:border-[#006a3b] ${
                value === preset.url ? 'border-[#006a3b] ring-2 ring-[#006a3b]/25' : 'border-[#e5e2e1]'
              }`}
            >
              <img
                src={preset.url}
                alt={preset.label}
                referrerPolicy="no-referrer"
                className="w-full h-12 object-cover rounded-lg mb-1"
              />
              <span className="text-[10px] font-bold text-[#1c1b1b] block truncate">
                {preset.label}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const StorefrontEditorPanel: React.FC = () => {
  const { storeConfig, updateStoreConfig, resetStoreConfig, setCurrentView, showToast, products } =
    useApp();

  const [section, setSection] = useState<EditorSection>('hero');
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      await updateStoreConfig(storeConfig, false);
    } finally {
      setIsSaving(false);
    }
  };

  const sectionMap: {
    key: EditorSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    resetKey: keyof StoreConfig;
  }[] = [
    { key: 'brand', label: 'Brand & Splash', icon: Store, resetKey: 'splash' },
    { key: 'hero', label: 'Hero Banners', icon: Sparkles, resetKey: 'hero' },
    { key: 'ticker', label: 'Ticker & Categories', icon: Megaphone, resetKey: 'ticker' },
    { key: 'schedules', label: 'Schedules & Fees', icon: Clock, resetKey: 'schedules' },
    { key: 'salad', label: '200g Salad Plans', icon: Salad, resetKey: 'saladPlan' },
    { key: 'journey', label: 'Orchard 4-Steps', icon: Sprout, resetKey: 'orchardJourney' },
    { key: 'trust', label: 'Headings & Trust', icon: ShieldCheck, resetKey: 'homeSections' },
  ];

  const activeResetKey = sectionMap.find((s) => s.key === section)?.resetKey;

  const updateSlide = (index: number, patch: Partial<HeroAdSlideConfig>) => {
    updateStoreConfig(
      (prev) => ({
        ...prev,
        hero: {
          ...prev.hero,
          slides: prev.hero.slides.map((s, i) => (i === index ? { ...s, ...patch } : s)),
        },
      }),
      true
    );
  };

  const addSlide = () => {
    const newSlide: HeroAdSlideConfig = {
      id: `ad-custom-${Date.now()}`,
      badge: 'FRESH SEASONAL OFFER',
      title: 'Farm-Picked',
      highlight: 'Seasonal Fruits',
      subtitle: 'Fresh harvest picked at dawn and delivered straight to your doorstep.',
      ctaText: 'Shop Fresh Now',
      secondaryText: 'Browse All Fruits',
      image: STORE_IMAGE_PRESETS[1].url,
      imageAlt: 'Fresh seasonal harvest basket',
      targetProductId: products[0]?.id || 'prod-1',
      pillMetric: 'Fresh Today',
    };
    updateStoreConfig((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        slides: [...prev.hero.slides, newSlide],
      },
    }));
  };

  const moveSlide = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    updateStoreConfig(
      (prev) => {
        const list = [...prev.hero.slides];
        if (target < 0 || target >= list.length) return prev;
        [list[index], list[target]] = [list[target], list[index]];
        return { ...prev, hero: { ...prev.hero, slides: list } };
      },
      true
    );
  };

  const removeSlide = (index: number) => {
    if (storeConfig.hero.slides.length <= 1) {
      showToast('At least one hero banner slide must remain', 'warning');
      return;
    }
    updateStoreConfig((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        slides: prev.hero.slides.filter((_, i) => i !== index),
      },
    }));
  };

  const updateStage = (index: number, patch: Partial<OrchardStageConfig>) => {
    updateStoreConfig(
      (prev) => ({
        ...prev,
        orchardJourney: {
          ...prev.orchardJourney,
          stages: prev.orchardJourney.stages.map((st, i) => (i === index ? { ...st, ...patch } : st)),
        },
      }),
      true
    );
  };

  const updateSlot = (index: number, patch: Partial<DeliverySlotConfig>) => {
    updateStoreConfig(
      (prev) => ({
        ...prev,
        schedules: {
          ...prev.schedules,
          deliverySlots: prev.schedules.deliverySlots.map((slot, i) =>
            i === index ? { ...slot, ...patch } : slot
          ),
        },
      }),
      true
    );
  };

  const addSlot = () => {
    updateStoreConfig((prev) => ({
      ...prev,
      schedules: {
        ...prev.schedules,
        deliverySlots: [
          ...prev.schedules.deliverySlots,
          {
            id: `slot-${Date.now()}`,
            label: 'New Custom Delivery Slot',
            window: '3:00 PM – 5:00 PM',
            active: true,
          },
        ],
      },
    }));
  };

  const removeSlot = (index: number) => {
    updateStoreConfig((prev) => ({
      ...prev,
      schedules: {
        ...prev.schedules,
        deliverySlots: prev.schedules.deliverySlots.filter((_, i) => i !== index),
      },
    }));
  };

  return (
    <div className="space-y-6">
      {/* Top CMS Banner & Actions */}
      <div className="bg-gradient-to-r from-[#006a3b] to-[#1f7d4c] rounded-3xl p-5 sm:p-6 text-white shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-300">
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Customer Store Bit-by-Bit Editor</span>
          </span>
          <h2 className="text-lg sm:text-xl font-black mt-0.5">
            Edit Every Image, Text, Banner &amp; Schedule
          </h2>
          <p className="text-xs text-emerald-100 mt-0.5 max-w-2xl">
            Customize headlines, hero slides, fruit photos, ticker announcements, delivery windows,
            and 200g salad schedules without altering page layout or design. Changes apply live immediately.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {activeResetKey && (
            <button
              type="button"
              onClick={() => resetStoreConfig(activeResetKey)}
              className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Section</span>
            </button>
          )}

          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleSaveAll()}
            className="px-4 py-2 rounded-xl bg-[#fb7800] hover:bg-[#e56d00] disabled:opacity-60 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-md cursor-pointer transition-colors"
          >
            {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('home')}
            className="px-4 py-2 rounded-xl bg-white text-[#006a3b] hover:bg-emerald-50 text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview Customer Store</span>
          </button>
        </div>
      </div>

      {/* Section Switcher Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {sectionMap.map((item) => {
          const Icon = item.icon;
          const isActive = section === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setSection(item.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer transition-all border ${
                isActive
                  ? 'bg-[#fb7800] text-white border-[#fb7800] shadow-sm'
                  : 'bg-white text-[#3f4941] border-[#e5e2e1] hover:bg-[#f6f3f2]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => resetStoreConfig()}
          className="ml-auto px-3 py-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 whitespace-nowrap shrink-0 inline-flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset All Store Defaults</span>
        </button>
      </div>

      {/* SECTION 1: Brand & Splash Screen */}
      {section === 'brand' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
            <h3 className="font-extrabold text-sm text-[#1c1b1b] border-b border-[#f6f3f2] pb-3">
              Store Header Brand &amp; Logo
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Store Brand Name</label>
                <input
                  type="text"
                  value={storeConfig.brand.name}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({ ...prev, brand: { ...prev.brand, name: e.target.value } }),
                      true
                    )
                  }
                  className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold text-[#1c1b1b]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Header Tagline</label>
                <input
                  type="text"
                  value={storeConfig.brand.tagline}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({ ...prev, brand: { ...prev.brand, tagline: e.target.value } }),
                      true
                    )
                  }
                  className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold text-[#1c1b1b]"
                />
              </div>
            </div>

            <ImageFieldEditor
              label="Brand App Logo Image"
              value={storeConfig.brand.logoImage}
              onChange={(url) =>
                updateStoreConfig(
                  (prev) => ({ ...prev, brand: { ...prev.brand, logoImage: url } }),
                  true
                )
              }
            />

            <div className="pt-3 border-t border-[#f6f3f2] grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">
                  Admin Support Phone Number
                </label>
                <input
                  type="tel"
                  value={storeConfig.brand.supportPhone || ''}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        brand: { ...prev.brand, supportPhone: e.target.value },
                      }),
                      true
                    )
                  }
                  placeholder="+91 XXXXX XXXXX"
                  className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold text-[#1c1b1b]"
                />
                <p className="text-[10px] text-[#6f7a70] mt-1">
                  Displayed on the Customer Support Desk card
                </p>
              </div>

              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">
                  Support Desk Hours Text
                </label>
                <input
                  type="text"
                  value={storeConfig.brand.supportHours || ''}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        brand: { ...prev.brand, supportHours: e.target.value },
                      }),
                      true
                    )
                  }
                  placeholder="Available 6 AM – 9 PM for order help"
                  className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold text-[#1c1b1b]"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#f6f3f2] pb-3">
              <h3 className="font-extrabold text-sm text-[#1c1b1b]">
                Opening Splash Screen Content
              </h3>
              <button
                type="button"
                onClick={() => setCurrentView('splash')}
                className="text-xs font-bold text-[#006a3b] hover:underline cursor-pointer"
              >
                Preview Splash →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Headline (White Text)</label>
                <input
                  type="text"
                  value={storeConfig.splash.headlinePrefix}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({ ...prev, splash: { ...prev.splash, headlinePrefix: e.target.value } }),
                      true
                    )
                  }
                  className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold text-[#1c1b1b]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Headline Highlight (Gold)</label>
                <input
                  type="text"
                  value={storeConfig.splash.headlineHighlight}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        splash: { ...prev.splash, headlineHighlight: e.target.value },
                      }),
                      true
                    )
                  }
                  className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold text-[#1c1b1b]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Splash Subtitle</label>
              <textarea
                rows={2}
                value={storeConfig.splash.subtitle}
                onChange={(e) =>
                  updateStoreConfig(
                    (prev) => ({ ...prev, splash: { ...prev.splash, subtitle: e.target.value } }),
                    true
                  )
                }
                className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-medium text-[#1c1b1b]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">CTA Button Label</label>
                <input
                  type="text"
                  value={storeConfig.splash.ctaText}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({ ...prev, splash: { ...prev.splash, ctaText: e.target.value } }),
                      true
                    )
                  }
                  className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Loading Caption</label>
                <input
                  type="text"
                  value={storeConfig.splash.loadingText}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({ ...prev, splash: { ...prev.splash, loadingText: e.target.value } }),
                      true
                    )
                  }
                  className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-medium"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Auto-Enter (ms)</label>
                <input
                  type="number"
                  min={1200}
                  max={8000}
                  step={200}
                  value={storeConfig.splash.durationMs}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        splash: { ...prev.splash, durationMs: parseInt(e.target.value, 10) || 2600 },
                      }),
                      true
                    )
                  }
                  className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold tabular-nums"
                />
              </div>
            </div>

            <ImageFieldEditor
              label="Splash Center Logo"
              value={storeConfig.splash.logoImage}
              onChange={(url) =>
                updateStoreConfig(
                  (prev) => ({ ...prev, splash: { ...prev.splash, logoImage: url } }),
                  true
                )
              }
            />

            <ImageFieldEditor
              label="Splash Background Photo"
              value={storeConfig.splash.backgroundImage}
              onChange={(url) =>
                updateStoreConfig(
                  (prev) => ({ ...prev, splash: { ...prev.splash, backgroundImage: url } }),
                  true
                )
              }
            />
          </div>
        </div>
      )}

      {/* SECTION 2: Hero Ad Carousel Slides */}
      {section === 'hero' && (
        <div className="space-y-5">
          <div className="bg-white rounded-3xl p-5 border border-[#e5e2e1] shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div>
              <label className="text-xs font-bold text-[#1c1b1b] block mb-1">
                Slide Rotation (Seconds)
              </label>
              <input
                type="number"
                min={2}
                max={20}
                step={0.5}
                value={storeConfig.hero.autoRotateSeconds}
                onChange={(e) =>
                  updateStoreConfig(
                    (prev) => ({
                      ...prev,
                      hero: { ...prev.hero, autoRotateSeconds: parseFloat(e.target.value) || 5.5 },
                    }),
                    true
                  )
                }
                className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold tabular-nums"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Top Zone Label</label>
              <input
                type="text"
                value={storeConfig.hero.zoneLabel}
                onChange={(e) =>
                  updateStoreConfig(
                    (prev) => ({ ...prev, hero: { ...prev.hero, zoneLabel: e.target.value } }),
                    true
                  )
                }
                className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Bottom Trust Marker 1</label>
              <input
                type="text"
                value={storeConfig.hero.trustBadgeLeft}
                onChange={(e) =>
                  updateStoreConfig(
                    (prev) => ({ ...prev, hero: { ...prev.hero, trustBadgeLeft: e.target.value } }),
                    true
                  )
                }
                className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1">
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Bottom Trust Marker 2</label>
                <input
                  type="text"
                  value={storeConfig.hero.trustBadgeRight}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        hero: { ...prev.hero, trustBadgeRight: e.target.value },
                      }),
                      true
                    )
                  }
                  className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                />
              </div>
              <button
                type="button"
                onClick={addSlide}
                className="px-3.5 py-2 rounded-xl bg-[#006a3b] hover:bg-[#268451] text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer shrink-0 mt-5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Slide</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {storeConfig.hero.slides.map((slide, idx) => (
              <div
                key={slide.id}
                className="bg-white rounded-3xl p-5 sm:p-6 border border-[#e5e2e1] shadow-xs space-y-4"
              >
                <div className="flex items-center justify-between border-b border-[#f6f3f2] pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-[#006a3b] text-white text-xs font-black flex items-center justify-center tabular-nums">
                      {idx + 1}
                    </span>
                    <div>
                      <h4 className="font-extrabold text-sm text-[#1c1b1b]">
                        {slide.title} {slide.highlight}
                      </h4>
                      <span className="text-[11px] text-[#6f7a70]">{slide.badge}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveSlide(idx, -1)}
                      disabled={idx === 0}
                      className="p-1.5 rounded-lg bg-[#f6f3f2] hover:bg-[#e5e2e1] disabled:opacity-40 cursor-pointer"
                      title="Move Left"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSlide(idx, 1)}
                      disabled={idx === storeConfig.hero.slides.length - 1}
                      className="p-1.5 rounded-lg bg-[#f6f3f2] hover:bg-[#e5e2e1] disabled:opacity-40 cursor-pointer"
                      title="Move Right"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSlide(idx)}
                      className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                      title="Delete Slide"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Top Kicker Badge</label>
                    <input
                      type="text"
                      value={slide.badge}
                      onChange={(e) => updateSlide(idx, { badge: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Headline Prefix</label>
                    <input
                      type="text"
                      value={slide.title}
                      onChange={(e) => updateSlide(idx, { title: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Highlight (Gold Text)</label>
                    <input
                      type="text"
                      value={slide.highlight}
                      onChange={(e) => updateSlide(idx, { highlight: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Slide Subtitle</label>
                  <textarea
                    rows={2}
                    value={slide.subtitle}
                    onChange={(e) => updateSlide(idx, { subtitle: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-medium"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Primary CTA Button</label>
                    <input
                      type="text"
                      value={slide.ctaText}
                      onChange={(e) => updateSlide(idx, { ctaText: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Secondary CTA Button</label>
                    <input
                      type="text"
                      value={slide.secondaryText}
                      onChange={(e) => updateSlide(idx, { secondaryText: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Top-Right Time / Metric</label>
                    <input
                      type="text"
                      value={slide.pillMetric}
                      onChange={(e) => updateSlide(idx, { pillMetric: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Linked Product</label>
                    <select
                      value={slide.targetProductId || ''}
                      onChange={(e) => updateSlide(idx, { targetProductId: e.target.value || undefined })}
                      className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                    >
                      <option value="">Scroll to Catalog</option>
                      {products
                        .filter((p) => !p.isInactive)
                        .map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} (₹{p.price})
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                <ImageFieldEditor
                  label={`Slide ${idx + 1} Banner Image`}
                  value={slide.image}
                  onChange={(url) => updateSlide(idx, { image: url })}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: Marquee Ticker & Category Pills */}
      {section === 'ticker' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#f6f3f2] pb-3">
              <div>
                <h3 className="font-extrabold text-sm text-[#1c1b1b]">Scrolling Ticker Strip</h3>
                <p className="text-[11px] text-[#6f7a70]">
                  Edit each announcement message shown in the green marquee strip.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#006a3b] cursor-pointer">
                <input
                  type="checkbox"
                  checked={storeConfig.ticker.enabled}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        ticker: { ...prev.ticker, enabled: e.target.checked },
                      }),
                      true
                    )
                  }
                  className="accent-[#006a3b] w-4 h-4"
                />
                <span>Show Strip</span>
              </label>
            </div>

            <div className="space-y-2.5">
              {storeConfig.ticker.items.map((msg, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={msg}
                    onChange={(e) =>
                      updateStoreConfig(
                        (prev) => ({
                          ...prev,
                          ticker: {
                            ...prev.ticker,
                            items: prev.ticker.items.map((m, i) => (i === idx ? e.target.value : m)),
                          },
                        }),
                        true
                      )
                    }
                    className="flex-1 px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-medium"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateStoreConfig((prev) => ({
                        ...prev,
                        ticker: {
                          ...prev.ticker,
                          items: prev.ticker.items.filter((_, i) => i !== idx),
                        },
                      }))
                    }
                    className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                    title="Delete ticker item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                updateStoreConfig((prev) => ({
                  ...prev,
                  ticker: {
                    ...prev.ticker,
                    items: [...prev.ticker.items, '🍓 Fresh Harvest Delivered Within 60 Minutes!'],
                  },
                }))
              }
              className="px-4 py-2 rounded-xl bg-[#006a3b] hover:bg-[#268451] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Announcement Line</span>
            </button>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
            <div className="border-b border-[#f6f3f2] pb-3">
              <h3 className="font-extrabold text-sm text-[#1c1b1b]">Category Display Labels &amp; Icons</h3>
              <p className="text-[11px] text-[#6f7a70]">
                Customize emoji icons and button names displayed to customers above the fruit catalog.
              </p>
            </div>

            <div className="space-y-2.5">
              {storeConfig.homeSections.categoryLabels.map((cat, idx) => (
                <div key={cat.key} className="grid grid-cols-12 gap-2 items-center">
                  <span className="col-span-3 text-[11px] font-mono font-bold text-[#6f7a70] truncate">
                    {cat.key}
                  </span>
                  <input
                    type="text"
                    value={cat.icon}
                    onChange={(e) =>
                      updateStoreConfig(
                        (prev) => ({
                          ...prev,
                          homeSections: {
                            ...prev.homeSections,
                            categoryLabels: prev.homeSections.categoryLabels.map((c, i) =>
                              i === idx ? { ...c, icon: e.target.value } : c
                            ),
                          },
                        }),
                        true
                      )
                    }
                    className="col-span-2 px-2 py-2 text-center text-sm bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl"
                  />
                  <input
                    type="text"
                    value={cat.label}
                    onChange={(e) =>
                      updateStoreConfig(
                        (prev) => ({
                          ...prev,
                          homeSections: {
                            ...prev.homeSections,
                            categoryLabels: prev.homeSections.categoryLabels.map((c, i) =>
                              i === idx ? { ...c, label: e.target.value } : c
                            ),
                          },
                        }),
                        true
                      )
                    }
                    className="col-span-7 px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: Schedules, Operating Hours & Delivery Fees */}
      {section === 'schedules' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
            <h3 className="font-extrabold text-sm text-[#1c1b1b] border-b border-[#f6f3f2] pb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#006a3b]" />
              <span>Store Operating Hours, Zone &amp; Fee Rules</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Daily Dispatch Hours</label>
                <input
                  type="text"
                  value={storeConfig.schedules.storeHours}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        schedules: { ...prev.schedules, storeHours: e.target.value },
                      }),
                      true
                    )
                  }
                  className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Express ETA Label</label>
                <input
                  type="text"
                  value={storeConfig.schedules.expressEtaLabel}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        schedules: { ...prev.schedules, expressEtaLabel: e.target.value },
                      }),
                      true
                    )
                  }
                  className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Hub Radius Text</label>
                <input
                  type="text"
                  value={storeConfig.schedules.maxRadiusLabel}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        schedules: { ...prev.schedules, maxRadiusLabel: e.target.value },
                      }),
                      true
                    )
                  }
                  className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">
                  Free Delivery Threshold (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={storeConfig.schedules.freeDeliveryThreshold}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        schedules: {
                          ...prev.schedules,
                          freeDeliveryThreshold: parseInt(e.target.value, 10) || 0,
                        },
                      }),
                      true
                    )
                  }
                  className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold tabular-nums"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">
                  Standard Delivery Fee (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={storeConfig.schedules.standardDeliveryFee}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        schedules: {
                          ...prev.schedules,
                          standardDeliveryFee: parseInt(e.target.value, 10) || 0,
                        },
                      }),
                      true
                    )
                  }
                  className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold tabular-nums"
                />
              </div>
            </div>

            <ImageFieldEditor
              label="Checkout Delivery Map Preview Photo"
              value={storeConfig.homeSections.checkoutMapPreviewImage}
              onChange={(url) =>
                updateStoreConfig(
                  (prev) => ({
                    ...prev,
                    homeSections: { ...prev.homeSections, checkoutMapPreviewImage: url },
                  }),
                  true
                )
              }
            />
          </div>

          <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#f6f3f2] pb-3">
              <div>
                <h3 className="font-extrabold text-sm text-[#1c1b1b] flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#fb7800]" />
                  <span>Checkout Delivery Time Slots</span>
                </h3>
                <p className="text-[11px] text-[#6f7a70]">
                  Manage delivery schedule slots customers select during checkout.
                </p>
              </div>
              <button
                type="button"
                onClick={addSlot}
                className="px-3 py-1.5 rounded-xl bg-[#006a3b] hover:bg-[#268451] text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Slot</span>
              </button>
            </div>

            <div className="space-y-3">
              {storeConfig.schedules.deliverySlots.map((slot, idx) => (
                <div
                  key={slot.id}
                  className="p-3.5 rounded-2xl bg-[#fcf9f8] border border-[#e5e2e1] space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-[#006a3b] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={slot.active}
                        onChange={(e) => updateSlot(idx, { active: e.target.checked })}
                        className="accent-[#006a3b] w-4 h-4"
                      />
                      <span>{slot.active ? 'Visible at Checkout' : 'Hidden'}</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => removeSlot(idx)}
                      className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={slot.label}
                      onChange={(e) => updateSlot(idx, { label: e.target.value })}
                      placeholder="Slot Name"
                      className="px-3 py-2 text-xs bg-white border border-[#e5e2e1] rounded-xl font-bold"
                    />
                    <input
                      type="text"
                      value={slot.window}
                      onChange={(e) => updateSlot(idx, { window: e.target.value })}
                      placeholder="e.g. 6:30 AM – 8:30 AM"
                      className="px-3 py-2 text-xs bg-white border border-[#e5e2e1] rounded-xl font-semibold text-[#006a3b]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 5: 200g Salad Plans & Spotlight */}
      {section === 'salad' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
            <h3 className="font-extrabold text-sm text-[#1c1b1b] border-b border-[#f6f3f2] pb-3">
              Homepage Featured Salad Spotlight Banner
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Banner Badge</label>
                <input
                  type="text"
                  value={storeConfig.saladPlan.bannerBadge}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        saladPlan: { ...prev.saladPlan, bannerBadge: e.target.value },
                      }),
                      true
                    )
                  }
                  className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Morning Drop Window</label>
                <input
                  type="text"
                  value={storeConfig.saladPlan.morningWindowLabel}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        saladPlan: { ...prev.saladPlan, morningWindowLabel: e.target.value },
                      }),
                      true
                    )
                  }
                  className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Spotlight Title</label>
                <input
                  type="text"
                  value={storeConfig.saladPlan.bannerTitle}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        saladPlan: { ...prev.saladPlan, bannerTitle: e.target.value },
                      }),
                      true
                    )
                  }
                  className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">CTA Button Text</label>
                <input
                  type="text"
                  value={storeConfig.saladPlan.bannerCta}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        saladPlan: { ...prev.saladPlan, bannerCta: e.target.value },
                      }),
                      true
                    )
                  }
                  className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Bowl Weight (g)</label>
                <input
                  type="number"
                  min={50}
                  value={storeConfig.saladPlan.weightGrams}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        saladPlan: {
                          ...prev.saladPlan,
                          weightGrams: parseInt(e.target.value, 10) || 200,
                        },
                      }),
                      true
                    )
                  }
                  className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Weekly Days</label>
                <input
                  type="number"
                  min={1}
                  value={storeConfig.saladPlan.weeklyDays}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        saladPlan: {
                          ...prev.saladPlan,
                          weeklyDays: parseInt(e.target.value, 10) || 7,
                        },
                      }),
                      true
                    )
                  }
                  className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Monthly Days</label>
                <input
                  type="number"
                  min={1}
                  value={storeConfig.saladPlan.monthlyDays}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        saladPlan: {
                          ...prev.saladPlan,
                          monthlyDays: parseInt(e.target.value, 10) || 30,
                        },
                      }),
                      true
                    )
                  }
                  className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold tabular-nums"
                />
              </div>
            </div>

            <ImageFieldEditor
              label="Salad Spotlight Thumbnail Image"
              value={storeConfig.saladPlan.bannerImage}
              onChange={(url) =>
                updateStoreConfig(
                  (prev) => ({ ...prev, saladPlan: { ...prev.saladPlan, bannerImage: url } }),
                  true
                )
              }
            />
          </div>

          <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-5">
            <div className="space-y-3 border-b border-[#f6f3f2] pb-4">
              <h3 className="font-extrabold text-sm text-[#1c1b1b]">
                Plan 1: Pure Fresh Fruit Salad
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={storeConfig.saladPlan.pureTitle}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        saladPlan: { ...prev.saladPlan, pureTitle: e.target.value },
                      }),
                      true
                    )
                  }
                  placeholder="Title"
                  className="sm:col-span-2 px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                />
                <input
                  type="number"
                  min={1}
                  value={storeConfig.saladPlan.purePricePerDay}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        saladPlan: {
                          ...prev.saladPlan,
                          purePricePerDay: parseInt(e.target.value, 10) || 30,
                        },
                      }),
                      true
                    )
                  }
                  className="px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-black text-[#006a3b] tabular-nums"
                />
              </div>
              <input
                type="text"
                value={storeConfig.saladPlan.pureDesc}
                onChange={(e) =>
                  updateStoreConfig(
                    (prev) => ({
                      ...prev,
                      saladPlan: { ...prev.saladPlan, pureDesc: e.target.value },
                    }),
                    true
                  )
                }
                placeholder="Ingredients description"
                className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-medium"
              />
            </div>

            <div className="space-y-3">
              <h3 className="font-extrabold text-sm text-[#1c1b1b]">
                Plan 2: Deluxe Fruit Salad (+ Dates &amp; Almonds)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={storeConfig.saladPlan.deluxeTitle}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        saladPlan: { ...prev.saladPlan, deluxeTitle: e.target.value },
                      }),
                      true
                    )
                  }
                  placeholder="Title"
                  className="sm:col-span-2 px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                />
                <input
                  type="number"
                  min={1}
                  value={storeConfig.saladPlan.deluxePricePerDay}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        saladPlan: {
                          ...prev.saladPlan,
                          deluxePricePerDay: parseInt(e.target.value, 10) || 45,
                        },
                      }),
                      true
                    )
                  }
                  className="px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-black text-[#006a3b] tabular-nums"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={storeConfig.saladPlan.deluxeTag}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        saladPlan: { ...prev.saladPlan, deluxeTag: e.target.value },
                      }),
                      true
                    )
                  }
                  placeholder="Short Tag"
                  className="px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                />
                <input
                  type="text"
                  value={storeConfig.saladPlan.deluxeDesc}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        saladPlan: { ...prev.saladPlan, deluxeDesc: e.target.value },
                      }),
                      true
                    )
                  }
                  placeholder="Ingredients description"
                  className="sm:col-span-2 px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-medium"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 6: Orchard Showcase & 4-Step Harvest Journey */}
      {section === 'journey' && (
        <div className="space-y-5">
          <div className="bg-white rounded-3xl p-5 border border-[#e5e2e1] shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Showcase Badge</label>
              <input
                type="text"
                value={storeConfig.orchardJourney.showcaseBadge}
                onChange={(e) =>
                  updateStoreConfig(
                    (prev) => ({
                      ...prev,
                      orchardJourney: { ...prev.orchardJourney, showcaseBadge: e.target.value },
                    }),
                    true
                  )
                }
                className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1c1b1b] block mb-1">
                Auto-Rotate (Seconds)
              </label>
              <input
                type="number"
                min={2}
                max={20}
                step={0.5}
                value={storeConfig.orchardJourney.autoRotateSeconds}
                onChange={(e) =>
                  updateStoreConfig(
                    (prev) => ({
                      ...prev,
                      orchardJourney: {
                        ...prev.orchardJourney,
                        autoRotateSeconds: parseFloat(e.target.value) || 6,
                      },
                    }),
                    true
                  )
                }
                className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold tabular-nums"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Journey Kicker</label>
              <input
                type="text"
                value={storeConfig.orchardJourney.sectionKicker}
                onChange={(e) =>
                  updateStoreConfig(
                    (prev) => ({
                      ...prev,
                      orchardJourney: { ...prev.orchardJourney, sectionKicker: e.target.value },
                    }),
                    true
                  )
                }
                className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Journey Heading</label>
              <input
                type="text"
                value={storeConfig.orchardJourney.sectionHeading}
                onChange={(e) =>
                  updateStoreConfig(
                    (prev) => ({
                      ...prev,
                      orchardJourney: { ...prev.orchardJourney, sectionHeading: e.target.value },
                    }),
                    true
                  )
                }
                className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {storeConfig.orchardJourney.stages.map((stage, idx) => (
              <div
                key={stage.id}
                className="bg-white rounded-3xl p-5 border border-[#e5e2e1] shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between border-b border-[#f6f3f2] pb-2.5">
                  <span className="text-xs font-black text-[#006a3b] bg-emerald-50 px-2.5 py-1 rounded-lg">
                    {stage.badge} · {stage.title}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] font-bold text-[#6f7a70] block mb-1">Step Title</label>
                    <input
                      type="text"
                      value={stage.title}
                      onChange={(e) => updateStage(idx, { title: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#6f7a70] block mb-1">CTA Label</label>
                    <input
                      type="text"
                      value={stage.ctaLabel}
                      onChange={(e) => updateStage(idx, { ctaLabel: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#6f7a70] block mb-1">Short Card Subtitle</label>
                    <input
                      type="text"
                      value={stage.shortDesc}
                      onChange={(e) => updateStage(idx, { shortDesc: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-medium"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-bold text-[#6f7a70] block mb-1">Metric Name</label>
                      <input
                        type="text"
                        value={stage.metricLabel}
                        onChange={(e) => updateStage(idx, { metricLabel: e.target.value })}
                        className="w-full px-2.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-[#6f7a70] block mb-1">Schedule / Value</label>
                      <input
                        type="text"
                        value={stage.metricValue}
                        onChange={(e) => updateStage(idx, { metricValue: e.target.value })}
                        className="w-full px-2.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-extrabold text-[#fb7800]"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#6f7a70] block mb-1">Showcase Description</label>
                  <input
                    type="text"
                    value={stage.subtitle}
                    onChange={(e) => updateStage(idx, { subtitle: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-medium"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#6f7a70] block mb-1">Detailed Inspection Note</label>
                  <textarea
                    rows={2}
                    value={stage.detail}
                    onChange={(e) => updateStage(idx, { detail: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-medium"
                  />
                </div>

                <ImageFieldEditor
                  label={`Step ${stage.step} Photo`}
                  value={stage.image}
                  onChange={(url) => updateStage(idx, { image: url })}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 7: Section Headings & Bottom Trust Signals */}
      {section === 'trust' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
            <h3 className="font-extrabold text-sm text-[#1c1b1b] border-b border-[#f6f3f2] pb-3">
              Storefront Catalog Headings
            </h3>

            <div>
              <label className="text-xs font-bold text-[#1c1b1b] block mb-1">
                Category Strip Title
              </label>
              <input
                type="text"
                value={storeConfig.homeSections.categoriesTitle}
                onChange={(e) =>
                  updateStoreConfig(
                    (prev) => ({
                      ...prev,
                      homeSections: { ...prev.homeSections, categoriesTitle: e.target.value },
                    }),
                    true
                  )
                }
                className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1c1b1b] block mb-1">
                Catalog Section Kicker
              </label>
              <input
                type="text"
                value={storeConfig.homeSections.catalogKicker}
                onChange={(e) =>
                  updateStoreConfig(
                    (prev) => ({
                      ...prev,
                      homeSections: { ...prev.homeSections, catalogKicker: e.target.value },
                    }),
                    true
                  )
                }
                className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1c1b1b] block mb-1">
                Catalog Main Heading
              </label>
              <input
                type="text"
                value={storeConfig.homeSections.catalogHeading}
                onChange={(e) =>
                  updateStoreConfig(
                    (prev) => ({
                      ...prev,
                      homeSections: { ...prev.homeSections, catalogHeading: e.target.value },
                    }),
                    true
                  )
                }
                className="w-full px-3.5 py-2 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl font-bold"
              />
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
            <h3 className="font-extrabold text-sm text-[#1c1b1b] border-b border-[#f6f3f2] pb-3">
              Bottom 3 Trust Cards
            </h3>

            {storeConfig.homeSections.trustSignals.map((sig, idx) => (
              <div
                key={sig.id}
                className="p-3.5 rounded-2xl bg-[#fcf9f8] border border-[#e5e2e1] space-y-2"
              >
                <span className="text-[10px] font-black text-[#006a3b] uppercase">
                  Trust Card #{idx + 1}
                </span>
                <input
                  type="text"
                  value={sig.title}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        homeSections: {
                          ...prev.homeSections,
                          trustSignals: prev.homeSections.trustSignals.map((item, i) =>
                            i === idx ? { ...item, title: e.target.value } : item
                          ),
                        },
                      }),
                      true
                    )
                  }
                  className="w-full px-3 py-2 text-xs bg-white border border-[#e5e2e1] rounded-xl font-bold"
                />
                <input
                  type="text"
                  value={sig.description}
                  onChange={(e) =>
                    updateStoreConfig(
                      (prev) => ({
                        ...prev,
                        homeSections: {
                          ...prev.homeSections,
                          trustSignals: prev.homeSections.trustSignals.map((item, i) =>
                            i === idx ? { ...item, description: e.target.value } : item
                          ),
                        },
                      }),
                      true
                    )
                  }
                  className="w-full px-3 py-2 text-xs bg-white border border-[#e5e2e1] rounded-xl font-medium"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
