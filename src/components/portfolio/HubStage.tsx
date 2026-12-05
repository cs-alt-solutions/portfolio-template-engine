/* src/components/portfolio/HubStage.tsx */
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import HeroEngine, { HeroEngineProps } from './hero/HeroEngine';
import HubFlow, { HubMobileNavMode } from './content-engine/layouts/HubFlow';
import { Capability, GalleryItem } from './content-engine/types';
import { OperationalTerm } from './content-engine/layouts/hub/PolicyCard';

interface HubStageProps {
  heroProps: Omit<HeroEngineProps, 'isHubMode'>;
  capabilities: Capability[];
  galleryItems: GalleryItem[];
  operationalTerms?: OperationalTerm[];
  themeStyle: string;
  brandColor: string;
  secondaryBrandColor?: string;
  isLightMode: boolean;
  businessName?: string;
  storefrontSlug?: string;
  contactEmail?: string;
}

export default function HubStage({
  heroProps,
  capabilities = [],
  galleryItems = [],
  operationalTerms = [],
  themeStyle,
  brandColor,
  secondaryBrandColor,
  isLightMode,
  businessName,
  storefrontSlug,
  contactEmail,
}: HubStageProps) {
  const departments = useMemo<Capability[]>(() => {
    const safeItems = (capabilities || []).filter(
      (item, index, self) =>
        item && item.title && !item.isAlaCarte && self.findIndex((t) => t.title === item.title) === index
    );
    if (safeItems.length > 0) return safeItems;

    const safeGallery = Array.isArray(galleryItems) ? galleryItems : [];
    const uniqueCategories = Array.from(
      new Set(safeGallery.map((g) => g.category).filter(Boolean))
    ) as string[];
    return uniqueCategories.map((cat) => ({
      title: cat,
      description: `Explore offerings and services under ${cat}.`,
      price: '',
      bullets: [],
      addons: [],
    }));
  }, [capabilities, galleryItems]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isLockedByClick, setIsLockedByClick] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  const storeRecord = heroProps.store as Record<string, unknown> | undefined;
  const socialLinks = storeRecord?.social_links as Record<string, unknown> | undefined;
  const isStaticHero = storeRecord?.hub_hero_static === true;
  const isAutoCycleEnabled = socialLinks?.hub_auto_cycle !== false;

  const rawMobileNav = socialLinks?.hub_mobile_nav;
  const mobileNavMode: HubMobileNavMode =
    rawMobileNav === 'swipe' || rawMobileNav === 'wrapped' || rawMobileNav === 'vertical'
      ? rawMobileNav
      : 'vertical';

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const syncViewport = () => setIsMobileViewport(mq.matches);
    syncViewport();
    mq.addEventListener('change', syncViewport);
    return () => mq.removeEventListener('change', syncViewport);
  }, []);

  // Auto-cycle only on desktop when explicitly enabled and not yet clicked/hovered
  useEffect(() => {
    if (
      !isAutoCycleEnabled ||
      isMobileViewport ||
      departments.length <= 1 ||
      isHovered ||
      isLockedByClick
    ) {
      return;
    }
    const timer = setInterval(() => {
      setActiveIndex((current) => (current + 1) % departments.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isAutoCycleEnabled, isMobileViewport, departments.length, isHovered, isLockedByClick]);

  const activeIndexSafe = departments.length > 0 ? Math.min(activeIndex, departments.length - 1) : 0;
  const activeDept = departments[activeIndexSafe];
  const activeDeptCover =
    activeDept?.coverImage ||
    galleryItems.find(
      (g) =>
        g &&
        g.category?.trim().toLowerCase() === activeDept?.title?.trim().toLowerCase() &&
        g.imageUrl
    )?.imageUrl;

  const syncedStore = {
    ...heroProps.store,
    hero_image: isStaticHero
      ? heroProps.store?.hero_image
      : activeDeptCover || heroProps.store?.hero_image,
  };

  const resolvedPhone =
    typeof socialLinks?.public_phone === 'string' && socialLinks.public_phone.trim()
      ? socialLinks.public_phone.trim()
      : typeof storeRecord?.contact_phone === 'string'
        ? storeRecord.contact_phone.trim()
        : '';

  const handleSelectDept = (idx: number) => {
    setActiveIndex(idx);
    setIsLockedByClick(true);
  };

  return (
    <div className="w-full relative">
      <HeroEngine {...heroProps} store={syncedStore} isHubMode={true} />

      <div id="gallery">
        <HubFlow
          items={departments}
          capabilities={departments}
          galleryItems={galleryItems}
          operationalTerms={operationalTerms}
          themeStyle={themeStyle}
          brandColor={brandColor}
          secondaryBrandColor={secondaryBrandColor}
          isLightMode={isLightMode}
          businessName={businessName}
          storefrontSlug={storefrontSlug}
          contactEmail={contactEmail}
          contactPhone={resolvedPhone}
          isStaticHero={isStaticHero}
          autoCycle={isAutoCycleEnabled && !isMobileViewport}
          mobileNavMode={mobileNavMode}
          controlledActiveIndex={activeIndexSafe}
          onSelectIndex={handleSelectDept}
          onHoverChange={setIsHovered}
          hideStageImage={true}
        />
      </div>
    </div>
  );
}