const productList = document.querySelector("#product-list");
const productImages = {
  P01: { src: "./images/mug_photo.png", alt: "머그컵 사진", style: "cup" },
  P02: { src: "./images/pouch_photo.png", alt: "파우치 사진", style: "bag" },
  P03: { src: "./images/note_photo.png", alt: "노트 사진", style: "notebook" },
};

function createProductCard(product) {
  const imageDetails = productImages[product.id];
  const card = document.createElement("article");
  card.className = "product-card";

  const art = document.createElement("div");
  art.className = `product-art product-art--${imageDetails.style}`;

  const image = document.createElement("img");
  image.src = imageDetails.src;
  image.alt = imageDetails.alt;
  art.append(image);

  const info = document.createElement("div");
  info.className = "product-info";

  const name = document.createElement("h3");
  name.textContent = product.name;

  const price = document.createElement("p");
  price.className = "product-price";
  price.textContent = `${product.price.toLocaleString("ko-KR")}원`;

  info.append(name, price);
  card.append(art, info);
  return card;
}

async function loadProducts() {
  try {
    const response = await fetch("./products.json");
    if (!response.ok) {
      throw new Error(`상품 목록 요청 실패: ${response.status}`);
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
      throw new Error("상품 목록 형식이 올바르지 않습니다.");
    }

    productList.replaceChildren(...products.map(createProductCard));
  } catch (error) {
    console.error("상품을 불러오지 못했습니다.", error);
    const message = document.createElement("p");
    message.className = "error-message";
    message.textContent = "상품을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.";
    productList.replaceChildren(message);
  }
}

loadProducts();
