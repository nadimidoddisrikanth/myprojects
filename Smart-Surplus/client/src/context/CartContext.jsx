import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('smart_surplus_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('smart_surplus_cart', JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const restaurantId = items.length > 0 ? items[0].restaurant_id : null;
  const restaurantName = items.length > 0 ? items[0].restaurant_name : null;

  const addItem = (food, requestedQty = 1) => {
    const qty = parseInt(requestedQty, 10) || 1;

    // Check if adding from a different restaurant
    if (items.length > 0 && items[0].restaurant_id !== food.restaurant_id) {
      const confirmSwitch = window.confirm(
        `Your cart contains items from "${items[0].restaurant_name}". Would you like to clear your cart and start a new order from "${food.restaurant?.name || 'this restaurant'}"?`
      );
      if (!confirmSwitch) return false;
      // Clear and add new
      const newItem = {
        food_listing_id: food.id,
        name: food.name,
        restaurant_id: food.restaurant_id,
        restaurant_name: food.restaurant?.name || 'Partner Kitchen',
        image_url: food.image_url,
        original_unit_price: parseFloat(food.original_price),
        discounted_unit_price: parseFloat(food.discounted_price),
        quantity: Math.min(qty, food.available_quantity),
        available_quantity: food.available_quantity,
        effective_deadline: food.effective_deadline || food.collection_deadline,
      };
      setItems([newItem]);
      return true;
    }

    const existingIndex = items.findIndex((i) => i.food_listing_id === food.id);
    if (existingIndex > -1) {
      const updated = [...items];
      const newQty = updated[existingIndex].quantity + qty;
      if (newQty > food.available_quantity) {
        alert(`Cannot add more than available ${food.available_quantity} portion(s).`);
        updated[existingIndex].quantity = food.available_quantity;
      } else {
        updated[existingIndex].quantity = newQty;
      }
      setItems(updated);
    } else {
      const newItem = {
        food_listing_id: food.id,
        name: food.name,
        restaurant_id: food.restaurant_id,
        restaurant_name: food.restaurant?.name || 'Partner Kitchen',
        image_url: food.image_url,
        original_unit_price: parseFloat(food.original_price),
        discounted_unit_price: parseFloat(food.discounted_price),
        quantity: Math.min(qty, food.available_quantity),
        available_quantity: food.available_quantity,
        effective_deadline: food.effective_deadline || food.collection_deadline,
      };
      setItems([...items, newItem]);
    }
    return true;
  };

  const updateQuantity = (listingId, newQty) => {
    const qty = parseInt(newQty, 10);
    if (qty <= 0) {
      removeItem(listingId);
      return;
    }

    setItems((prev) =>
      prev.map((item) => {
        if (item.food_listing_id === listingId) {
          const clamped = Math.min(qty, item.available_quantity);
          return { ...item, quantity: clamped };
        }
        return item;
      })
    );
  };

  const removeItem = (listingId) => {
    setItems((prev) => prev.filter((item) => item.food_listing_id !== listingId));
  };

  const clearCart = () => {
    setItems([]);
  };

  // Pricing calculations
  const originalSubtotal = items.reduce(
    (sum, item) => sum + item.original_unit_price * item.quantity,
    0
  );
  const finalTotal = items.reduce(
    (sum, item) => sum + item.discounted_unit_price * item.quantity,
    0
  );
  const totalSavings = originalSubtotal - finalTotal;
  const totalPortions = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        restaurantId,
        restaurantName,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        originalSubtotal: Math.round(originalSubtotal * 100) / 100,
        finalTotal: Math.round(finalTotal * 100) / 100,
        totalSavings: Math.round(totalSavings * 100) / 100,
        totalPortions,
        itemCount: items.length,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
