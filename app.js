const productList = document.querySelector('#product-list');
const productCount = document.querySelector('#product-count');

const productArtwork = {
  P01: { image: './assets/mug_photo.png', style: 'mug' },
  P02: { image: './assets/pouch_photo.png', style: 'bag' },
  P03: { image: './assets/note.photo.png', style: 'notebook' },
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

  info.append(name, price);
  card.append(art, info);
  return card;
}

async function loadProducts() {
  try {
    const response = await fetch('./products.json');
    if (!response.ok) {
      throw new Error(`상품 목록을 불러오지 못했습니다. (${response.status})`);
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
      throw new Error('상품 목록 형식이 올바르지 않습니다.');
    }

    productList.replaceChildren(...products.map(createProductCard));
    productCount.textContent = String(products.length);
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
