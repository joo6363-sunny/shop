import { filterProducts } from './search.js';
import { addItem, clearCart, removeItem, setQuantity, summarize } from './cart.js';
import { loadCart, loadFavorites, saveCart, saveFavorites } from './storage.js';
import { getSupabaseClient, isSupabaseConfigured } from './supabase-auth.js';

const productList = document.querySelector('#product-list');
const productCount = document.querySelector('#product-count');
const searchInput = document.querySelector('#search');
const resetButton = document.querySelector('#reset');
const categoryFilter = document.querySelector('#category-filter');
const favoritesOnly = document.querySelector('#favorites-only');
const sortSelect = document.querySelector('#sort');
const message = document.querySelector('#message');
const count = document.querySelector('#count');
const cartList = document.querySelector('#cart');
const cartCount = document.querySelector('#cart-count');
const cartSummary = document.querySelector('#summary');
const shippingMessage = document.querySelector('#shipping-message');
const shippingProgress = document.querySelector('.shipping-progress');
const shippingProgressFill = document.querySelector('#shipping-progress-fill');
const clearCartButton = document.querySelector('#clear-cart');
const checkoutForm = document.querySelector('#checkout-form');
const checkoutMessage = document.querySelector('#checkout-message');
const checkoutSubmit = checkoutForm.querySelector('[type="submit"]');
const toast = document.querySelector('#toast');
const productDialog = document.querySelector('#product-dialog');
const dialogArt = document.querySelector('#dialog-art');
const dialogTitle = document.querySelector('#dialog-title');
const dialogDescription = document.querySelector('#dialog-description');
const dialogPrice = document.querySelector('#dialog-price');
const dialogQuantity = document.querySelector('#dialog-quantity');
const dialogFavorite = document.querySelector('#dialog-favorite');
const dialogAdd = document.querySelector('#dialog-add');
const authOpen = document.querySelector('#auth-open');
const authUser = document.querySelector('#auth-user');
const authLogout = document.querySelector('#auth-logout');
const authDialog = document.querySelector('#auth-dialog');
const authClose = document.querySelector('#auth-close');
const authForm = document.querySelector('#auth-form');
const authEmail = document.querySelector('#auth-email');
const authPassword = document.querySelector('#auth-password');
const authPasswordHint = document.querySelector('#auth-password-hint');
const authTitle = document.querySelector('#auth-title');
const authSubmit = document.querySelector('#auth-submit');
const authModeToggle = document.querySelector('#auth-mode-toggle');
const authMessage = document.querySelector('#auth-message');
const state = { cart: [] };
let products = [];
let favoriteIds = new Set();
let toastTimeout;
let selectedProduct = null;
let authMode = 'login';
let authInitializationError = '';

const productArtwork = {
  P01: { image: './image/mug_photo.png', style: 'mug' },
  P02: { emoji: '🛍️', style: 'bag' },
  P03: { image: './image/note.photo.png', style: 'notebook' },
  P04: { emoji: '☂️', style: 'umbrella' },
  P05: { emoji: '🧥', style: 'padding' },
  P06: { emoji: '👕', style: 'tshirt' },
  P07: { emoji: '🧦', style: 'socks' },
  P08: { emoji: '👟', style: 'shoes' },
  P09: { emoji: '🥤', style: 'tumbler' },
  P10: { emoji: '👝', style: 'pouch' },
  P11: { emoji: '🧣', style: 'scarf' },
  P12: { emoji: '🏺', style: 'diffuser' },
  P13: { emoji: '🔑', style: 'keyring' },
  P14: { emoji: '🪴', style: 'plant' },
  P15: { emoji: '👛', style: 'wallet' },
  P16: { emoji: '🧶', style: 'blanket' },
  P17: { emoji: '🖊️', style: 'pen' },
  P18: { emoji: '📔', style: 'diary' },
  P19: { emoji: '✨', style: 'stickers' },
};

function createProductArtwork(product) {
  const artwork = productArtwork[product.id];
  if (!artwork) {
    throw new Error(`상품 이미지가 없습니다: ${product.id}`);
  }

  const art = document.createElement('div');
  art.className = `product-art product-art--${artwork.style}`;

  if (artwork.image) {
    const image = document.createElement('img');
    image.className = 'product-photo';
    image.src = artwork.image;
    image.alt = `${product.name} 사진`;
    art.append(image);
  } else {
    const illustration = document.createElement('span');
    illustration.className = 'product-illustration';
    illustration.setAttribute('aria-hidden', 'true');
    illustration.textContent = artwork.emoji;
    art.append(illustration);
  }

  return art;
}

function createProductCard(product) {
  const card = document.createElement('article');
  card.className = 'product-card';

  const detailButton = document.createElement('button');
  detailButton.className = 'product-detail-trigger';
  detailButton.type = 'button';
  detailButton.setAttribute('aria-label', `${product.name} 상세 정보 보기`);
  detailButton.append(createProductArtwork(product));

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
    if (update(() => addItem(state.cart, product.id))) {
      showToast(`${product.name} 상품을 장바구니에 담았습니다.`);
    }
  });

  info.append(name, price);
  detailButton.append(info);
  detailButton.addEventListener('click', () => openProductDialog(product));
  card.append(detailButton, addButton);
  return card;
}

function openProductDialog(product) {
  selectedProduct = product;
  const artwork = createProductArtwork(product);
  artwork.classList.add('product-dialog-artwork');
  dialogArt.replaceChildren(artwork);
  dialogTitle.textContent = product.name;
  dialogDescription.textContent = product.description;
  dialogPrice.textContent = `${new Intl.NumberFormat('ko-KR').format(product.price)}원`;
  dialogQuantity.value = '1';
  updateFavoriteButton(product);
  productDialog.showModal();
}

function updateFavoriteButton(product) {
  const isFavorite = favoriteIds.has(product.id);
  dialogFavorite.textContent = isFavorite ? '♥ 찜 취소' : '♡ 찜하기';
  dialogFavorite.setAttribute('aria-pressed', String(isFavorite));
}

function toggleFavorite(product) {
  if (favoriteIds.has(product.id)) {
    favoriteIds.delete(product.id);
  } else {
    favoriteIds.add(product.id);
  }

  saveFavorites(localStorage, [...favoriteIds]);
  updateFavoriteButton(product);
  updateProductList();
}

function renderCart() {
  const {
    subtotal,
    shipping,
    payable,
    shippingRemaining,
    shippingProgress: progress,
  } = summarize(state.cart, products);
  const formatPrice = (price) => `${new Intl.NumberFormat('ko-KR').format(price)}원`;
  cartSummary.textContent = `소계 ${formatPrice(subtotal)} · 배송비 ${formatPrice(shipping)} · 합계 ${formatPrice(payable)}`;
  shippingMessage.textContent = subtotal === 0
    ? '상품을 담으면 무료 배송까지 남은 금액을 알려드려요.'
    : shippingRemaining > 0
      ? `무료 배송까지 ${formatPrice(shippingRemaining)} 남았어요.`
      : '무료 배송이 적용됐어요!';
  shippingProgress.setAttribute('aria-valuenow', String(progress));
  shippingProgressFill.style.width = `${progress}%`;
  cartCount.textContent = String(
    state.cart.reduce((quantity, item) => quantity + item.quantity, 0)
  );
  checkoutSubmit.disabled = state.cart.length === 0;
  clearCartButton.disabled = state.cart.length === 0;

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
      update(() => setQuantity(state.cart, item.productId, Number(quantityInput.value)));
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
  checkoutMessage.textContent = '';
  renderCart();
  return true;
}

function showToast(text) {
  clearTimeout(toastTimeout);
  toast.textContent = text;
  toast.classList.add('is-visible');
  toastTimeout = setTimeout(() => {
    toast.classList.remove('is-visible');
    toast.textContent = '';
  }, 2600);
}

function updateAuthControls(session) {
  const user = session?.user ?? null;
  authOpen.hidden = Boolean(user);
  authUser.hidden = !user;
  authLogout.hidden = !user;
  authUser.textContent = user?.email ?? '';
}

function updateAuthMode(mode) {
  authMode = mode;
  const isSignup = mode === 'signup';
  authTitle.textContent = isSignup ? '회원가입' : '로그인';
  authSubmit.textContent = isSignup ? '회원가입' : '로그인';
  authModeToggle.textContent = isSignup
    ? '이미 계정이 있으신가요? 로그인'
    : '계정이 없으신가요? 회원가입';
  authPassword.autocomplete = isSignup ? 'new-password' : 'current-password';
  authPassword.minLength = isSignup ? 8 : 0;
  authPasswordHint.hidden = !isSignup;
  authMessage.textContent = '';
}

function formatAuthError(error) {
  if (error.code === 'invalid_credentials') {
    return '아이디(이메일) 또는 비밀번호를 확인해 주세요.';
  }
  if (error.code === 'email_not_confirmed') {
    return '이메일 인증을 마친 뒤 로그인해 주세요.';
  }
  return `인증 처리에 실패했습니다: ${error.message}`;
}

async function initializeAuth() {
  if (!isSupabaseConfigured()) {
    return;
  }

  try {
    const client = await getSupabaseClient();
    const { data, error } = await client.auth.getSession();
    if (error) {
      throw error;
    }

    updateAuthControls(data.session);
    client.auth.onAuthStateChange((_event, session) => {
      updateAuthControls(session);
    });
  } catch (error) {
    authInitializationError = `로그인 상태를 불러오지 못했습니다: ${error.message}`;
    authMessage.textContent = authInitializationError;
  }
}

authOpen.addEventListener('click', () => {
  authMessage.textContent = isSupabaseConfigured()
    ? authInitializationError
    : 'Supabase 주소와 공개용 키를 설정해야 로그인할 수 있습니다. 아래 설정 안내를 확인해 주세요.';
  authSubmit.disabled = !isSupabaseConfigured();
  authModeToggle.disabled = !isSupabaseConfigured();
  authDialog.showModal();
});

authClose.addEventListener('click', () => {
  authDialog.close();
});

authDialog.addEventListener('click', (event) => {
  if (event.target === authDialog) {
    authDialog.close();
  }
});

authDialog.addEventListener('close', () => {
  authPassword.value = '';
});

authModeToggle.addEventListener('click', () => {
  updateAuthMode(authMode === 'login' ? 'signup' : 'login');
});

authForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!isSupabaseConfigured()) {
    authMessage.textContent = 'Supabase 설정을 먼저 완료해 주세요.';
    return;
  }

  authSubmit.disabled = true;
  authMessage.textContent = authMode === 'signup' ? '회원가입 중입니다.' : '로그인 중입니다.';

  try {
    const client = await getSupabaseClient();
    const email = authEmail.value.trim();
    const password = authPassword.value;

    if (authMode === 'signup') {
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: new URL('.', window.location.href).href,
        },
      });
      if (error) {
        throw error;
      }

      authPassword.value = '';
      if (data.session) {
        updateAuthControls(data.session);
        authDialog.close();
        showToast('회원가입과 로그인이 완료됐습니다.');
      } else {
        updateAuthMode('login');
        authEmail.value = email;
        authMessage.textContent = '가입 요청이 완료됐습니다. 이메일 인증을 마친 뒤 로그인해 주세요.';
      }
    } else {
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error) {
        throw error;
      }

      updateAuthControls(data.session);
      authDialog.close();
      showToast('로그인됐습니다.');
    }
  } catch (error) {
    authMessage.textContent = formatAuthError(error);
  } finally {
    authSubmit.disabled = !isSupabaseConfigured();
  }
});

authLogout.addEventListener('click', async () => {
  authLogout.disabled = true;
  try {
    const client = await getSupabaseClient();
    const { error } = await client.auth.signOut();
    if (error) {
      throw error;
    }

    updateAuthControls(null);
    showToast('로그아웃됐습니다.');
  } catch (error) {
    showToast(`로그아웃하지 못했습니다: ${error.message}`);
  } finally {
    authLogout.disabled = false;
  }
});

function updateProductList() {
  const category = categoryFilter.value;
  const showFavoritesOnly = favoritesOnly.checked;
  const filteredProducts = filterProducts(products, searchInput.value).filter((product) => {
    const matchesCategory = category === 'all' || product.category === category;
    const matchesFavorites = !showFavoritesOnly || favoriteIds.has(product.id);
    return matchesCategory && matchesFavorites;
  });
  const sortOrder = sortSelect.value;
  const sortedProducts = filteredProducts.slice();

  if (sortOrder === 'price-asc') {
    sortedProducts.sort((left, right) => left.price < right.price ? -1 : left.price > right.price ? 1 : 0);
  } else if (sortOrder === 'price-desc') {
    sortedProducts.sort((left, right) => left.price > right.price ? -1 : left.price < right.price ? 1 : 0);
  } else if (sortOrder === 'name') {
    sortedProducts.sort((left, right) => left.name.localeCompare(right.name, 'ko'));
  }

  productList.replaceChildren(...sortedProducts.map(createProductCard));
  productCount.textContent = String(sortedProducts.length);
  count.textContent = `상품 ${sortedProducts.length}개`;

  if (sortedProducts.length === 0) {
    message.textContent = products.length === 0
      ? '등록된 상품이 없습니다.'
      : '선택한 조건에 맞는 상품이 없습니다.';
    return;
  }

  message.textContent = '';
}

searchInput.addEventListener('input', updateProductList);
categoryFilter.addEventListener('change', updateProductList);
favoritesOnly.addEventListener('change', updateProductList);
sortSelect.addEventListener('change', updateProductList);
resetButton.addEventListener('click', () => {
  searchInput.value = '';
  updateProductList();
  searchInput.focus();
});

clearCartButton.addEventListener('click', () => {
  if (update(() => clearCart())) {
    showToast('장바구니를 비웠습니다.');
  }
});

checkoutForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (state.cart.length === 0) {
    checkoutMessage.textContent = '장바구니에 상품을 먼저 담아 주세요.';
    return;
  }

  checkoutMessage.textContent = '입력 정보를 확인했습니다. (실습용 화면이며 주문이나 결제는 진행되지 않습니다.)';
});

document.querySelector('#dialog-close').addEventListener('click', () => {
  productDialog.close();
});

productDialog.addEventListener('click', (event) => {
  if (event.target === productDialog) {
    productDialog.close();
  }
});

dialogFavorite.addEventListener('click', () => {
  if (selectedProduct) {
    toggleFavorite(selectedProduct);
  }
});

dialogAdd.addEventListener('click', () => {
  if (selectedProduct && update(() => addItem(
    state.cart,
    selectedProduct.id,
    Number(dialogQuantity.value)
  ))) {
    const name = selectedProduct.name;
    productDialog.close();
    showToast(`${name} 상품을 장바구니에 담았습니다.`);
  }
});

renderCart();
initializeAuth();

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
    const restored = loadCart(localStorage, products);
    const restoredFavorites = loadFavorites(localStorage, products);
    state.cart = restored.cart;
    favoriteIds = new Set(restoredFavorites.favorites);
    updateProductList();
    const warning = [restored.warning, restoredFavorites.warning]
      .filter(Boolean)
      .join(' ');
    if (warning) {
      message.textContent = warning;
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
