// Public availability guard also removes retired items from older saved carts and cached CMS content.
const RETIRED_PATTERN = /\b(pizza|soya|cheese\s*-?\s*corn|jhol|gravy|soup)\b/i;

export function isAvailableItem(item: any) {
  return (
    !!item &&
    !RETIRED_PATTERN.test([item.id, item.name, item.category, item.type].join(' ')) &&
    item.isAvailable !== false &&
    item.state !== 'draft' &&
    item.state !== 'archived'
  );
}

export function readCart() {
  try {
    const value = JSON.parse(sessionStorage.getItem('cart') || '[]');
    const cart = Array.isArray(value)
      ? value.filter(
          (i) =>
            isAvailableItem(i?.menuItem) &&
            [5, 10].includes(i.quantity) &&
            Number.isFinite(i.subtotal)
        )
      : [];
    sessionStorage.setItem('cart', JSON.stringify(cart));
    return cart;
  } catch {
    return [];
  }
}

export function sanitizePublicContent(value: any): any {
  if (Array.isArray(value))
    return value
      .filter((v) =>
        typeof v === 'string'
          ? !RETIRED_PATTERN.test(v)
          : !v || typeof v !== 'object' || isAvailableItem(v)
      )
      .map(sanitizePublicContent);
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, sanitizePublicContent(v)])
    );
  if (typeof value === 'string') return value.replace(/(?:,?\s*(?:and )?)pizza momos/gi, '');
  return value;
}
