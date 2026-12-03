/* src/components/portfolio/content-engine/layouts/hub/HubDetailsModal.tsx */
'use client';

import React, { useState, useEffect, useMemo, useCallback, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { X, ShieldCheck, ArrowRight, ExternalLink } from 'lucide-react';
import { THEME_REGISTRY } from '@/utils/themes';
import { STOREFRONT_UI } from '@/utils/responsive';
import { HUB_DETAILS_DEFAULTS } from '@/utils/glossary';
import PolicyCard, { OperationalTerm } from './PolicyCard';
import HubStoryGallery from './HubStoryGallery';
import HubFaqAccordion from './HubFaqAccordion';
import HubCollectionProfilePanel from './HubCollectionProfilePanel';
import {
  HubCollectionPhoto,
  HubDepartmentData,
  extractCollections,
  mergeCollectionsWithProfiles,
  normalizeExternalUrl,
} from './hubCollections';
import { readBrandCssVars } from './hubHelpers';

export type { OperationalTerm } from './PolicyCard';
export type { HubPhoto } from './HubStoryGallery';

const emptySubscribe = () => () => {};

interface HubDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInquire: () => void;
  department: HubDepartmentData;
  photos: HubCollectionPhoto[];
  terms: OperationalTerm[];
  initialCollection?: string | null;
  isLightMode: boolean;
  isLightBrand?: boolean;
  themeStyle?: string;
  fonts: { heading: string; body: string };
}

export default function HubDetailsModal({
  isOpen,
  onClose,
  onInquire,
  department,
  photos,
  terms,
  initialCollection = null,
  isLightMode,
  isLightBrand = false,
  themeStyle = 'industrial',
  fonts,
}: HubDetailsModalProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [isGalleryZoomed, setIsGalleryZoomed] = useState(false);
  const [selection, setSelection] = useState<{ key: string; value: string } | null>(null);

  const sessionKey = `${department.title}::${initialCollection || 'ALL'}`;
  const activeCollection =
    selection && selection.key === sessionKey
      ? selection.value
      : initialCollection || 'ALL';

  const handleSelectCollection = (next: string) => {
    setSelection({ key: sessionKey, value: next });
  };

  const handleClose = useCallback(() => {
    setSelection(null);
    setIsGalleryZoomed(false);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isGalleryZoomed) handleClose();
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, isGalleryZoomed, handleClose]);

  const collections = useMemo(() => extractCollections(photos), [photos]);
  const spotlightEntries = useMemo(
    () => mergeCollectionsWithProfiles(collections, department.collectionProfiles),
    [collections, department.collectionProfiles]
  );

  const isViewingAll = !activeCollection || activeCollection === 'ALL';

  const activeEntry = useMemo(() => {
    if (isViewingAll) return undefined;
    const target = activeCollection.toLowerCase();
    return spotlightEntries.find((e) => e.name.toLowerCase() === target);
  }, [spotlightEntries, activeCollection, isViewingAll]);

  const filteredPhotos = useMemo(() => {
    if (isViewingAll) return photos;
    const target = activeCollection.toLowerCase();
    return photos.filter((p) => p.collection?.trim().toLowerCase() === target);
  }, [photos, activeCollection, isViewingAll]);

  if (!isOpen || !isClient) return null;

  const theme = THEME_REGISTRY[themeStyle] || THEME_REGISTRY['industrial'];
  const validFaqs = (department.faqs || []).filter((f) => f && f.question?.trim() && f.answer?.trim());

  const hasProfileContent = isViewingAll
    ? spotlightEntries.some((e) => e.bio || e.subtitle || e.highlights.length > 0)
    : Boolean(activeEntry && (activeEntry.bio || activeEntry.subtitle || activeEntry.highlights.length > 0));

  const showDeptWideInfo = isViewingAll || spotlightEntries.length === 0;
  const showPhotoColumn = filteredPhotos.length > 0;
  const hasRightColumn =
    hasProfileContent || (showDeptWideInfo && (terms.length > 0 || validFaqs.length > 0));
  const hasBoth = showPhotoColumn && hasRightColumn;

  const showFilterBar =
    spotlightEntries.length > 1 ||
    (spotlightEntries.length === 1 && photos.length > spotlightEntries[0].photoCount);

  const badgeLabel = hasBoth
    ? HUB_DETAILS_DEFAULTS.PHOTOS_DETAILS_BADGE
    : showPhotoColumn
      ? HUB_DETAILS_DEFAULTS.STORY_GALLERY_BADGE
      : validFaqs.length > 0 && terms.length === 0 && !hasProfileContent
        ? HUB_DETAILS_DEFAULTS.FAQS_ONLY_BADGE
        : HUB_DETAILS_DEFAULTS.BOOKING_DETAILS_BADGE;

  const brandBtnText = isLightBrand ? 'text-zinc-950' : 'text-white';
  const ctaText = department.ctaLabel?.trim() || HUB_DETAILS_DEFAULTS.QUICK_INQUIRY_BTN;
  const bookingHref = normalizeExternalUrl(department.bookingUrl);
  const bookingText = department.bookingLabel?.trim() || 'Book Online';
  const portalBrandVars = readBrandCssVars();

  return createPortal(
    <div
      style={portalBrandVars}
      className={STOREFRONT_UI.MODAL.OVERLAY}
      onClick={handleClose}
    >
      <div
        className={`relative ${hasBoth ? STOREFRONT_UI.MODAL.SHELL_WIDE : STOREFRONT_UI.MODAL.SHELL_NARROW} border shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 ${theme.surfaceRadius} ${theme.surfaceStyle}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-0.5 w-full bg-brand-primary shrink-0" />

        <div className={`${STOREFRONT_UI.MODAL.HEADER} border-b ${theme.borderColor}`}>
          <div className="flex items-start justify-between gap-3 min-w-0">
            <div className="min-w-0 space-y-1">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 bg-brand-primary ${brandBtnText} text-[10px] font-mono font-bold uppercase tracking-widest whitespace-nowrap ${theme.controlRadius}`}
              >
                {badgeLabel}
              </span>
              <h4 className={`${STOREFRONT_UI.TYPE.MODAL_H4} ${fonts.heading}`}>
                {department.title}
              </h4>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Close modal"
              className={`sm:hidden p-2 border transition-colors shrink-0 cursor-pointer ${theme.controlRadius} ${theme.pillStyle}`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {bookingHref && (
              <a
                href={bookingHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`${STOREFRONT_UI.BUTTON.MODAL_SECONDARY} ${theme.controlRadius} ${theme.uiLabel} ${theme.pillStyle}`}
              >
                <span>{bookingText}</span>
                <ExternalLink className="w-3.5 h-3.5 text-brand-primary" />
              </a>
            )}

            <button
              type="button"
              onClick={() => {
                handleClose();
                onInquire();
              }}
              className={`${STOREFRONT_UI.BUTTON.MODAL_PRIMARY} bg-brand-primary ${brandBtnText} border-brand-primary hover:brightness-110 ${theme.controlRadius} ${theme.uiLabel}`}
            >
              <span>{ctaText}</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Close modal"
              className={`hidden sm:inline-flex p-2.5 border transition-colors cursor-pointer ${theme.controlRadius} ${theme.pillStyle}`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className={STOREFRONT_UI.MODAL.BODY}>
          {showFilterBar && (
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => handleSelectCollection('ALL')}
                className={`${STOREFRONT_UI.TABS.FILTER_PILL} ${theme.controlRadius} ${theme.uiLabel} ${
                  isViewingAll
                    ? `bg-brand-primary ${brandBtnText} border-brand-primary shadow-sm`
                    : theme.pillStyle
                }`}
              >
                All{photos.length > 0 ? ` (${photos.length})` : ''}
              </button>

              {spotlightEntries.map((entry) => {
                const isSelected = !isViewingAll && activeCollection.toLowerCase() === entry.name.toLowerCase();
                return (
                  <button
                    key={entry.name}
                    type="button"
                    onClick={() => handleSelectCollection(entry.name)}
                    className={`${STOREFRONT_UI.TABS.FILTER_PILL} ${theme.controlRadius} ${theme.uiLabel} ${
                      isSelected
                        ? `bg-brand-primary ${brandBtnText} border-brand-primary shadow-sm`
                        : theme.pillStyle
                    }`}
                  >
                    {entry.name}
                    {entry.photoCount > 0 ? ` (${entry.photoCount})` : ''}
                  </button>
                );
              })}
            </div>
          )}

          <div className={`grid grid-cols-1 ${hasBoth ? 'lg:grid-cols-12' : ''} gap-5 lg:gap-8 items-start`}>
            {showPhotoColumn && (
              <div className={hasBoth ? 'lg:col-span-7' : ''}>
                <HubStoryGallery
                  key={`${department.title}-${activeCollection}`}
                  photos={filteredPhotos}
                  departmentTitle={
                    !isViewingAll
                      ? `${department.title} — ${activeCollection}`
                      : department.title
                  }
                  isLightMode={isLightMode}
                  themeStyle={themeStyle}
                  bodyFont={fonts.body}
                  headingFont={fonts.heading}
                  onZoomChange={setIsGalleryZoomed}
                />
              </div>
            )}

            {hasRightColumn && (
              <div className={`${hasBoth ? 'lg:col-span-5' : ''} space-y-5 sm:space-y-6`}>
                <HubCollectionProfilePanel
                  activeEntry={activeEntry}
                  allEntries={spotlightEntries}
                  isViewingAll={isViewingAll}
                  theme={theme}
                  themeStyle={themeStyle}
                  fonts={fonts}
                  onSelectEntry={handleSelectCollection}
                />

                {showDeptWideInfo && (
                  <>
                    <HubFaqAccordion
                      key={`faqs-${department.title}`}
                      faqs={validFaqs}
                      isLightMode={isLightMode}
                      themeStyle={themeStyle}
                      cardRadius={theme.surfaceRadius}
                      bodyFont={fonts.body}
                    />

                    {terms.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest opacity-80">
                          <ShieldCheck className="w-3.5 h-3.5 opacity-80" />
                          <span>{HUB_DETAILS_DEFAULTS.POLICIES_HEADING}</span>
                        </div>

                        <div className="space-y-3.5">
                          {terms.map((term, idx) => (
                            <PolicyCard
                              key={idx}
                              term={term}
                              isLightMode={isLightMode}
                              themeStyle={themeStyle}
                              bodyFont={fonts.body}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}