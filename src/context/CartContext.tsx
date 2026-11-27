import React, { createContext, useContext, useState, useEffect } from 'react';
import type { CartItem, Product } from '../types/index.ts';
import {
  FIRST_PURCHASE_ACTIVE_KEY,
  FIRST_PURCHASE_USED_KEY,
  calculateFirstPurchaseDiscount,
} from '../utils/firstPurchasePromo.ts';

interface CartContextType {
  items: CartItem[];
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalAmount: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isInCart: (productId: string) => boolean;
  // First-purchase 10% discount state
  isFirstPurchaseEligible: boolean;
  firstPurchasePromoApplied: boolean;
  firstPurchaseDiscountAmount: number;
  finalTotalAmount: number;
  applyFirstPurchasePromo: () => boolean;
  removeFirstPurchasePromo: () => void;
  markFirstPurchaseUsed: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'katalogo_client_cart';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [isFirstPurchaseEligible, setIsFirstPurchaseEligible] = useState<boolean>(() => {
    try {
      return localStorage.getItem(FIRST_PURCHASE_USED_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const [firstPurchasePromoApplied, setFirstPurchasePromoApplied] = useState<boolean>(() => {
    try {
      const alreadyUsed = localStorage.getItem(FIRST_PURCHASE_USED_KEY) === '1';
      if (alreadyUsed) return false;
      return localStorage.getItem(FIRST_PURCHASE_ACTIVE_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('Error saving cart state', e);
    }
  }, [items]);

  const applyFirstPurchasePromo = (): boolean => {
    if (!isFirstPurchaseEligible) return false;
    setFirstPurchasePromoApplied(true);
    try {
      localStorage.setItem(FIRST_PURCHASE_ACTIVE_KEY, '1');
    } catch {
      // ignore storage errors
    }
    return true;
  };

  const removeFirstPurchasePromo = () => {
    setFirstPurchasePromoApplied(false);
    try {
      localStorage.removeItem(FIRST_PURCHASE_ACTIVE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const markFirstPurchaseUsed = () => {
    setIsFirstPurchaseEligible(false);
    setFirstPurchasePromoApplied(false);
    try {
      localStorage.setItem(FIRST_PURCHASE_USED_KEY, '1');
      localStorage.removeItem(FIRST_PURCHASE_ACTIVE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const addItem = (product: Product, quantity = 1) => {
    if (product.outOfStock) return;
    setItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const isInCart = (productId: string) => {
    return items.some((item) => item.product.id === productId);
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const effectivePromoApplied = isFirstPurchaseEligible && firstPurchasePromoApplied;
  const { discountAmount: firstPurchaseDiscountAmount, finalTotal: finalTotalAmount } =
    calculateFirstPurchaseDiscount(totalAmount, effectivePromoApplied);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        totalAmount,
        isCartOpen,
        setIsCartOpen,
        isInCart,
        isFirstPurchaseEligible,
        firstPurchasePromoApplied: effectivePromoApplied,
        firstPurchaseDiscountAmount,
        finalTotalAmount,
        applyFirstPurchasePromo,
        removeFirstPurchasePromo,
        markFirstPurchaseUsed,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
