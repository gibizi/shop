import assert from "node:assert/strict";
import test from "node:test";
import {
  addToCart,
  calculateCartTotals,
  loadCart,
  saveCart,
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
