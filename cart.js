export const MIN_QTY = 1;
export const MAX_QTY = 99;
export const FREE_SHIPPING_MIN = 30000;
export const SHIPPING_FEE = 3000;

export function isValidQuantity(qty) {
  return Number.isInteger(qty) && qty >= MIN_QTY && qty <= MAX_QTY;
}

function assertValidQuantity(qty) {
  if (!isValidQuantity(qty)) {
    throw new RangeError(`허용되지 않는 수량: ${qty}`);
  }
}

export function addItem(cart, productId, qty = 1) {
  assertValidQuantity(qty);

  const existingItem = cart.find((item) => item.productId === productId);
  if (!existingItem) {
    return [...cart, { productId, quantity: qty }];
  }

  const quantity = existingItem.quantity + qty;
  assertValidQuantity(quantity);

  return cart.map((item) =>
    item.productId === productId ? { ...item, quantity } : item
  );
}

export function setQuantity(cart, productId, qty) {
  assertValidQuantity(qty);

  return cart.map((item) =>
    item.productId === productId ? { ...item, quantity: qty } : item
  );
}

export function removeItem(cart, productId) {
  return cart.filter((item) => item.productId !== productId);
}

export function clearCart() {
  return [];
}

export function toLines(cart, products) {
  return cart.map(({ productId, quantity }) => {
    const product = products.find((item) => item.id === productId);
    if (!product) {
      throw new Error(`상품을 찾을 수 없습니다: ${productId}`);
    }

    return {
      productId,
      name: product.name,
      price: product.price,
      qty: quantity,
    };
  });
}

export function total(lines) {
  return lines.reduce((subtotal, line) => {
    if (!isValidQuantity(line.qty)) {
      throw new RangeError(`허용되지 않는 수량: ${line.qty}`);
    }

    return subtotal + line.price * line.qty;
  }, 0);
}

export function shippingFee(subtotal) {
  if (subtotal === 0 || subtotal >= FREE_SHIPPING_MIN) {
    return 0;
  }

  return SHIPPING_FEE;
}

export function summarize(cart, products) {
  const subtotal = total(toLines(cart, products));
  const discount = 0;
  const shipping = shippingFee(subtotal);
  const shippingRemaining = Math.max(0, FREE_SHIPPING_MIN - subtotal);
  const shippingProgress = Math.min(
    100,
    Math.floor((subtotal / FREE_SHIPPING_MIN) * 100)
  );

  return {
    subtotal,
    discount,
    shipping,
    payable: subtotal - discount + shipping,
    shippingRemaining,
    shippingProgress,
  };
}
