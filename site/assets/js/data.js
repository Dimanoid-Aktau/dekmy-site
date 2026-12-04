/**
 * Catalog and interface dictionaries for the DEKMY site.
 *
 * Loaded as a classic script so the site also works when opened straight from
 * disk, where ES module and fetch requests are blocked by the file:// origin.
 *
 * Product facts (names, pack sizes, fat content, category) are transcribed from
 * the official product catalog; `page` records the catalog page each entry came
 * from so any fact can be traced back to its source.
 */

'use strict';

/**
 * @typedef {'ru' | 'kk'} LanguageCode
 * @typedef {Record<LanguageCode, string>} LocalizedText
 *
 * @typedef {object} Product
 * @property {string}        id        Stable id, also the image basename.
 * @property {number}        page      Source page in the printed catalog.
 * @property {string}        brandId   Key into `brands`.
 * @property {string}        categoryId Key into `categories`.
 * @property {LocalizedText} name      Product name per language.
 * @property {string[]}      packs     Pack sizes as printed, may be empty.
 * @property {string[]}      fat       Fat content values as printed.
 *
 * @typedef {object} Category
 * @property {string}        id
 * @property {LocalizedText} name
 * @property {LocalizedText} blurb
 * @property {string}        cover     Basename of the category cover image.
 * @property {string}       [href]     Set when the category has a section of
 *   its own: the card links there instead of filtering the catalog, and the
 *   category is left out of the catalog's filter chips.
 *
 * @typedef {object} Brand
 * @property {string}         id
 * @property {string}         name
 * @property {string}         logo Path under `assets/img/`, drawn in the brand
 *   strip. Logos are boxed to one height, so widths differ between files.
 * @property {LocalizedText}  note
 * @property {LocalizedText} [iceNote] Shown instead of `note` in the ice-cream
 *   section, for a brand whose `note` describes its dairy range.
 *
 * @typedef {object} IceCream
 * @property {string}          id       Stable id, also the image basename.
 * @property {number}          page     Source page in the ice-cream catalog.
 * @property {string}          brandId  Key into `brands` or `iceCreamBrands`.
 * @property {LocalizedText}   name     Product name per language.
 * @property {LocalizedText[]} variants Flavours or formats printed on the page.
 * @property {string[]}        packs    Pack sizes as printed.
 * @property {string[]}        fat      Fat content values as printed.
 */

/* Node has no `window`; alias it so `data.test.js` can load this same file. */
if (typeof window === 'undefined') {
  globalThis.window = globalThis;
}

window.DEKMY = window.DEKMY || {};

/** @type {Category[]} */
window.DEKMY.categories = [
  {
    id: 'kefir',
    name: { ru: 'Кефир и айран', kk: 'Кефир және айран' },
    blurb: {
      ru: 'Классический кефир, айран и горный тан в бутылках и стаканах',
      kk: 'Бөтелке мен стақандағы классикалық кефир, айран және тау таны',
    },
    cover: 'kefir',
  },
  {
    id: 'kefir-fruit',
    name: { ru: 'Фруктовый кефир', kk: 'Жемісті айран' },
    blurb: {
      ru: 'Айраны жидек с клубникой, персиком и ягодными вкусами',
      kk: 'Құлпынай, шабдалы және жидек дәмімен айраны жидек',
    },
    cover: 'kefir-fruit',
  },
  {
    id: 'ryazhenka',
    name: { ru: 'Ряженка и варенец', kk: 'Қатық және варенец' },
    blurb: {
      ru: 'Топлёные молочные продукты с мягким карамельным вкусом',
      kk: 'Жұмсақ карамель дәмі бар балқытылған сүт өнімдері',
    },
    cover: 'ryazhenka',
  },
  {
    id: 'smetana',
    name: { ru: 'Сметана', kk: 'Қаймақ' },
    blurb: {
      ru: 'От 180 г до 2,5 кг, жирность от 15 % до 25 %',
      kk: '180 г-нан 2,5 кг-ға дейін, майлылығы 15 %-дан 25 %-ға дейін',
    },
    cover: 'smetana',
  },
  {
    id: 'tvorog',
    name: { ru: 'Творог', kk: 'Ірімшік' },
    blurb: {
      ru: 'Домашний, сладкий, с изюмом и курагой, глазированные сырки',
      kk: 'Үй ірімшігі, тәтті, мейізбен және өрікпен, глазурленген ірімшік',
    },
    cover: 'tvorog',
  },
  {
    id: 'yogurt',
    name: { ru: 'Йогурт', kk: 'Йогурт' },
    blurb: {
      ru: 'Живые йогурты в стаканах, пакетах и пюр-паках',
      kk: 'Стақандағы, пакеттегі және пюр-пактағы тірі йогурттар',
    },
    cover: 'yogurt',
  },
  {
    id: 'kurt',
    name: { ru: 'Курт', kk: 'Құрт' },
    blurb: {
      ru: 'Традиционный и копчёный курт в фасовке от 30 до 120 г',
      kk: '30-дан 120 г-ға дейінгі дәстүрлі және ысталған құрт',
    },
    cover: 'kurt',
  },
  {
    id: 'icecream',
    name: { ru: 'Мороженое', kk: 'Балмұздақ' },
    blurb: {
      ru: 'Пломбир, эскимо, рожки, стаканчики и ведёрки трёх брендов',
      kk: 'Үш брендтің пломбирі, эскимосы, мүйізшелері, стақандары мен шелектері',
    },
    cover: 'icecream',
    href: '#icecream',
  },
];

/** @type {Brand[]} */
window.DEKMY.brands = [
  {
    id: 'dekmy',
    logo: 'logo.svg',
    name: 'DEKMY',
    note: {
      ru: 'Основной бренд компании: кефир, сметана, творог, йогурт и курт',
      kk: 'Компанияның негізгі бренді: кефир, қаймақ, ірімшік, йогурт және құрт',
    },
    iceNote: {
      ru: 'Пломбир, эскимо, рожки и стаканчики, от 60 г до килограммовой упаковки',
      kk: 'Пломбир, эскимо, мүйізшелер мен стақандар, 60 г-нан бір келілік қаптамаға дейін',
    },
  },
  {
    id: 'legkoe-utro',
    logo: 'brands/legkoe-utro.webp',
    name: 'Лёгкое утро',
    note: {
      ru: 'Деревенская линейка: творог и кефир в мягкой упаковке',
      kk: 'Ауылдық желі: жұмсақ қаптамадағы ірімшік пен кефир',
    },
  },
  {
    id: 'millo',
    logo: 'brands/millo.webp',
    name: 'Millo',
    note: {
      ru: 'Семейный формат: айран, кефир и живые йогурты по 500–900 г',
      kk: 'Отбасылық формат: 500–900 г айран, кефир және тірі йогурттар',
    },
  },
  {
    id: 'ulino',
    logo: 'brands/ulino.webp',
    name: 'ULINO',
    note: {
      ru: 'Сметана и питьевые йогурты в премиальной упаковке',
      kk: 'Премиум қаптамадағы қаймақ және ішімдік йогурттар',
    },
  },
];

/** @type {Product[]} */
window.DEKMY.products = [
  { id: 'p02', page: 2, brandId: 'dekmy', categoryId: 'kefir', name: { ru: 'Горный Тан', kk: 'Тау Тан' }, packs: ['0,950 л', '1,450 л'], fat: ['1,0 %'] },
  { id: 'p03', page: 3, brandId: 'dekmy', categoryId: 'kefir', name: { ru: 'Кефир', kk: 'Айран' }, packs: ['0,950 л', '1,450 л'], fat: ['3,2 %'] },
  { id: 'p04', page: 4, brandId: 'dekmy', categoryId: 'kefir', name: { ru: 'Биокефир Ayran Turkish', kk: 'Биоайран Ayran Turkish' }, packs: ['200 г', '300 г'], fat: ['1,5 %'] },
  { id: 'p05', page: 5, brandId: 'dekmy', categoryId: 'kefir', name: { ru: 'Кефир', kk: 'Айран' }, packs: ['0,280 л', '0,900 л'], fat: ['1,5 %'] },
  { id: 'p06', page: 6, brandId: 'dekmy', categoryId: 'kefir-fruit', name: { ru: 'Кефир фруктовый', kk: 'Айраны жидек' }, packs: ['0,950 л'], fat: ['2,5 %'] },
  { id: 'p07', page: 7, brandId: 'dekmy', categoryId: 'kefir-fruit', name: { ru: 'Кефир фруктовый', kk: 'Айраны жидек' }, packs: ['0,950 л'], fat: ['2,5 %'] },
  { id: 'p08', page: 8, brandId: 'dekmy', categoryId: 'kefir-fruit', name: { ru: 'Кефир фруктовый', kk: 'Айраны жидек' }, packs: ['0,450 л', '0,950 л'], fat: ['2,5 %'] },
  { id: 'p09', page: 9, brandId: 'dekmy', categoryId: 'kefir', name: { ru: 'Снежок', kk: 'Ақ қырау' }, packs: ['0,450 л'], fat: ['2,5 %'] },
  { id: 'p10', page: 10, brandId: 'dekmy', categoryId: 'kefir', name: { ru: 'Кефир', kk: 'Айран' }, packs: ['0,450 л', '0,950 л'], fat: ['3,2 %'] },
  { id: 'p11', page: 11, brandId: 'dekmy', categoryId: 'kefir', name: { ru: 'Домашний кефир', kk: 'Үй айраны' }, packs: ['0,450 л', '0,950 л'], fat: ['2,5 %'] },
  { id: 'p12', page: 12, brandId: 'dekmy', categoryId: 'kefir', name: { ru: 'Кефир таллинский', kk: 'Айран Таллин' }, packs: ['0,450 л', '0,950 л'], fat: ['0,5 %'] },
  { id: 'p13', page: 13, brandId: 'dekmy', categoryId: 'ryazhenka', name: { ru: '«Варенец» сладкий', kk: '«Варенец» тәтті' }, packs: ['0,450 л', '0,950 л'], fat: ['2,5 %'] },
  { id: 'p14', page: 14, brandId: 'dekmy', categoryId: 'ryazhenka', name: { ru: 'Ряженка', kk: 'Қатық' }, packs: ['0,450 л'], fat: ['3,2 %'] },
  { id: 'p15', page: 15, brandId: 'dekmy', categoryId: 'ryazhenka', name: { ru: 'Сладкоежка', kk: 'Сладкоежка' }, packs: ['0,450 л'], fat: ['3,2 %'] },
  { id: 'p16', page: 16, brandId: 'dekmy', categoryId: 'kefir', name: { ru: 'Кефир', kk: 'Айран' }, packs: ['0,900 л'], fat: ['0,5 %', '3,2 %'] },
  { id: 'p17', page: 17, brandId: 'dekmy', categoryId: 'smetana', name: { ru: 'Сметана «Станичная»', kk: 'Қаймақ «Станичная»' }, packs: ['700 г', '2000 г'], fat: ['20 %'] },
  { id: 'p18', page: 18, brandId: 'dekmy', categoryId: 'smetana', name: { ru: 'Сметана «Станичная»', kk: 'Қаймақ «Станичная»' }, packs: ['700 г', '1500 г', '2500 г'], fat: ['20 %'] },
  { id: 'p19', page: 19, brandId: 'dekmy', categoryId: 'smetana', name: { ru: 'Сметана «Станичная» «Хуторянка»', kk: 'Қаймақ «Станичная» «Хуторянка»' }, packs: ['500 г', '1500 г'], fat: ['20 %'] },
  { id: 'p20', page: 20, brandId: 'dekmy', categoryId: 'smetana', name: { ru: 'Сметана «Хуторянка»', kk: 'Қаймақ «Хуторянка»' }, packs: ['700 г', '2000 г'], fat: ['20 %', '25 %'] },
  { id: 'p21', page: 21, brandId: 'dekmy', categoryId: 'smetana', name: { ru: 'Сметана «Датская»', kk: '«Датский» қаймағы' }, packs: ['700 г', '2500 г'], fat: ['20 %'] },
  { id: 'p22', page: 22, brandId: 'dekmy', categoryId: 'smetana', name: { ru: 'Сметана «Датская»', kk: '«Датский» қаймағы' }, packs: ['180 г', '380 г'], fat: ['18 %'] },
  { id: 'p23', page: 23, brandId: 'dekmy', categoryId: 'smetana', name: { ru: 'Сметана «Арман»', kk: '«Арман» қаймағы' }, packs: ['180 г', '380 г'], fat: ['25 %'] },
  { id: 'p24', page: 24, brandId: 'dekmy', categoryId: 'smetana', name: { ru: 'Сметана «Арман»', kk: '«Арман» қаймағы' }, packs: ['380 г'], fat: ['15 %', '20 %'] },
  { id: 'p25', page: 25, brandId: 'dekmy', categoryId: 'smetana', name: { ru: 'Сметана «Датская»', kk: '«Датский» қаймағы' }, packs: ['1000 г'], fat: ['25 %'] },
  { id: 'p26', page: 26, brandId: 'dekmy', categoryId: 'smetana', name: { ru: 'Сметана «Датская»', kk: '«Датский» қаймағы' }, packs: ['600 г'], fat: ['15 %', '18 %', '20 %', '25 %'] },
  { id: 'p27', page: 27, brandId: 'dekmy', categoryId: 'smetana', name: { ru: 'Сметана «Датская»', kk: '«Датский» қаймағы' }, packs: [], fat: ['25 %'] },
  { id: 'p28', page: 28, brandId: 'dekmy', categoryId: 'tvorog', name: { ru: 'Творог «Арман»', kk: 'Ірімшік «Арман»' }, packs: ['180 г'], fat: ['1 %', '5 %', '9 %'] },
  { id: 'p29', page: 29, brandId: 'dekmy', categoryId: 'tvorog', name: { ru: 'Творог «Арман»', kk: 'Ірімшік «Арман»' }, packs: ['180 г'], fat: ['20 %'] },
  { id: 'p30', page: 30, brandId: 'dekmy', categoryId: 'tvorog', name: { ru: 'Творог «Арман»', kk: 'Ірімшік «Арман»' }, packs: ['180 г'], fat: ['20 %'] },
  { id: 'p31', page: 31, brandId: 'dekmy', categoryId: 'tvorog', name: { ru: 'Творожный глазированный сырок', kk: 'Глазурленген ақ ірімшік' }, packs: ['40 г'], fat: ['5 %', '23 %'] },
  { id: 'p32', page: 32, brandId: 'dekmy', categoryId: 'yogurt', name: { ru: '«Датский» живой йогурт', kk: '«Датский» тірі йогурт' }, packs: ['300 г'], fat: ['20 %'] },
  { id: 'p33', page: 33, brandId: 'dekmy', categoryId: 'yogurt', name: { ru: '«Арман» живой йогурт', kk: '«Арман» табиғи йогурт' }, packs: ['260 г'], fat: ['2,2 %'] },
  { id: 'p34', page: 34, brandId: 'dekmy', categoryId: 'yogurt', name: { ru: '«Арман» живой йогурт', kk: '«Арман» табиғи йогурт' }, packs: ['260 г'], fat: ['2,2 %'] },
  { id: 'p35', page: 35, brandId: 'dekmy', categoryId: 'yogurt', name: { ru: 'Йогурт «Таллинский»', kk: 'Йогурт «Таллинский»' }, packs: ['900 г'], fat: ['2,5 %'] },
  { id: 'p36', page: 36, brandId: 'dekmy', categoryId: 'yogurt', name: { ru: 'Живой йогурт «Арман»', kk: 'Табиғи йогурт «Арман»' }, packs: ['100 г'], fat: ['3,1 %'] },
  { id: 'p37', page: 37, brandId: 'dekmy', categoryId: 'yogurt', name: { ru: 'Живой йогурт «Арман»', kk: 'Табиғи йогурт «Арман»' }, packs: ['100 г'], fat: ['3,1 %'] },
  { id: 'p38', page: 38, brandId: 'dekmy', categoryId: 'tvorog', name: { ru: 'Творожок нежный', kk: 'Нәзік ірімшік' }, packs: ['140 г'], fat: ['4 %'] },
  { id: 'p39', page: 39, brandId: 'dekmy', categoryId: 'kurt', name: { ru: 'Курт', kk: 'Құрт' }, packs: ['30 г', '60 г', '90 г', '120 г'], fat: ['9 %'] },
  { id: 'p40', page: 40, brandId: 'dekmy', categoryId: 'kurt', name: { ru: 'Курт копчёный', kk: 'Құрт ысталған' }, packs: ['30 г', '60 г', '90 г', '120 г'], fat: ['9 %'] },
  { id: 'p41', page: 41, brandId: 'dekmy', categoryId: 'tvorog', name: { ru: 'Творог домашний 9 %', kk: 'Үй ірімшігі 9 %' }, packs: ['200 г', '400 г'], fat: ['9 %'] },
  { id: 'p42', page: 42, brandId: 'dekmy', categoryId: 'tvorog', name: { ru: 'Творог 1 % и с ароматом пломбира', kk: 'Ірімшік 1 % және пломбир хош иісімен' }, packs: ['300 г'], fat: ['1 %', '20 %'] },
  { id: 'p43', page: 43, brandId: 'legkoe-utro', categoryId: 'tvorog', name: { ru: 'Творог особый и сладкий с ванилью', kk: 'Ірімшік ерекше және тәтті ванилмен' }, packs: ['300 г'], fat: ['20 %'] },
  { id: 'p44', page: 44, brandId: 'legkoe-utro', categoryId: 'tvorog', name: { ru: 'Творог с изюмом и курагой', kk: 'Ірімшік мейізбен және кептірілген өрікпен' }, packs: ['300 г', '500 г'], fat: ['20 %'] },
  { id: 'p45', page: 45, brandId: 'legkoe-utro', categoryId: 'kefir', name: { ru: 'Кефир «Зорькина деревня»', kk: 'Айран «Зорькина деревня»' }, packs: ['900 г'], fat: ['1,5 %', '2,5 %', '3,2 %'] },
  { id: 'p46', page: 46, brandId: 'legkoe-utro', categoryId: 'kefir', name: { ru: 'Биокефир', kk: 'Биоайран' }, packs: ['750 г', '1400 г'], fat: ['1 %'] },
  { id: 'p47', page: 47, brandId: 'millo', categoryId: 'kefir', name: { ru: 'Айран-кефир', kk: 'Айран-кефир' }, packs: ['900 г'], fat: ['1,5 %', '2,5 %', '3,2 %'] },
  { id: 'p48', page: 48, brandId: 'millo', categoryId: 'kefir-fruit', name: { ru: 'Айран-кефир фруктовый', kk: 'Айран-кефир жидек' }, packs: ['900 г'], fat: ['2,5 %'] },
  { id: 'p49', page: 49, brandId: 'millo', categoryId: 'yogurt', name: { ru: 'Живой йогурт', kk: 'Тірі йогурт' }, packs: ['500 г'], fat: ['2,5 %'] },
  { id: 'p50', page: 50, brandId: 'millo', categoryId: 'yogurt', name: { ru: 'Биоайран и живой йогурт', kk: 'Биоайран және тірі йогурт' }, packs: ['900 г'], fat: ['2,5 %'] },
  { id: 'p51', page: 51, brandId: 'ulino', categoryId: 'smetana', name: { ru: 'Сметана «Славянская»', kk: 'Қаймақ «Славян»' }, packs: ['380 г'], fat: ['15 %'] },
  { id: 'p52', page: 52, brandId: 'ulino', categoryId: 'yogurt', name: { ru: '«Датский» йогурт БИО+', kk: '«Датский» йогурт БИО+' }, packs: ['500 г', '950 г'], fat: ['3,2 %'] },
];

/**
 * Brands that appear only in the ice-cream catalog.
 *
 * Kept out of `brands` on purpose: that array drives the dairy catalog's brand
 * filter, and a chip for a brand with no dairy product would always come back
 * empty. The brands section renders both arrays together.
 *
 * @type {Brand[]}
 */
window.DEKMY.iceCreamBrands = [
  {
    id: 'darina',
    logo: 'brands/darina.webp',
    name: 'Дарина',
    note: {
      ru: 'Мороженое в вафельных стаканчиках: молочное и пломбир по 60 г',
      kk: 'Вафли стақаншадағы балмұздақ: 60 г сүтті және пломбир',
    },
  },
  {
    id: 'kubanskaya-zorka',
    logo: 'brands/kubanskaya-zorka.webp',
    name: 'Кубанская зорька',
    note: {
      ru: 'Пломбир пяти вкусов в стаканчиках по 60 г и вёдрах по 600 г',
      kk: '60 г стақандағы және 600 г шелектегі бес дәмді пломбир',
    },
  },
];

/**
 * The ice-cream catalog, one entry per printed page.
 *
 * Each page of the source document is a single flat image with the pack names
 * burnt into it, so a page cannot be split into separate photos; where one page
 * shows several flavours or formats they are listed in `variants` and the page
 * is shown whole.
 *
 * @type {IceCream[]}
 */
window.DEKMY.iceCream = [
  {
    id: 'ic02', page: 2, categoryId: 'icecream', brandId: 'dekmy',
    name: { ru: 'Пломбир', kk: 'Пломбир' },
    variants: [
      { ru: 'Клубничный', kk: 'Құлпынай' },
      { ru: 'Ванильный', kk: 'Ванильді' },
      { ru: 'Банановый', kk: 'Банан' },
    ],
    packs: ['85 г'], fat: ['12 %'],
  },
  {
    id: 'ic03', page: 3, categoryId: 'icecream', brandId: 'dekmy',
    name: { ru: 'Пломбир', kk: 'Пломбир' },
    variants: [
      { ru: 'Фисташковый', kk: 'Пісте' },
      { ru: 'Шоколадный', kk: 'Шоколад' },
    ],
    packs: ['85 г'], fat: ['12 %'],
  },
  {
    id: 'ic04', page: 4, categoryId: 'icecream', brandId: 'dekmy',
    name: { ru: 'Эскимо пломбир', kk: 'Эскимо пломбир' },
    variants: [
      { ru: 'На сливках, 60 г', kk: 'Кілегейде, 60 г' },
      { ru: 'MAGNUM ванильный в шоколадной глазури, 70 г', kk: 'MAGNUM шоколад глазуріндегі ванильді, 70 г' },
      { ru: 'MAGNUM в шоколадной глазури с арахисом, 70 г', kk: 'MAGNUM жержаңғақты шоколад глазуріндегі, 70 г' },
    ],
    packs: ['60 г', '70 г'], fat: ['15 %'],
  },
  {
    id: 'ic05', page: 5, categoryId: 'icecream', brandId: 'dekmy',
    name: { ru: '«Бонжур» пломбир в вафельном рожке', kk: '«Бонжур» вафли мүйізшесіндегі пломбир' },
    variants: [
      { ru: 'Ванильный с клубничным джемом, в шоколадной глазури', kk: 'Шоколад глазуріндегі құлпынай джемі салынған ванильді' },
    ],
    packs: ['70 г'], fat: ['15 %'],
  },
  {
    id: 'ic06', page: 6, categoryId: 'icecream', brandId: 'dekmy',
    name: { ru: 'Пломбир «Снек-Айс»', kk: '«Снек-Айс» пломбирі' },
    variants: [
      { ru: 'Со вкусом ванили, в шоколадном печенье', kk: 'Шоколадты печеньедегі ваниль дәмді' },
    ],
    packs: ['60 г'], fat: ['12 %'],
  },
  {
    id: 'ic07', page: 7, categoryId: 'icecream', brandId: 'dekmy',
    name: { ru: 'Мороженое «Фруктовый кефир»', kk: '«Жидек айраны» балмұздағы' },
    variants: [
      { ru: 'Клубничный', kk: 'Құлпынай' },
    ],
    packs: ['60 г'], fat: ['3,2 %'],
  },
  {
    id: 'ic08', page: 8, categoryId: 'icecream', brandId: 'dekmy',
    name: { ru: 'Пломбир в вафельном стаканчике', kk: 'Вафли стақандағы пломбир' },
    variants: [
      { ru: 'С ароматом колы', kk: 'Кола хош иісті' },
    ],
    packs: ['85 г'], fat: ['12 %'],
  },
  {
    id: 'ic09', page: 9, categoryId: 'icecream', brandId: 'dekmy',
    name: { ru: 'Пломбир «ГОСТ» с ароматом ванили', kk: 'Ваниль хош иісті «ГОСТ» пломбирі' },
    variants: [
      { ru: 'Вафельный стаканчик, 80 г', kk: 'Вафли стақанша, 80 г' },
      { ru: 'Вафельный рожок, 110 г', kk: 'Вафли мүйізше, 110 г' },
    ],
    packs: ['80 г', '110 г'], fat: ['12 %'],
  },
  {
    id: 'ic10', page: 10, categoryId: 'icecream', brandId: 'dekmy',
    name: { ru: 'Пломбир с ароматом ванили', kk: 'Ваниль хош иісті пломбир' },
    variants: [
      { ru: 'Мягкая упаковка', kk: 'Жұмсақ қаптама' },
    ],
    packs: ['1000 г'], fat: ['12 %'],
  },
  {
    id: 'ic11', page: 11, categoryId: 'icecream', brandId: 'darina',
    name: { ru: 'Мороженое в вафельном стаканчике', kk: 'Вафли стақаншадағы балмұздақ' },
    variants: [
      { ru: 'Молочное, 6 %', kk: 'Сүтті, 6 %' },
      { ru: 'Пломбир, 12 %', kk: 'Пломбир, 12 %' },
    ],
    packs: ['60 г'], fat: ['6 %', '12 %'],
  },
  {
    id: 'ic12', page: 12, categoryId: 'icecream', brandId: 'kubanskaya-zorka',
    name: { ru: 'Пломбир', kk: 'Пломбир' },
    variants: [
      { ru: 'Фисташковый', kk: 'Пісте' },
      { ru: 'Ванильный', kk: 'Ванильді' },
      { ru: 'Банановый', kk: 'Банан' },
    ],
    packs: ['60 г'], fat: ['12 %'],
  },
  {
    id: 'ic13', page: 13, categoryId: 'icecream', brandId: 'kubanskaya-zorka',
    name: { ru: 'Пломбир', kk: 'Пломбир' },
    variants: [
      { ru: 'Шоколадный', kk: 'Шоколад' },
      { ru: 'Клубничный', kk: 'Құлпынай' },
    ],
    packs: ['60 г'], fat: ['12 %'],
  },
  {
    id: 'ic14', page: 14, categoryId: 'icecream', brandId: 'kubanskaya-zorka',
    name: { ru: 'Мороженое, ведёрко', kk: 'Балмұздақ шелегі' },
    variants: [
      { ru: 'Шоколадное', kk: 'Шоколад' },
      { ru: 'Клубничное', kk: 'Құлпынай' },
      { ru: 'Ванильное', kk: 'Ванильді' },
    ],
    packs: ['600 г'], fat: ['12 %'],
  },
  /* Фруктовый лёд — не молочный продукт: молочного жира в нём нет, поэтому
     жирность 0 %, и она тянет нижнюю границу линейки вниз. */
  {
    id: 'ic15', page: 15, categoryId: 'icecream', brandId: 'dekmy',
    name: { ru: 'Фруктовый лёд', kk: 'Жеміс мұзы' },
    variants: [
      { ru: 'Апельсин', kk: 'Апельсин' },
    ],
    packs: ['60 г'], fat: ['0 %'],
  },
  {
    id: 'ic16', page: 16, categoryId: 'icecream', brandId: 'dekmy',
    name: { ru: 'Фруктовый лёд', kk: 'Жеміс мұзы' },
    variants: [
      { ru: 'Вишня', kk: 'Шие' },
    ],
    packs: ['60 г'], fat: ['0 %'],
  },
  {
    id: 'ic17', page: 17, categoryId: 'icecream', brandId: 'dekmy',
    name: { ru: 'Фруктовый лёд', kk: 'Жеміс мұзы' },
    variants: [
      { ru: 'Зелёное яблоко', kk: 'Жасыл алма' },
    ],
    packs: ['60 г'], fat: ['0 %'],
  },
  {
    id: 'ic18', page: 18, categoryId: 'icecream', brandId: 'dekmy',
    name: { ru: 'Фруктовый лёд', kk: 'Жеміс мұзы' },
    variants: [
      { ru: 'Клубника', kk: 'Құлпынай' },
    ],
    packs: ['60 г'], fat: ['0 %'],
  },
  {
    id: 'ic19', page: 19, categoryId: 'icecream', brandId: 'dekmy',
    name: { ru: 'Фруктовый лёд', kk: 'Жеміс мұзы' },
    variants: [
      { ru: 'Кола', kk: 'Кола' },
    ],
    packs: ['60 г'], fat: ['0 %'],
  },
  {
    id: 'ic20', page: 20, categoryId: 'icecream', brandId: 'dekmy',
    name: { ru: 'Пломбир в стакане с куполом', kk: 'Күмбезді стақандағы пломбир' },
    variants: [
      { ru: 'Клубничный, с клубничным джемом', kk: 'Құлпынай джемі қосылған құлпынайлы' },
    ],
    packs: ['85 г'], fat: ['12 %'],
  },
];

/** Interface strings. Keys match the `data-i18n` attributes in index.html. */
window.DEKMY.strings = {
  ru: {
    'meta.title': 'DEKMY — молочная продукция из Актау',
    'meta.description':
      'DEKMY — кефир, айран, сметана, творог, йогурт и курт собственного производства. Более 50 позиций в каталоге. Актау, Казахстан.',

    'nav.about': 'О компании',
    'nav.categories': 'Продукция',
    'nav.catalog': 'Каталог',
    'nav.quality': 'Качество',
    'nav.icecream': 'Мороженое',
    'nav.brands': 'Бренды',
    'nav.contacts': 'Контакты',
    'nav.menu': 'Меню',
    'nav.close': 'Закрыть меню',

    'lang.label': 'Язык сайта',
    'lang.ru': 'Рус',
    'lang.kk': 'Қаз',

    'hero.eyebrow': 'Millina Food Production Company',
    'hero.title': 'Вкусно и полезно',
    'hero.lead':
      'Молочная продукция DEKMY: кефир и айран, сметана, творог, живые йогурты и традиционный курт. Собственное производство в Актау — более 50 позиций в каталоге.',
    'hero.ctaCatalog': 'Смотреть каталог',
    'hero.ctaContact': 'Связаться с нами',
    'hero.statPositions': 'позиция в каталоге',
    'hero.statCategories': 'категорий продукции',
    'hero.statBrands': 'брендов холдинга',
    'hero.scroll': 'Листайте вниз',

    'about.eyebrow': 'О компании',
    'about.title': 'Молочный вкус, который знают в Казахстане',
    'about.lead':
      'Мы производим кисломолочную продукцию в Актау и поставляем её по всему Казахстану. В ассортименте — классика в бутылках и стаканах, традиционный курт и живые йогурты.',
    'about.point1Title': 'Широкий ассортимент',
    'about.point1Text':
      'Более пятидесяти позиций: от кефира 0,28 л до сметаны 2,5 кг — для розницы, HoReCa и оптовых закупок.',
    'about.point2Title': 'Контроль качества',
    'about.point2Text':
      'Входной контроль сырья и проверка на каждом этапе: от приёмки сухого молока до упаковки готовой продукции.',
    'about.point3Title': 'Сохранение традиций',
    'about.point3Text':
      'Айран, қатық и құрт делаем по традиционным рецептам — так, как их готовили в казахстанских домах.',
    'about.point4Title': 'Прямые поставки',
    'about.point4Text':
      'Работаем с сетями и дистрибьюторами напрямую, без посредников: от производства до полки.',

    'categories.eyebrow': 'Продукция',
    'categories.title': 'Восемь категорий продукции',
    'categories.lead':
      'Каждая группа — отдельное направление производства со своей рецептурой и линейкой упаковки.',
    'categories.view': 'Смотреть',

    'catalog.eyebrow': 'Каталог',
    'catalog.title': 'Вся продукция',
    'catalog.lead': 'Отфильтруйте каталог по категории или бренду.',
    'catalog.filterCategory': 'Категория',
    'catalog.filterBrand': 'Бренд',
    'catalog.all': 'Все',
    'catalog.found': 'Найдено позиций:',
    'catalog.empty': 'По выбранным фильтрам ничего не найдено.',
    'catalog.reset': 'Сбросить фильтры',
    'catalog.packs': 'Фасовка',
    'catalog.fat': 'Жирность',
    'catalog.variants': 'Вкусы',
    'catalog.packsNa': 'уточняйте',
    'catalog.imageFailed': 'Не удалось загрузить фотографию.',
    'catalog.zoom': 'Открыть фото',

    'quality.eyebrow': 'Качество',
    'quality.title': 'Контроль на каждом этапе',
    'quality.lead':
      'Производство работает по принципу прослеживаемости: каждая партия готовой продукции связана с конкретной приёмкой сырья.',
    'quality.step1Title': 'Приёмка сырья',
    'quality.step1Text': 'Входной контроль каждой партии сухого молока перед запуском в производство.',
    'quality.step2Title': 'Восстановление молока',
    'quality.step2Text': 'Сухое молоко растворяют в подготовленной воде до нужной жирности и плотности.',
    'quality.step3Title': 'Пастеризация и закваска',
    'quality.step3Text': 'Щадящий нагрев, затем живые культуры для кисломолочной продукции вносятся по рецептуре.',
    'quality.step4Title': 'Упаковка',
    'quality.step4Text': 'Автоматическая фасовка и маркировка с датой изготовления и сроком годности.',

    'icecream.eyebrow': 'Мороженое',
    'icecream.title': 'Мороженое DEKMY',
    'icecream.lead':
      'Отдельная линейка: пломбир в вафельных стаканчиках и рожках, эскимо в шоколадной глазури, фруктовый лёд по 60 г, ведёрки по 600 г и мягкая упаковка на килограмм. Жирность от 0 % у фруктового льда до 15 % у пломбира.',
    'icecream.count': 'Позиций в линейке:',
    'icecream.statPositions': 'позиций мороженого',
    'icecream.statBrands': 'бренда в линейке',
    'icecream.statFat': 'жирность в линейке',

    'brands.eyebrow': 'Бренды',
    'brands.marquee': 'Логотипы брендов компании',
    'brands.title': 'Шесть брендов одного производства',
    'brands.lead':
      'Помимо DEKMY компания выпускает продукцию под брендами «Лёгкое утро», Millo, ULINO, «Дарина» и «Кубанская зорька».',

    'contacts.eyebrow': 'Контакты',
    'contacts.title': 'Свяжитесь с нами',
    'contacts.lead':
      'Ответим по ассортименту, условиям поставки и оптовым ценам. Пишите или звоните в рабочее время.',
    'contacts.addressLabel': 'Адрес производства',
    'contacts.addressValue':
      'Республика Казахстан, Мангистауская область, 130001, г. Актау, промзона № 4, здание № 63/5',
    'contacts.phoneLabel': 'Телефон',
    'contacts.mobileLabel': 'Мобильный телефон',
    'contacts.companyLabel': 'Юридическое лицо',
    'contacts.companyValue': 'ТОО «Millina Food Production Company Ltd»',
    'contacts.mapLink': 'Открыть на карте',
    'contacts.mapTitle': 'Карта: производство DEKMY в Актау, промзона № 4, здание № 63/5',

    'footer.tagline': 'Вкусно и полезно',
    'footer.rights': 'Все права защищены.',

    'a11y.logoAlt': 'DEKMY — логотип',
    'a11y.closeDialog': 'Закрыть',
    'a11y.toTop': 'Наверх',
  },

  kk: {
    'meta.title': 'DEKMY — Ақтаудағы сүт өнімдері',
    'meta.description':
      'DEKMY — өз өндірісіміздің кефирі, айраны, қаймағы, ірімшігі, йогурты және құрты. Каталогта 50-ден астам атау. Ақтау, Қазақстан.',

    'nav.about': 'Компания туралы',
    'nav.categories': 'Өнімдер',
    'nav.catalog': 'Каталог',
    'nav.quality': 'Сапа',
    'nav.icecream': 'Балмұздақ',
    'nav.brands': 'Брендтер',
    'nav.contacts': 'Байланыс',
    'nav.menu': 'Мәзір',
    'nav.close': 'Мәзірді жабу',

    'lang.label': 'Сайт тілі',
    'lang.ru': 'Рус',
    'lang.kk': 'Қаз',

    'hero.eyebrow': 'Millina Food Production Company',
    'hero.title': 'Дәмді әрі пайдалы',
    'hero.lead':
      'DEKMY сүт өнімдері: кефир мен айран, қаймақ, ірімшік, тірі йогурттар және дәстүрлі құрт. Ақтаудағы меншікті өндіріс — каталогта 50-ден астам атау.',
    'hero.ctaCatalog': 'Каталогты қарау',
    'hero.ctaContact': 'Бізбен байланысу',
    'hero.statPositions': 'каталогтағы атау',
    'hero.statCategories': 'өнім санаты',
    'hero.statBrands': 'холдинг бренді',
    'hero.scroll': 'Төмен айналдырыңыз',

    'about.eyebrow': 'Компания туралы',
    'about.title': 'Қазақстан білетін сүт дәмі',
    'about.lead':
      'Біз Ақтауда ашытылған сүт өнімдерін өндіріп, Қазақстан бойынша жеткіземіз. Ассортиментте — бөтелке мен стақандағы классика, дәстүрлі құрт және тірі йогурттар.',
    'about.point1Title': 'Кең ассортимент',
    'about.point1Text':
      'Елуден астам атау: 0,28 л кефирден 2,5 кг қаймаққа дейін — бөлшек сауда, HoReCa және көтерме сатып алу үшін.',
    'about.point2Title': 'Сапа бақылауы',
    'about.point2Text':
      'Шикізатты кіріс бақылау және әр кезеңде тексеру: құрғақ сүтті қабылдаудан дайын өнімді қаптауға дейін.',
    'about.point3Title': 'Дәстүрді сақтау',
    'about.point3Text':
      'Айран, қатық және құртты дәстүрлі рецепт бойынша жасаймыз — қазақ үйлерінде дайындалғандай.',
    'about.point4Title': 'Тікелей жеткізу',
    'about.point4Text':
      'Желілер мен дистрибьюторлармен делдалсыз, тікелей жұмыс істейміз: өндірістен сөреге дейін.',

    'categories.eyebrow': 'Өнімдер',
    'categories.title': 'Өнімнің сегіз санаты',
    'categories.lead':
      'Әр топ — өз рецептурасы мен қаптама желісі бар жеке өндіріс бағыты.',
    'categories.view': 'Қарау',

    'catalog.eyebrow': 'Каталог',
    'catalog.title': 'Барлық өнім',
    'catalog.lead': 'Каталогты санат немесе бренд бойынша сүзіңіз.',
    'catalog.filterCategory': 'Санат',
    'catalog.filterBrand': 'Бренд',
    'catalog.all': 'Барлығы',
    'catalog.found': 'Табылған атау:',
    'catalog.empty': 'Таңдалған сүзгілер бойынша ештеңе табылмады.',
    'catalog.reset': 'Сүзгілерді тазалау',
    'catalog.variants': 'Дәмдері',
    'catalog.packs': 'Қаптама',
    'catalog.fat': 'Майлылығы',
    'catalog.packsNa': 'нақтылаңыз',
    'catalog.imageFailed': 'Фотосуретті жүктеу мүмкін болмады.',
    'catalog.zoom': 'Фотоны ашу',

    'quality.eyebrow': 'Сапа',
    'quality.title': 'Әр кезеңдегі бақылау',
    'quality.lead':
      'Өндіріс қадағалау қағидасымен жұмыс істейді: дайын өнімнің әр партиясы нақты шикізат қабылдауымен байланысты.',
    'quality.step1Title': 'Шикізатты қабылдау',
    'quality.step1Text': 'Өндіріске жіберер алдында құрғақ сүттің әр партиясын кіріс бақылау.',
    'quality.step2Title': 'Сүтті қалпына келтіру',
    'quality.step2Text': 'Құрғақ сүт дайындалған суда қажетті майлылық пен тығыздыққа дейін ерітіледі.',
    'quality.step3Title': 'Пастерлеу және ашыту',
    'quality.step3Text': 'Жұмсақ қыздыру, одан кейін ашыған сүт өнімдеріне арналған тірі дақылдар рецептура бойынша қосылады.',
    'quality.step4Title': 'Қаптама',
    'quality.step4Text': 'Дайындалған күні мен жарамдылық мерзімі көрсетілген автоматты қаптау және таңбалау.',

    'icecream.eyebrow': 'Балмұздақ',
    'icecream.title': 'DEKMY балмұздағы',
    'icecream.lead':
      'Жеке желі: вафли стақандағы және мүйізшедегі пломбир, шоколад глазуріндегі эскимо, 60 г жеміс мұзы, 600 г шелектер және бір келілік жұмсақ қаптама. Майлылығы жеміс мұзындағы 0 %-дан пломбирдегі 15 %-ға дейін.',
    'icecream.count': 'Желідегі атау саны:',
    'icecream.statPositions': 'балмұздақ атауы',
    'icecream.statBrands': 'желідегі бренд',
    'icecream.statFat': 'желідегі майлылық',

    'brands.eyebrow': 'Брендтер',
    'brands.marquee': 'Компания брендтерінің логотиптері',
    'brands.title': 'Бір өндірістің алты бренді',
    'brands.lead':
      'DEKMY-дан бөлек компания «Лёгкое утро», Millo, ULINO, «Дарина» және «Кубанская зорька» брендтерімен өнім шығарады.',

    'contacts.eyebrow': 'Байланыс',
    'contacts.title': 'Бізбен байланысыңыз',
    'contacts.lead':
      'Ассортимент, жеткізу шарттары және көтерме бағалар бойынша жауап береміз. Жұмыс уақытында жазыңыз немесе қоңырау шалыңыз.',
    'contacts.addressLabel': 'Өндіріс мекенжайы',
    'contacts.addressValue':
      'Қазақстан Республикасы, Маңғыстау облысы, 130001, Ақтау қаласы, № 4 өндіріс аймағы, № 63/5 ғимарат',
    'contacts.phoneLabel': 'Телефон',
    'contacts.mobileLabel': 'Ұялы телефон',
    'contacts.companyLabel': 'Заңды тұлға',
    'contacts.companyValue': '«Millina Food Production Company Ltd» ЖШС',
    'contacts.mapLink': 'Картадан ашу',
    'contacts.mapTitle': 'Карта: DEKMY өндірісі, Ақтау, № 4 өндіріс аймағы, № 63/5 ғимарат',

    'footer.tagline': 'Дәмді әрі пайдалы',
    'footer.rights': 'Барлық құқықтар қорғалған.',

    'a11y.logoAlt': 'DEKMY — логотип',
    'a11y.closeDialog': 'Жабу',
    'a11y.toTop': 'Жоғарыға',
  },
};

/**
 * Noun forms selected by count, as [one, few, many].
 *
 * Russian needs all three ("41 позиция", "4 позиции", "12 позиций"). Kazakh
 * keeps the noun singular after any numeral, so its three forms are identical.
 */
window.DEKMY.plurals = {
  ru: {
    positions: ['позиция', 'позиции', 'позиций'],
  },
  kk: {
    positions: ['атау', 'атау', 'атау'],
  },
};

/**
 * Pick the [one, few, many] slot for a count in the given language.
 *
 * Russian agreement follows the last digit, with the teens (11-14) as
 * exceptions. Kazakh keeps the noun singular after any numeral.
 *
 * @param {LanguageCode} languageCode
 * @param {number} count Non-negative integer.
 * @returns {0 | 1 | 2}
 * @throws {Error} when the count is not a non-negative integer.
 */
window.DEKMY.pluralIndex = function pluralIndex(languageCode, count) {
  if (!Number.isInteger(count) || count < 0) {
    throw new Error('DEKMY.pluralIndex: count must be a non-negative integer, got ' + count);
  }
  if (languageCode !== 'ru') {
    return 0;
  }

  var lastDigit = count % 10;
  var lastTwoDigits = count % 100;

  if (lastDigit === 1 && lastTwoDigits !== 11) {
    return 0;
  }
  if (lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 12 || lastTwoDigits > 14)) {
    return 1;
  }
  return 2;
};

/* Expose the dataset to Node so `data.test.js` can check it outside a browser. */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = window.DEKMY;
}
