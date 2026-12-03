/* eslint-disable @next/next/no-img-element */
/* src/components/portfolio/content-engine/layouts/hub/HubDepartmentCard.tsx */
'use client';

import React from 'react';
import { ArrowRight, Sparkles, Images, FileText, ExternalLink } from 'lucide-react';
import { THEME_REGISTRY, ThemeDefinition } from '@/utils/themes';
import { HUB_CARD_DEFAULTS } from '@/utils/glossary';
import HubCollectionStrip from './HubCollectionStrip';
import {
  CollectionProfile,
  HubCollectionPhoto,
  HubDepartmentData,
  PhotoCollectionGroup,
  normalizeExternalUrl,
} from './hubCollections';

interface HubDepartmentCardProps {
  department: HubDepartmentData;
  index: number;
  hasDetails: boolean;
  hasPhotos?: boolean;
  detailsLabel?: string;
  departmentCover?: HubCollectionPhoto;
  showCoverInCard?: boolean;
  collections?: PhotoCollectionGroup[];
  profiles?: CollectionProfile[];
  isLightMode: boolean;
  isLightBrand?: boolean;
  theme?: ThemeDefinition;
  themeStyle?: string;
  fonts: { heading: string; body: string };
  onInquire: () => void;
  onOpenDetails: () => void;
  onSelectCollection?: (collectionName: string) => void;
}

export default function HubDepartmentCard({
  department,
  index,
  hasDetails,
  hasPhotos = true,
  detailsLabel = HUB_CARD_DEFAULTS.DETAILS_BTN,
  departmentCover,
  showCoverInCard = false,
  collections = [],
  profiles = [],
  isLightMode,
  isLightBrand = false,
  theme: passedTheme,
  themeStyle = 'industrial',
  fonts,
  onInquire,
  onOpenDetails,
  onSelectCollection,
}: HubDepartmentCardProps) {
  const theme = passedTheme || THEME_REGISTRY[themeStyle] || THEME_REGISTRY['industrial'];

  const primaryBtn = isLightBrand
    ? 'bg-brand-primary text-zinc-950 border-brand-primary hover:brightness-95 shadow-lg shadow-brand-primary/20'
    : 'bg-brand-primary text-white border-brand-primary hover:brightness-110 shadow-lg shadow-brand-primary/25';

  const priceAccent = isLightMode && isLightBrand ? 'text-zinc-900' : 'text-brand-primary';
  const indexLabel = index + 1 < 10 ? `0${index + 1}` : `${index + 1}`;
  const ctaText = department.ctaLabel?.trim() || HUB_CARD_DEFAULTS.QUICK_INQUIRY_BTN;
  const resolvedDetailsLabel = department.detailsLabel?.trim() || detailsLabel;
  const bookingHref = normalizeExternalUrl(department.bookingUrl);
  const bookingText = department.bookingLabel?.trim() || HUB_CARD_DEFAULTS.BOOK_ONLINE_BTN;

  const hasGroupCards = collections.length > 0 || profiles.length > 0;
  const renderCardCover = Boolean(showCoverInCard && departmentCover?.url);
  const showTopDetailsBtn = hasDetails && !hasGroupCards && !renderCardCover;

  const coverFp = departmentCover?.focalPoint || { x: 50, y: 50 };
  const isCoverContain = departmentCover?.imageFit === 'contain';
  const coverZoom = !isCoverContain && departmentCover?.imageZoom ? departmentCover.imageZoom : 1;

  return (
    <div
      key={department.title}
      className={`overflow-hidden animate-in fade-in duration-300 ${theme.surfaceRadius} ${theme.surfaceStyle}`}
    >
      <div className="p-6 md:p-8 flex flex-col gap-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Left: Department Eyebrow, Title, Description & Action Buttons */}
          <div className="space-y-4 max-w-2xl flex-1">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <div
                  className={`inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-mono uppercase tracking-widest border ${theme.controlRadius} ${theme.chipStyle}`}
                >
                  <Sparkles className="w-3 h-3 text-brand-primary" />
                  <span>
                    {HUB_CARD_DEFAULTS.DEPARTMENT_PREFIX} {indexLabel}
                  </span>
                </div>

                {department.price && (
                  <span
                    className={`px-3 py-1 text-[11px] font-mono font-bold border ${theme.controlRadius} ${priceAccent} ${theme.chipStyle}`}
                  >
                    {department.price}
                  </span>
                )}
              </div>

              <h3 className={`text-2xl md:text-4xl leading-tight ${fonts.heading}`}>
                {department.title}
              </h3>

              {department.description && (
                <p
                  className={`text-sm md:text-base leading-relaxed whitespace-pre-line ${theme.mutedText} ${fonts.body}`}
                >
                  {department.description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onInquire}
                className={`inline-flex items-center justify-center gap-2 px-6 py-3.5 text-xs border transition-all cursor-pointer ${theme.controlRadius} ${theme.uiLabel} ${primaryBtn}`}
              >
                <span>{ctaText}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {bookingHref && (
                <a
                  href={bookingHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center justify-center gap-2 px-5 py-3.5 text-xs border transition-all shadow-sm cursor-pointer ${theme.controlRadius} ${theme.uiLabel} ${theme.pillStyle}`}
                >
                  <span>{bookingText}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-brand-primary" />
                </a>
              )}

              {showTopDetailsBtn && (
                <button
                  type="button"
                  onClick={onOpenDetails}
                  className={`inline-flex items-center justify-center gap-2 px-5 py-3.5 text-xs border transition-all shadow-sm cursor-pointer ${theme.controlRadius} ${theme.uiLabel} ${theme.pillStyle}`}
                >
                  {hasPhotos ? (
                    <Images className="w-4 h-4 text-brand-primary" />
                  ) : (
                    <FileText className="w-4 h-4 text-brand-primary" />
                  )}
                  <span>{resolvedDetailsLabel}</span>
                </button>
              )}
            </div>
          </div>

          {/* Right: Department Primary Cover (active when Main Hero is locked static) */}
          {renderCardCover && departmentCover && (
            <button
              type="button"
              onClick={onOpenDetails}
              className={`group relative w-full lg:w-88 aspect-16/10 shrink-0 overflow-hidden border ${theme.borderColor} bg-black/40 shadow-lg cursor-pointer ${theme.surfaceRadius}`}
            >
              {isCoverContain ? (
                <>
                  <img
                    src={departmentCover.url}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-45 pointer-events-none"
                  />
                  <img
                    src={departmentCover.url}
                    alt={department.title}
                    className="relative z-10 w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                </>
              ) : (
                <img
                  src={departmentCover.url}
                  alt={department.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  style={{
                    objectPosition: `${coverFp.x}% ${coverFp.y}%`,
                    transform: coverZoom > 1 ? `scale(${coverZoom})` : undefined,
                    transformOrigin: `${coverFp.x}% ${coverFp.y}%`,
                  }}
                />
              )}

              {hasDetails && (
                <span
                  className={`absolute bottom-2.5 right-2.5 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] border backdrop-blur-md shadow-md transition-transform group-hover:scale-105 ${theme.controlRadius} ${theme.uiLabel} ${theme.pillStyle}`}
                >
                  <Images className="w-3.5 h-3.5 text-brand-primary" />
                  <span>{resolvedDetailsLabel}</span>
                </span>
              )}
            </button>
          )}
        </div>

        <HubCollectionStrip
          bullets={department.bullets || []}
          collections={collections}
          profiles={profiles}
          theme={theme}
          themeStyle={themeStyle}
          fonts={fonts}
          onSelectCollection={(name) =>
            onSelectCollection ? onSelectCollection(name) : onOpenDetails()
          }
        />
      </div>
    </div>
  );
}