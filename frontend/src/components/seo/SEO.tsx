import { useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

type SeoType = 'website' | 'article' | 'profile';

type SEOProps = {
  title: string;
  description: string;
  path?: string;
  image?: string | null;
  type?: SeoType;
  noIndex?: boolean;
  keywords?: string[];
  publishedTime?: string | null;
  modifiedTime?: string | null;
  structuredData?: Record<string, unknown> | Array<Record<string, unknown>>;
};

export const SITE_NAME = 'SoftechInc.ai';
export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://softechinc.ai').replace(/\/+$/, '');
export const DEFAULT_SEO_IMAGE = '/softech-logo-exact.png';

export function absoluteUrl(value?: string | null) {
  if (!value) {
    return `${SITE_URL}${DEFAULT_SEO_IMAGE}`;
  }

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  return `${SITE_URL}${value.startsWith('/') ? value : `/${value}`}`;
}

export function pageTitle(title: string) {
  return title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
}

export function truncateDescription(value: string, maxLength = 160) {
  const normalized = value.replace(/\s+/g, ' ').trim();
  return normalized.length > maxLength ? `${normalized.slice(0, maxLength - 1).trim()}...` : normalized;
}

export function SEO({
  title,
  description,
  path,
  image,
  type = 'website',
  noIndex = false,
  keywords = [],
  publishedTime,
  modifiedTime,
  structuredData,
}: SEOProps) {
  const location = useLocation();
  const canonicalPath = path ?? location.pathname;
  const canonicalUrl = `${SITE_URL}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`;
  const fullTitle = pageTitle(title);
  const metaDescription = truncateDescription(description);
  const imageUrl = absoluteUrl(image || DEFAULT_SEO_IMAGE);
  const structuredDataItems = useMemo(() => {
    if (!structuredData) {
      return [];
    }

    return Array.isArray(structuredData) ? structuredData : [structuredData];
  }, [structuredData]);

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      <meta name="robots" content={noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'} />
      {keywords.length > 0 && <meta name="keywords" content={keywords.join(', ')} />}
      <link rel="canonical" href={canonicalUrl} />

      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:alt" content={title} />
      <meta property="og:locale" content="en_US" />
      {publishedTime && <meta property="article:published_time" content={publishedTime} />}
      {modifiedTime && <meta property="article:modified_time" content={modifiedTime} />}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={imageUrl} />

      {structuredDataItems.map((item, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(item)}
        </script>
      ))}
    </Helmet>
  );
}
