import assert from "node:assert/strict";
import test from "node:test";
import {
  addToCart,
  calculateCartTotals,
  clearCart,
  loadCart,
  removeItem,
  saveCart,
  shippingFee,
  summarize,
  total,
  updateCartQuantity,
} from "../cart.js";

const mug = { id: "P01", name: "머그컵", price: 12000 };
const ecoBag = { id: "P02", name: "에코백", price: 18000 };

function createStorage() {
  const values = new Map();
  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, value);
    },
  };
}

test("상품을 두 번 담으면 수량이 2가 됨", () => {
  const firstCart = addToCart([], mug);
  const secondCart = addToCart(firstCart, mug);

  assert.equal(firstCart[0].quantity, 1);
  assert.equal(secondCart[0].quantity, 2);
});

test("수량은 1부터 99까지의 정수만 허용", () => {
  const cartItems = addToCart([], mug);

  assert.equal(updateCartQuantity(cartItems, mug.id, 99)[0].quantity, 99);
  for (const quantity of [0, 100, 1.5, Number.NaN]) {
    assert.throws(() => updateCartQuantity(cartItems, mug.id, quantity), RangeError);
  }
});

test("배송비와 합계를 규칙에 맞게 계산", () => {
  assert.deepEqual(calculateCartTotals([]), { subtotal: 0, shipping: 0, total: 0 });
  assert.deepEqual(calculateCartTotals(addToCart([], mug)), {
    subtotal: 12000,
    shipping: 3000,
    total: 15000,
  });
  const cartAtFreeShipping = addToCart(addToCart([], mug), ecoBag);
  assert.deepEqual(calculateCartTotals(cartAtFreeShipping), {
    subtotal: 30000,
    shipping: 0,
    total: 30000,
  });
});

test("저장한 장바구니는 다시 불러올 수 있음", () => {
  const storage = createStorage();
  const cartItems = addToCart([], mug);

  saveCart(cartItems, storage);
  assert.deepEqual(loadCart(storage), cartItems);
});

test("개별 상품 삭제는 해당 상품만 제거하고 원본은 유지함", () => {
  const cartItems = addToCart(addToCart([], mug), ecoBag);
  const updatedCart = removeItem(cartItems, mug.id);

  assert.deepEqual(updatedCart, [{ ...ecoBag, quantity: 1 }]);
  assert.equal(cartItems.length, 2);
});

test("장바구니 전체 비우기는 빈 배열을 돌려주고 원본은 유지함", () => {
  const cartItems = addToCart([], mug);
  const emptyCart = clearCart(cartItems);

  assert.deepEqual(emptyCart, []);
  assert.notEqual(emptyCart, cartItems);
  assert.equal(cartItems.length, 1);
});

const testProducts = [
  { id: "P01", name: "머그컵", price: 12000 },
  { id: "P02", name: "에코백", price: 18000 },
  { id: "P03", name: "노트", price: 5000 },
];

test("빈 장바구니의 합계는 0원", () => {
  assert.equal(total([]), 0);
});

test("머그컵 2개는 24,000원", () => {
  assert.equal(total([{ price: 12000, qty: 2 }]), 24000);
});

test("머그컵 2개와 노트 1개는 29,000원", () => {
  assert.equal(total([{ price: 12000, qty: 2 }, { price: 5000, qty: 1 }]), 29000);
});

test("잘못된 수량 0, -1, 1.5, 100은 계산을 거절", () => {
  for (const qty of [0, -1, 1.5, 100]) {
    assert.throws(() => total([{ price: 12000, qty }]), RangeError);
  }
});

test("합계는 장바구니가 아니라 기준 상품 가격으로 계산", () => {
  const summary = summarize(
    [{ productId: "P01", price: 100, qty: 1 }],
    testProducts,
  );

  assert.equal(summary.subtotal, 12000);
});

test("배송비 경계: 29,999원은 유료, 30,000원은 무료", () => {
  assert.equal(shippingFee(29999), 3000);
  assert.equal(shippingFee(30000), 0);
});

test("예제 주문: 머그컵 2개 + 노트 1개는 배송비 3,000원, 합계 32,000원", () => {
  assert.deepEqual(
    summarize(
      [
        { productId: "P01", qty: 2 },
        { productId: "P03", qty: 1 },
      ],
      testProducts,
    ),
    { subtotal: 29000, discount: 0, shipping: 3000, payable: 32000 },
  );
});

test("머그컵 1개 + 에코백 1개 = 30,000원은 무료배송", () => {
  assert.deepEqual(
    summarize(
      [
        { productId: "P01", qty: 1 },
        { productId: "P02", qty: 1 },
      ],
      testProducts,
    ),
    { subtotal: 30000, discount: 0, shipping: 0, payable: 30000 },
  );
});
