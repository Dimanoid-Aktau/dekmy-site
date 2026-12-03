/**
 * Self-check for the DEKMY dataset and its plural rule.
 *
 * Run from the project root:  node "site/assets/js/data.test.js"
 *
 * Covers what breaks silently in the browser: an item pointing at a category or
 * brand that does not exist, two items sharing an id (the zoom would then open
 * the wrong photo), a photo file that is not on disk, and Russian noun
 * agreement, whose teen exceptions are easy to get wrong.
 */

'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const data = require(path.join(__dirname, 'data.js'));

const IMAGES = path.join(__dirname, '..', 'img');
const LANGUAGES = ['ru', 'kk'];

/* The hero and the section headings spell these counts out in Russian, where
   the noun has to agree with the number. Pinning them here means a dataset
   change fails the build instead of quietly producing "6 бренда". */
const EXPECTED_PRODUCT_COUNT = 51;
const EXPECTED_CATEGORY_COUNT = 8;
const EXPECTED_BRAND_COUNT = 4;
const EXPECTED_ICE_CREAM_COUNT = 18;
const EXPECTED_ICE_CREAM_BRAND_COUNT = 2;

/** Russian agreement, including the 11-14 exceptions and the 101/111 wrap. */
function checkRussianPlurals() {
  const forms = data.plurals.ru.positions;
  const say = (count) => `${count} ${forms[data.pluralIndex('ru', count)]}`;

  assert.equal(say(1), '1 позиция');
  assert.equal(say(2), '2 позиции');
  assert.equal(say(4), '4 позиции');
  assert.equal(say(5), '5 позиций');
  assert.equal(say(9), '9 позиций');
  assert.equal(say(11), '11 позиций', 'teens take the "many" form');
  assert.equal(say(12), '12 позиций');
  assert.equal(say(14), '14 позиций');
  assert.equal(say(21), '21 позиция');
  assert.equal(say(41), '41 позиция', 'the live brand count that exposed the bug');
  assert.equal(say(101), '101 позиция');
  assert.equal(say(111), '111 позиций');
  assert.equal(say(0), '0 позиций');
}

/** Kazakh keeps the noun singular after any numeral. */
function checkKazakhPlurals() {
  const forms = data.plurals.kk.positions;
  [0, 1, 2, 5, 11, 41].forEach((count) => {
    assert.equal(forms[data.pluralIndex('kk', count)], 'атау');
  });
}

function checkPluralInputGuard() {
  assert.throws(() => data.pluralIndex('ru', -1), /non-negative integer/);
  assert.throws(() => data.pluralIndex('ru', 1.5), /non-negative integer/);
}

/** Every product must resolve to a real category and brand. */
function checkReferentialIntegrity() {
  const categoryIds = new Set(data.categories.map((category) => category.id));
  const brandIds = new Set(data.brands.map((brand) => brand.id));

  assert.equal(data.products.length, EXPECTED_PRODUCT_COUNT);
  assert.equal(data.categories.length, EXPECTED_CATEGORY_COUNT);
  assert.equal(data.brands.length, EXPECTED_BRAND_COUNT);

  const seenIds = new Set();
  for (const product of data.products) {
    assert.ok(categoryIds.has(product.categoryId), `${product.id}: bad category ${product.categoryId}`);
    assert.ok(brandIds.has(product.brandId), `${product.id}: bad brand ${product.brandId}`);
    assert.ok(!seenIds.has(product.id), `${product.id}: duplicate product id`);
    seenIds.add(product.id);

    assert.ok(product.fat.length > 0, `${product.id}: fat content must not be empty`);
    assert.ok(Array.isArray(product.packs), `${product.id}: packs must be an array`);

    for (const languageCode of LANGUAGES) {
      assert.ok(
        typeof product.name[languageCode] === 'string' && product.name[languageCode].length > 0,
        `${product.id}: missing ${languageCode} name`
      );
    }
  }
}

/** Both languages must define exactly the same interface keys. */
function checkTranslationParity() {
  const russianKeys = Object.keys(data.strings.ru).sort();
  const kazakhKeys = Object.keys(data.strings.kk).sort();
  assert.deepEqual(kazakhKeys, russianKeys, 'ru and kk string tables must match key for key');

  for (const languageCode of LANGUAGES) {
    for (const [key, value] of Object.entries(data.strings[languageCode])) {
      assert.ok(
        typeof value === 'string' && value.trim().length > 0,
        `${languageCode}.${key} must be a non-empty string`
      );
    }
  }
}

/** Categories and brands must be localized in both languages. */
function checkTaxonomyLocalization() {
  for (const category of data.categories) {
    for (const languageCode of LANGUAGES) {
      assert.ok(category.name[languageCode], `category ${category.id}: missing ${languageCode} name`);
      assert.ok(category.blurb[languageCode], `category ${category.id}: missing ${languageCode} blurb`);
    }
    assert.ok(category.cover, `category ${category.id}: missing cover image name`);

    const cover = path.join(IMAGES, 'categories', `${category.cover}.webp`);
    assert.ok(fs.existsSync(cover), `missing cover: assets/img/categories/${category.cover}.webp`);

    if (category.href !== undefined) {
      assert.match(category.href, /^#[a-z-]+$/, `category ${category.id}: bad href`);
    }
  }

  /* A category the catalog cannot filter by must have a section of its own,
     and one it can filter by must have products behind the chip. */
  for (const category of data.categories) {
    const inCatalog = data.products.filter((p) => p.categoryId === category.id).length;
    if (category.href) {
      assert.equal(inCatalog, 0, `category ${category.id}: links away but holds dairy products`);
    } else {
      assert.ok(inCatalog > 0, `category ${category.id}: filter chip would always be empty`);
    }
  }

}

/** Every ice cream must resolve to a real category and brand, with a unique id. */
function checkIceCream() {
  const brandIds = new Set(
    [...data.brands, ...data.iceCreamBrands].map((brand) => brand.id)
  );
  const categoryIds = new Set(data.categories.map((category) => category.id));
  const productIds = new Set(data.products.map((product) => product.id));

  assert.equal(data.iceCream.length, EXPECTED_ICE_CREAM_COUNT);
  assert.equal(data.iceCreamBrands.length, EXPECTED_ICE_CREAM_BRAND_COUNT);

  const seenIds = new Set();
  for (const item of data.iceCream) {
    assert.ok(categoryIds.has(item.categoryId), `${item.id}: bad category ${item.categoryId}`);
    assert.ok(brandIds.has(item.brandId), `${item.id}: bad brand ${item.brandId}`);
    assert.ok(!seenIds.has(item.id), `${item.id}: duplicate ice-cream id`);
    assert.ok(!productIds.has(item.id), `${item.id}: id already used by a product`);
    seenIds.add(item.id);

    assert.ok(item.packs.length > 0, `${item.id}: packs must not be empty`);
    assert.ok(item.fat.length > 0, `${item.id}: fat content must not be empty`);
    assert.ok(item.variants.length > 0, `${item.id}: variants must not be empty`);
    assert.ok(Number.isInteger(item.page) && item.page > 0, `${item.id}: bad source page`);

    for (const languageCode of LANGUAGES) {
      assert.ok(item.name[languageCode], `${item.id}: missing ${languageCode} name`);
      for (const variant of item.variants) {
        assert.ok(variant[languageCode], `${item.id}: variant missing ${languageCode}`);
      }
    }
  }
}

/**
 * Every card and every zoom must have a file behind it.
 *
 * A missing photo is invisible in review — the card just shows the frame — so
 * the deploy checks the two files each item needs are actually committed.
 */
function checkPhotosExist() {
  const folders = [
    ['products', data.products],
    ['icecream', data.iceCream],
  ];

  for (const [folder, items] of folders) {
    for (const item of items) {
      for (const suffix of ['', '@lg']) {
        const file = path.join(IMAGES, folder, `${item.id}${suffix}.webp`);
        assert.ok(fs.existsSync(file), `missing photo: assets/img/${folder}/${item.id}${suffix}.webp`);
      }
    }
  }
}

/**
 * Every brand needs a name, both notes and a logo file on disk.
 *
 * The brand strip has no text fallback — a logo that is not committed leaves a
 * blank gap sliding past — so the deploy refuses a brand without its file.
 */
function checkBrandLogos() {
  const brands = [...data.brands, ...data.iceCreamBrands];
  assert.equal(brands.length, EXPECTED_BRAND_COUNT + EXPECTED_ICE_CREAM_BRAND_COUNT);

  for (const brand of brands) {
    assert.ok(brand.name, `brand ${brand.id}: missing name`);
    for (const languageCode of LANGUAGES) {
      assert.ok(brand.note[languageCode], `brand ${brand.id}: missing ${languageCode} note`);
    }

    assert.ok(brand.logo, `brand ${brand.id}: missing logo path`);
    assert.match(brand.logo, /^[a-z0-9/-]+\.(webp|svg)$/, `brand ${brand.id}: bad logo path`);

    const logo = path.join(IMAGES, brand.logo);
    assert.ok(fs.existsSync(logo), `missing logo: assets/img/${brand.logo}`);
  }
}

const checks = [
  checkRussianPlurals,
  checkKazakhPlurals,
  checkPluralInputGuard,
  checkReferentialIntegrity,
  checkIceCream,
  checkPhotosExist,
  checkTranslationParity,
  checkTaxonomyLocalization,
  checkBrandLogos,
];

for (const check of checks) {
  check();
  console.log(`ok  ${check.name}`);
}
console.log(`\nall ${checks.length} checks passed`);
