/**
 * Self-check for the DEKMY dataset and its plural rule.
 *
 * Run from the project root:  node "site/assets/js/data.test.js"
 *
 * Covers the two things that break silently in the browser: a product pointing
 * at a category or brand that does not exist, and Russian noun agreement, whose
 * teen exceptions are easy to get wrong.
 */

'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');

const data = require(path.join(__dirname, 'data.js'));

const LANGUAGES = ['ru', 'kk'];
const EXPECTED_PRODUCT_COUNT = 51;
const EXPECTED_CATEGORY_COUNT = 7;
const EXPECTED_BRAND_COUNT = 4;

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
  }

  for (const brand of data.brands) {
    assert.ok(brand.name, `brand ${brand.id}: missing name`);
    for (const languageCode of LANGUAGES) {
      assert.ok(brand.note[languageCode], `brand ${brand.id}: missing ${languageCode} note`);
    }
  }
}

const checks = [
  checkRussianPlurals,
  checkKazakhPlurals,
  checkPluralInputGuard,
  checkReferentialIntegrity,
  checkTranslationParity,
  checkTaxonomyLocalization,
];

for (const check of checks) {
  check();
  console.log(`ok  ${check.name}`);
}
console.log(`\nall ${checks.length} checks passed`);
