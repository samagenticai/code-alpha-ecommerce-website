import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('novacart_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    try {
      localStorage.setItem('novacart_cart', JSON.stringify(cartItems));
    } catch (e) {
      console.error('Error saving cart:', e);
    }
  }, [cartItems]);

  const addToCart = (product, quantity = 1) => {
    const prodId = product._id || product.id;
    setIsCartOpen(true);
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => (item.product._id || item.product.id) === prodId
      );

      if (existingIndex > -1) {
        const currentQty = prev[existingIndex].quantity;
        const newQty = currentQty + quantity;

        if (newQty > product.stock) {
          showToast(`Only ${product.stock} units available in stock for ${product.name}`, 'error');
          return prev;
        }

        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
        };
        showToast(`Updated quantity of "${product.name}" in cart`);
        return updated;
      } else {
        if (quantity > product.stock) {
          showToast(`Only ${product.stock} units available in stock`, 'error');
          return prev;
        }
        showToast(`Added "${product.name}" to cart!`);
        return [...prev, { product, quantity }];
      }
    });
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCartItems((prev) =>
      prev.map((item) => {
        const itemId = item.product._id || item.product.id;
        if (itemId === productId) {
          if (newQuantity > item.product.stock) {
            showToast(`Maximum stock (${item.product.stock}) reached`, 'error');
            return item;
          }
          return { ...item, quantity: newQuantity };
        }
        return item;
      })
    );
  };

  const removeFromCart = (productId) => {
    setCartItems((prev) => {
      const itemToRemove = prev.find(
        (item) => (item.product._id || item.product.id) === productId
      );
      if (itemToRemove) {
        showToast(`Removed "${itemToRemove.product.name}" from cart`);
      }
      return prev.filter(
        (item) => (item.product._id || item.product.id) !== productId
      );
    });
  };

  const clearCart = () => {
    setCartItems([]);
  };

  // Pricing calculations
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Free shipping over $150
  const shippingFee = subtotal === 0 || subtotal >= 150 ? 0 : 15.0;

  // 10% instant promo discount if subtotal >= $300
  const discount = subtotal >= 300 ? Number((subtotal * 0.1).toFixed(2)) : 0;

  const totalPrice = Number((subtotal - discount + shippingFee).toFixed(2));

  return (
    <CartContext.Provider
      value={{
        cartItems,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        subtotal: Number(subtotal.toFixed(2)),
        discount,
        shippingFee,
        totalPrice,
        totalItems,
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
