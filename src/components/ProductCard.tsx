import React from 'react';
import { ShoppingBag, Eye, Tag, Sparkles, Plus, Check, MessageCircle, PackageX } from 'lucide-react';
import type { Product } from '../types/index.ts';
import { formatCurrency } from '../utils/formatters.ts';
import { getProductWhatsAppUrl, getRestockAlertWhatsAppUrl } from '../utils/whatsapp.ts';
import { useCart } from '../context/CartContext.tsx';
import { useToast } from '../context/ToastContext.tsx';

interface ProductCardProps {
  product: Product;
  onViewDetail: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onViewDetail,
}) => {
  const { addItem, isInCart, firstPurchasePromoApplied, markFirstPurchaseUsed } = useCart();
  const { showToast } = useToast();
  const isOutOfStock = Boolean(product.outOfStock);
  const waUrl = getProductWhatsAppUrl(
    product,
    undefined,
    false,
    undefined,
    1,
    firstPurchasePromoApplied
  );
  const restockWaUrl = getRestockAlertWhatsAppUrl(product);

  const hasOffer = Boolean(product.comparePrice && product.comparePrice > product.price);
  const discountPercent = hasOffer
    ? Math.round(((product.comparePrice! - product.price) / product.comparePrice!) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) {
      showToast(`"${product.name}" está temporalmente sin stock`, 'info');
      return;
    }
    addItem(product, 1);
    showToast(`"${product.name}" agregado al carrito`, 'success');
  };

  return (
    <div
      id={`product-card-${product.id}`}
      onClick={() => onViewDetail(product.id)}
      className={`group bg-[#11121c]/90 p-4 rounded-2xl border shadow-lg shadow-black/40 transition-all duration-300 flex flex-col justify-between cursor-pointer relative overflow-hidden ${
        isOutOfStock
          ? 'border-rose-500/25 hover:border-rose-500/45 hover:bg-[#14131e]'
          : 'hover:bg-[#151724] border-white/10 hover:border-cyan-400/45 hover:shadow-[0_8px_30px_rgba(34,211,238,0.14),0_4px_20px_rgba(139,92,246,0.18)]'
      }`}
    >
      {/* Image & Badges Container (fills 100% on square 1:1 images and never crops non-square flyers) */}
      <div className="aspect-square w-full bg-[#08080d] rounded-xl mb-4 relative overflow-hidden flex items-center justify-center border border-white/5">
        {/* Ambient blurred backdrop so non-square flyers blend seamlessly */}
        <img
          src={product.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover blur-xl opacity-25 scale-110 pointer-events-none select-none"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
        <img
          src={product.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'}
          alt={product.name}
          className={`relative z-10 w-full h-full object-contain object-center transition-transform duration-500 ${
            isOutOfStock ? 'opacity-45 grayscale-[50%]' : 'group-hover:scale-[1.03]'
          }`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
          }}
        />

        {/* Out of Stock Center Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 z-20 bg-black/45 backdrop-blur-[1px] flex items-center justify-center pointer-events-none p-3">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-600/95 text-white text-xs font-black uppercase tracking-widest border border-rose-300/40 shadow-[0_0_24px_rgba(244,63,94,0.55)]">
              <PackageX className="w-3.5 h-3.5" />
              SIN STOCK
            </span>
          </div>
        )}

        {/* Badges - sleek and compact */}
        <div className="absolute top-2 left-2 flex flex-wrap gap-1 z-20 pointer-events-none max-w-[85%]">
          {hasOffer && (
            <span className="inline-flex items-center gap-1 bg-rose-600/90 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider shadow-xs">
              <Tag className="w-2.5 h-2.5" />
              -{discountPercent}%
            </span>
          )}
          {product.duration && (
            <span className="inline-flex items-center gap-1 bg-violet-600/90 backdrop-blur-xs text-white text-[10px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider shadow-xs border border-violet-400/30">
              {product.duration}
            </span>
          )}
          {product.badge && !product.duration && (
            <span className="inline-flex items-center gap-1 bg-black/80 backdrop-blur-xs text-violet-300 text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider shadow-xs border border-violet-500/30">
              <Sparkles className="w-2.5 h-2.5 text-violet-400" />
              {product.badge}
            </span>
          )}
        </div>

        {/* Quick view button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onViewDetail(product.id);
          }}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/70 backdrop-blur-xs text-slate-300 hover:text-white hover:bg-violet-600 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-xs border border-white/10"
          aria-label="Ver detalles"
        >
          <Eye className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          {/* Category Tag */}
          {product.category && (
            <div className="text-[11px] font-bold text-violet-400 tracking-wider uppercase mb-1 line-clamp-1">
              {product.category}
            </div>
          )}
          <h3
            title={product.name}
            className="font-bold text-white text-base leading-snug line-clamp-2 min-h-[2.6rem] group-hover:text-violet-300 transition-colors"
          >
            {product.name}
          </h3>
          <p className="text-slate-400 text-xs mt-1.5 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Price and Actions */}
        <div className="mt-4 pt-3 border-t border-white/10">
          <div className="flex items-baseline justify-between gap-1 mb-3">
            <div className="flex items-baseline gap-2">
              <span className={`text-lg sm:text-xl font-extrabold tracking-tight ${isOutOfStock ? 'text-slate-400' : 'text-violet-400'}`}>
                {formatCurrency(product.price)}
              </span>
              {hasOffer && (
                <span className="text-[11px] text-slate-500 line-through font-medium">
                  {formatCurrency(product.comparePrice!)}
                </span>
              )}
            </div>
            {isOutOfStock ? (
              <span className="text-[10px] font-black text-rose-300 bg-rose-950/70 border border-rose-500/40 px-1.5 py-0.5 rounded-md uppercase tracking-wider shrink-0">
                Agotado
              </span>
            ) : hasOffer ? (
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-1.5 py-0.5 rounded-md shrink-0">
                Ahorras {formatCurrency(product.comparePrice! - product.price)}
              </span>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-2" onClick={(e) => e.stopPropagation()}>
            {isOutOfStock ? (
              <>
                <button
                  type="button"
                  disabled
                  className="w-full py-2 px-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 bg-rose-950/40 text-rose-300/80 border border-rose-500/30 cursor-not-allowed"
                >
                  <PackageX className="w-3.5 h-3.5" />
                  <span>Sin Stock</span>
                </button>

                <a
                  id={`btn-wa-restock-${product.id}`}
                  href={restockWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 px-2 rounded-xl font-semibold text-xs transition-all flex items-center justify-center gap-1.5 text-slate-200 bg-white/10 hover:bg-white/15 border border-white/15"
                >
                  <MessageCircle className="w-3.5 h-3.5 opacity-90" />
                  <span>Avisarme</span>
                </a>
              </>
            ) : (
              <>
                <button
                  type="button"
                  id={`add-to-cart-${product.id}`}
                  onClick={handleAddToCart}
                  className={`w-full py-2 px-2.5 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                    isInCart(product.id)
                      ? 'bg-violet-950/60 hover:bg-violet-900/70 text-violet-300 border border-violet-500/40'
                      : 'bg-white/10 hover:bg-white/20 text-white border border-white/15 hover:border-white/30'
                  }`}
                >
                  {isInCart(product.id) ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-violet-400" />
                      <span>En Carrito</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>Al Carrito</span>
                    </>
                  )}
                </button>

                <a
                  id={`btn-wa-card-${product.id}`}
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (firstPurchasePromoApplied) {
                      window.setTimeout(() => {
                        markFirstPurchaseUsed();
                      }, 400);
                    }
                  }}
                  className="w-full py-2 px-2 rounded-xl font-semibold text-xs transition-all flex items-center justify-center gap-1.5 text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 border border-violet-400/30 shadow-[0_0_12px_rgba(139,92,246,0.25)]"
                >
                  <MessageCircle className="w-3.5 h-3.5 fill-current opacity-90" />
                  <span>{firstPurchasePromoApplied ? 'Pedir -10%' : 'Consultar'}</span>
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
