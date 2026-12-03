/* src/components/portfolio/StorefrontClientActions.tsx */
'use client';

import React, { useState } from 'react';
import { Star, MessageSquare, ExternalLink, Phone } from 'lucide-react';
import UniversalLeadModal from '@/components/portfolio/UniversalLeadModal';
import { STOREFRONT_DEFAULTS } from '@/utils/glossary';
import { getFonts } from './content-engine/utils';
import { THEME_REGISTRY } from '@/utils/themes';

interface StorefrontClientActionsProps {
  store: {
    slug?: string;
    contact_email?: string;
    contact_phone?: string;
    business_name?: string;
    primary_cta?: string;
    secondary_cta?: string;
    lead_inquiry_types?: string[];
    engine_mode?: string;
    content_layout?: string;
    social_links?: Record<string, string | boolean | undefined> | null;
    [key: string]: unknown;
  };
  brandColor: string;
  secondaryBrandColor?: string;
  isLightMode?: boolean;
  themeStyle?: string;
}

function normalizePlatformUrl(
  raw: unknown,
  platform: 'facebook' | 'instagram' | 'generic'
): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (/^https?:\/\//i.test(trimmed)) return trimmed;

  if (platform === 'facebook') {
    if (/^(www\.)?(facebook\.com|fb\.com)\//i.test(trimmed)) {
      return `https://${trimmed}`;
    }
    const clean = trimmed.replace(/^[@/]+/, '');
    return `https://www.facebook.com/${clean}`;
  }

  if (platform === 'instagram') {
    if (/^(www\.)?instagram\.com\//i.test(trimmed)) {
      return `https://${trimmed}`;
    }
    const clean = trimmed.replace(/^[@/]+/, '');
    return `https://instagram.com/${clean}`;
  }

  if (/^profile\.php/i.test(trimmed)) {
    return `https://www.facebook.com/${trimmed}`;
  }
  return `https://${trimmed}`;
}

function resolveReviewLink(
  socialLinks?: Record<string, string | boolean | undefined> | null
) {
  if (!socialLinks || typeof socialLinks !== 'object') return null;
  if (socialLinks.hide_review_cta === true) return null;

  const customLabel =
    typeof socialLinks.review_label === 'string' && socialLinks.review_label.trim()
      ? socialLinks.review_label.trim()
      : null;

  const customUrl = normalizePlatformUrl(socialLinks.review_url, 'generic');
  if (customUrl) {
    return { href: customUrl, label: customLabel || 'Leave a Review' };
  }

  const google = normalizePlatformUrl(
    socialLinks.google || socialLinks.google_reviews || socialLinks.review,
    'generic'
  );
  if (google) {
    return { href: google, label: customLabel || 'Leave a Google Review' };
  }

  const facebook = normalizePlatformUrl(socialLinks.facebook, 'facebook');
  if (facebook) {
    return { href: facebook, label: customLabel || 'Leave a Review on Facebook' };
  }

  const instagram = normalizePlatformUrl(socialLinks.instagram, 'instagram');
  if (instagram) {
    return { href: instagram, label: customLabel || 'Follow on Instagram' };
  }

  return null;
}

function resolvePhoneLink(rawPhone: unknown): { href: string; display: string } | null {
  if (typeof rawPhone !== 'string') return null;
  const trimmed = rawPhone.trim();
  if (!trimmed) return null;
  const digits = trimmed.replace(/[^\d+]/g, '');
  if (!digits) return null;
  return { href: `tel:${digits}`, display: trimmed };
}

export default function StorefrontClientActions({
  store,
  brandColor,
  secondaryBrandColor,
  isLightMode = false,
  themeStyle = 'industrial',
}: StorefrontClientActionsProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeCtaLabel, setActiveCtaLabel] = useState('');

  const handleOpenModal = (label: string) => {
    setActiveCtaLabel(label);
    setIsModalOpen(true);
  };

  const isHubMode = store.engine_mode === 'hub' || store.content_layout === 'hub';
  const businessName = store.business_name || 'our team';
  const socialLinks = store.social_links || {};

  const customSubtext =
    typeof socialLinks.contact_subtext === 'string' && socialLinks.contact_subtext.trim()
      ? socialLinks.contact_subtext.trim()
      : '';

  const headlineText =
    store.primary_cta?.trim() ||
    (isHubMode ? 'Have a Question or Worked With Us?' : "Let's Work Together");

  const buttonText =
    store.secondary_cta?.trim() ||
    (isHubMode ? 'Send a Message' : STOREFRONT_DEFAULTS.SECONDARY_CTA || 'Get in Touch');

  const subtext =
    customSubtext ||
    (isHubMode
      ? `Share a review of your experience with ${businessName}, or send a general message anytime.`
      : `Connect directly with ${businessName} today to discuss timelines, pricing, and your custom vision.`);

  const activeSecondary = secondaryBrandColor || brandColor;
  const fonts = getFonts(themeStyle);
  const theme = THEME_REGISTRY[themeStyle] || THEME_REGISTRY['industrial'];
  const reviewLink = resolveReviewLink(socialLinks);
  const phoneLink = resolvePhoneLink(socialLinks.public_phone || store.contact_phone);

  return (
    <>
      {isHubMode ? (
        <section
          id="contact"
          className={`py-14 md:py-16 px-6 relative z-20 transition-colors overflow-hidden border-y border-x-0 ${theme.surfaceStyle}`}
        >
          <div
            className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-40 bg-${activeSecondary}/10 rounded-full blur-3xl pointer-events-none`}
          />

          <div className="max-w-4xl mx-auto relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div className="space-y-2 max-w-xl">
              <h2 className={`text-2xl md:text-3xl ${fonts.heading}`}>
                {headlineText}
              </h2>
              <p className={`text-xs md:text-sm leading-relaxed ${fonts.body} ${theme.mutedText}`}>
                {subtext}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-end gap-3 shrink-0">
              {reviewLink && (
                <a
                  href={reviewLink.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 px-6 py-3.5 text-xs transition-all duration-300 cursor-pointer bg-${activeSecondary} text-zinc-950 hover:brightness-110 shadow-lg ${theme.controlRadius} ${theme.uiLabel}`}
                >
                  <Star className="w-3.5 h-3.5" />
                  <span>{reviewLink.label}</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>
              )}

              <button
                type="button"
                onClick={() => handleOpenModal(buttonText)}
                className={`inline-flex items-center gap-2 px-6 py-3.5 text-xs border transition-all duration-300 cursor-pointer ${
                  reviewLink
                    ? theme.pillStyle
                    : `bg-${activeSecondary} text-zinc-950 border-transparent hover:brightness-110 shadow-lg`
                } ${theme.controlRadius} ${theme.uiLabel}`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{buttonText}</span>
              </button>

              {phoneLink && (
                <a
                  href={phoneLink.href}
                  className={`inline-flex items-center gap-2 px-5 py-3.5 text-xs border transition-all duration-300 cursor-pointer ${theme.pillStyle} ${theme.controlRadius} ${theme.uiLabel}`}
                >
                  <Phone className="w-3.5 h-3.5 text-brand-primary" />
                  <span>{phoneLink.display}</span>
                </a>
              )}
            </div>
          </div>
        </section>
      ) : (
        <section
          id="contact"
          className={`py-16 md:py-20 px-6 text-center relative z-20 transition-colors overflow-hidden border-y border-x-0 ${theme.surfaceStyle}`}
        >
          <div
            className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-48 bg-${activeSecondary}/15 rounded-full blur-3xl pointer-events-none`}
          />

          <div className="max-w-3xl mx-auto space-y-4 relative z-10">
            <h2 className={`text-3xl md:text-5xl drop-shadow-sm ${fonts.heading}`}>
              {headlineText}
            </h2>
            <p className={`text-xs md:text-sm max-w-lg mx-auto leading-relaxed ${fonts.body} ${theme.mutedText}`}>
              {subtext}
            </p>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => handleOpenModal(buttonText)}
                className={`group relative inline-flex items-center justify-center px-10 py-4 text-xs transition-all duration-300 cursor-pointer bg-${activeSecondary} text-zinc-950 hover:brightness-110 shadow-xl ${theme.controlRadius} ${theme.uiLabel}`}
              >
                <span>{buttonText}</span>
              </button>

              {phoneLink && (
                <a
                  href={phoneLink.href}
                  className={`inline-flex items-center gap-2 px-6 py-4 text-xs border transition-all duration-300 cursor-pointer ${theme.pillStyle} ${theme.controlRadius} ${theme.uiLabel}`}
                >
                  <Phone className="w-3.5 h-3.5 text-brand-primary" />
                  <span>{phoneLink.display}</span>
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      <UniversalLeadModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        ctaLabel={activeCtaLabel}
        businessName={store.business_name || 'Our Team'}
        storefrontSlug={store.slug || 'demo-storefront'}
        contactEmail={store.contact_email || ''}
        brandColor={brandColor}
        isLightMode={isLightMode}
        themeStyle={themeStyle}
        inquiryOptions={store.lead_inquiry_types}
      />
    </>
  );
}