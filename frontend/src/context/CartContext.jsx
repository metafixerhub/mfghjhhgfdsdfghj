import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

const CART_KEY = 'mt_cart_items';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    } catch (_) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  function addItem(product) {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === product._id || i.id === product.id);
      if (existing) {
        return prev.map((i) => i.id === (product._id || product.id) ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { id: product._id || product.id, name: product.name, price: product.price, category: product.category, qty: 1, productId: product._id || product.id, downloadUrl: product.downloadUrl || '', sampleUrl: product.sampleUrl || '' }];
    });
  }

  function removeItem(id) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  function updateQty(id, qty) {
    setItems((prev) => prev.map((i) => i.id === id ? { ...i, qty: Math.max(1, qty) } : i));
  }

  function clearCart() {
    setItems([]);
  }

  function total() {
    return items.reduce((sum, i) => sum + (i.price || 0) * (i.qty || 1), 0);
  }

  function count() {
    return items.reduce((s, i) => s + (i.qty || 1), 0);
  }

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQty, clearCart, total, count }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}