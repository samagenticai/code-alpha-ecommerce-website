import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const [wishlistItems, setWishlistItems] = useState(() => {
    try {
      const saved = localStorage.getItem('novacart_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const { showToast } = useToast();

  useEffect(() => {
    try {
      localStorage.setItem('novacart_wishlist', JSON.stringify(wishlistItems));
    } catch (e) {
      console.error('Error saving wishlist:', e);
    }
  }, [wishlistItems]);

  const isInWishlist = (productId) => {
    return wishlistItems.some(
      (item) => (item._id || item.id) === productId
    );
  };

  const toggleWishlist = (product) => {
    const prodId = product._id || product.id;
    if (isInWishlist(prodId)) {
      setWishlistItems((prev) =>
        prev.filter((item) => (item._id || item.id) !== prodId)
      );
      showToast(`Removed "${product.name}" from wishlist`);
    } else {
      setWishlistItems((prev) => [...prev, product]);
      showToast(`Added "${product.name}" to wishlist ❤️`);
    }
  };

  const removeFromWishlist = (productId) => {
    setWishlistItems((prev) =>
      prev.filter((item) => (item._id || item.id) !== productId)
    );
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        totalWishlist: wishlistItems.length,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
