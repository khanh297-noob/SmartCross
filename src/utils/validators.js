import {
  CHECKOUT_LIMITS,
  MAX_EXCHANGE_RATE,
  MAX_QTY,
  MIN_EXCHANGE_RATE,
  MIN_QTY,
  PAYMENT_METHODS,
} from '../constants/config';

/**
 * Centralized input validation returning i18n keys + params (never hardcoded language).
 */

const VN_PHONE_REGEX = /^0\d{9}$/;

export function parseStrictQty(rawValue) {
  if (rawValue === '' || rawValue === null || rawValue === undefined) return null;
  const cleaned = String(rawValue).trim();
  if (!/^\d+$/.test(cleaned)) return null;
  const num = Number(cleaned);
  if (!Number.isInteger(num) || num < MIN_QTY || num > MAX_QTY) return null;
  return num;
}

export function validateQty(rawValue) {
  const parsed = parseStrictQty(rawValue);
  if (parsed === null) {
    return {
      valid: false,
      value: null,
      errorKey: 'validation.qtyInvalid',
      params: { min: MIN_QTY, max: MAX_QTY },
    };
  }
  return { valid: true, value: parsed, errorKey: null, params: {} };
}

export function validateExchangeRate(rawValue) {
  const cleaned = String(rawValue ?? '').replace(/[,\s.]/g, '');
  if (!/^\d+$/.test(cleaned)) {
    return {
      valid: false,
      value: null,
      errorKey: 'validation.rateInvalid',
      params: { min: MIN_EXCHANGE_RATE, max: MAX_EXCHANGE_RATE },
    };
  }
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num < MIN_EXCHANGE_RATE || num > MAX_EXCHANGE_RATE) {
    return {
      valid: false,
      value: null,
      errorKey: 'validation.rateInvalid',
      params: { min: MIN_EXCHANGE_RATE, max: MAX_EXCHANGE_RATE },
    };
  }
  return { valid: true, value: Math.round(num), errorKey: null, params: {} };
}

export function validateNonNegativeAmount(rawValue) {
  if (rawValue === '' || rawValue === null || rawValue === undefined) {
    return { valid: true, value: 0, errorKey: null };
  }
  const normalized = String(rawValue).trim().replace(',', '.');
  if (!/^\d+(\.\d{0,2})?$/.test(normalized)) {
    return { valid: false, value: null, errorKey: 'validation.amountInvalid' };
  }
  const num = Number(normalized);
  if (!Number.isFinite(num) || num < 0 || num > 1_000_000_000_000) {
    return { valid: false, value: null, errorKey: 'validation.amountInvalid' };
  }
  return { valid: true, value: num, errorKey: null };
}

export function validateCheckoutForm(form) {
  const errors = {};

  const name = String(form?.name ?? '').trim();
  if (!name) {
    errors.name = { key: 'validation.nameRequired' };
  } else if (name.length < CHECKOUT_LIMITS.NAME_MIN) {
    errors.name = {
      key: 'validation.nameTooShort',
      params: { min: CHECKOUT_LIMITS.NAME_MIN },
    };
  } else if (name.length > CHECKOUT_LIMITS.NAME_MAX) {
    errors.name = {
      key: 'validation.nameTooLong',
      params: { max: CHECKOUT_LIMITS.NAME_MAX },
    };
  }

  const phone = String(form?.phone ?? '').replace(/[\s.-]/g, '').trim();
  if (!phone) {
    errors.phone = { key: 'validation.phoneRequired' };
  } else if (!VN_PHONE_REGEX.test(phone)) {
    errors.phone = { key: 'validation.phoneInvalid' };
  }

  const address = String(form?.address ?? '').trim();
  if (!address) {
    errors.address = { key: 'validation.addressRequired' };
  } else if (address.length < CHECKOUT_LIMITS.ADDRESS_MIN) {
    errors.address = {
      key: 'validation.addressTooShort',
      params: { min: CHECKOUT_LIMITS.ADDRESS_MIN },
    };
  } else if (address.length > CHECKOUT_LIMITS.ADDRESS_MAX) {
    errors.address = {
      key: 'validation.addressTooLong',
      params: { max: CHECKOUT_LIMITS.ADDRESS_MAX },
    };
  }

  const note = String(form?.note ?? '').trim();
  if (note.length > CHECKOUT_LIMITS.NOTE_MAX) {
    errors.note = {
      key: 'validation.noteTooLong',
      params: { max: CHECKOUT_LIMITS.NOTE_MAX },
    };
  }

  const validPaymentIds = PAYMENT_METHODS.map((m) => m.id);
  const paymentMethod = String(form?.paymentMethod ?? '');
  if (!validPaymentIds.includes(paymentMethod)) {
    errors.paymentMethod = { key: 'validation.paymentRequired' };
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: { name, phone, address, note, paymentMethod },
  };
}
