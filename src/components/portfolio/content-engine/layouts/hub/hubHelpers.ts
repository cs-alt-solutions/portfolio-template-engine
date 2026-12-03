/* src/components/portfolio/content-engine/layouts/hub/hubHelpers.ts */
import type React from 'react';
import type { DepartmentFaq, GalleryItem } from '../../types';
import type { TopicConfig } from '../../../UniversalLeadModal';
import type { OperationalTerm } from './PolicyCard';
import type { HubCollectionPhoto, HubDepartmentData } from './hubCollections';

export interface FramedGalleryItem extends GalleryItem {
  focalPoint?: { x: number; y: number };
  imageFit?: 'cover' | 'contain';
  imageZoom?: number;
  collection?: string;
  isCollectionCover?: boolean;
}

export const slugifyDept = (text: string) =>
  (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

export function readBrandCssVars(): React.CSSProperties {
  if (typeof window === 'undefined') return {};
  const mainEl = document.querySelector('main') || document.documentElement;
  const computed = window.getComputedStyle(mainEl);
  const primary = computed.getPropertyValue('--brand-primary').trim();
  const secondary = computed.getPropertyValue('--brand-secondary').trim();
  const vars: Record<string, string> = {};
  if (primary) vars['--brand-primary'] = primary;
  if (secondary) vars['--brand-secondary'] = secondary;
  return vars as React.CSSProperties;
}

export function detectLightColor(raw?: string): boolean | null {
  if (!raw) return null;
  const val = raw.trim().toLowerCase();

  const hexMatch = val.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) {
      hex = hex
        .split('')
        .map((c) => c + c)
        .join('');
    }
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 >= 150;
  }

  const rgbMatch = val.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?/);
  if (rgbMatch) {
    const alpha = rgbMatch[4] !== undefined ? parseFloat(rgbMatch[4]) : 1;
    if (alpha === 0) return null;
    const r = parseFloat(rgbMatch[1]);
    const g = parseFloat(rgbMatch[2]);
    const b = parseFloat(rgbMatch[3]);
    return (r * 299 + g * 587 + b * 114) / 1000 >= 150;
  }

  const oklchMatch = val.match(/^oklch\(\s*([\d.]+)(%?)/);
  if (oklchMatch) {
    const rawL = parseFloat(oklchMatch[1]);
    const l = oklchMatch[2] === '%' ? rawL / 100 : rawL;
    return l >= 0.66;
  }

  const twMatch = val.match(/^([a-z]+)-(\d{2,3})$/);
  if (twMatch) {
    const [, hue, shadeStr] = twMatch;
    const shade = parseInt(shadeStr, 10);
    if (shade <= 300) return true;
    if (
      shade === 400 &&
      ['yellow', 'lime', 'amber', 'stone', 'neutral', 'zinc', 'gray', 'slate', 'cyan', 'emerald', 'teal', 'sky'].includes(
        hue
      )
    ) {
      return true;
    }
    if (shade === 500 && ['yellow', 'lime', 'amber'].includes(hue)) return true;
    return false;
  }

  return null;
}

export function resolveHubDepartments(
  items: HubDepartmentData[],
  capabilities: HubDepartmentData[],
  galleryItems: FramedGalleryItem[]
): HubDepartmentData[] {
  const rawList = [...(items || []), ...(capabilities || [])];
  const safeItems = rawList.filter(
    (item, index, self) =>
      item &&
      item.title &&
      !item.isAlaCarte &&
      self.findIndex((t) => t.title.trim().toLowerCase() === item.title.trim().toLowerCase()) === index
  );
  if (safeItems.length > 0) return safeItems;

  const safeGallery = Array.isArray(galleryItems) ? galleryItems : [];
  const uniqueCategories = Array.from(new Set(safeGallery.map((g) => g.category).filter(Boolean))) as string[];
  return uniqueCategories.map((cat) => ({
    title: cat,
    description: `Explore offerings and services under ${cat}.`,
    price: '',
    bullets: [],
    addons: [],
  }));
}

export function buildHubTopicConfigs(departments: HubDepartmentData[]): Record<string, TopicConfig> {
  const map: Record<string, TopicConfig> = {};
  departments.forEach((dept) => {
    const title = dept.title?.trim();
    if (!title) return;
    map[title] = {
      addons: Array.isArray(dept.addons) ? dept.addons : [],
      askTimeframe: dept.askTimeframe === true,
      timeframeMode: dept.timeframeMode,
      addonSelectionMode: dept.addonSelectionMode,
    };
  });
  return map;
}

export function resolveActiveDepartmentData(
  activeDept: HubDepartmentData,
  galleryItems: FramedGalleryItem[],
  operationalTerms: OperationalTerm[]
) {
  const activeDeptKey = (activeDept?.title || '').trim().toLowerCase();
  const safeGallery = Array.isArray(galleryItems) ? galleryItems : [];
  const safeTerms = Array.isArray(operationalTerms) ? operationalTerms.filter((t) => t && t.title) : [];

  const terms = safeTerms.filter((t) => {
    if (!t.appliesTo || t.appliesTo === 'ALL' || t.type === 'faq') return false;
    return t.appliesTo.trim().toLowerCase() === activeDeptKey;
  });

  const seenFaqKeys = new Set<string>();
  const faqs: DepartmentFaq[] = [];

  for (const t of safeTerms) {
    if (
      t.type !== 'faq' ||
      !t.appliesTo ||
      t.appliesTo === 'ALL' ||
      !t.title?.trim() ||
      !t.description?.trim()
    ) {
      continue;
    }
    if (t.appliesTo.trim().toLowerCase() !== activeDeptKey) continue;
    const key = t.title.trim().toLowerCase();
    if (seenFaqKeys.has(key)) continue;
    seenFaqKeys.add(key);
    faqs.push({ question: t.title.trim(), answer: t.description.trim() });
  }

  for (const f of activeDept?.faqs || []) {
    if (!f || !f.question?.trim() || !f.answer?.trim()) continue;
    const key = f.question.trim().toLowerCase();
    if (seenFaqKeys.has(key)) continue;
    seenFaqKeys.add(key);
    faqs.push({ question: f.question.trim(), answer: f.answer.trim() });
  }

  const allDeptItems = safeGallery.filter(
    (g) => g && g.imageUrl && g.category?.trim().toLowerCase() === activeDeptKey
  );

  // Primary department cover (index 0 in folder even if hidden from gallery, or legacy coverImage)
  const firstCoverRaw = allDeptItems[0];
  const coverPhoto: HubCollectionPhoto | undefined = firstCoverRaw
    ? {
        url: firstCoverRaw.imageUrl,
        title: firstCoverRaw.title?.trim() || '',
        description: '',
        collection: firstCoverRaw.collection?.trim() || '',
        focalPoint: firstCoverRaw.focalPoint,
        imageFit: firstCoverRaw.imageFit,
        imageZoom: firstCoverRaw.imageZoom,
      }
    : activeDept?.coverImage
      ? { url: activeDept.coverImage }
      : undefined;

  const photos: HubCollectionPhoto[] = allDeptItems
    .filter((g) => g.isVisible !== false)
    .map((g) => {
      const cleanDesc =
        g.description && g.description.trim().toLowerCase() !== activeDeptKey
          ? g.description.trim()
          : '';
      return {
        url: g.imageUrl,
        title: g.title?.trim() || '',
        description: cleanDesc,
        collection: g.collection?.trim() || '',
        isCollectionCover: g.isCollectionCover === true,
        focalPoint: g.focalPoint,
        imageFit: g.imageFit,
        imageZoom: g.imageZoom,
      };
    });

  if (photos.length === 0 && activeDept?.coverImage) {
    photos.push({ url: activeDept.coverImage });
  }

  const profiles = (activeDept?.collectionProfiles || []).filter((p) => p && p.name?.trim());
  const hasSecondaryContent = terms.length > 0 || faqs.length > 0 || profiles.length > 0;

  const smartDetailsLabel =
    activeDept?.detailsLabel?.trim() ||
    (photos.length > 0 && hasSecondaryContent
      ? 'Photos & Details'
      : photos.length > 0
        ? 'View Gallery'
        : profiles.length > 0
          ? 'Bios & Details'
          : faqs.length > 0 && terms.length === 0
            ? 'Details & Info'
            : 'Policies & Details');

  return { coverPhoto, terms, faqs, photos, profiles, hasSecondaryContent, smartDetailsLabel };
}