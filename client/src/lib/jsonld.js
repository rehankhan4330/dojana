/** JSON-LD builders. Only fields that exist; <JsonLd> strips empty values. */
export function businessJsonLd(s, site) {
  const showrooms = (s.showrooms || []).filter((r) => r.address);
  const sameAs = [s.instagram, s.facebook].filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': 'FurnitureStore',
    name: s.brandName || 'Dojana Studio',
    legalName: s.legalName || undefined,
    url: site || undefined,
    telephone: s.phone || undefined,
    email: s.email || undefined,
    description: 'Sofas, L-shapes, recliners, beds and chairs made to measure in our own Bengaluru factory.',
    areaServed: { '@type': 'City', name: 'Bengaluru' },
    address: showrooms[0]
      ? { '@type': 'PostalAddress', streetAddress: showrooms[0].address, addressLocality: 'Bengaluru', addressRegion: 'Karnataka', addressCountry: 'IN' }
      : undefined,
    department: showrooms.length > 1
      ? showrooms.map((r) => ({
          '@type': 'FurnitureStore',
          name: r.name || undefined,
          telephone: r.phone || undefined,
          address: { '@type': 'PostalAddress', streetAddress: r.address, addressLocality: 'Bengaluru', addressRegion: 'Karnataka', addressCountry: 'IN' },
        }))
      : undefined,
    sameAs: sameAs.length ? sameAs : undefined,
    vatID: s.gstin || undefined,
  };
}

export function breadcrumbJsonLd(site, items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${site}${it.path}` })),
  };
}

export function productJsonLd(p, site, s) {
  const images = (p.images || []).map((i) => i.url).filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.shortDescription || p.description || undefined,
    image: images.length ? images : undefined,
    category: p.category?.name || undefined,
    brand: { '@type': 'Brand', name: s.brandName || 'Dojana Studio' },
    url: `${site}/products/${p.slug}`,
    // Offers ONLY when the owner set a price.
    offers:
      typeof p.basePrice === 'number' && p.basePrice > 0
        ? { '@type': 'Offer', price: String(p.basePrice), priceCurrency: 'INR', availability: 'https://schema.org/MadeToOrder', url: `${site}/products/${p.slug}` }
        : undefined,
  };
}
