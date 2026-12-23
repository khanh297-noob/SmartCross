/**
 * Diacritic-insensitive search helper supporting Vietnamese & Chinese queries.
 */

export function normalizeText(text) {
  return String(text ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function filterProducts(products, rawQuery) {
  const query = normalizeText(rawQuery);
  if (!query) return products;

  return products.filter((product) => {
    const vi = normalizeText(product.nameVi);
    const zh = String(product.nameZh ?? '').toLowerCase();
    const specVi = normalizeText(product.specVi);
    const specZh = String(product.specZh ?? '').toLowerCase();
    const platform = normalizeText(product.platform);

    return (
      vi.includes(query) ||
      zh.includes(query) ||
      specVi.includes(query) ||
      specZh.includes(query) ||
      platform.includes(query)
    );
  });
}
