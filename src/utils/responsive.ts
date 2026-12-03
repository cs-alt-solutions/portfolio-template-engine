/* src/utils/responsive.ts */

/**
 * SINGLE SOURCE OF TRUTH: Storefront Mobile, Tablet & Desktop Layout System
 * Centralizes responsive spacing, swipeable mobile tab bars, card grids,
 * thumbnail proportions, and modal shells across all storefront flows.
 */
export const STOREFRONT_UI = {
  // 1. Section & Page Wrappers
  SECTION: {
    HUB_WRAPPER: 'w-full pb-14 md:pb-24 px-3 sm:px-6 md:px-8 relative z-20',
    HUB_STAGE_STACK: 'w-full mx-auto relative z-30 pt-5 md:pt-8 flex flex-col items-center gap-4 md:gap-5',
    BAND_COMPACT: 'py-12 sm:py-14 md:py-16 px-4 sm:px-6',
    BAND_STANDARD: 'py-14 sm:py-16 md:py-20 px-4 sm:px-6',
  },

  // 2. Mobile-First Navigation & Filter Bars
  TABS: {
    // Single-row swipeable strip on phones; centered wrap on tablet/desktop
    SWIPE_BAR:
      'w-full max-w-6xl mx-auto flex flex-nowrap md:flex-wrap items-center justify-start md:justify-center gap-2 overflow-x-auto no-scrollbar py-1 px-0.5 snap-x snap-mandatory',
    SWIPE_PILL:
      'px-3.5 py-2 md:px-4 md:py-2.5 border text-[11px] whitespace-nowrap shrink-0 snap-center transition-all duration-300 flex items-center gap-2 cursor-pointer',
    FILTER_PILL:
      'px-3 py-1.5 sm:px-3.5 sm:py-2 border text-[10px] sm:text-[11px] whitespace-nowrap shrink-0 transition-all cursor-pointer',
  },

  // 3. Cards, Grids & Media Proportions
  CARD: {
    SPOTLIGHT_PAD: 'p-5 sm:p-6 md:p-8 flex flex-col gap-5 md:gap-6',
    SUBCARD_PAD: 'p-4 md:p-5 flex flex-col gap-3 md:gap-3.5',
    BULLET_PAD: 'p-3.5 md:p-4 flex items-start gap-2.5 sm:gap-3',
    GROUP_GRID: 'grid grid-cols-1 md:grid-cols-2 gap-3.5 md:gap-4',
    // Compact side-by-side square thumbnail so mobile cards never stack into tall banners
    THUMB_SQUARE: 'relative w-20 h-20 sm:w-28 sm:h-28 shrink-0 overflow-hidden',
    COVER_ASIDE: 'relative w-full lg:w-88 aspect-16/10 shrink-0 overflow-hidden',
  },

  // 4. Mobile-Safe Modals
  MODAL: {
    OVERLAY:
      'fixed inset-0 z-9999 flex items-center justify-center p-2.5 sm:p-5 md:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200',
    SHELL_WIDE: 'w-[96vw] max-w-7xl max-h-[92vh]',
    SHELL_NARROW: 'w-[95vw] max-w-3xl max-h-[92vh]',
    HEADER:
      'px-4 py-3.5 sm:px-6 sm:py-4 md:px-8 md:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0',
    BODY: 'p-4 sm:p-6 md:p-8 overflow-y-auto flex-1 space-y-4 sm:space-y-5',
  },

  // 5. Responsive Action Buttons
  BUTTON: {
    PRIMARY:
      'inline-flex items-center justify-center gap-2 px-5 py-3 md:px-6 md:py-3.5 text-xs border transition-all cursor-pointer',
    SECONDARY:
      'inline-flex items-center justify-center gap-2 px-4 py-3 md:px-5 md:py-3.5 text-xs border transition-all shadow-sm cursor-pointer',
    MODAL_PRIMARY:
      'inline-flex items-center gap-1.5 px-4 py-2.5 sm:px-5 sm:py-3 text-[11px] sm:text-xs border transition-all shadow-lg cursor-pointer',
    MODAL_SECONDARY:
      'inline-flex items-center gap-1.5 px-3.5 py-2.5 sm:px-4 sm:py-3 text-[11px] sm:text-xs border transition-all cursor-pointer',
  },

  // 6. Fluid Typography Scale
  TYPE: {
    CARD_H3: 'text-2xl md:text-4xl leading-tight',
    MODAL_H4: 'text-lg sm:text-xl md:text-3xl leading-snug line-clamp-2',
    SUBCARD_H4: 'text-base md:text-lg leading-snug',
    LEAD: 'text-sm md:text-base leading-relaxed',
    BODY: 'text-xs md:text-sm leading-relaxed',
  },
} as const;