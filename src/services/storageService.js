import {
  DEFAULT_EXCHANGE_RATE_VND,
  MAX_EXCHANGE_RATE,
  MIN_EXCHANGE_RATE,
  SCHEMA_VERSION,
  STORAGE_KEY,
} from '../constants/config';
import { isValidOrderStatus } from '../constants/orderStatus';
import { getProductById } from '../data/products';
import { createSeedState } from '../data/seedData';
import { parseStrictQty } from '../utils/validators';

/**
 * Isolated persistence layer.
 * Currently uses localStorage with strict sanitization & try/catch recovery.
 * Can be swapped to REST API / SQL backend later without touching UI components.
 */

function sanitizeCart(rawCart) {
  if (!Array.isArray(rawCart)) return [];
  const merged = new Map();
  for (const item of rawCart) {
    const product = getProductById(item?.productId);
    const qty = parseStrictQty(item?.qty);
    if (!product || qty === null) continue;
    const prev = merged.get(product.id);
    if (prev) {
      prev.qty = Math.min(99, prev.qty + qty);
      prev.selected = Boolean(prev.selected || item?.selected);
    } else {
      merged.set(product.id, {
        productId: product.id,
        qty,
        selected: item?.selected !== false,
      });
    }
  }
  return Array.from(merged.values());
}

function sanitizeOrders(rawOrders) {
  if (!Array.isArray(rawOrders)) return [];
  return rawOrders.filter(
    (order) =>
      order &&
      typeof order.id === 'string' &&
      isValidOrderStatus(order.status) &&
      Array.isArray(order.items) &&
      order.items.length > 0 &&
      order.totals &&
      typeof order.totals === 'object'
  );
}

function sanitizeNotifications(rawNotifications) {
  if (!Array.isArray(rawNotifications)) return [];
  return rawNotifications.filter(
    (n) =>
      n &&
      typeof n.id === 'string' &&
      typeof n.orderId === 'string' &&
      typeof n.titleVi === 'string'
  );
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();

    const parsed = JSON.parse(raw);
    if (!parsed || parsed.schemaVersion !== SCHEMA_VERSION) {
      return createSeedState();
    }

    const language = parsed.language === 'zh' ? 'zh' : 'vi';
    const rawRate = Number(parsed.exchangeRate);
    const exchangeRate =
      Number.isFinite(rawRate) && rawRate >= MIN_EXCHANGE_RATE && rawRate <= MAX_EXCHANGE_RATE
        ? Math.round(rawRate)
        : DEFAULT_EXCHANGE_RATE_VND;

    const orderSeq = Number(parsed.orderSequence);
    const safeOrderSequence = Number.isInteger(orderSeq) && orderSeq > 0 ? orderSeq : 3;

    return {
      schemaVersion: SCHEMA_VERSION,
      language,
      exchangeRate,
      cart: sanitizeCart(parsed.cart),
      orders: sanitizeOrders(parsed.orders),
      notifications: sanitizeNotifications(parsed.notifications),
      orderSequence: safeOrderSequence,
    };
  } catch {
    return createSeedState();
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
