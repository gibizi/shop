const CART_STORAGE_KEY = "baram-shop-cart";

function isCartItem(item) {
  return (
    item !== null &&
    typeof item === "object" &&
    typeof item.id === "string" &&
    item.id.length > 0 &&
    typeof item.name === "string" &&
    Number.isInteger(item.price) &&
    item.price >= 0 &&
    Number.isInteger(item.quantity) &&
    item.quantity >= 1 &&
    item.quantity <= 99
  );
}

function assertCartItems(cartItems) {
  if (!Array.isArray(cartItems) || !cartItems.every(isCartItem)) {
    throw new TypeError("장바구니 데이터 형식이 올바르지 않습니다.");
  }
}

function assertStorage(storage) {
  if (
    !storage ||
    typeof storage.getItem !== "function" ||
    typeof storage.setItem !== "function"
  ) {
    throw new Error("장바구니 저장 기능을 사용할 수 없습니다.");
  }
}

export function loadCart(storage = globalThis.localStorage) {
  assertStorage(storage);
  const savedCart = storage.getItem(CART_STORAGE_KEY);
  if (savedCart === null) {
    return [];
  }

  const cartItems = JSON.parse(savedCart);
  assertCartItems(cartItems);
  return cartItems;
}

export function saveCart(cartItems, storage = globalThis.localStorage) {
  assertStorage(storage);
  assertCartItems(cartItems);
  storage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
}

export function addToCart(cartItems, product) {
  assertCartItems(cartItems);
  if (
    !product ||
    typeof product.id !== "string" ||
    product.id.length === 0 ||
    typeof product.name !== "string" ||
    !Number.isInteger(product.price) ||
    product.price < 0
  ) {
    throw new TypeError("상품 데이터 형식이 올바르지 않습니다.");
  }

  const existingItem = cartItems.find((item) => item.id === product.id);
  if (!existingItem) {
    return [...cartItems, { ...product, quantity: 1 }];
  }
  if (existingItem.quantity >= 99) {
    throw new RangeError("상품은 최대 99개까지 담을 수 있습니다.");
  }

  return cartItems.map((item) =>
    item.id === product.id
      ? { ...item, name: product.name, price: product.price, quantity: item.quantity + 1 }
      : item,
  );
}

export function updateCartQuantity(cartItems, productId, quantity) {
  assertCartItems(cartItems);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    throw new RangeError("수량은 1개 이상 99개 이하의 정수로 입력해 주세요.");
  }
  if (!cartItems.some((item) => item.id === productId)) {
    throw new Error("장바구니에서 상품을 찾을 수 없습니다.");
  }

  return cartItems.map((item) =>
    item.id === productId ? { ...item, quantity } : item,
  );
}

export function calculateCartTotals(cartItems) {
  assertCartItems(cartItems);
  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
  const shipping = subtotal === 0 || subtotal >= 30000 ? 0 : 3000;

  return {
    subtotal,
    shipping,
    total: subtotal + shipping,
  };
}
