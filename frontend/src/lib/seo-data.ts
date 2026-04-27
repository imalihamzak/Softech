import { absoluteUrl, SITE_NAME, SITE_URL } from '../components/seo/SEO';

export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Softech Inc',
  alternateName: SITE_NAME,
  url: SITE_URL,
  logo: absoluteUrl('/softech-logo-exact.png'),
  sameAs: [
    'https://www.linkedin.com/company/softechinc-ai',
    'https://www.upwork.com/agencies/softechinc/',
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'sales',
    email: 'contact@softechinc.ai',
  },
};

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: SITE_URL,
  publisher: {
    '@type': 'Organization',
    name: 'Softech Inc',
  },
};

export function breadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
