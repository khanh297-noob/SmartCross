import {
  CLEARANCE_FEE_PER_KG_CNY,
  DOMESTIC_CN_SHIPPING_CNY,
  VN_SHIPPING_INSURANCE_PERCENT,
  VN_SHIPPING_RATE_PER_KG_VND,
} from '../constants/config';

/**
 * Currency & weight helpers using integer scaling to prevent JS float errors
 * (e.g. 0.3 * 12 === 3.6, never 3.5999999999999996).
 */

function toSafeNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

export function round2(value) {
  const num = toSafeNumber(value, 0);
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function toCents(cny) {
  return Math.round((toSafeNumber(cny, 0) + Number.EPSILON) * 100);
}

export function fromCents(cents) {
  return Math.round(toSafeNumber(cents, 0)) / 100;
}

export function cnyToVnd(cny, exchangeRate) {
  const safeRate = toSafeNumber(exchangeRate, 0);
  if (safeRate <= 0) return 0;
  const cents = toCents(Math.max(0, toSafeNumber(cny, 0)));
  return Math.round((cents * safeRate) / 100);
}

export function vndToCny(vnd, exchangeRate) {
  const safeRate = toSafeNumber(exchangeRate, 0);
  if (safeRate <= 0) return 0;
  const safeVnd = Math.max(0, toSafeNumber(vnd, 0));
  return round2(safeVnd / safeRate);
}

/**
 * Clearance fee = weightKg * 12 CNY (exact integer-cent calculation).
 */
export function calculateClearanceFeeCny(weightKg) {
  const weightGrams = Math.round(Math.max(0, toSafeNumber(weightKg, 0)) * 1000);
  const feeCents = Math.round((weightGrams * CLEARANCE_FEE_PER_KG_CNY * 100) / 1000);
  return fromCents(feeCents);
}

/**
 * Vietnam international shipping fee (deferred until goods arrive in VN).
 * Formula: weightKg * 30,000 VND + 1% of goods value (VND), rounded to nearest 1,000 VND.
 */
export function calculateVnShippingVnd(weightKg, goodsVnd) {
  const safeWeight = Math.max(0, toSafeNumber(weightKg, 0));
  const safeGoodsVnd = Math.max(0, toSafeNumber(goodsVnd, 0));
  if (safeWeight === 0 && safeGoodsVnd === 0) return 0;
  const raw =
    safeWeight * VN_SHIPPING_RATE_PER_KG_VND +
    safeGoodsVnd * VN_SHIPPING_INSURANCE_PERCENT;
  return Math.round(raw / 1000) * 1000;
}

/**
 * Calculate one line item strictly from catalog price, catalog weight, quantity, and rate.
 */
export function calculateLineItem(product, qty, exchangeRate) {
  if (!product) {
    return {
      goodsCny: 0,
      goodsVnd: 0,
      weightKg: 0,
      clearanceCny: 0,
      clearanceVnd: 0,
      domesticCnShipCny: DOMESTIC_CN_SHIPPING_CNY,
      upfrontCny: 0,
      upfrontVnd: 0,
    };
  }

  const safeQty = Math.max(1, Math.min(99, Math.trunc(toSafeNumber(qty, 1))));
  const unitCents = toCents(Math.max(0, toSafeNumber(product.priceCny, 0)));
  const unitGrams = Math.round(Math.max(0, toSafeNumber(product.weightKg, 0)) * 1000);

  const goodsCents = unitCents * safeQty;
  const totalGrams = unitGrams * safeQty;
  const weightKg = totalGrams / 1000;
  const clearanceCents = Math.round((totalGrams * CLEARANCE_FEE_PER_KG_CNY * 100) / 1000);

  const goodsCny = fromCents(goodsCents);
  const clearanceCny = fromCents(clearanceCents);
  const upfrontCny = fromCents(goodsCents + clearanceCents);

  const goodsVnd = cnyToVnd(goodsCny, exchangeRate);
  const clearanceVnd = cnyToVnd(clearanceCny, exchangeRate);
  const upfrontVnd = goodsVnd + clearanceVnd;

  return {
    goodsCny,
    goodsVnd,
    weightKg: round2(weightKg),
    clearanceCny,
    clearanceVnd,
    domesticCnShipCny: DOMESTIC_CN_SHIPPING_CNY,
    upfrontCny,
    upfrontVnd,
  };
}

/**
 * Calculate order totals from an array of { product, qty }.
 */
export function calculateOrderTotals(entries, exchangeRate) {
  let goodsCents = 0;
  let totalGrams = 0;
  let goodsVndSum = 0;
  let clearanceVndSum = 0;
  let totalQty = 0;

  for (const entry of entries) {
    if (!entry?.product) continue;
    const safeQty = Math.max(1, Math.min(99, Math.trunc(toSafeNumber(entry.qty, 1))));
    const calc = calculateLineItem(entry.product, safeQty, exchangeRate);

    goodsCents += toCents(calc.goodsCny);
    totalGrams += Math.round(calc.weightKg * 1000);
    goodsVndSum += calc.goodsVnd;
    clearanceVndSum += calc.clearanceVnd;
    totalQty += safeQty;
  }

  const weightKg = round2(totalGrams / 1000);
  const clearanceCents = Math.round((totalGrams * CLEARANCE_FEE_PER_KG_CNY * 100) / 1000);

  const goodsCny = fromCents(goodsCents);
  const clearanceCny = fromCents(clearanceCents);
  const upfrontCny = fromCents(goodsCents + clearanceCents);
  const upfrontVnd = goodsVndSum + clearanceVndSum;
  const estimatedVnShippingVnd = calculateVnShippingVnd(weightKg, goodsVndSum);

  return {
    totalQty,
    weightKg,
    goodsCny,
    goodsVnd: goodsVndSum,
    domesticCnShipCny: DOMESTIC_CN_SHIPPING_CNY,
    clearanceCny,
    clearanceVnd: clearanceVndSum,
    upfrontCny,
    upfrontVnd,
    estimatedVnShippingVnd,
  };
}
