import { isValidQuantity } from "./cart.js";

export const STORAGE_KEY = "baram-cart";

export function saveCart(storage, cart) {
  storage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

export function loadCart(storage, products) {
  let parsedCart;

  try {
    parsedCart = JSON.parse(storage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return {
      cart: [],
      warning: "저장된 장바구니를 읽지 못해 비웠습니다.",
    };
  }

  if (!Array.isArray(parsedCart)) {
    return {
      cart: [],
      warning: "저장된 장바구니 형식이 달라 비웠습니다.",
    };
  }

  const validCart = parsedCart.filter((line) => {
    if (!line || typeof line !== "object") {
      return false;
    }

    const productId = line.productId ?? line.id;
    const quantity = line.qty ?? line.quantity;
    const productExists =
      Array.isArray(products) &&
      products.some((product) => product?.id === productId);

    return productExists && isValidQuantity(quantity);
  });

  return {
    cart: validCart,
    warning:
      validCart.length === parsedCart.length
        ? null
        : "일부 항목이 올바르지 않아 제외했습니다.",
  };
}
