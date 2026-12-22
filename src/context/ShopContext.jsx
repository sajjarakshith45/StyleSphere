import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useToast } from "./ToastContext";

const ShopContext = createContext(null);

const CART_STORAGE_KEY = "stylesphere-cart";
const WISHLIST_STORAGE_KEY = "stylesphere-wishlist";
const ORDERS_STORAGE_KEY = "stylesphere-orders";
const MAX_QUANTITY = 10;

const loadFromStorage = (key, fallback) => {
  try {
    if (typeof window === "undefined") return fallback;
    const saved = window.localStorage.getItem(key);
    if (!saved) return fallback;
    const parsed = JSON.parse(saved);
    return parsed ?? fallback;
  } catch (error) {
    console.error(`Could not load ${key}:`, error);
    return fallback;
  }
};

const saveToStorage = (key, value) => {
  try {
    if (typeof window === "undefined") return false;
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Could not save ${key}:`, error);
    return false;
  }
};

const normalizeQuantity = (quantity) => {
  const value = Math.floor(Number(quantity));
  if (!Number.isFinite(value)) return 1;
  return Math.max(1, Math.min(MAX_QUANTITY, value));
};

// Each product + selected size + selected color is a separate cart line.
export const getCartItemKey = (item) =>
  `${String(item?.id ?? item?.productId ?? "")}::${String(item?.selectedSize || "")}::${String(item?.selectedColor || "")}`;

const normalizeCartItem = (item) => ({
  ...item,
  selectedSize: item?.selectedSize || "",
  selectedColor: item?.selectedColor || "",
  quantity: normalizeQuantity(item?.quantity),
  price: Number(item?.price || 0),
});

export const ShopProvider = ({ children }) => {
  const { showToast } = useToast();

  const [cartItems, setCartItems] = useState(() => {
    const savedCart = loadFromStorage(CART_STORAGE_KEY, []);
    if (!Array.isArray(savedCart)) return [];
    return savedCart
      .filter((item) => item && item.id != null)
      .map(normalizeCartItem);
  });

  const [wishlist, setWishlist] = useState(() => {
    const savedWishlist = loadFromStorage(WISHLIST_STORAGE_KEY, []);
    if (!Array.isArray(savedWishlist)) return [];
    return savedWishlist.filter((item) => item && item.id != null);
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    saveToStorage(CART_STORAGE_KEY, cartItems);
  }, [cartItems]);

  useEffect(() => {
    saveToStorage(WISHLIST_STORAGE_KEY, wishlist);
  }, [wishlist]);

  /**
   * Supports both:
   * addToCart(product, quantity, selectedSize, selectedColor)
   * addToCart({ ...product, quantity, selectedSize, selectedColor })
   */
  const addToCart = useCallback((
    product,
    quantity = 1,
    selectedSize = "",
    selectedColor = ""
  ) => {
    if (!product || product.id == null || product.inStock === false) return false;

    // Also accept a complete selection object, useful for modal and product-detail callers.
    let requestedQuantity = quantity;
    let requestedSize = selectedSize;
    let requestedColor = selectedColor;

    if (quantity && typeof quantity === "object") {
      requestedQuantity = quantity.quantity ?? 1;
      requestedSize = quantity.selectedSize ?? "";
      requestedColor = quantity.selectedColor ?? "";
    }

    const safeQuantity = normalizeQuantity(requestedQuantity);
    const cartProduct = normalizeCartItem({
      ...product,
      selectedSize: requestedSize || product.selectedSize || "",
      selectedColor: requestedColor || product.selectedColor || "",
      quantity: safeQuantity,
    });
    const newItemKey = getCartItemKey(cartProduct);

    setCartItems((currentItems) => {
      const existing = currentItems.find((item) => getCartItemKey(item) === newItemKey);

      if (existing) {
        return currentItems.map((item) =>
          getCartItemKey(item) === newItemKey
            ? {
                ...item,
                // Keep the requested variant and cap the total quantity.
                quantity: Math.min(MAX_QUANTITY, normalizeQuantity(item.quantity) + safeQuantity),
              }
            : item
        );
      }

      return [...currentItems, cartProduct];
    });

    setIsCartOpen(true);
    return true;
  }, []);

  const updateQuantity = useCallback((cartItemKey, quantity) => {
    const numeric = Math.floor(Number(quantity));
    if (!Number.isFinite(numeric) || numeric < 1) {
      setCartItems((current) => current.filter((item) => getCartItemKey(item) !== cartItemKey));
      return;
    }

    const safeQuantity = Math.min(MAX_QUANTITY, numeric);
    setCartItems((current) =>
      current.map((item) =>
        getCartItemKey(item) === cartItemKey
          ? { ...item, quantity: safeQuantity }
          : item
      )
    );
  }, []);

  const removeFromCart = useCallback((cartItemKey) => {
    setCartItems((current) => current.filter((item) => getCartItemKey(item) !== cartItemKey));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
    setIsCartOpen(false);
  }, []);

  const toggleWishlist = useCallback((product) => {
    if (!product || product.id == null) return;
    const exists = wishlist.some((item) => String(item.id) === String(product.id));

    setWishlist((current) =>
      exists
        ? current.filter((item) => String(item.id) !== String(product.id))
        : [...current, product]
    );

    showToast(
      exists ? "Removed from your wishlist." : "Saved to your wishlist.",
      exists ? "info" : "success"
    );
  }, [wishlist, showToast]);

  const isWishlisted = useCallback(
    (productId) => wishlist.some((item) => String(item.id) === String(productId)),
    [wishlist]
  );

  const saveOrder = useCallback((order) => {
    if (!order || !order.id) throw new Error("A valid order ID is required.");

    const existingOrders = loadFromStorage(ORDERS_STORAGE_KEY, []);
    if (!Array.isArray(existingOrders)) throw new Error("Saved orders data is invalid.");
    if (existingOrders.some((saved) => saved?.id === order.id)) {
      throw new Error("This order ID already exists.");
    }

    if (!saveToStorage(ORDERS_STORAGE_KEY, [order, ...existingOrders])) {
      throw new Error("Could not save the order. Browser storage may be full or unavailable.");
    }
    return order;
  }, []);

  const getOrderById = useCallback((orderId) => {
    const orders = loadFromStorage(ORDERS_STORAGE_KEY, []);
    if (!Array.isArray(orders)) return null;
    return orders.find((order) => order?.id === orderId) || null;
  }, []);

  const cartCount = useMemo(
    () => cartItems.reduce((total, item) => total + normalizeQuantity(item.quantity), 0),
    [cartItems]
  );

  const cartSubtotal = useMemo(
    () => cartItems.reduce(
      (total, item) => total + Number(item.price || 0) * normalizeQuantity(item.quantity),
      0
    ),
    [cartItems]
  );

  const value = useMemo(() => ({
    cartItems,
    wishlist,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isWishlisted,
    saveOrder,
    getOrderById,
  }), [
    cartItems, wishlist, cartCount, cartSubtotal, isCartOpen,
    addToCart, updateQuantity, removeFromCart, clearCart,
    toggleWishlist, isWishlisted, saveOrder, getOrderById,
  ]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop must be used inside ShopProvider");
  return context;
};
