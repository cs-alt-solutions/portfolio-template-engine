/* src/components/portfolio/content-engine/layouts/HubFlow.tsx */
'use client';

import React, { useState, useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Menu, X, ArrowUpRight, Sparkles } from 'lucide-react';
import UniversalLeadModal from '../../UniversalLeadModal';
import { getFonts } from '../utils';
import { THEME_REGISTRY } from '@/utils/themes';
import { STOREFRONT_UI } from '@/utils/responsive';
import { HUB_CARD_DEFAULTS } from '@/utils/glossary';
import HubDepartmentCard from './hub/HubDepartmentCard';
import HubDetailsModal, { OperationalTerm } from './hub/HubDetailsModal';
import { HubDepartmentData, extractCollections } from './hub/hubCollections';
import {
  FramedGalleryItem,
  slugifyDept,
  detectLightColor,
  readBrandCssVars,
  resolveHubDepartments,
  buildHubTopicConfigs,
  resolveActiveDepartmentData,
} from './hub/hubHelpers';

export { slugifyDept };

const emptySubscribe = () => () => {};

interface HubFlowProps {
  items?: HubDepartmentData[];
  capabilities?: HubDepartmentData[];
  galleryItems?: FramedGalleryItem[];
  operationalTerms?: OperationalTerm[];
  themeStyle?: string;
  brandColor?: string;
  secondaryBrandColor?: string;
  isLightMode?: boolean;
  businessName?: string;
  storefrontSlug?: string;
  contactEmail?: string;
  contactPhone?: string;
  isStaticHero?: boolean;
  autoCycle?: boolean;
  controlledActiveIndex?: number;
  onSelectIndex?: (index: number) => void;
  onHoverChange?: (hovered: boolean) => void;
  onFlipChange?: (isOpen: boolean) => void;
  hideStageImage?: boolean;
}

export default function HubFlow({
  items = [],
  capabilities = [],
  galleryItems = [],
  operationalTerms = [],
  themeStyle = 'industrial',
  brandColor = 'brand-primary',
  isLightMode = false,
  businessName = 'Our Business',
  storefrontSlug = 'platform-direct',
  contactEmail = '',
  contactPhone = '',
  isStaticHero = false,
  autoCycle = true,
  controlledActiveIndex,
  onSelectIndex,
  onHoverChange,
  onFlipChange,
}: HubFlowProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const departments = useMemo(
    () => resolveHubDepartments(items, capabilities, galleryItems),
    [items, capabilities, galleryItems]
  );

  const topicConfigs = useMemo(() => buildHubTopicConfigs(departments), [departments]);

  const isControlled = typeof controlledActiveIndex === 'number';
  const [internalIndex, setInternalIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isNavDrawerOpen, setIsNavDrawerOpen] = useState(false);
  const [activeCollection, setActiveCollection] = useState<string | null>(null);
  const [selectedDept, setSelectedDept] = useState<HubDepartmentData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  const directLightBrand = detectLightColor(brandColor);
  const [probedLightBrand, setProbedLightBrand] = useState(false);
  const brandProbeRef = useRef<HTMLSpanElement | null>(null);
  const tabBarRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const probeKey = `${brandColor}|${themeStyle}`;

  const fonts = getFonts(themeStyle || 'industrial');
  const theme = THEME_REGISTRY[themeStyle || 'industrial'] || THEME_REGISTRY['industrial'];

  const currentIdx = isControlled ? controlledActiveIndex : internalIndex;
  const activeIndexSafe = departments.length > 0 ? Math.min(currentIdx, departments.length - 1) : 0;

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const syncViewport = () => setIsMobileViewport(mq.matches);
    syncViewport();
    mq.addEventListener('change', syncViewport);
    return () => mq.removeEventListener('change', syncViewport);
  }, []);

  useEffect(() => {
    if (
      isControlled ||
      !autoCycle ||
      isMobileViewport ||
      departments.length <= 1 ||
      isPaused ||
      isDetailsOpen ||
      isModalOpen ||
      isNavDrawerOpen
    ) {
      return;
    }
    const timer = setInterval(() => {
      setInternalIndex((current) => (current + 1) % departments.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [
    isControlled,
    autoCycle,
    isMobileViewport,
    departments.length,
    isPaused,
    isDetailsOpen,
    isModalOpen,
    isNavDrawerOpen,
  ]);

  // Keep active tab centered inside the mobile horizontal scroll strip
  useEffect(() => {
    const container = tabBarRef.current;
    const activeBtn = tabRefs.current[activeIndexSafe];
    if (!container || !activeBtn) return;
    if (container.scrollWidth <= container.clientWidth) return;

    const targetScroll =
      activeBtn.offsetLeft - container.clientWidth / 2 + activeBtn.clientWidth / 2;
    container.scrollTo({ left: Math.max(0, targetScroll), behavior: 'smooth' });
  }, [activeIndexSafe]);

  useEffect(() => {
    if (directLightBrand !== null || !probeKey) return;
    const frameId = window.requestAnimationFrame(() => {
      if (!brandProbeRef.current) return;
      const computedBg = window.getComputedStyle(brandProbeRef.current).backgroundColor;
      const probed = detectLightColor(computedBg);
      if (probed !== null) setProbedLightBrand(probed);
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [directLightBrand, probeKey]);

  const isLightBrand = directLightBrand ?? probedLightBrand;

  if (departments.length === 0) {
    return (
      <div className={`w-full py-16 px-4 text-center ${theme.pageBg}`}>
        <p className={`text-xs font-mono uppercase tracking-widest ${theme.mutedText}`}>
          No departments configured for this storefront yet.
        </p>
      </div>
    );
  }

  const activeDept = departments[activeIndexSafe] || departments[0];
  const { coverPhoto, terms, faqs, photos, profiles, hasSecondaryContent, smartDetailsLabel } =
    resolveActiveDepartmentData(activeDept, galleryItems, operationalTerms);
  const deptCollections = extractCollections(photos);

  const toggleDetails = (open: boolean, collectionName: string | null = null) => {
    setActiveCollection(open ? collectionName : null);
    setIsDetailsOpen(open);
    if (onFlipChange) onFlipChange(open);
  };

  const handleSelect = (idx: number, scrollToCard = false) => {
    toggleDetails(false);
    setIsNavDrawerOpen(false);
    if (onSelectIndex) onSelectIndex(idx);
    else setInternalIndex(idx);

    if (scrollToCard && stageRef.current) {
      stageRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleJumpSection = (sectionId: string) => {
    setIsNavDrawerOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleHover = (hovered: boolean) => {
    setIsPaused(hovered);
    if (onHoverChange) onHoverChange(hovered);
  };

  const handleOpenModal = (dept: HubDepartmentData) => {
    setSelectedDept(dept);
    setIsModalOpen(true);
  };

  const modalDept = selectedDept || activeDept;
  const modalDeptTitle = modalDept?.title?.trim() || HUB_CARD_DEFAULTS.QUICK_INQUIRY_BTN;
  const inquiryTopicList = [
    modalDeptTitle,
    ...departments.map((d) => d.title.trim()).filter((t) => t && t !== modalDeptTitle),
  ];

  const activePill = isLightBrand
    ? 'bg-brand-primary text-zinc-950 border-brand-primary shadow-md shadow-brand-primary/20'
    : 'bg-brand-primary text-white border-brand-primary shadow-md shadow-brand-primary/25';

  const brandBtnText = isLightBrand ? 'text-zinc-950' : 'text-white';
  const portalBrandVars = readBrandCssVars();

  const quickNavLinks = [
    { id: 'about', label: HUB_CARD_DEFAULTS.MOBILE_NAV_ABOUT },
    { id: 'contact', label: HUB_CARD_DEFAULTS.MOBILE_NAV_CONTACT },
  ];

  return (
    <div ref={stageRef} className={STOREFRONT_UI.SECTION.HUB_WRAPPER}>
      <span ref={brandProbeRef} aria-hidden="true" className="sr-only bg-brand-primary pointer-events-none" />

      <div
        className={STOREFRONT_UI.SECTION.HUB_STAGE_STACK}
        onMouseEnter={() => handleHover(true)}
        onMouseLeave={() => handleHover(false)}
      >
        {/* Mobile 3-Bar Menu Button + Swipeable Department Strip */}
        <div className="w-full max-w-6xl mx-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsNavDrawerOpen(true)}
            aria-label={HUB_CARD_DEFAULTS.MOBILE_MENU_LABEL}
            className={`md:hidden px-3 py-2 border text-[11px] whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${theme.controlRadius} ${theme.uiLabel} ${theme.pillStyle}`}
          >
            <Menu className="w-3.5 h-3.5 text-brand-primary" />
            <span>{HUB_CARD_DEFAULTS.MOBILE_MENU_LABEL}</span>
          </button>

          <div
            ref={tabBarRef}
            role="tablist"
            aria-label="Storefront Departments"
            className={`${STOREFRONT_UI.TABS.SWIPE_BAR} flex-1`}
          >
            {departments.map((dept, idx) => {
              const isActive = idx === activeIndexSafe;
              const indexLabel = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;
              const displayTitle = dept.tabLabel?.trim() || dept.title;

              return (
                <button
                  key={idx}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelect(idx)}
                  className={`${STOREFRONT_UI.TABS.SWIPE_PILL} ${theme.controlRadius} ${theme.uiLabel} ${
                    isActive ? activePill : theme.pillStyle
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] ${
                      isActive
                        ? isLightBrand
                          ? 'text-zinc-950/70'
                          : 'text-white/80'
                        : 'opacity-50'
                    }`}
                  >
                    {indexLabel}
                  </span>
                  <span>{displayTitle}</span>
                </button>
              );
            })}
          </div>
        </div>

        {activeDept && (
          <div className="w-full max-w-6xl mx-auto">
            <HubDepartmentCard
              department={activeDept}
              index={activeIndexSafe}
              hasDetails={photos.length > 0 || hasSecondaryContent}
              hasPhotos={photos.length > 0}
              detailsLabel={smartDetailsLabel}
              departmentCover={coverPhoto}
              showCoverInCard={isStaticHero}
              collections={deptCollections}
              profiles={profiles}
              isLightMode={isLightMode}
              isLightBrand={isLightBrand}
              theme={theme}
              themeStyle={themeStyle}
              fonts={fonts}
              onInquire={() => handleOpenModal(activeDept)}
              onOpenDetails={() => toggleDetails(true, null)}
              onSelectCollection={(collectionName) => toggleDetails(true, collectionName)}
            />
          </div>
        )}
      </div>

      {/* Mobile 3-Bar Quick Navigation Sheet */}
      {isNavDrawerOpen &&
        isClient &&
        createPortal(
          <div
            style={portalBrandVars}
            className="fixed inset-0 z-9999 flex items-end sm:items-center justify-center p-3 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setIsNavDrawerOpen(false)}
          >
            <div
              className={`w-full max-w-md border shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 duration-200 ${theme.surfaceRadius} ${theme.surfaceStyle}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="h-0.5 w-full bg-brand-primary" />
              <div className={`px-5 py-4 border-b ${theme.borderColor} flex items-center justify-between gap-3`}>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-brand-primary flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3" />
                    <span>{HUB_CARD_DEFAULTS.MOBILE_DRAWER_EYEBROW}</span>
                  </span>
                  <h4 className={`text-lg mt-0.5 ${fonts.heading}`}>{businessName}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => setIsNavDrawerOpen(false)}
                  aria-label="Close menu"
                  className={`p-2 border transition-colors cursor-pointer ${theme.controlRadius} ${theme.pillStyle}`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
                <div className="space-y-2">
                  <span className={`text-[10px] font-mono uppercase tracking-widest block ${theme.mutedText}`}>
                    {HUB_CARD_DEFAULTS.MOBILE_DRAWER_DEPTS}
                  </span>
                  <div className="space-y-2">
                    {departments.map((dept, idx) => {
                      const isSelected = idx === activeIndexSafe;
                      const indexLabel = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelect(idx, true)}
                          className={`w-full px-3.5 py-3 border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${theme.controlRadius} ${
                            isSelected
                              ? `bg-brand-primary ${brandBtnText} border-brand-primary font-bold`
                              : theme.subCardStyle
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-[11px] font-mono opacity-75 shrink-0">{indexLabel}</span>
                            <span className={`text-sm truncate ${fonts.body}`}>{dept.title}</span>
                          </div>
                          <ArrowUpRight className="w-4 h-4 shrink-0 opacity-80" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className={`pt-4 border-t ${theme.borderColor} space-y-2`}>
                  <span className={`text-[10px] font-mono uppercase tracking-widest block ${theme.mutedText}`}>
                    {HUB_CARD_DEFAULTS.MOBILE_DRAWER_SECTIONS}
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {quickNavLinks.map((sec) => (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => handleJumpSection(sec.id)}
                        className={`px-3 py-2.5 border text-xs flex items-center justify-between gap-2 cursor-pointer ${theme.controlRadius} ${theme.pillStyle}`}
                      >
                        <span className="truncate">{sec.label}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {activeDept && (
        <HubDetailsModal
          isOpen={isDetailsOpen}
          onClose={() => toggleDetails(false)}
          onInquire={() => handleOpenModal(activeDept)}
          department={{ ...activeDept, faqs }}
          photos={photos}
          terms={terms}
          initialCollection={activeCollection}
          isLightMode={isLightMode}
          isLightBrand={isLightBrand}
          themeStyle={themeStyle}
          fonts={fonts}
        />
      )}

      <UniversalLeadModal
        key={modalDeptTitle}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        ctaLabel={modalDept?.ctaLabel?.trim() || HUB_CARD_DEFAULTS.QUICK_INQUIRY_BTN}
        businessName={businessName || 'Our Business'}
        storefrontSlug={storefrontSlug || 'platform-direct'}
        contactEmail={contactEmail || ''}
        contactPhone={contactPhone}
        brandColor={brandColor || 'brand-primary'}
        isLightMode={isLightMode}
        themeStyle={themeStyle || 'industrial'}
        inquiryOptions={inquiryTopicList}
        addonOptions={modalDept?.addons || []}
        addonSelectionMode={modalDept?.addonSelectionMode || 'multiple'}
        showTimeframeFields={
          modalDept?.timeframeMode
            ? modalDept.timeframeMode !== 'off'
            : modalDept?.askTimeframe === true
        }
        allowSpecificDate={
          modalDept?.timeframeMode ? modalDept.timeframeMode === 'calendar' : true
        }
        topicConfigs={topicConfigs}
        lockInitialTopic
      />
    </div>
  );
}