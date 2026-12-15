import assert from "node:assert/strict";
import test from "node:test";
import { addToCart, updateCartQuantity } from "./cart.js";

const mug = { id: "P01", name: "머그컵", price: 12000 };

test("같은 상품을 다시 담으면 수량이 더해짐", () => {
  const firstCart = addToCart([], mug);
  const secondCart = addToCart(firstCart, mug);

  assert.deepEqual(secondCart, [{ ...mug, quantity: 2 }]);
});

test("잘못된 수량 변경은 기존 장바구니를 바꾸지 않음", () => {
  const cart = addToCart([], mug);
  const cartWithTwo = updateCartQuantity(cart, mug.id, 2);

  assert.throws(() => updateCartQuantity(cartWithTwo, mug.id, -1), RangeError);
  assert.deepEqual(cartWithTwo, [{ ...mug, quantity: 2 }]);
});

test("수량 변경은 새 장바구니에 반영됨", () => {
  const cart = addToCart([], mug);
  const updatedCart = updateCartQuantity(cart, mug.id, 3);

  assert.equal(updatedCart[0].quantity, 3);
  assert.equal(cart[0].quantity, 1);
});
