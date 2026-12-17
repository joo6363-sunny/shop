import { isValidQuantity } from './cart.js';

export const STORAGE_KEY = 'baram-cart';
export const FAVORITES_STORAGE_KEY = 'baram-favorites';

export function saveCart(storage, cart) {
  storage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

export function loadCart(storage, products) {
  let savedCart;

  try {
    savedCart = JSON.parse(storage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return {
      cart: [],
      warning: '저장된 장바구니를 읽지 못해 비웠습니다.',
    };
  }

  if (!Array.isArray(savedCart)) {
    return {
      cart: [],
      warning: '저장된 장바구니 형식이 달라 비웠습니다.',
    };
  }

  const cart = savedCart.filter(
    (item) =>
      item !== null &&
      typeof item === 'object' &&
      products.some((product) => product.id === item.productId) &&
      isValidQuantity(item.quantity)
  );

  return {
    cart,
    warning:
      cart.length === savedCart.length
        ? null
        : '일부 항목이 올바르지 않아 제외했습니다.',
  };
}

export function saveFavorites(storage, favoriteIds) {
  storage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
}

export function loadFavorites(storage, products) {
  let savedFavorites;

  try {
    savedFavorites = JSON.parse(storage.getItem(FAVORITES_STORAGE_KEY) || '[]');
  } catch {
    return {
      favorites: [],
      warning: '저장된 찜 목록을 읽지 못했습니다.',
    };
  }

  if (!Array.isArray(savedFavorites)) {
    return {
      favorites: [],
      warning: '저장된 찜 목록 형식이 올바르지 않습니다.',
    };
  }

  const validFavorites = savedFavorites.filter(
    (productId) =>
      typeof productId === 'string' &&
      products.some((product) => product.id === productId)
  );
  const favorites = [...new Set(validFavorites)];

  return {
    favorites,
    warning:
      validFavorites.length === savedFavorites.length
        ? null
        : '일부 찜 목록이 올바르지 않아 제외했습니다.',
  };
}
