export const FONT_OPTIONS = [
  {
    id: 'General Sans',
    label: 'General Sans (Default)',
    cssFamily: '"General Sans", ui-sans-serif, system-ui, sans-serif',
    source: 'fontshare',
    googleHref: null,
    category: 'Sans-serif',
  },
  {
    id: 'Inter',
    label: 'Inter',
    cssFamily: '"Inter", ui-sans-serif, system-ui, sans-serif',
    source: 'google',
    googleHref: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
    category: 'Sans-serif',
  },
  {
    id: 'Poppins',
    label: 'Poppins',
    cssFamily: '"Poppins", ui-sans-serif, system-ui, sans-serif',
    source: 'google',
    googleHref: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap',
    category: 'Sans-serif',
  },
  {
    id: 'Plus Jakarta Sans',
    label: 'Plus Jakarta Sans',
    cssFamily: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
    source: 'google',
    googleHref:
      'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
    category: 'Sans-serif',
  },
  {
    id: 'DM Sans',
    label: 'DM Sans',
    cssFamily: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
    source: 'google',
    googleHref: 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap',
    category: 'Sans-serif',
  },
  {
    id: 'Outfit',
    label: 'Outfit',
    cssFamily: '"Outfit", ui-sans-serif, system-ui, sans-serif',
    source: 'google',
    googleHref: 'https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap',
    category: 'Sans-serif',
  },
  {
    id: 'Space Grotesk',
    label: 'Space Grotesk',
    cssFamily: '"Space Grotesk", ui-sans-serif, system-ui, sans-serif',
    source: 'google',
    googleHref:
      'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap',
    category: 'Modern Grotesk',
  },
  {
    id: 'Playfair Display',
    label: 'Playfair Display',
    cssFamily: '"Playfair Display", Georgia, serif',
    source: 'google',
    googleHref:
      'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&display=swap',
    category: 'Serif',
  },
  {
    id: 'Lora',
    label: 'Lora',
    cssFamily: '"Lora", Georgia, serif',
    source: 'google',
    googleHref: 'https://fonts.googleapis.com/css2?family=Lora:wght@400;500;600;700&display=swap',
    category: 'Serif',
  },
  {
    id: 'Merriweather',
    label: 'Merriweather',
    cssFamily: '"Merriweather", Georgia, serif',
    source: 'google',
    googleHref:
      'https://fonts.googleapis.com/css2?family=Merriweather:wght@400;700&display=swap',
    category: 'Serif',
  },
  {
    id: 'Geist Mono',
    label: 'Geist Mono',
    cssFamily: '"Geist Mono", ui-monospace, monospace',
    source: 'builtin',
    googleHref: null,
    category: 'Monospace',
  },
];

export const FONT_SECTIONS = [
  { key: 'navbar', label: 'Header & Navigation' },
  { key: 'hero', label: 'Home Hero Section' },
  { key: 'plans', label: 'Plans Sections & Plan Pages' },
  { key: 'trust', label: 'Home Trust / Benefits Strip' },
  { key: 'faq', label: 'FAQ Section' },
  { key: 'closing', label: 'Home Closing CTA Section' },
  { key: 'footer', label: 'Footer Section' },
  { key: 'menu', label: 'Daily Menu Page' },
  { key: 'about', label: 'About Page' },
  { key: 'howItWorks', label: 'How It Works Page' },
  { key: 'contact', label: 'Contact Page' },
  { key: 'customPlan', label: 'Custom Plan Page' },
];

export const DEFAULT_FONTS = FONT_SECTIONS.reduce((acc, s) => {
  acc[s.key] = 'General Sans';
  return acc;
}, {});

export function getFontCssFamily(fontId) {
  const match = FONT_OPTIONS.find((f) => f.id === fontId);
  return match ? match.cssFamily : FONT_OPTIONS[0].cssFamily;
}
