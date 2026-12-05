/* src/components/portfolio/content-engine/layouts/hub/HubMobileStack.tsx */
'use client';

import React from 'react';
import { THEME_REGISTRY } from '@/utils/themes';
import { getFonts } from '../../utils';
import HubDepartmentCard from './HubDepartmentCard';
import { HubDepartmentData, extractCollections } from './hubCollections';
import { resolveActiveDepartmentData } from './hubHelpers';

export interface ResolvedHubDepartment {
  dept: HubDepartmentData;
  resolved: ReturnType<typeof resolveActiveDepartmentData>;
  collections: ReturnType<typeof extractCollections>;
}

interface HubMobileStackProps {
  entries: ResolvedHubDepartment[];
  isStaticHero: boolean;
  isLightMode: boolean;
  isLightBrand: boolean;
  theme: (typeof THEME_REGISTRY)[string];
  themeStyle: string;
  fonts: ReturnType<typeof getFonts>;
  onInquire: (dept: HubDepartmentData) => void;
  onOpenDetails: (index: number, collectionName?: string | null) => void;
}

export default function HubMobileStack({
  entries,
  isStaticHero,
  isLightMode,
  isLightBrand,
  theme,
  themeStyle,
  fonts,
  onInquire,
  onOpenDetails,
}: HubMobileStackProps) {
  return (
    <div className="md:hidden w-full max-w-6xl mx-auto flex flex-col gap-5">
      {entries.map(({ dept, resolved, collections }, idx) => (
        <HubDepartmentCard
          key={idx}
          department={dept}
          index={idx}
          hasDetails={resolved.photos.length > 0 || resolved.hasSecondaryContent}
          hasPhotos={resolved.photos.length > 0}
          detailsLabel={resolved.smartDetailsLabel}
          departmentCover={resolved.coverPhoto}
          showCoverInCard={isStaticHero}
          collections={collections}
          profiles={resolved.profiles}
          isLightMode={isLightMode}
          isLightBrand={isLightBrand}
          theme={theme}
          themeStyle={themeStyle}
          fonts={fonts}
          onInquire={() => onInquire(dept)}
          onOpenDetails={() => onOpenDetails(idx, null)}
          onSelectCollection={(collectionName) => onOpenDetails(idx, collectionName)}
        />
      ))}
    </div>
  );
}