import { useEffect } from 'react';
import type { PageSeo } from '../config/seo';
import { OG_IMAGE, SITE_NAME, absoluteUrl } from '../config/seo';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = href;
}

function upsertJsonLd(id: string, data?: Record<string, unknown> | Record<string, unknown>[]) {
  const existing = document.getElementById(id);
  if (existing) existing.remove();
  if (!data) return;
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.id = id;
  script.textContent = JSON.stringify(data);
  document.head.appendChild(script);
}

/**
 * Per-page SEO: sets title, description, keywords, robots, canonical,
 * Open Graph + Twitter cards and page-level JSON-LD structured data.
 */
export function useSEO({
  title,
  description,
  keywords,
  path,
  image,
  type = 'website',
  noindex = false,
  jsonLd,
}: PageSeo): void {
  const key = `${title}|${description}|${path ?? ''}`;
  useEffect(() => {
    const url = absoluteUrl(path ?? '/');
    const img = absoluteUrl(image ?? OG_IMAGE);

    document.title = `${title} | ${SITE_NAME}`;

    upsertMeta('name', 'description', description);
    if (keywords?.length) {
      upsertMeta('name', 'keywords', keywords.join(', '));
    }
    upsertMeta(
      'name',
      'robots',
      noindex
        ? 'noindex, nofollow'
        : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'
    );
    upsertCanonical(url);

    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:url', url);
    upsertMeta('property', 'og:image', img);
    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('property', 'og:locale', 'en_US');

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', img);

    upsertJsonLd('page-jsonld', jsonLd);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
