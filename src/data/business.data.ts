import { SITE_URL } from '../components/seo/PageMeta'

/**
 * Shared identity for the fictional salon, reused across every page's
 * JSON-LD so an LLM/agent extracting facts sees one consistent entity
 * (same @id, name, and address) rather than having to guess whether
 * "Studio Fryzjerskie Elegance" on different pages refers to the same
 * business. All contact details here are demo/mock data - see
 * DemoModal.tsx and llms.txt for the visible disclosure.
 */
export const BUSINESS_ID = `${SITE_URL}/#business`

export const businessInfo = {
  name: 'Studio Fryzjerskie Elegance',
  streetAddress: 'ul. Elegancka 15',
  postalCode: '31-000',
  city: 'Kraków',
  country: 'PL',
  telephone: '+48123456789',
  email: 'salon@example.pl',
  priceRange: '$$',
}

/** Base HairSalon JSON-LD entity. Extend/spread this on pages that need more fields. */
export const baseHairSalonJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'HairSalon',
  '@id': BUSINESS_ID,
  name: businessInfo.name,
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/og-image.png`,
  telephone: businessInfo.telephone,
  email: businessInfo.email,
  priceRange: businessInfo.priceRange,
  address: {
    '@type': 'PostalAddress',
    streetAddress: businessInfo.streetAddress,
    addressLocality: businessInfo.city,
    postalCode: businessInfo.postalCode,
    addressCountry: businessInfo.country,
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '09:00',
      closes: '20:00',
    },
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Saturday'],
      opens: '09:00',
      closes: '18:00',
    },
  ],
}
