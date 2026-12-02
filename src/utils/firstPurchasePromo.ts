export const FIRST_PURCHASE_CODE = 'PRIMERA10';
export const FIRST_PURCHASE_DISCOUNT_RATE = 0.1;
export const FIRST_PURCHASE_DISCOUNT_PERCENT = 10;

export const FIRST_PURCHASE_USED_KEY = 'og_rich_first_purchase_used_v2';
export const FIRST_PURCHASE_ACTIVE_KEY = 'og_rich_first_purchase_active';

const VALID_CODES = new Set(['PRIMERA10', 'BIENVENIDO10', '10OFF', 'BLACKPOINT10', 'BP10']);

export function isValidFirstPurchaseCode(input: string): boolean {
  const normalized = input.trim().toUpperCase().replace(/\s+/g, '');
  return VALID_CODES.has(normalized);
}

export function calculateFirstPurchaseDiscount(
  subtotal: number,
  isApplied: boolean
): { discountAmount: number; finalTotal: number } {
  const safeSubtotal = Math.max(0, subtotal);
  if (!isApplied || safeSubtotal <= 0) {
    return {
      discountAmount: 0,
      finalTotal: Math.round(safeSubtotal * 100) / 100,
    };
  }

  const discountAmount = Math.round(safeSubtotal * FIRST_PURCHASE_DISCOUNT_RATE * 100) / 100;
  const finalTotal = Math.max(0, Math.round((safeSubtotal - discountAmount) * 100) / 100);

  return { discountAmount, finalTotal };
}
