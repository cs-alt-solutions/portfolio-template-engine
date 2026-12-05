/* src/components/portfolio/content-engine/layouts/hub/HubTabBar.tsx */
'use client';

import React, { useEffect, useRef } from 'react';
import { THEME_REGISTRY } from '@/utils/themes';
import { STOREFRONT_UI } from '@/utils/responsive';
import { HubDepartmentData } from './hubCollections';

export type HubMobileNavMode = 'vertical' | 'wrapped' | 'swipe';

interface HubTabBarProps {
  departments: HubDepartmentData[];
  activeIndex: number;
  mobileNavMode: HubMobileNavMode;
  isLightBrand: boolean;
  theme: (typeof THEME_REGISTRY)[string];
  onSelect: (index: number) => void;
}

export default function HubTabBar({
  departments,
  activeIndex,
  mobileNavMode,
  isLightBrand,
  theme,
  onSelect,
}: HubTabBarProps) {
  const tabBarRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // Keep active tab centered only when using the horizontal mobile swipe strip
  useEffect(() => {
    if (mobileNavMode !== 'swipe') return;
    const container = tabBarRef.current;
    const activeBtn = tabRefs.current[activeIndex];
    if (!container || !activeBtn) return;
    if (container.scrollWidth <= container.clientWidth) return;

    const targetScroll =
      activeBtn.offsetLeft - container.clientWidth / 2 + activeBtn.clientWidth / 2;
    container.scrollTo({ left: Math.max(0, targetScroll), behavior: 'smooth' });
  }, [activeIndex, mobileNavMode]);

  const activePill = isLightBrand
    ? 'bg-brand-primary text-zinc-950 border-brand-primary shadow-md shadow-brand-primary/20'
    : 'bg-brand-primary text-white border-brand-primary shadow-md shadow-brand-primary/25';

  const barClass =
    mobileNavMode === 'wrapped'
      ? 'w-full max-w-6xl mx-auto flex flex-wrap items-center justify-center gap-2 py-1'
      : mobileNavMode === 'vertical'
        ? 'hidden md:flex w-full max-w-6xl mx-auto flex-wrap items-center justify-center gap-2 py-1'
        : STOREFRONT_UI.TABS.SWIPE_BAR;

  const pillBaseClass =
    mobileNavMode === 'wrapped'
      ? 'px-3.5 py-2 md:px-4 md:py-2.5 border text-[11px] transition-all duration-300 flex items-center gap-2 cursor-pointer'
      : STOREFRONT_UI.TABS.SWIPE_PILL;

  return (
    <div ref={tabBarRef} role="tablist" aria-label="Storefront Departments" className={barClass}>
      {departments.map((dept, idx) => {
        const isActive = idx === activeIndex;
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
            onClick={() => onSelect(idx)}
            className={`${pillBaseClass} ${theme.controlRadius} ${theme.uiLabel} ${
              isActive ? activePill : theme.pillStyle
            }`}
          >
            <span
              className={`font-mono text-[10px] ${
                isActive ? (isLightBrand ? 'text-zinc-950/70' : 'text-white/80') : 'opacity-50'
              }`}
            >
              {indexLabel}
            </span>
            <span>{displayTitle}</span>
          </button>
        );
      })}
    </div>
  );
}