import React, { useState } from 'react';
import {
  ArrowLeft,
  ShoppingBag,
  Share2,
  Check,
  Tag,
  Sparkles,
  ShieldCheck,
  Truck,
  MessageCircle,
  Plus,
  Minus,
  CheckCircle2,
  Zap,
  TrendingDown,
  CreditCard,
  Gift,
  PackageX,
} from 'lucide-react';
import type { Product } from '../types/index.ts';
import { formatCurrency } from '../utils/formatters.ts';
import {
  getProductWhatsAppUrl,
  getRestockAlertWhatsAppUrl,
  isStudentOfferProduct,
} from '../utils/whatsapp.ts';
import {
  FIRST_PURCHASE_CODE,
  FIRST_PURCHASE_DISCOUNT_PERCENT,
  calculateFirstPurchaseDiscount,
} from '../utils/firstPurchasePromo.ts';
import { ProductCard } from '../components/ProductCard.tsx';
import { useCart } from '../context/CartContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import { APP_CONFIG } from '../config/index.ts';
import { PAYMENT_METHODS } from '../data/paymentMethods.ts';

interface ProductDetailPageProps {
  productId: string;
  products: Product[];
  isLoading: boolean;
  onNavigate: (route: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  productId,
  products,
  isLoading,
  onNavigate,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);
  const [selectedPaymentId, setSelectedPaymentId] = useState<string>('yape');
  const {
    addItem,
    isInCart,
    isFirstPurchaseEligible,
    firstPurchasePromoApplied,
    applyFirstPurchasePromo,
    removeFirstPurchasePromo,
    markFirstPurchaseUsed,
  } = useCart();
  const { showToast } = useToast();

  const product = products.find((p) => p.id === productId);

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 animate-pulse space-y-8">
        <div className="h-6 w-32 bg-white/10 rounded" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="aspect-square bg-white/10 rounded-3xl" />
          <div className="space-y-4">
            <div className="h-8 bg-white/10 rounded w-3/4" />
            <div className="h-6 bg-white/10 rounded w-1/4" />
            <div className="h-24 bg-white/10 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">Producto no encontrado</h2>
        <p className="text-sm text-slate-400">
          El producto solicitado no existe o fue despublicado del catálogo.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/productos')}
          className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl text-xs font-semibold cursor-pointer border border-violet-400/30 shadow-lg"
        >
          Volver al catálogo
        </button>
      </div>
    );
  }

  const hasOffer = Boolean(product.comparePrice && product.comparePrice > product.price);
  const officialUnitPrice = hasOffer ? product.comparePrice! : product.price;
  const discountPercent = hasOffer
    ? Math.round(((officialUnitPrice - product.price) / officialUnitPrice) * 100)
    : 0;
  
  const totalNetSavings = hasOffer ? (officialUnitPrice - product.price) * quantity : 0;
  const currentTotal = product.price * quantity;
  const currentOfficialTotal = officialUnitPrice * quantity;
  const { discountAmount: firstPurchaseSaving, finalTotal: discountedFinalTotal } =
    calculateFirstPurchaseDiscount(currentTotal, firstPurchasePromoApplied);

  const isOutOfStock = Boolean(product.outOfStock);
  const currentPayment = PAYMENT_METHODS.find((m) => m.id === selectedPaymentId) || PAYMENT_METHODS[0];
  const isStudent = isStudentOfferProduct(product);
  
  const waUrl = getProductWhatsAppUrl(
    product,
    APP_CONFIG.whatsappNumber,
    isStudent,
    currentPayment.name,
    quantity,
    firstPurchasePromoApplied
  );
  const restockWaUrl = getRestockAlertWhatsAppUrl(product, APP_CONFIG.whatsappNumber);

  const handleAddToCart = () => {
    if (isOutOfStock) {
      showToast(`"${product.name}" está temporalmente sin stock`, 'info');
      return;
    }
    addItem(product, quantity);
    showToast(`Se agregaron ${quantity} unidad(es) de "${product.name}" al carrito`, 'success');
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${product.name} | ${APP_CONFIG.storeName}`,
          text: `Mira este producto en el catálogo: ${product.name} a ${formatCurrency(product.price)}`,
          url,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      showToast('Enlace copiado al portapapeles', 'info');
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      showToast('No se pudo copiar el enlace', 'error');
    }
  };

  // Related products in same category
  const relatedProducts = products
    .filter(
      (p) =>
        p.id !== product.id &&
        p.active &&
        (p.categoryId === product.categoryId || p.category === product.category)
    )
    .slice(0, 4);

  return (
    <div id="product-detail-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-12">
      {/* Back button and breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          id="detail-back-btn"
          onClick={() => onNavigate('/productos')}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al Catálogo</span>
        </button>

        <button
          type="button"
          id="btn-share-product"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all shadow-xs cursor-pointer"
        >
          {copiedLink ? (
            <>
              <Check className="w-3.5 h-3.5 text-violet-400" />
              <span className="text-violet-300">¡Enlace Copiado!</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5" />
              <span>Compartir</span>
            </>
          )}
        </button>
      </div>

      {/* Main Product Showcase Card */}
      <div className="bg-[#10111d]/90 backdrop-blur-md rounded-3xl border border-white/10 p-6 sm:p-10 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Product Image Stage */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <div className="relative w-full aspect-square max-w-[540px] bg-[#0a0b12] rounded-2xl overflow-hidden border border-white/10 shadow-inner flex items-center justify-center">
            {/* Ambient blurred backdrop so non-square flyers blend seamlessly */}
            <img
              src={product.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-20 scale-110 pointer-events-none select-none"
              referrerPolicy="no-referrer"
            />

            {/* Main crisp full-view image (fills 100% on 1:1 square images, never cropped or distorted) */}
            <img
              id="product-detail-main-image"
              src={product.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'}
              alt={product.name}
              className={`relative z-10 w-full h-full object-contain transition-all duration-300 ${
                isOutOfStock ? 'opacity-45 grayscale-[50%]' : ''
              }`}
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';
              }}
            />

            {/* Out of Stock Center Overlay */}
            {isOutOfStock && (
              <div className="absolute inset-0 z-20 bg-black/45 backdrop-blur-[1px] flex items-center justify-center pointer-events-none p-4">
                <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-rose-600/95 text-white text-sm sm:text-base font-black uppercase tracking-widest border border-rose-300/40 shadow-[0_0_30px_rgba(244,63,94,0.6)]">
                  <PackageX className="w-5 h-5" />
                  SIN STOCK
                </span>
              </div>
            )}

            {/* Badges - positioned cleanly with translucent backdrop */}
            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-20 pointer-events-none">
              {product.featured && (
                <span className="inline-flex items-center gap-1 bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-bold px-2.5 py-1 rounded-lg shadow-sm border border-violet-400/30">
                  <Sparkles className="w-3.5 h-3.5" />
                  Destacado
                </span>
              )}
              {hasOffer && (
                <span className="inline-flex items-center gap-1 bg-rose-600/90 text-white text-xs font-bold px-2.5 py-1 rounded-lg shadow-sm border border-rose-500/30">
                  <Tag className="w-3.5 h-3.5" />
                  {discountPercent}% OFF
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Product Info & Purchase Actions */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            {/* Category tag & duration badge */}
            <div className="flex items-center gap-2 flex-wrap">
              {isOutOfStock && (
                <span className="inline-flex items-center gap-1 text-xs font-black uppercase tracking-wider text-rose-200 bg-rose-600/90 border border-rose-400/40 px-2.5 py-1 rounded-lg shadow-xs">
                  <PackageX className="w-3.5 h-3.5" />
                  SIN STOCK
                </span>
              )}
              {product.category && (
                <span className="inline-block text-xs font-bold uppercase tracking-wider text-violet-300 bg-violet-950/60 border border-violet-500/30 px-2.5 py-1 rounded-lg">
                  {product.category}
                </span>
              )}
              {product.duration && (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-indigo-200 bg-indigo-950/60 border border-indigo-500/30 px-2.5 py-1 rounded-lg">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  {product.duration}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              {product.name}
            </h1>

            {/* Pricing block with real savings badge */}
            <div className="p-4 rounded-2xl bg-[#0a0b12] border border-white/10 flex flex-wrap items-baseline justify-between gap-3">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl sm:text-4xl font-extrabold text-violet-400 tracking-tight">
                  {formatCurrency(product.price)}
                </span>
                {hasOffer && (
                  <span className="text-sm sm:text-base text-slate-500 line-through font-semibold">
                    {formatCurrency(product.comparePrice!)}
                  </span>
                )}
              </div>

              {hasOffer && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-emerald-300 bg-emerald-950/80 border border-emerald-500/40 px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-xs">
                    <TrendingDown className="w-3.5 h-3.5 text-emerald-400" />
                    Ahorras {formatCurrency(product.comparePrice! - product.price)} ({discountPercent}%)
                  </span>
                </div>
              )}
            </div>

            {/* University Student Discount Notice (only when badge indicates student discount) */}
            {isStudent && (
              <div className="bg-gradient-to-r from-violet-950/60 via-indigo-950/40 to-cyan-950/50 border border-cyan-500/30 rounded-2xl p-4 flex items-start gap-3.5 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-600 text-white flex items-center justify-center shrink-0 shadow-xs text-lg">
                  🎓
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-extrabold text-white">
                      Descuento Especial Alumnos Universitarios
                    </h4>
                    <span className="text-[11px] font-black bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 px-2.5 py-0.5 rounded-md uppercase tracking-wider">
                      {formatCurrency(product.price)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Precio exclusivo con activación a tu correo oficial o personal. Escríbenos a WhatsApp para recibir tu acceso directo en menos de 5 minutos.
                  </p>
                </div>
              </div>
            )}

            {/* Description */}
            <div className="space-y-2 pt-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Descripción del producto
              </h3>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>

            {/* CALCULADORA DE AHORRO COMPARATIVO (solo cuando existe precio oficial real configurado) */}
            {hasOffer && (
              <div className="mt-4 p-4 rounded-2xl bg-gradient-to-br from-[#0c141e]/90 via-[#0a0f18]/80 to-[#0e1624]/90 border border-cyan-500/25 shadow-lg space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">📊</span>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                      Calculadora de Ahorro Real vs. Oficial
                    </h4>
                  </div>
                  <span className="text-[10px] font-extrabold text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-500/30">
                    Garantía {APP_CONFIG.storeName}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center pt-1">
                  <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase">
                      Tienda Oficial
                    </span>
                    <span className="text-sm sm:text-base font-bold text-slate-400 line-through mt-0.5 block">
                      {formatCurrency(currentOfficialTotal)}
                    </span>
                    <span className="text-[9px] text-slate-500">Con tarjeta / USD</span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-violet-950/40 border border-violet-500/30">
                    <span className="block text-[10px] font-bold text-cyan-300 uppercase">
                      En {APP_CONFIG.storeName}
                    </span>
                    <span className="text-sm sm:text-base font-black text-violet-300 mt-0.5 block">
                      {formatCurrency(currentTotal)}
                    </span>
                    <span className="text-[9px] text-violet-300/80">Activación oficial</span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30">
                    <span className="block text-[10px] font-bold text-emerald-300 uppercase">
                      Tu Ahorro
                    </span>
                    <span className="text-sm sm:text-base font-black text-emerald-400 mt-0.5 block">
                      {formatCurrency(totalNetSavings)}
                    </span>
                    <span className="text-[9px] font-bold text-emerald-300">
                      -{discountPercent}% menos
                    </span>
                  </div>
                </div>

                <div className="pt-1 flex flex-col gap-1 text-[11px] text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Sin cobros automáticos sorpresa ni suscripciones recurrentes.</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Activación directa a tu correo oficial o personal.</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quantity, Payment Method Selector & Action Controls */}
          <div className="space-y-4 pt-4 border-t border-white/10">
            {isOutOfStock ? (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/40 flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-400/30 text-rose-300 flex items-center justify-center shrink-0">
                    <PackageX className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-extrabold text-white">
                      Producto temporalmente sin stock
                    </h4>
                    <p className="text-xs text-rose-200/80 leading-relaxed">
                      En este momento no contamos con cupos disponibles para esta cuenta. Escríbenos por WhatsApp y te avisaremos apenas repongamos stock.
                    </p>
                  </div>
                </div>

                <a
                  id="btn-detail-wa-restock"
                  href={restockWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2.5 py-4 px-5 bg-white/10 hover:bg-white/15 text-white font-extrabold text-sm sm:text-base rounded-xl border border-rose-400/40 transition-all active:scale-[0.99] cursor-pointer"
                >
                  <MessageCircle className="w-5 h-5 text-rose-300" />
                  <span>Avísame por WhatsApp cuando haya stock</span>
                </a>
              </div>
            ) : (
              <>
                {/* Quantity control */}
                <div className="flex items-center gap-4">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Cantidad:
                  </span>
                  <div className="flex items-center border border-white/10 rounded-xl bg-[#0a0b12] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-2.5 hover:bg-white/10 text-slate-300 transition-colors cursor-pointer"
                      aria-label="Disminuir cantidad"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-4 text-sm font-bold text-white min-w-[36px] text-center">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="p-2.5 hover:bg-white/10 text-slate-300 transition-colors cursor-pointer"
                      aria-label="Aumentar cantidad"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    id="btn-detail-add-cart"
                    onClick={handleAddToCart}
                    className="flex-1 py-3 px-4 bg-white/10 hover:bg-white/15 text-white border border-white/15 hover:border-violet-400/40 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.99] shadow-sm cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>{isInCart(product.id) ? 'En Carrito (Agregar más)' : 'Agregar al Carrito'}</span>
                  </button>
                </div>

                {/* SELECTOR DE MÉTODO DE PAGO RÁPIDO */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-wider">
                      <CreditCard className="w-3.5 h-3.5 text-violet-400" />
                      <span>Método de pago preferido:</span>
                    </label>
                    <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                      <Zap className="w-3 h-3" /> Activación &lt; 5 min
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {PAYMENT_METHODS.map((method) => {
                      const isSelected = selectedPaymentId === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => setSelectedPaymentId(method.id)}
                          className={`py-2 px-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                            isSelected
                              ? 'bg-violet-950/70 border-violet-400 ring-1 ring-violet-400 shadow-[0_0_12px_rgba(139,92,246,0.3)]'
                              : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.08]'
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span className="font-bold text-xs text-white">{method.name}</span>
                            {isSelected && <CheckCircle2 className="w-3 h-3 text-violet-300" />}
                          </div>
                          <span className="text-[9px] text-slate-400 line-clamp-1 mt-0.5">
                            {method.id === 'yape' ? 'QR o Número' : method.id === 'plin' ? 'Sin comisión' : method.id === 'binance' ? 'USDT' : 'BCP/BBVA'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 10% OFF PRIMERA COMPRA TOGGLE */}
                {isFirstPurchaseEligible && (
                  <div
                    className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                      firstPurchasePromoApplied
                        ? 'bg-gradient-to-r from-cyan-950/60 via-[#0d1424] to-violet-950/60 border-cyan-400/45 shadow-[0_0_15px_rgba(34,211,238,0.16)]'
                        : 'bg-white/[0.03] border-cyan-500/25 hover:border-cyan-400/40'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 flex items-center justify-center shrink-0">
                        <Gift className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-extrabold text-white">
                            {firstPurchasePromoApplied
                              ? `${FIRST_PURCHASE_DISCOUNT_PERCENT}% OFF Primera Compra activo`
                              : `¿Es tu primera compra? Obtén ${FIRST_PURCHASE_DISCOUNT_PERCENT}% OFF`}
                          </span>
                          <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                            {FIRST_PURCHASE_CODE}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300">
                          {firstPurchasePromoApplied
                            ? `Ahorras ${formatCurrency(firstPurchaseSaving)} extra · Pagas ${formatCurrency(discountedFinalTotal)}`
                            : `Actívalo y paga solo ${formatCurrency(calculateFirstPurchaseDiscount(currentTotal, true).finalTotal)}`}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      id="btn-detail-toggle-first10"
                      onClick={() => {
                        if (firstPurchasePromoApplied) {
                          removeFirstPurchasePromo();
                        } else if (applyFirstPurchasePromo()) {
                          showToast('¡10% OFF por primera compra activado!', 'success');
                        }
                      }}
                      className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer active:scale-95 ${
                        firstPurchasePromoApplied
                          ? 'bg-white/10 hover:bg-white/15 text-slate-200 border border-white/15'
                          : 'bg-gradient-to-r from-cyan-500 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-white shadow-[0_0_12px_rgba(34,211,238,0.28)]'
                      }`}
                    >
                      {firstPurchasePromoApplied ? 'Quitar' : 'Activar -10%'}
                    </button>
                  </div>
                )}

                {/* Direct WhatsApp Consultation Button with payment method tag */}
                <a
                  id="btn-detail-wa-inquiry"
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (firstPurchasePromoApplied) {
                      // Defer state update so React does not synchronously overwrite a.href before navigation
                      window.setTimeout(() => {
                        markFirstPurchaseUsed();
                      }, 400);
                    }
                  }}
                  className="w-full flex items-center justify-center gap-2.5 py-4 px-5 bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-extrabold text-sm sm:text-base rounded-xl shadow-[0_0_25px_rgba(139,92,246,0.4)] border border-violet-400/30 transition-all active:scale-[0.99] cursor-pointer"
                >
                  <MessageCircle className="w-5 h-5 fill-current" />
                  <span>
                    Pedir por WhatsApp con {currentPayment.name} ({formatCurrency(discountedFinalTotal)}
                    {firstPurchasePromoApplied ? ' · -10%' : ''})
                  </span>
                </a>
              </>
            )}

            {/* Quick Guarantees */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="flex items-center gap-2 text-xs text-slate-300 bg-white/5 p-2.5 rounded-xl border border-white/10">
                <Truck className="w-4 h-4 text-violet-400 shrink-0" />
                <span>Activación digital en minutos</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300 bg-white/5 p-2.5 rounded-xl border border-white/10">
                <ShieldCheck className="w-4 h-4 text-violet-400 shrink-0" />
                <span>Garantía {product.duration ? product.duration : 'Total'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6 pt-6">
          <div className="border-b border-white/10 pb-4">
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Productos Relacionados
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Otros artículos de la categoría {product.category || 'similar'} que te podrían interesar
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((relProduct) => (
              <ProductCard
                key={relProduct.id}
                product={relProduct}
                onViewDetail={(id) => {
                  onNavigate(`/productos/${id}`);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
