import { filterProducts } from './search.js';
import { addItem, removeItem, summarize } from './cart.js';
import { loadCart, saveCart } from './storage.js';

const productList = document.querySelector('#product-list');
const productCount = document.querySelector('#product-count');
const searchInput = document.querySelector('#search');
const resetButton = document.querySelector('#reset');
const message = document.querySelector('#message');
const count = document.querySelector('#count');
const cartList = document.querySelector('#cart');
const cartSummary = document.querySelector('#summary');
const state = { cart: [] };
let products = [];

const productArtwork = {
  P01: { image: './image/mug_photo.png', style: 'mug' },
  P02: { image: './image/pouch_photo.png', style: 'bag' },
  P03: { image: './image/note.photo.png', style: 'notebook' },
};

function createProductCard(product) {
  const artwork = productArtwork[product.id];
  if (!artwork) {
    throw new Error(`상품 이미지가 없습니다: ${product.id}`);
  }

  const card = document.createElement('article');
  card.className = 'product-card';

  const art = document.createElement('div');
  art.className = `product-art product-art--${artwork.style}`;

  const image = document.createElement('img');
  image.className = 'product-photo';
  image.src = artwork.image;
  image.alt = `${product.name} 사진`;
  art.append(image);

  const info = document.createElement('div');
  info.className = 'product-info';

  const name = document.createElement('h3');
  name.textContent = product.name;

  const price = document.createElement('p');
  price.className = 'product-price';
  price.textContent = `${new Intl.NumberFormat('ko-KR').format(product.price)}원`;

  const addButton = document.createElement('button');
  addButton.type = 'button';
  addButton.textContent = `${product.name} 담기`;
  addButton.addEventListener('click', () => {
    update(() => addItem(state.cart, product.id));
  });

  info.append(name, price);
  card.append(art, info, addButton);
  return card;
}

function renderCart() {
  const { subtotal, shipping, payable } = summarize(state.cart, products);
  const formatPrice = (price) => `${new Intl.NumberFormat('ko-KR').format(price)}원`;
  cartSummary.textContent = `소계 ${formatPrice(subtotal)} · 배송비 ${formatPrice(shipping)} · 합계 ${formatPrice(payable)}`;

  if (state.cart.length === 0) {
    const emptyMessage = document.createElement('li');
    emptyMessage.textContent = '장바구니가 비어 있습니다.';
    cartList.replaceChildren(emptyMessage);
    return;
  }

  const rows = state.cart.map((item) => {
    const product = products.find(({ id }) => id === item.productId);
    if (!product) {
      throw new Error(`상품을 찾을 수 없습니다: ${item.productId}`);
    }

    const row = document.createElement('li');
    const details = document.createElement('span');
    details.textContent = `${product.name} ${new Intl.NumberFormat('ko-KR').format(product.price)}원`;

    const quantityId = `cart-quantity-${product.id}`;
    const quantityLabel = document.createElement('label');
    quantityLabel.htmlFor = quantityId;
    quantityLabel.textContent = `${product.name} 수량`;

    const quantityInput = document.createElement('input');
    quantityInput.id = quantityId;
    quantityInput.type = 'number';
    quantityInput.min = '1';
    quantityInput.max = '99';
    quantityInput.step = '1';
    quantityInput.value = String(item.quantity);
    quantityInput.addEventListener('change', () => {
      const cartItem = state.cart.find(({ productId }) => productId === item.productId);
      if (!cartItem) {
        return;
      }

      cartItem.quantity = parseInt(quantityInput.value, 10);
      saveCart(localStorage, state.cart);
      message.textContent = '';
      renderCart();
    });

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.textContent = `${product.name} 삭제`;
    deleteButton.addEventListener('click', () => {
      update(() => removeItem(state.cart, item.productId));
    });

    row.append(details, quantityLabel, quantityInput, deleteButton);
    return row;
  });

  cartList.replaceChildren(...rows);
}

function update(change) {
  try {
    state.cart = change();
  } catch (error) {
    if (!(error instanceof RangeError)) {
      throw error;
    }

    message.textContent = `${error.message} (1~99 사이의 정수만 입력할 수 있습니다)`;
    return;
  }

  saveCart(localStorage, state.cart);
  message.textContent = '';
  renderCart();
}

function updateProductList() {
  const filteredProducts = filterProducts(products, searchInput.value);
  productList.replaceChildren(...filteredProducts.map(createProductCard));
  productCount.textContent = String(filteredProducts.length);
  count.textContent = `상품 ${filteredProducts.length}개`;

  if (filteredProducts.length === 0) {
    message.textContent = products.length === 0
      ? '등록된 상품이 없습니다.'
      : '검색 결과가 없습니다.';
    return;
  }

  message.textContent = '';
}

searchInput.addEventListener('input', updateProductList);
resetButton.addEventListener('click', () => {
  searchInput.value = '';
  updateProductList();
  searchInput.focus();
});

renderCart();

async function loadProducts() {
  try {
    const response = await fetch('./products.json');
    if (!response.ok) {
      throw new Error(`상품 목록을 불러오지 못했습니다. (${response.status})`);
    }

    const loadedProducts = await response.json();
    if (!Array.isArray(loadedProducts)) {
      throw new Error('상품 목록 형식이 올바르지 않습니다.');
    }

    products = loadedProducts;
    updateProductList();
    const restored = loadCart(localStorage, products);
    state.cart = restored.cart;
    if (restored.warning) {
      message.textContent = restored.warning;
    }
    renderCart();
  } catch (error) {
    console.error('상품 목록 로드 실패:', error);
    const message = document.createElement('p');
    message.className = 'error-message';
    message.textContent = '상품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.';
    productList.replaceChildren(message);
  } finally {
    productList.setAttribute('aria-busy', 'false');
  }
}

loadProducts();
