const SITE_URL = 'https://konradxmalinowski.github.io/demo-fryzjer'
const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`

interface PageMetaProps {
  /** Page-specific <title> text (without the site suffix - added automatically). */
  title: string
  /** One or two sentence meta description, shown in search results / link previews. */
  description: string
  /** Route path starting with "/", e.g. "/uslugi". Use "/" for the homepage. */
  path: string
  /** Open Graph / Twitter preview image, absolute or site-relative. Defaults to the shared og-image. */
  image?: string
  /**
   * One or more JSON-LD structured-data objects to embed as
   * `<script type="application/ld+json">`. Schema.org places no requirement
   * on where in the document this script lives, so it's rendered inline
   * rather than hoisted to <head>.
   */
  jsonLd?: object | object[]
}

/**
 * Per-route document metadata (title, description, canonical, Open Graph,
 * Twitter Card) plus optional JSON-LD structured data.
 *
 * Relies on React 19's built-in support for hoisting <title>, <meta>, and
 * <link> tags rendered anywhere in the component tree into <head> - no
 * react-helmet or similar dependency needed. Render this once near the top
 * of every page component.
 */
export function PageMeta({ title, description, path, image, jsonLd }: PageMetaProps) {
  const fullTitle = `${title} | Studio Fryzjerskie Elegance`
  const url = path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`
  const ogImage = image
    ? image.startsWith('http')
      ? image
      : `${SITE_URL}${image}`
    : DEFAULT_IMAGE
  const jsonLdList = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : []

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />

      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:locale" content="pl_PL" />
      <meta property="og:site_name" content="Studio Fryzjerskie Elegance" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {jsonLdList.map((entry, i) => (
        <script
          key={i}
          type="application/ld+json"
          // JSON.stringify output only, never user input.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(entry) }}
        />
      ))}
    </>
  )
}

export { SITE_URL }
