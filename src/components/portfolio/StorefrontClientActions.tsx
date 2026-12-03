/* src/components/portfolio/StorefrontClientActions.tsx */
'use client';

import React, { useState } from 'react';
import { Star, MessageSquare, ExternalLink } from 'lucide-react';
import UniversalLeadModal from '@/components/portfolio/UniversalLeadModal';
import { STOREFRONT_DEFAULTS } from '@/utils/glossary';
import { getFonts } from './content-engine/utils';
import { THEME_REGISTRY } from '@/utils/themes';

interface StorefrontClientActionsProps {
  store: {
    slug?: string;
    contact_email?: string;
    business_name?: string;
    primary_cta?: string;
    secondary_cta?: string;
    lead_inquiry_types?: string[];
    engine_mode?: string;
    content_layout?: string;
    social_links?: Record<string, string | undefined> | null;
    [key: string]: unknown;
  };
  brandColor: string;
  secondaryBrandColor?: string;
  isLightMode?: boolean;
  themeStyle?: string;
}

function normalizeUrl(raw?: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function resolveReviewLink(socialLinks?: Record<string, string | undefined> | null) {
  if (!socialLinks || typeof socialLinks !== 'object') return null;

  const google = normalizeUrl(socialLinks.google || socialLinks.google_reviews || socialLinks.review);
  if (google) return { href: google, label: 'Leave a Google Review' };

  const facebook = normalizeUrl(socialLinks.facebook);
  if (facebook) return { href: facebook, label: 'Leave a Review on Facebook' };

  const instagram = normalizeUrl(socialLinks.instagram);
  if (instagram) return { href: instagram, label: 'Follow on Instagram' };

  return null;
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
  const headlineText = store.primary_cta || "Let's Work Together";
  const buttonText = store.secondary_cta || STOREFRONT_DEFAULTS.SECONDARY_CTA || 'Get in Touch';

  const activeSecondary = secondaryBrandColor || brandColor;
  const fonts = getFonts(themeStyle);
  const theme = THEME_REGISTRY[themeStyle] || THEME_REGISTRY['industrial'];
  const reviewLink = resolveReviewLink(store.social_links);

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
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono uppercase tracking-widest border ${theme.controlRadius} ${theme.chipStyle}`}
              >
                <Star className="w-3 h-3 text-brand-primary" />
                <span>Reviews &amp; General Inquiries</span>
              </span>
              <h2 className={`text-2xl md:text-3xl ${fonts.heading}`}>
                Have a Question or Worked With Us?
              </h2>
              <p className={`text-xs md:text-sm leading-relaxed ${fonts.body} ${theme.mutedText}`}>
                Share a review of your experience with {businessName}, or send a general message anytime—no phone tag required.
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
                onClick={() => handleOpenModal('General Inquiry')}
                className={`inline-flex items-center gap-2 px-6 py-3.5 text-xs border transition-all duration-300 cursor-pointer ${
                  reviewLink
                    ? theme.pillStyle
                    : `bg-${activeSecondary} text-zinc-950 border-transparent hover:brightness-110 shadow-lg`
                } ${theme.controlRadius} ${theme.uiLabel}`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Send a Message</span>
              </button>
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
              Connect directly with {businessName} today to discuss timelines, pricing, and your custom vision.
            </p>

            <div className="pt-4">
              <button
                type="button"
                onClick={() => handleOpenModal(buttonText)}
                className={`group relative inline-flex items-center justify-center px-10 py-4 text-xs transition-all duration-300 cursor-pointer bg-${activeSecondary} text-zinc-950 hover:brightness-110 shadow-xl ${theme.controlRadius} ${theme.uiLabel}`}
              >
                <span>{buttonText}</span>
              </button>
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