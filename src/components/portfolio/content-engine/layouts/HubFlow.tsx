/* src/components/portfolio/content-engine/layouts/HubFlow.tsx */
'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import UniversalLeadModal from '../../UniversalLeadModal';
import { getFonts } from '../utils';
import { THEME_REGISTRY } from '@/utils/themes';
import { STOREFRONT_UI } from '@/utils/responsive';
import { HUB_CARD_DEFAULTS } from '@/utils/glossary';
import HubDepartmentCard from './hub/HubDepartmentCard';
import HubDetailsModal, { OperationalTerm } from './hub/HubDetailsModal';
import HubTabBar, { HubMobileNavMode } from './hub/HubTabBar';
import HubMobileStack, { ResolvedHubDepartment } from './hub/HubMobileStack';
import { HubDepartmentData, extractCollections } from './hub/hubCollections';
import {
  FramedGalleryItem,
  slugifyDept,
  detectLightColor,
  resolveHubDepartments,
  buildHubTopicConfigs,
  resolveActiveDepartmentData,
} from './hub/hubHelpers';

export { slugifyDept };
export type { HubMobileNavMode };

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
  mobileNavMode?: HubMobileNavMode;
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
  mobileNavMode = 'vertical',
  controlledActiveIndex,
  onSelectIndex,
  onHoverChange,
  onFlipChange,
}: HubFlowProps) {
  const departments = useMemo(
    () => resolveHubDepartments(items, capabilities, galleryItems),
    [items, capabilities, galleryItems]
  );

  const resolvedDepartments = useMemo<ResolvedHubDepartment[]>(
    () =>
      departments.map((dept) => {
        const resolved = resolveActiveDepartmentData(dept, galleryItems, operationalTerms);
        return { dept, resolved, collections: extractCollections(resolved.photos) };
      }),
    [departments, galleryItems, operationalTerms]
  );

  const topicConfigs = useMemo(() => buildHubTopicConfigs(departments), [departments]);

  const isControlled = typeof controlledActiveIndex === 'number';
  const [internalIndex, setInternalIndex] = useState(0);
  const [detailsDeptIndex, setDetailsDeptIndex] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [activeCollection, setActiveCollection] = useState<string | null>(null);
  const [selectedDept, setSelectedDept] = useState<HubDepartmentData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  const directLightBrand = detectLightColor(brandColor);
  const [probedLightBrand, setProbedLightBrand] = useState(false);
  const brandProbeRef = useRef<HTMLSpanElement | null>(null);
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
      isControlled || !autoCycle || isMobileViewport ||
      departments.length <= 1 || isPaused || isDetailsOpen || isModalOpen
    ) return;
    const timer = setInterval(() => {
      setInternalIndex((current) => (current + 1) % departments.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isControlled, autoCycle, isMobileViewport, departments.length, isPaused, isDetailsOpen, isModalOpen]);

  useEffect(() => {
    if (directLightBrand !== null || !probeKey) return;
    const frameId = window.requestAnimationFrame(() => {
      if (!brandProbeRef.current) return;
      const probed = detectLightColor(window.getComputedStyle(brandProbeRef.current).backgroundColor);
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

  const activeEntry = resolvedDepartments[activeIndexSafe] || resolvedDepartments[0];
  const modalDetailsEntry = resolvedDepartments[detailsDeptIndex ?? activeIndexSafe] || activeEntry;

  const toggleDetails = (open: boolean, collectionName: string | null = null, deptIdx?: number) => {
    setDetailsDeptIndex(open && typeof deptIdx === 'number' ? deptIdx : null);
    setActiveCollection(open ? collectionName : null);
    setIsDetailsOpen(open);
    if (onFlipChange) onFlipChange(open);
  };

  const handleSelect = (idx: number) => {
    toggleDetails(false);
    if (onSelectIndex) onSelectIndex(idx);
    else setInternalIndex(idx);
  };

  const handleHover = (hovered: boolean) => {
    setIsPaused(hovered);
    if (onHoverChange) onHoverChange(hovered);
  };

  const handleOpenModal = (dept: HubDepartmentData) => {
    setSelectedDept(dept);
    setIsModalOpen(true);
  };

  const modalDept = selectedDept || activeEntry.dept;
  const modalDeptTitle = modalDept?.title?.trim() || HUB_CARD_DEFAULTS.QUICK_INQUIRY_BTN;
  const inquiryTopicList = [
    modalDeptTitle,
    ...departments.map((d) => d.title.trim()).filter((t) => t && t !== modalDeptTitle),
  ];

  return (
    <div className={STOREFRONT_UI.SECTION.HUB_WRAPPER}>
      <span ref={brandProbeRef} aria-hidden="true" className="sr-only bg-brand-primary pointer-events-none" />

      <div
        className={STOREFRONT_UI.SECTION.HUB_STAGE_STACK}
        onMouseEnter={() => handleHover(true)}
        onMouseLeave={() => handleHover(false)}
      >
        <HubTabBar
          departments={departments}
          activeIndex={activeIndexSafe}
          mobileNavMode={mobileNavMode}
          isLightBrand={isLightBrand}
          theme={theme}
          onSelect={handleSelect}
        />

        {mobileNavMode === 'vertical' && (
          <HubMobileStack
            entries={resolvedDepartments}
            isStaticHero={isStaticHero}
            isLightMode={isLightMode}
            isLightBrand={isLightBrand}
            theme={theme}
            themeStyle={themeStyle}
            fonts={fonts}
            onInquire={handleOpenModal}
            onOpenDetails={(idx, col) => toggleDetails(true, col ?? null, idx)}
          />
        )}

        {activeEntry && (
          <div className={`w-full max-w-6xl mx-auto ${mobileNavMode === 'vertical' ? 'hidden md:block' : 'block'}`}>
            <HubDepartmentCard
              department={activeEntry.dept}
              index={activeIndexSafe}
              hasDetails={activeEntry.resolved.photos.length > 0 || activeEntry.resolved.hasSecondaryContent}
              hasPhotos={activeEntry.resolved.photos.length > 0}
              detailsLabel={activeEntry.resolved.smartDetailsLabel}
              departmentCover={activeEntry.resolved.coverPhoto}
              showCoverInCard={isStaticHero}
              collections={activeEntry.collections}
              profiles={activeEntry.resolved.profiles}
              isLightMode={isLightMode}
              isLightBrand={isLightBrand}
              theme={theme}
              themeStyle={themeStyle}
              fonts={fonts}
              onInquire={() => handleOpenModal(activeEntry.dept)}
              onOpenDetails={() => toggleDetails(true, null, activeIndexSafe)}
              onSelectCollection={(col) => toggleDetails(true, col, activeIndexSafe)}
            />
          </div>
        )}
      </div>

      {modalDetailsEntry && (
        <HubDetailsModal
          isOpen={isDetailsOpen}
          onClose={() => toggleDetails(false)}
          onInquire={() => handleOpenModal(modalDetailsEntry.dept)}
          department={{ ...modalDetailsEntry.dept, faqs: modalDetailsEntry.resolved.faqs }}
          photos={modalDetailsEntry.resolved.photos}
          terms={modalDetailsEntry.resolved.terms}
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
          modalDept?.timeframeMode ? modalDept.timeframeMode !== 'off' : modalDept?.askTimeframe === true
        }
        allowSpecificDate={modalDept?.timeframeMode ? modalDept.timeframeMode === 'calendar' : true}
        topicConfigs={topicConfigs}
        lockInitialTopic
      />
    </div>
  );
}