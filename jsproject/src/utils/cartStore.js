const CART_KEY = "sneaker_cart_items";

const readCart = () => {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
};

const writeCart = (items) => {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
};

export const getCartItems = () => readCart();

export const addCartItem = ({ product, size, color, quantity = 1 }) => {
  if (!product || !product.id) return getCartItems();
  const items = readCart();
  const key = `${product.id}-${size || "all"}-${color || "default"}`;
  const existing = items.find((item) => item.id === key);
  if (existing) {
    existing.quantity += quantity;
  } else {
    items.push({
      id: key,
      productId: product.id,
      name: product.name,
      price: Number(product.price) || 0,
      imageURL: product.imageURL,
      size: size || null,
      color: color || null,
      quantity,
    });
  }
  writeCart(items);
  return items;
};

export const updateCartItemQuantity = (id, quantity) => {
  const items = readCart();
  const item = items.find((entry) => entry.id === id);
  if (!item) return items;
  item.quantity = Math.max(1, quantity);
  writeCart(items);
  return items;
};

export const removeCartItem = (id) => {
  const filtered = readCart().filter((item) => item.id !== id);
  writeCart(filtered);
  return filtered;
};

export const clearCart = () => {
  writeCart([]);
};
