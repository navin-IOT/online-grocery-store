import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Leaf,
  Package,
  Search,
  ShieldCheck,
  Sparkles,
  Sprout,
  Truck,
  Utensils,
} from 'lucide-react';

interface HarvestWorkflowMonitorProps {
  variant: 'customer' | 'admin';
  activeStage?: number;
  onSelectStage?: (index: number) => void;
}

type AuditCategory = 'all' | 'orders' | 'salads' | 'fleet' | 'inventory';

interface AuditEntry {
  id: string;
  category: Exclude<AuditCategory, 'all'>;
  title: string;
  detail: string;
  actor: string;
  timestamp: string;
  statusLabel: string;
  tone: 'emerald' | 'amber' | 'sky' | 'rose';
}

const STAGE_ICONS = [Sprout, ShieldCheck, Utensils, Truck];

export const HarvestWorkflowMonitor: React.FC<HarvestWorkflowMonitorProps> = ({
  variant,
  activeStage = 0,
  onSelectStage,
}) => {
  const {
    products,
    orders,
    saladSubscriptions,
    deliveryPartners,
    currentLocation,
    navigateToProduct,
    storeConfig,
  } = useApp();

  const [auditSearch, setAuditSearch] = useState('');
  const [auditFilter, setAuditFilter] = useState<AuditCategory>('all');

  const activeSaladsCount = saladSubscriptions.filter((s) => s.status === 'active').length;
  const deliveredSaladsToday = saladSubscriptions.filter((s) => s.isDeliveredToday).length;
  const activeDriversCount = deliveryPartners.filter((d) => d.status === 'active').length;
  const outForDeliveryCount = orders.filter((o) => o.status === 'OUT FOR DELIVERY').length;
  const deliveredOrdersCount = orders.filter((o) => o.status === 'DELIVERED').length;
  const lowStockCount = products.filter((p) => !p.isInactive && p.stockCount <= 25).length;

  const workflowStages = storeConfig.orchardJourney.stages.map((st, idx) => ({
    step: st.step,
    badge: st.badge,
    title: st.title,
    shortDesc: st.shortDesc,
    detail: st.detail,
    metricLabel: st.metricLabel,
    metricValue: st.metricValue,
    bgImage: st.image,
    targetCategory: st.targetCategory,
    targetProductId: st.targetProductId,
    icon: STAGE_ICONS[idx % STAGE_ICONS.length],
  }));

  const auditEntries = useMemo<AuditEntry[]>(() => {
    const entries: AuditEntry[] = [];

    orders.forEach((order) => {
      const isDelivered = order.status === 'DELIVERED';
      const isTransit = order.status === 'OUT FOR DELIVERY';
      entries.push({
        id: `ord-${order.id}`,
        category: 'orders',
        title: `Order ${order.id} · ${order.customerName}`,
        detail: `${order.itemsCount} item(s) · ₹${order.totalAmount} · ${order.address}`,
        actor: order.paymentStatus,
        timestamp: `${order.date}, ${order.time}`,
        statusLabel: order.status,
        tone: isDelivered ? 'emerald' : isTransit ? 'amber' : 'sky',
      });
    });

    saladSubscriptions.forEach((sub) => {
      entries.push({
        id: `sub-${sub.id}`,
        category: 'salads',
        title: `${sub.planLabel} · ${sub.customerName}`,
        detail: `${sub.varietyLabel} — ${sub.deliveredDays}/${sub.totalDays} days delivered (${sub.remainingDays} remaining)`,
        actor: `₹${sub.pricePerDay}/day`,
        timestamp: sub.isDeliveredToday ? 'Delivered Today' : `Ends ${sub.endDate}`,
        statusLabel: sub.isDeliveredToday ? 'TODAY DELIVERED' : sub.status.toUpperCase(),
        tone: sub.isDeliveredToday ? 'emerald' : 'amber',
      });
    });

    deliveryPartners.forEach((partner) => {
      entries.push({
        id: `drv-${partner.id}`,
        category: 'fleet',
        title: `Partner ${partner.name} (${partner.id})`,
        detail: `${partner.vehicleType} · Assigned Hub: ${partner.hub}`,
        actor: `${partner.totalDeliveries || 0} completed orders`,
        timestamp: partner.joinedDate || 'Active Roster',
        statusLabel: partner.status.toUpperCase(),
        tone: partner.status === 'active' ? 'emerald' : 'rose',
      });
    });

    products
      .filter((p) => !p.isInactive && p.stockCount <= 60)
      .forEach((prod) => {
        entries.push({
          id: `inv-${prod.id}`,
          category: 'inventory',
          title: `Stock Monitor · ${prod.name}`,
          detail: `SKU ${prod.sku} · ${prod.stockCount} ${prod.unit} remaining at hub`,
          actor: prod.origin || 'Orchard Direct',
          timestamp: 'Inventory Check',
          statusLabel: prod.stockCount <= 20 ? 'LOW STOCK' : 'MONITORED',
          tone: prod.stockCount <= 20 ? 'rose' : 'sky',
        });
      });

    return entries;
  }, [orders, saladSubscriptions, deliveryPartners, products]);

  const filteredAudit = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    return auditEntries.filter((entry) => {
      const matchesCat = auditFilter === 'all' || entry.category === auditFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.detail.toLowerCase().includes(q) ||
        entry.statusLabel.toLowerCase().includes(q) ||
        entry.actor.toLowerCase().includes(q)
      );
    });
  }, [auditEntries, auditFilter, auditSearch]);

  if (variant === 'customer') {
    const safeIndex = workflowStages.length > 0 ? activeStage % workflowStages.length : 0;
    const current = workflowStages[safeIndex] || workflowStages[0];
    if (!current) return null;
    const CurrentIcon = current.icon;

    return (
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.4 }}
        className="bg-white rounded-2xl sm:rounded-3xl border border-[#e5e2e1] p-4 sm:p-6 shadow-xs space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#f0ece9] pb-3">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#006a3b] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#fb7800]" />
              <span>{storeConfig.orchardJourney.sectionKicker}</span>
            </span>
            <h2 className="text-base sm:text-xl font-extrabold text-[#1c1b1b] tracking-tight">
              {storeConfig.orchardJourney.sectionHeading}
            </h2>
          </div>

          <div className="text-xs font-bold text-[#3f4941] bg-[#f6f3f2] px-3 py-1.5 rounded-lg border border-[#e5e2e1] whitespace-nowrap shrink-0 self-start sm:self-auto tabular-nums">
            Hub Radius: <span className="text-[#006a3b]">{storeConfig.schedules.maxRadiusLabel}</span> · {currentLocation}
          </div>
        </div>

        {/* 4 Attractive Visual Stage Cards with Bright Photography */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {workflowStages.map((stage, idx) => {
            const Icon = stage.icon;
            const isSelected = idx === safeIndex;
            return (
              <button
                key={stage.step + idx}
                type="button"
                onClick={() => onSelectStage?.(idx)}
                className={`group relative overflow-hidden rounded-2xl min-h-[168px] p-4 text-left transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'ring-2 ring-[#fb7800] shadow-[0_14px_30px_rgba(251,120,0,0.22)] -translate-y-1'
                    : 'border border-[#e5e2e1] hover:border-amber-400 hover:shadow-[0_12px_28px_rgba(251,191,36,0.2)] hover:-translate-y-1'
                }`}
              >
                {/* Bright Related Background Photography */}
                <img
                  src={stage.bgImage}
                  alt={stage.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover object-center brightness-[1.12] saturate-[1.1] group-hover:scale-110 transition-transform duration-500"
                />

                {/* Light Bottom-Weighted Contrast Feather — Keeps Fruit Bright & Vivid */}
                <div
                  className={`absolute inset-0 transition-opacity duration-300 ${
                    isSelected
                      ? 'bg-gradient-to-t from-[#042414]/88 via-[#042414]/38 to-transparent'
                      : 'bg-gradient-to-t from-[#052916]/82 via-[#052916]/32 to-transparent group-hover:from-[#042414]/75'
                  }`}
                  aria-hidden="true"
                />

                {/* Top Badge & Icon */}
                <div className="relative z-10 flex items-center justify-between gap-2 w-full">
                  <span
                    className={`text-[10px] font-black tabular-nums px-2.5 py-0.5 rounded-md tracking-wider shadow-sm ${
                      isSelected
                        ? 'bg-[#fb7800] text-white'
                        : 'bg-white/95 text-[#006a3b]'
                    }`}
                  >
                    {stage.badge}
                  </span>
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-[#fb7800] text-white shadow-md'
                        : 'bg-white/90 text-[#006a3b] group-hover:bg-amber-400 group-hover:text-[#1c1b1b]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                {/* Middle Title & Subtitle */}
                <div className="relative z-10 my-2">
                  <h3 className="font-black text-sm sm:text-base text-white leading-snug [text-shadow:_0_2px_10px_rgba(0,0,0,0.85)]">
                    {stage.title}
                  </h3>
                  <p className="text-[11px] text-white/95 font-semibold mt-0.5 [text-shadow:_0_1px_6px_rgba(0,0,0,0.85)]">
                    {stage.shortDesc}
                  </p>
                </div>

                {/* Bottom Metric Bar */}
                <div className="relative z-10 pt-2 border-t border-white/25 flex items-center justify-between text-[11px] font-extrabold tabular-nums w-full [text-shadow:_0_1px_6px_rgba(0,0,0,0.8)]">
                  <span className="text-white/95">{stage.metricLabel}</span>
                  <span className="text-yellow-300">{stage.metricValue}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Stage Inspection Strip */}
        <div className="rounded-2xl bg-[#f6f3f2] border border-[#e5e2e1] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#006a3b] text-white flex items-center justify-center shrink-0">
              <CurrentIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-[#006a3b] uppercase tracking-wider">
                {current.badge} · {current.title}
              </div>
              <p className="text-xs sm:text-sm text-[#3f4941] font-medium mt-0.5 leading-relaxed">
                {current.detail}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const targetProd = current.targetProductId
                ? products.find((p) => p.id === current.targetProductId && !p.isInactive)
                : undefined;
              const fallbackProd = products.find((p) => !p.isInactive) || products[0];
              if (targetProd) {
                navigateToProduct(targetProd);
              } else if (fallbackProd) {
                navigateToProduct(fallbackProd);
              }
            }}
            className="px-4 py-2 rounded-xl bg-[#006a3b] hover:bg-[#268451] text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors self-start sm:self-center"
          >
            {current.ctaLabel || 'Inspect Harvest Quality'}
          </button>
        </div>
      </motion.section>
    );
  }

  // Admin Operational Workflow & Audit Trail Monitor
  return (
    <div className="space-y-6">
      {/* Top Pipeline Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-[#e5e2e1] shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-[#6f7a70] mb-1">
            <span>Total Tracked Orders</span>
            <Package className="w-4 h-4 text-[#006a3b]" />
          </div>
          <div className="text-2xl font-black text-[#1c1b1b] tabular-nums">{orders.length}</div>
          <div className="text-[11px] font-semibold text-emerald-700 mt-0.5 tabular-nums">
            {deliveredOrdersCount} delivered · {outForDeliveryCount} active
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#e5e2e1] shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-[#6f7a70] mb-1">
            <span>200g Salad Fulfillment</span>
            <Utensils className="w-4 h-4 text-[#fb7800]" />
          </div>
          <div className="text-2xl font-black text-[#1c1b1b] tabular-nums">
            {deliveredSaladsToday} / {activeSaladsCount}
          </div>
          <div className="text-[11px] font-semibold text-[#6f7a70] mt-0.5">
            Today&apos;s subscription bowls checked off
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#e5e2e1] shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-[#6f7a70] mb-1">
            <span>Active Fleet Partners</span>
            <Truck className="w-4 h-4 text-[#006a3b]" />
          </div>
          <div className="text-2xl font-black text-[#1c1b1b] tabular-nums">
            {activeDriversCount} / {deliveryPartners.length}
          </div>
          <div className="text-[11px] font-semibold text-[#6f7a70] mt-0.5">
            Operating within 6 km radius
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#e5e2e1] shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-[#6f7a70] mb-1">
            <span>Low Stock Alerts</span>
            <Leaf className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-[#1c1b1b] tabular-nums">{lowStockCount}</div>
          <div className="text-[11px] font-semibold text-[#6f7a70] mt-0.5">
            SKUs at or below 25 units
          </div>
        </div>
      </div>

      {/* Live Workflow Pipeline Stages */}
      <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-base text-[#1c1b1b] flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-[#006a3b]" />
              <span>Operational Workflow Pipeline</span>
            </h3>
            <p className="text-xs text-[#6f7a70]">
              Real-time state across orders, 200g salad subscriptions, and 6km dispatch partners.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {workflowStages.map((st) => {
            const Icon = st.icon;
            return (
              <div
                key={st.step}
                className="p-4 rounded-2xl bg-[#fcf9f8] border border-[#e5e2e1] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold text-[#006a3b] bg-[#006a3b]/10 px-2 py-0.5 rounded tabular-nums">
                    {st.badge}
                  </span>
                  <Icon className="w-4 h-4 text-[#fb7800]" />
                </div>
                <h4 className="font-extrabold text-sm text-[#1c1b1b]">{st.title}</h4>
                <p className="text-[11px] text-[#6f7a70] leading-relaxed">{st.detail}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Searchable & Filterable Activity / Audit Log */}
      <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-base text-[#1c1b1b] flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#006a3b]" />
              <span>Recorded Operations &amp; Audit Trail ({filteredAudit.length})</span>
            </h3>
            <p className="text-xs text-[#6f7a70]">
              Filter by order dispatch, daily 200g salad deliveries, driver roster, or stock checks.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#6f7a70] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={auditSearch}
              onChange={(e) => setAuditSearch(e.target.value)}
              placeholder="Search order, customer, SKU..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#fcf9f8] border border-[#e5e2e1] rounded-xl focus:outline-hidden focus:border-[#006a3b]"
            />
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {[
            { key: 'all', label: 'All Records' },
            { key: 'orders', label: 'Orders' },
            { key: 'salads', label: '200g Salads' },
            { key: 'fleet', label: 'Delivery Fleet' },
            { key: 'inventory', label: 'Stock Monitor' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setAuditFilter(tab.key as AuditCategory)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                auditFilter === tab.key
                  ? 'bg-[#006a3b] text-white'
                  : 'bg-[#f6f3f2] text-[#3f4941] hover:bg-[#eae7e7]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Audit Rows */}
        <div className="divide-y divide-[#f0ece9] border border-[#e5e2e1] rounded-2xl overflow-hidden">
          {filteredAudit.length === 0 ? (
            <div className="p-8 text-center text-xs font-semibold text-[#6f7a70]">
              No matching operational records found.
            </div>
          ) : (
            filteredAudit.map((item) => {
              const badgeClasses =
                item.tone === 'emerald'
                  ? 'bg-emerald-100 text-emerald-800'
                  : item.tone === 'amber'
                  ? 'bg-amber-100 text-amber-900'
                  : item.tone === 'rose'
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-sky-100 text-sky-800';

              return (
                <div
                  key={item.id}
                  className="p-3.5 sm:p-4 bg-white hover:bg-[#fcf9f8] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#006a3b] shrink-0" />
                      <span className="font-bold text-xs sm:text-sm text-[#1c1b1b]">
                        {item.title}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wide ${badgeClasses}`}
                      >
                        {item.statusLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#6f7a70] pl-6">{item.detail}</p>
                  </div>

                  <div className="pl-6 sm:pl-0 sm:text-right shrink-0">
                    <span className="text-xs font-bold text-[#1c1b1b] block tabular-nums">
                      {item.actor}
                    </span>
                    <span className="text-[11px] text-[#6f7a70] block">{item.timestamp}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
