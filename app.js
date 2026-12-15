import { filterProducts } from "./search.js";
import {
  addToCart,
  calculateCartTotals,
  loadCart,
  saveCart,
  updateCartQuantity,
} from "./cart.js";

const productList = document.querySelector("#products");
const message = document.querySelector("#message");
const searchInput = document.querySelector("#search");
const resetButton = document.querySelector("#reset");
const cartList = document.querySelector("#cart-items");
const cartMessage = document.querySelector("#cart-message");
const cartSubtotal = document.querySelector("#cart-subtotal");
const cartShipping = document.querySelector("#cart-shipping");
const cartTotal = document.querySelector("#cart-total");
const productImages = {
  P01: { src: "./images/mug_photo.png", alt: "머그컵 사진", style: "cup" },
  P02: { src: "./images/pouch_photo.png", alt: "파우치 사진", style: "bag" },
  P03: { src: "./images/note_photo.png", alt: "노트 사진", style: "notebook" },
};

let cartItems;
let cartLoadError = false;
try {
  cartItems = loadCart();
} catch (error) {
  console.error("장바구니를 불러오지 못했습니다.", error);
  cartItems = [];
  cartLoadError = true;
}

function formatPrice(price) {
  return `${price.toLocaleString("ko-KR")}원`;
}

function createProductCard(product) {
  const imageDetails = productImages[product.id];
  const card = document.createElement("li");
  card.className = "product-card";

  if (imageDetails) {
    const art = document.createElement("div");
    art.className = `product-art product-art--${imageDetails.style}`;

    const image = document.createElement("img");
    image.src = imageDetails.src;
    image.alt = imageDetails.alt;
    art.append(image);
    card.append(art);
  }

  const info = document.createElement("div");
  info.className = "product-info";

  const name = document.createElement("h3");
  name.textContent = product.name;

  const price = document.createElement("p");
  price.className = "product-price";
  price.textContent = `${product.price.toLocaleString("ko-KR")}원`;

  const button = document.createElement("button");
  button.className = "product-button";
  button.type = "button";
  button.textContent = `${product.name} 담기`;
  button.addEventListener("click", () => addProductToCart(product));

  info.append(name, price);
  card.append(info, button);
  return card;
}

function createCartItem(item, index) {
  const cartItem = document.createElement("li");
  cartItem.className = "cart-item";

  const details = document.createElement("div");
  details.className = "cart-item-details";

  const name = document.createElement("p");
  name.className = "cart-item-name";
  name.textContent = item.name;

  const price = document.createElement("p");
  price.className = "cart-item-price";
  price.textContent = formatPrice(item.price);
  details.append(name, price);

  const quantityLabel = document.createElement("label");
  quantityLabel.className = "cart-quantity-label";
  quantityLabel.htmlFor = `cart-quantity-${index}`;
  quantityLabel.textContent = "수량";

  const quantityInput = document.createElement("input");
  quantityInput.className = "cart-quantity";
  quantityInput.id = quantityLabel.htmlFor;
  quantityInput.dataset.productId = item.id;
  quantityInput.type = "number";
  quantityInput.min = "1";
  quantityInput.max = "99";
  quantityInput.step = "1";
  quantityInput.value = String(item.quantity);
  quantityInput.addEventListener("change", () => changeCartQuantity(quantityInput));

  const quantityControl = document.createElement("div");
  quantityControl.className = "cart-quantity-control";
  quantityControl.append(quantityLabel, quantityInput);
  cartItem.append(details, quantityControl);
  return cartItem;
}

function showMessage(text) {
  message.textContent = text;
}

function showCartMessage(text) {
  cartMessage.textContent = text;
}

function renderProducts(products) {
  productList.replaceChildren(...products.map(createProductCard));
}

function renderCart(focusProductId) {
  cartList.replaceChildren(...cartItems.map(createCartItem));

  const totals = calculateCartTotals(cartItems);
  cartSubtotal.textContent = formatPrice(totals.subtotal);
  cartShipping.textContent = formatPrice(totals.shipping);
  cartTotal.textContent = formatPrice(totals.total);

  if (focusProductId !== undefined) {
    const quantityInput = Array.from(cartList.querySelectorAll(".cart-quantity")).find(
      (input) => input.dataset.productId === focusProductId,
    );
    if (quantityInput) {
      quantityInput.focus();
    }
  }
}

function addProductToCart(product) {
  let updatedCart;
  try {
    updatedCart = addToCart(cartItems, product);
  } catch (error) {
    if (!(error instanceof RangeError || error instanceof TypeError)) {
      throw error;
    }
    showCartMessage(error.message);
    return;
  }

  try {
    saveCart(updatedCart);
  } catch (error) {
    console.error("장바구니를 저장하지 못했습니다.", error);
    showCartMessage("장바구니를 저장하지 못했습니다.");
    return;
  }

  cartItems = updatedCart;
  renderCart();
  showCartMessage(`${product.name}을(를) 장바구니에 담았습니다.`);
}

function changeCartQuantity(quantityInput) {
  const productId = quantityInput.dataset.productId;
  const currentItem = cartItems.find((item) => item.id === productId);
  let updatedCart;
  try {
    updatedCart = updateCartQuantity(cartItems, productId, quantityInput.valueAsNumber);
  } catch (error) {
    quantityInput.value = String(currentItem.quantity);
    showCartMessage(error.message);
    return;
  }

  try {
    saveCart(updatedCart);
  } catch (error) {
    console.error("장바구니를 저장하지 못했습니다.", error);
    quantityInput.value = String(currentItem.quantity);
    showCartMessage("장바구니를 저장하지 못했습니다.");
    return;
  }

  cartItems = updatedCart;
  renderCart(productId);
  showCartMessage("장바구니 수량을 변경했습니다.");
}

function showSearchResults(products) {
  if (products.length === 0) {
    productList.replaceChildren();
    showMessage("검색 결과가 없습니다. 검색 초기화를 눌러 전체 상품을 보세요.");
    return;
  }

  renderProducts(products);
  showMessage("");
}

function isEditableElement(element) {
  return (
    element instanceof HTMLElement &&
    (element.isContentEditable || element.matches("input, textarea, select"))
  );
}

document.addEventListener(
  "compositionstart",
  (event) => {
    if (!isEditableElement(event.target)) {
      searchInput.focus();
    }
  },
  true,
);

async function loadProducts() {
  try {
    const response = await fetch("./products.json");
    if (!response.ok) {
      productList.replaceChildren();
      showMessage(`상품 데이터를 불러오지 못했습니다. (HTTP ${response.status})`);
      return null;
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
      productList.replaceChildren();
      showMessage("상품 데이터 형식이 올바르지 않습니다.");
      return null;
    }

    const originalProducts = products.filter(
      (product) => product && Number.isInteger(product.price) && product.price >= 0,
    );
    if (originalProducts.length === 0) {
      productList.replaceChildren();
      showMessage("등록된 상품이 없습니다.");
      return originalProducts;
    }

    renderProducts(originalProducts);
    showMessage("");
    return originalProducts;
  } catch (error) {
    console.error("상품을 불러오지 못했습니다.", error);
    productList.replaceChildren();
    showMessage("상품 데이터를 불러오지 못했습니다.");
    return null;
  }
}

searchInput.addEventListener("input", async () => {
  const originalProducts = await originalProductsPromise;
  if (originalProducts) {
    showSearchResults(filterProducts(originalProducts, searchInput.value));
  }
});

resetButton.addEventListener("click", async () => {
  searchInput.value = "";
  showMessage("");

  const originalProducts = await originalProductsPromise;
  if (originalProducts) {
    renderProducts(originalProducts);
  }
});

document.addEventListener("keydown", (event) => {
  if (
    event.defaultPrevented ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    isEditableElement(event.target)
  ) {
    return;
  }

  if (event.isComposing || event.key === "Process") {
    searchInput.focus();
    return;
  }
  if (event.key.length !== 1) {
    return;
  }

  const caret = searchInput.value.length;
  searchInput.focus();
  searchInput.setRangeText(event.key, caret, caret, "end");
  searchInput.dispatchEvent(new Event("input", { bubbles: true }));
  event.preventDefault();
});

renderCart();
if (cartLoadError) {
  showCartMessage("장바구니를 불러오지 못했습니다.");
} else if (cartItems.length === 0) {
  showCartMessage("장바구니가 비어 있습니다.");
}

const originalProductsPromise = loadProducts();
