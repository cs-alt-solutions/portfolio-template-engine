/* src/utils/glossary/storefrontCopy.ts */

export const STOREFRONT_DEFAULTS = {
  ABOUT_HEADING: 'About Us',
  CAPABILITIES_HEADING: 'My Services',
  GALLERY_HEADING: 'Featured Work',
  PRIMARY_CTA: 'Learn More',
  SECONDARY_CTA: 'Contact Me',
};

export interface AuditStep {
  title: string;
  targetId: string;
  description: string;
  checks: string[];
}

export const AUDIT_ROADMAP: AuditStep[] = [
  {
    title: 'First Impression & Hero',
    targetId: 'hero',
    description:
      "First impressions are everything! Look at the very top of your site. I need your honest feedback—don't just pat me on the back! If something feels off, tell me so I can fix it.",
    checks: [
      'Read the main headline aloud—does it actually sound like your authentic brand voice?',
      'Look at the background photo—does it instantly set the right mood for your customers?',
      'Check the colors and overall layout—does this feel like a site you are proud to show off?',
    ],
  },
  {
    title: 'Your Story & Background',
    targetId: 'about',
    description:
      'This is where your customers get to know the real you. Check my wording closely! If I missed a key detail about your story or business, drop a note below so I can correct it.',
    checks: [
      'Read the personal bio carefully—are all the facts, names, and details 100% accurate?',
      'Look at your profile picture—is it sharp, clear, and representing you well?',
      'Click every single social media link—do they actually open up to your real pages?',
    ],
  },
  {
    title: 'Services & Offerings',
    targetId: 'portfolio',
    description:
      "Let's check your moneymakers! Your services and past work need to be spot on. Tell me if anything is missing, misspelled, or needs a different wording.",
    checks: [
      'Check the service titles and descriptions—does this clearly explain what you offer?',
      'Look through your featured work and photos—are these the exact projects you want highlighted?',
      'Scan for typos or missing services—is there anything else you want to add or remove?',
    ],
  },
  {
    title: 'Final Review & Next Steps',
    targetId: 'contact',
    description:
      'We made it to the finish line! Test out the contact form below, double-check your notes, and let me know if we are making adjustments or pulling the trigger on your live launch!',
    checks: [
      'Did you send a fake message through the contact form to make sure it hits your email inbox?',
      'Are you 100% happy with all the wording, photos, and layout across the entire site?',
      'I approve this build as-is and I am ready to lock in my $5/mo hosting to go live!',
    ],
  },
];

export const EVENTS_DEFAULTS = {
  EYEBROW_PREFIX: 'On The Calendar',
  EYEBROW_SUFFIX: 'Upcoming',
  HEADING: 'Upcoming Events',
  SUBTEXT_SUFFIX: 'in person—tap any date to save it to your calendar, pull up directions, or RSVP.',
  NEXT_UP_BADGE: 'Next Up',
  TODAY_BADGE: 'Happening Today',
  TOMORROW_BADGE: 'Tomorrow',
  ADD_TO_CALENDAR_BTN: 'Add to Calendar',
  GOOGLE_CAL_OPTION: 'Google Calendar',
  APPLE_CAL_OPTION: 'Apple Calendar',
  OUTLOOK_CAL_OPTION: 'Outlook / Other',
  DETAILS_BTN: 'Event Details',
  RSVP_BTN: 'RSVP / Inquire',
  INQUIRY_PREFIX: 'Event Inquiry:',
  CATEGORY_LABELS: {
    festival: 'Farm / Festival',
    appearance: 'Live Appearance',
    popup: 'Pop-Up Market',
    truck: 'Food Truck Stop',
    session: 'Mini-Sessions',
    live: 'Live Night',
    special: 'Special Event',
  } as Record<string, string>,
};

export const LEAD_MODAL_DEFAULTS = {
  EYEBROW: 'Direct Inquiry',
  SUBTEXT_PREFIX: 'Fill out the details below to connect directly with',
  TOPIC_LABEL: 'Topic *',
  OPTIONS_LABEL: 'Interested In (Optional)',
  TIMEFRAME_HEADING: 'Preferred Timing (Request Only)',
  TIMEFRAME_NOTE: 'Not a guaranteed booking — we will follow up to confirm availability.',
  PREFERRED_DATE_LABEL: 'Preferred Date / Timeframe',
  PREFERRED_DATE_PLACEHOLDER: 'e.g., Mid-December or Sat, Dec 14',
  BACKUP_DATE_LABEL: 'Backup Window (Optional)',
  BACKUP_DATE_PLACEHOLDER: 'e.g., Flexible on Sundays',
  NAME_LABEL: 'Your Name *',
  NAME_PLACEHOLDER: 'e.g., Jordan Smith',
  EMAIL_LABEL: 'Email Address *',
  EMAIL_PLACEHOLDER: 'jordan@example.com',
  PHONE_LABEL: 'Phone Number',
  PHONE_PLACEHOLDER: '(555) 000-0000',
  CALL_TEXT_PREFIX: 'Prefer to call or text?',
  SUBMIT_BTN: 'Submit Request',
  SUBMITTING_BTN: 'Transmitting...',
  SUCCESS_HEADING: 'Request Received!',
  SUCCESS_BTN: 'Back to Website',
};

export const PAGE_DEFAULTS = {
  NOT_FOUND_TITLE: 'Not Found',
  FALLBACK_BUSINESS_NAME: 'Workspace',
  FALLBACK_TAGLINE: 'Custom Solutions',
  FALLBACK_TEAM_NAME: 'Our Team',
  FALLBACK_LOCATION_NAME: 'Our Location',
  FALLBACK_RIGHTS_HOLDER: 'All Rights Reserved',
  FALLBACK_GALLERY_HEADING: 'Featured Work',
  FALLBACK_ABOUT_HEADING: 'About Us',
  FALLBACK_CAPABILITIES_HEADING: 'Services',
  HUB_HERO_CTA: 'Explore Departments',
  HERO_CTA_PREFIX: 'View',
  LOGO_ALT: 'Brand Icon',
  POWERED_BY_LABEL: 'Powered by',
  AGENCY_NAME: 'Alternative Solutions',
  AGENCY_URL: 'https://alternativesolutions.io',
};

export const STOREWIDE_DEFAULTS = {
  POLICIES_BADGE: 'Storewide Info',
  POLICIES_HEADING_CREATIVE: 'Studio Policies & Good to Know',
  POLICIES_HEADING_CULINARY: 'House Policies & Kitchen Notes',
  POLICIES_HEADING_DEFAULT: 'Policies & Good to Know',
  FAQS_BADGE: 'Common Questions',
  FAQS_HEADING: 'Details & Good to Know',
  FAQS_SUBTEXT: 'Quick answers before you reach out.',
};