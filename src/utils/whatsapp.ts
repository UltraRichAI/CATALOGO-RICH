import { APP_CONFIG } from '../config/index.ts';
import { formatCurrency } from './formatters.ts';
import {
  FIRST_PURCHASE_CODE,
  FIRST_PURCHASE_DISCOUNT_PERCENT,
  calculateFirstPurchaseDiscount,
} from './firstPurchasePromo.ts';
import type { CartItem, Product } from '../types/index.ts';

/**
 * Normaliza y limpia el número de WhatsApp garantizando el código de país (51 para Perú si tiene 9 dígitos)
 */
export const getCleanWhatsAppNumber = (number = APP_CONFIG.whatsappNumber): string => {
  let cleaned = number.replace(/[^0-9]/g, '');
  // Si ingresaron un número de 9 dígitos peruano sin prefijo de país, agregar 51
  if (cleaned.length === 9 && cleaned.startsWith('9')) {
    cleaned = `51${cleaned}`;
  }
  return cleaned || '51929954728';
};

/**
 * Determina si un producto tiene activo un descuento estudiantil/universitario real
 */
export const isStudentOfferProduct = (product: Product): boolean => {
  const badgeText = (product.badge || '').toLowerCase();
  return badgeText.includes('universitario') || badgeText.includes('estudiante');
};

/**
 * Genera el enlace de WhatsApp para consultar un producto individual
 */
export const getProductWhatsAppUrl = (
  product: Product,
  customNumber = APP_CONFIG.whatsappNumber,
  isStudent = false,
  paymentMethod?: string,
  quantity = 1,
  applyFirstPurchaseDiscount = false
): string => {
  const number = getCleanWhatsAppNumber(customNumber);
  const subtotal = product.price * quantity;
  const { discountAmount, finalTotal } = calculateFirstPurchaseDiscount(
    subtotal,
    applyFirstPurchaseDiscount
  );

  const hasStudentDiscount = isStudent || isStudentOfferProduct(product);

  const hasSavings = Boolean(product.comparePrice && product.comparePrice > product.price);
  const unitSavings = hasSavings ? product.comparePrice! - product.price : 0;
  const totalSavings = unitSavings * quantity + discountAmount;
  const totalOfficial = (hasSavings ? product.comparePrice! : product.price) * quantity;
  const savingsPercent =
    totalOfficial > 0 ? Math.round((totalSavings / totalOfficial) * 100) : 0;

  const message = [
    `Hola ${APP_CONFIG.storeName}, deseo adquirir la siguiente suscripción:`,
    '',
    `📌 *${product.name}*` + (quantity > 1 ? ` (x${quantity} unidades)` : ''),
    applyFirstPurchaseDiscount && discountAmount > 0
      ? `🧾 Subtotal: ${formatCurrency(subtotal)}`
      : '',
    applyFirstPurchaseDiscount && discountAmount > 0
      ? `🎁 *Descuento Primera Compra (-${FIRST_PURCHASE_DISCOUNT_PERCENT}%):* -${formatCurrency(discountAmount)} (Código: ${FIRST_PURCHASE_CODE})`
      : '',
    `💰 *Total a pagar:* *${formatCurrency(finalTotal)}*` +
      (quantity > 1 && !applyFirstPurchaseDiscount ? ` (${formatCurrency(product.price)} c/u)` : ''),
    hasSavings || discountAmount > 0
      ? `🔥 *Ahorro total con ${APP_CONFIG.storeName}:* ${formatCurrency(totalSavings)} (${savingsPercent}% de ahorro)`
      : '',
    paymentMethod ? `💳 *Método de pago preferido:* *${paymentMethod}*` : '',
    hasStudentDiscount
      ? `🎓 *Aplica Descuento de Alumno Universitario* (${formatCurrency(product.price)})`
      : '',
    product.duration ? `⏳ *Duración:* ${product.duration}` : '',
    product.category ? `🏷️ *Categoría:* ${product.category}` : '',
    applyFirstPurchaseDiscount
      ? `_(Promoción sujeta a validación de primera compra)_`
      : '',
    '',
    `¿Me pueden brindar los datos para realizar el pago por *${paymentMethod || 'Yape/Plin'}* y recibir mi activación inmediata? ¡Muchas gracias!`
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
};

/**
 * Genera el enlace de WhatsApp para consultar los productos del Carrito
 */
export const getCartWhatsAppUrl = (
  items: CartItem[],
  customNumber = APP_CONFIG.whatsappNumber,
  paymentMethod?: string,
  applyFirstPurchaseDiscount = false
): string => {
  const number = getCleanWhatsAppNumber(customNumber);
  const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const { discountAmount, finalTotal } = calculateFirstPurchaseDiscount(
    subtotal,
    applyFirstPurchaseDiscount
  );

  // Calculate total savings across all items + first purchase promo
  const totalOfficial = items.reduce((acc, item) => {
    const regular = item.product.comparePrice && item.product.comparePrice > item.product.price
      ? item.product.comparePrice
      : item.product.price;
    return acc + regular * item.quantity;
  }, 0);

  const totalSavings = Math.max(0, totalOfficial - finalTotal);
  const savingsPercent = totalOfficial > 0 ? Math.round((totalSavings / totalOfficial) * 100) : 0;

  const productLines = items.map(
    (item) =>
      `• *${item.product.name}* (x${item.quantity}) — ${formatCurrency(item.product.price * item.quantity)}`
  );

  const message = [
    `Hola ${APP_CONFIG.storeName}, deseo realizar mi pedido de las siguientes suscripciones:`,
    '',
    ...productLines,
    '',
    applyFirstPurchaseDiscount && discountAmount > 0
      ? `🧾 Subtotal: ${formatCurrency(subtotal)}`
      : '',
    applyFirstPurchaseDiscount && discountAmount > 0
      ? `🎁 *Descuento Primera Compra (-${FIRST_PURCHASE_DISCOUNT_PERCENT}%):* -${formatCurrency(discountAmount)} (Código: ${FIRST_PURCHASE_CODE})`
      : '',
    `💰 *Total a pagar:* *${formatCurrency(finalTotal)}*`,
    totalSavings > 0
      ? `🔥 *Ahorro Total con ${APP_CONFIG.storeName}:* *${formatCurrency(totalSavings)}* (${savingsPercent}% de descuento)`
      : '',
    paymentMethod ? `💳 *Método de pago seleccionado:* *${paymentMethod}*` : '',
    applyFirstPurchaseDiscount
      ? `_(Promoción sujeta a validación de primera compra)_`
      : '',
    '',
    `Por favor facilítenme los datos para realizar la transferencia por *${paymentMethod || 'Yape / Plin'}* y coordinar la activación de mis accesos. ¡Muchas gracias!`
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
};

/**
 * Enlace directo de consulta general a WhatsApp
 */
export const getGeneralWhatsAppUrl = (
  customMessage?: string,
  customNumber = APP_CONFIG.whatsappNumber
): string => {
  const number = getCleanWhatsAppNumber(customNumber);
  const text =
    customMessage ||
    `Hola ${APP_CONFIG.storeName}, quisiera más información sobre el catálogo y productos disponibles.`;

  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
};

/**
 * Enlace de WhatsApp para consultar reposición de un producto sin stock
 */
export const getRestockAlertWhatsAppUrl = (
  product: Product,
  customNumber = APP_CONFIG.whatsappNumber
): string => {
  const number = getCleanWhatsAppNumber(customNumber);
  const message = [
    `Hola ${APP_CONFIG.storeName}, vi que el siguiente producto figura *SIN STOCK*:`,
    '',
    `📌 *${product.name}*` + (product.duration ? ` (${product.duration})` : ''),
    '',
    `¿Me podrían avisar cuando vuelvan a tener stock disponible? ¡Muchas gracias!`,
  ].join('\n');

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
};
