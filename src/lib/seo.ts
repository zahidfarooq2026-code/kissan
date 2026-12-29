import { useEffect } from 'react';

const SITE_URL = 'https://kassandryfruit.in';

export function usePageMeta(title: string, description: string, image?: string, path?: string) {
  useEffect(() => {
    document.title = `${title} | KASSAN DRY FRUIT`;
    setMeta('description', description, false);
    setMeta('og:title', `${title} | KASSAN DRY FRUIT`, true);
    setMeta('og:description', description, true);
    setMeta('og:type', 'website', true);
    setMeta('og:site_name', 'KASSAN DRY FRUIT', true);
    setMeta('og:image', image || OG_FALLBACK, true);
    setMeta('og:image:alt', `${title} — KASSAN DRY FRUIT`, true);
    setMeta('twitter:card', 'summary_large_image', false);
    setMeta('twitter:title', `${title} | KASSAN DRY FRUIT`, false);
    setMeta('twitter:description', description, false);
    setMeta('twitter:image', image || OG_FALLBACK, false);
    const url = path ? `${SITE_URL}${path}` : `${SITE_URL}${window.location.pathname}`;
    setMeta('og:url', url, true);
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = url;
  }, [title, description, image, path]);
}

export const OG_FALLBACK = 'https://images.pexels.com/photos/31306745/pexels-photo-31306745.jpeg?auto=compress&cs=tinysrgb&w=1200';

function setMeta(name: string, content: string, isProperty: boolean) {
  const selector = isProperty ? `meta[property="${name}"]` : `meta[name="${name}"]`;
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(isProperty ? 'property' : 'name', name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function setProductStructuredData(product: {
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  slug: string;
}) {
  const id = 'product-structured-data';
  document.getElementById(id)?.remove();
  const script = document.createElement('script');
  script.id = id;
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.imageUrl,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: product.price,
      availability: 'https://schema.org/InStock',
    },
  });
  document.head.appendChild(script);
}
