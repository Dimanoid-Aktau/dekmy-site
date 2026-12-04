/**
 * DEKMY site behaviour: language switching, catalog rendering and scroll effects.
 *
 * Depends on `assets/js/data.js`, which must load first and define
 * `window.DEKMY` with `categories`, `brands`, `products`, `iceCream` and
 * `strings`.
 */

(function () {
  'use strict';

  /** @typedef {'ru' | 'kk'} LanguageCode */

  var ALL = 'all';
  var STORAGE_KEY = 'dekmy.lang';
  var SUPPORTED_LANGUAGES = ['ru', 'kk'];
  var DEFAULT_LANGUAGE = 'ru';
  var HTML_LANG = { ru: 'ru', kk: 'kk' };
  var REVEAL_STAGGER_MS = 110;
  var COUNTER_DURATION_MS = 1100;
  var STUCK_AFTER_PX = 40;
  var TOP_BUTTON_AFTER_PX = 600;
  var LOAD_FALLBACK_MS = 2500;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---------------------------------------------------------------- data

  /**
   * Validate the loaded catalog and return it.
   *
   * Every item must point at a category and a brand that exist, otherwise a
   * card would render with an empty label and a broken filter, and no two items
   * may share an id, or the zoom would open the wrong photo. A bad dataset is a
   * build error, so it fails loudly rather than degrading silently.
   *
   * Four collections are derived here and used by the counters and the zoom:
   * `allBrands` (dairy plus ice cream), `iceCreamBrandsInUse` (the brands that
   * actually have ice cream), `iceCreamFlavours` (every flavour of the range,
   * which is what the printed count reports) and `itemsById` / `photoFolder`.
   *
   * @returns {object} the validated dataset.
   * @throws {Error} when the dataset is missing or internally inconsistent.
   */
  function loadCatalog() {
    var data = window.DEKMY;
    var required = [
      'products', 'iceCream', 'categories', 'brands', 'iceCreamBrands',
      'strings', 'plurals', 'pluralIndex',
    ];
    if (!data || required.some(function (key) { return !data[key]; })) {
      throw new Error('DEKMY: assets/js/data.js did not load before app.js');
    }

    data.allBrands = data.brands.concat(data.iceCreamBrands);

    var categoryIds = data.categories.map(function (category) { return category.id; });
    var brandIds = data.allBrands.map(function (brand) { return brand.id; });

    data.itemsById = Object.create(null);
    data.photoFolder = Object.create(null);

    [['products', data.products], ['icecream', data.iceCream]].forEach(function (entry) {
      entry[1].forEach(function (item) {
        if (categoryIds.indexOf(item.categoryId) === -1) {
          throw new Error('DEKMY: item ' + item.id + ' has unknown category ' + item.categoryId);
        }
        if (brandIds.indexOf(item.brandId) === -1) {
          throw new Error('DEKMY: item ' + item.id + ' has unknown brand ' + item.brandId);
        }
        if (data.itemsById[item.id]) {
          throw new Error('DEKMY: duplicate item id ' + item.id);
        }
        data.itemsById[item.id] = item;
        data.photoFolder[item.id] = entry[0];
      });
    });

    data.iceCreamBrandsInUse = data.allBrands.filter(function (brand) {
      return data.iceCream.some(function (item) { return item.brandId === brand.id; });
    });

    /* Одна карточка — это страница каталога, на которой может быть несколько
       вкусов, поэтому позиции линейки считаются по вкусам, а не по карточкам. */
    data.iceCreamFlavours = data.iceCream.reduce(function (all, item) {
      return all.concat(item.variants);
    }, []);

    return data;
  }

  // ---------------------------------------------------------------- helpers

  /* Setting an image's `src` starts the fetch at once, so the attributes that
     control how it is fetched must already be on the element. */
  var ATTRIBUTES_BEFORE_SRC = ['loading', 'decoding', 'fetchpriority', 'sizes', 'srcset'];

  /**
   * Create an element. Children are appended as text or nodes, never parsed as
   * HTML, so catalog text can never be interpreted as markup.
   *
   * @param {string} tag
   * @param {Record<string, string>} [attributes]
   * @param {Array<Node|string>} [children]
   * @returns {HTMLElement}
   */
  function el(tag, attributes, children) {
    var node = document.createElement(tag);

    if (attributes) {
      var names = Object.keys(attributes);
      var ordered = ATTRIBUTES_BEFORE_SRC.filter(function (name) {
        return names.indexOf(name) !== -1;
      }).concat(names.filter(function (name) {
        return ATTRIBUTES_BEFORE_SRC.indexOf(name) === -1;
      }));

      ordered.forEach(function (name) {
        if (attributes[name] !== null && attributes[name] !== undefined) {
          node.setAttribute(name, attributes[name]);
        }
      });
    }

    (children || []).forEach(function (child) {
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });
    return node;
  }

  /** @param {string} selector @returns {HTMLElement} */
  function need(selector) {
    var node = document.querySelector(selector);
    if (!node) {
      throw new Error('DEKMY: required element missing: ' + selector);
    }
    return /** @type {HTMLElement} */ (node);
  }

  /**
   * Read the stored language. Private-mode browsers throw on storage access,
   * so a failure falls back to the default rather than breaking the page.
   *
   * @returns {LanguageCode}
   */
  function readStoredLanguage() {
    try {
      var stored = window.localStorage.getItem(STORAGE_KEY);
      return SUPPORTED_LANGUAGES.indexOf(stored) === -1
        ? DEFAULT_LANGUAGE
        : /** @type {LanguageCode} */ (stored);
    } catch (error) {
      return DEFAULT_LANGUAGE;
    }
  }

  /** @param {LanguageCode} language */
  function storeLanguage(language) {
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch (error) {
      // Storage is unavailable (private mode or blocked cookies); the choice
      // still applies to this page view, it just will not be remembered.
    }
  }

  // ---------------------------------------------------------------- app

  var catalog = loadCatalog();

  /** @type {LanguageCode} */
  var language = readStoredLanguage();
  var activeCategory = ALL;
  var activeBrand = ALL;

  var nodes = {
    header: need('#siteHeader'),
    nav: need('#siteNav'),
    navToggle: need('#navToggle'),
    categoryGrid: need('#categoryGrid'),
    categoryFilters: need('#categoryFilters'),
    brandFilters: need('#brandFilters'),
    productGrid: need('#productGrid'),
    productCount: need('#catalogCount'),
    catalogEmpty: need('#catalogEmpty'),
    catalogReset: need('#catalogReset'),
    iceBlocks: need('#iceCreamBlocks'),
    iceFatRange: need('#iceFatRange'),
    brandMarquee: need('#brandMarquee'),
    brandTrack: need('#brandMarqueeTrack'),
    toTop: need('#toTop'),
    lightbox: /** @type {HTMLDialogElement} */ (need('#lightbox')),
    lightboxImg: /** @type {HTMLImageElement} */ (need('#lightboxImg')),
    lightboxTitle: need('#lightboxTitle'),
    lightboxMeta: need('#lightboxMeta'),
    lightboxError: need('#lightboxError'),
    lightboxClose: need('#lightboxClose'),
    footerYear: need('#footerYear'),
  };

  /**
   * Look up an interface string for the active language.
   * @param {string} key
   * @returns {string}
   */
  function t(key) {
    var table = catalog.strings[language];
    if (!table || typeof table[key] !== 'string') {
      throw new Error('DEKMY: missing translation "' + key + '" for ' + language);
    }
    return table[key];
  }

  /**
   * Format a count with its agreeing noun, e.g. "41 позиция".
   * @param {string} nounKey Key in the plurals table.
   * @param {number} count
   * @returns {string}
   */
  function countWithNoun(nounKey, count) {
    var forms = catalog.plurals[language] && catalog.plurals[language][nounKey];
    if (!forms || forms.length !== 3) {
      throw new Error('DEKMY: missing plural forms "' + nounKey + '" for ' + language);
    }
    return count + ' ' + forms[catalog.pluralIndex(language, count)];
  }

  /**
   * Categories the catalog can filter by: those without a section of their own.
   * A chip for one of those would always come back empty, since the catalog
   * lists dairy products only.
   *
   * @returns {object[]}
   */
  function filterableCategories() {
    return catalog.categories.filter(function (category) { return !category.href; });
  }

  /** @param {string} brandId @returns {object} */
  function brandById(brandId) {
    var found = catalog.allBrands.filter(function (brand) { return brand.id === brandId; })[0];
    if (!found) {
      throw new Error('DEKMY: unknown brand ' + brandId);
    }
    return found;
  }

  /**
   * Positions a category has across the whole range, dairy and ice cream.
   * @param {string} categoryId
   * @returns {number}
   */
  function countByCategory(categoryId) {
    return catalog.products.concat(catalog.iceCream).filter(function (item) {
      return item.categoryId === categoryId;
    }).length;
  }

  /** @param {string} brandId @returns {object[]} that brand's ice cream, in page order */
  function iceCreamByBrand(brandId) {
    return catalog.iceCream.filter(function (item) { return item.brandId === brandId; });
  }

  /** @returns {object[]} products matching the active filters */
  function filteredProducts() {
    return catalog.products.filter(function (product) {
      var categoryMatches = activeCategory === ALL || product.categoryId === activeCategory;
      var brandMatches = activeBrand === ALL || product.brandId === activeBrand;
      return categoryMatches && brandMatches;
    });
  }

  // ---------------------------------------------------------------- i18n

  /** Apply every `data-i18n` binding for the active language. */
  function applyTranslations() {
    document.documentElement.lang = HTML_LANG[language];
    document.documentElement.setAttribute('data-lang', language);

    var bindings = document.querySelectorAll('[data-i18n]');
    Array.prototype.forEach.call(bindings, function (node) {
      var key = node.getAttribute('data-i18n');
      var attribute = node.getAttribute('data-i18n-attr');
      if (attribute) {
        node.setAttribute(attribute, t(key));
      } else {
        node.textContent = t(key);
      }
    });

    var buttons = document.querySelectorAll('[data-lang-choice]');
    Array.prototype.forEach.call(buttons, function (button) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-lang-choice') === language));
    });
  }

  /** @param {LanguageCode} next */
  function setLanguage(next) {
    if (SUPPORTED_LANGUAGES.indexOf(next) === -1 || next === language) {
      return;
    }
    language = next;
    storeLanguage(next);
    applyTranslations();
    renderCategories();
    renderBrands();
    renderFilters();
    renderProducts();
    renderIceCream();
  }

  // ---------------------------------------------------------------- rendering

  function renderCategories() {
    nodes.categoryGrid.textContent = '';

    catalog.categories.forEach(function (category, index) {
      var image = el('img', {
        src: 'assets/img/categories/' + category.cover + '.webp',
        width: '1100',
        height: '825',
        alt: category.name[language] + ' — ' + t('categories.eyebrow'),
        loading: 'lazy',
        decoding: 'async',
      });

      /* A category with a section of its own links straight to it; the rest
         jump to the catalog with that category already selected. */
      var link = category.href
        ? el('a', { class: 'catCard__link', href: category.href }, [category.name[language]])
        : el('a', {
          class: 'catCard__link',
          href: '#catalog',
          'data-category-jump': category.id,
        }, [category.name[language]]);

      var card = el('li', { class: 'catCard reveal', 'data-reveal-step': String(index % 4) }, [
        el('div', { class: 'catCard__media' }, [
          image,
          el('span', { class: 'catCard__count' }, [
            countWithNoun('positions', countByCategory(category.id)),
          ]),
        ]),
        el('div', { class: 'catCard__body' }, [
          el('h3', { class: 'catCard__title' }, [link]),
          el('p', { class: 'catCard__blurb' }, [category.blurb[language]]),
          el('span', { class: 'catCard__cta', 'aria-hidden': 'true' }, [t('categories.view') + ' →']),
        ]),
      ]);

      nodes.categoryGrid.appendChild(card);
    });

    observeReveals(nodes.categoryGrid);
  }

  /**
   * One row of brand logos, repeated across the track.
   *
   * The animation slides the track left by exactly one row, so the rows have
   * to be identical — that is what hides the seam. Two rows are not enough:
   * once the first has slid out of sight the track's own end would show, so
   * the row is repeated until the remaining rows cover the widest band the
   * shell can be (about 1800 px against a row of roughly 1150 px). Every copy
   * after the first is kept out of the accessibility tree, so the brand names
   * are read once.
   */
  var BRAND_LOGO_ROWS = 5;

  function renderBrands() {
    nodes.brandTrack.textContent = '';
    for (var row = 0; row < BRAND_LOGO_ROWS; row += 1) {
      nodes.brandTrack.appendChild(brandLogoList(row > 0));
    }
    /* One row is this share of the track: keeping the shift here means it can
       never drift out of step with the number of rows above. */
    nodes.brandTrack.style.setProperty('--brand-shift', (100 / BRAND_LOGO_ROWS) + '%');
  }

  /**
   * @param {boolean} isDuplicate Repeat of the first row: decorative only.
   * @returns {HTMLElement}
   */
  function brandLogoList(isDuplicate) {
    var items = catalog.allBrands.map(function (brand) {
      return el('li', { class: 'brandMarquee__item' }, [
        el('img', {
          class: 'brandMarquee__logo',
          src: 'assets/img/' + brand.logo,
          /* Not lazy: the row scrolls sideways under its own animation, so a
             logo that loads late would widen the track mid-loop. */
          decoding: 'async',
          alt: isDuplicate ? '' : brand.name,
        }),
      ]);
    });

    var attributes = { class: 'brandMarquee__list' };
    if (isDuplicate) {
      attributes['aria-hidden'] = 'true';
    }
    return el('ul', attributes, items);
  }

  /**
   * @param {string} value   Filter value this chip selects.
   * @param {string} label   Visible chip text.
   * @param {string} group   'category' or 'brand'.
   * @param {boolean} pressed
   * @returns {HTMLElement}
   */
  function filterChip(value, label, group, pressed) {
    return el('button', {
      type: 'button',
      class: 'chip',
      'data-filter-group': group,
      'data-filter-value': value,
      'aria-pressed': String(pressed),
    }, [label]);
  }

  function renderFilters() {
    nodes.categoryFilters.textContent = '';
    nodes.categoryFilters.appendChild(
      filterChip(ALL, t('catalog.all'), 'category', activeCategory === ALL)
    );
    filterableCategories().forEach(function (category) {
      nodes.categoryFilters.appendChild(
        filterChip(category.id, category.name[language], 'category', activeCategory === category.id)
      );
    });

    nodes.brandFilters.textContent = '';
    nodes.brandFilters.appendChild(
      filterChip(ALL, t('catalog.all'), 'brand', activeBrand === ALL)
    );
    catalog.brands.forEach(function (brand) {
      nodes.brandFilters.appendChild(
        filterChip(brand.id, brand.name, 'brand', activeBrand === brand.id)
      );
    });
  }

  /**
   * Build one card, for a dairy product or for an ice cream.
   *
   * Ice cream carries `variants` — the flavours or formats printed on one page
   * of the source catalog — which get a spec row of their own above the packs.
   *
   * @param {object} product
   * @returns {HTMLElement}
   */
  function productCard(product) {
    var name = product.name[language];
    var brand = brandById(product.brandId);
    var packs = product.packs.length ? product.packs.join(', ') : t('catalog.packsNa');

    var zoom = el('button', {
      type: 'button',
      class: 'prodCard__zoom',
      'data-zoom': product.id,
    }, [el('span', {}, [t('catalog.zoom') + ': ' + name])]);

    var fatTags = product.fat.map(function (value) {
      return el('span', { class: 'tag tag--fat' }, [value]);
    });

    var specRows = !product.variants ? [] : [
      el('p', { class: 'prodCard__spec' }, [
        el('span', { class: 'prodCard__specKey' }, [t('catalog.variants') + ':']),
        el('span', { class: 'prodCard__tags' }, product.variants.map(function (variant) {
          return el('span', { class: 'tag' }, [variant[language]]);
        })),
      ]),
    ];

    return el('li', { class: 'prodCard reveal' }, [
      el('div', { class: 'prodCard__media' }, [
        el('img', {
          src: photoSource(product.id, false),
          // Intrinsic size of the generated file, so the ratio is right before
          // the stylesheet applies its own 3:4 frame.
          width: '760',
          height: '1098',
          alt: name + ' — ' + brand.name,
          loading: 'lazy',
          decoding: 'async',
        }),
        el('span', { class: 'prodCard__brand' }, [brand.name]),
        zoom,
      ]),
      el('div', { class: 'prodCard__body' }, [
        el('h3', { class: 'prodCard__title' }, [name]),
        el('div', { class: 'prodCard__specs' }, specRows.concat([
          el('p', { class: 'prodCard__spec' }, [
            el('span', { class: 'prodCard__specKey' }, [t('catalog.packs') + ':']),
            el('span', { class: 'prodCard__tags' }, product.packs.length
              ? product.packs.map(function (pack) { return el('span', { class: 'tag' }, [pack]); })
              : [el('span', { class: 'tag' }, [packs])]),
          ]),
          el('p', { class: 'prodCard__spec' }, [
            el('span', { class: 'prodCard__specKey' }, [t('catalog.fat') + ':']),
            el('span', { class: 'prodCard__tags' }, fatTags),
          ]),
        ])),
      ]),
    ]);
  }

  // --------------------------------------------------------------- ice cream

  /**
   * The most products two brands may hold between them and still share a row.
   *
   * Four is the column count of the grid at its usual width: a brand with a
   * handful of products leaves most of a row of its own empty, so two of them
   * stand side by side instead, each over its own cards.
   */
  var MAX_ITEMS_IN_SHARED_ROW = 4;

  /**
   * The ice-cream brands, grouped into the rows they are drawn in.
   *
   * @returns {Array<Array<{brand: Brand, items: Array<IceCream>}>>} One array
   *   per row, each holding one brand or two that share the row.
   */
  function iceCreamRows() {
    var rows = [];

    catalog.iceCreamBrandsInUse.forEach(function (brand) {
      var entry = { brand: brand, items: iceCreamByBrand(brand.id) };
      var open = rows[rows.length - 1];
      var fits = open && open.length === 1 &&
        open[0].items.length + entry.items.length <= MAX_ITEMS_IN_SHARED_ROW;

      if (fits) {
        open.push(entry);
      } else {
        rows.push([entry]);
      }
    });

    return rows;
  }

  function renderIceCream() {
    nodes.iceBlocks.textContent = '';

    iceCreamRows().forEach(function (row) {
      var shared = row.length > 1;
      var block = el('section', { class: shared ? 'iceBlock iceBlock--split' : 'iceBlock' },
        row.map(function (entry) { return iceBlockPart(entry, shared); }));

      if (shared) {
        block.style.setProperty('--row-cards', String(row.reduce(function (total, entry) {
          return total + entry.items.length;
        }, 0)));
      }
      nodes.iceBlocks.appendChild(block);
    });

    observeReveals(nodes.iceBlocks);
  }

  /**
   * One brand of the ice-cream range: its heading and its cards.
   *
   * @param {{brand: Brand, items: Array<IceCream>}} entry The brand and what
   *   it has in the range.
   * @param {boolean} shared Whether it shares its row with another brand, in
   *   which case it is held to as many grid columns as it has cards.
   * @returns {HTMLElement}
   */
  function iceBlockPart(entry, shared) {
    var part = el('div', { class: 'iceBlock__part' }, [
      el('header', { class: 'iceBlock__head reveal' }, [
        el('h3', { class: 'iceBlock__name' }, [entry.brand.name]),
        el('p', { class: 'iceBlock__note' }, [(entry.brand.iceNote || entry.brand.note)[language]]),
        /* По вкусам, как и общая цифра в шапке секции: иначе три блока в сумме
           не сходились бы с ней. */
        el('p', { class: 'iceBlock__count' }, [countWithNoun('positions',
          entry.items.reduce(function (n, item) { return n + item.variants.length; }, 0))]),
      ]),
      el('ul', { class: 'prodGrid' }, entry.items.map(productCard)),
    ]);

    if (shared) {
      part.style.setProperty('--part-cols', String(entry.items.length));
    }
    return part;
  }

  /**
   * Lowest and highest fat content in the ice-cream range, as printed.
   *
   * Read from the dataset rather than written into the page, so the headline
   * figure cannot drift from the cards under it.
   *
   * @returns {string} e.g. "3,2-15 %"
   * @throws {Error} when a fat value is not a number followed by a per-cent sign.
   */
  function iceCreamFatRange() {
    var values = catalog.iceCream.reduce(function (all, item) {
      return all.concat(item.fat);
    }, []).map(function (printed) {
      var number = Number(String(printed).replace('%', '').replace(',', '.').trim());
      if (!isFinite(number)) {
        throw new Error('DEKMY: fat value "' + printed + '" is not a number');
      }
      return number;
    });

    var format = function (value) { return String(value).replace('.', ','); };
    return format(Math.min.apply(null, values)) + '–' +
      format(Math.max.apply(null, values)) + ' %';
  }

  function renderProducts() {
    var products = filteredProducts();

    nodes.productGrid.textContent = '';
    products.forEach(function (product) {
      nodes.productGrid.appendChild(productCard(product));
    });

    nodes.productCount.textContent = String(products.length);
    nodes.catalogEmpty.hidden = products.length > 0;

    observeReveals(nodes.productGrid);
  }

  // ---------------------------------------------------------------- filters

  /**
   * @param {string} group 'category' or 'brand'
   * @param {string} value
   */
  function setFilter(group, value) {
    if (group === 'category') {
      activeCategory = value;
    } else {
      activeBrand = value;
    }
    renderFilters();
    renderProducts();
  }

  function bindFilters() {
    [nodes.categoryFilters, nodes.brandFilters].forEach(function (container) {
      container.addEventListener('click', function (event) {
        var chip = /** @type {HTMLElement} */ (event.target).closest('[data-filter-value]');
        if (chip) {
          setFilter(chip.getAttribute('data-filter-group'), chip.getAttribute('data-filter-value'));
        }
      });
    });

    nodes.catalogReset.addEventListener('click', function () {
      activeCategory = ALL;
      activeBrand = ALL;
      renderFilters();
      renderProducts();
    });

    // A category card jumps to the catalog with that category preselected.
    nodes.categoryGrid.addEventListener('click', function (event) {
      var link = /** @type {HTMLElement} */ (event.target).closest('[data-category-jump]');
      if (link) {
        setFilter('category', link.getAttribute('data-category-jump'));
      }
    });
  }

  // ---------------------------------------------------------------- lightbox

  /**
   * Path to an item's photo. Dairy and ice cream live in separate folders,
   * which `loadCatalog` recorded per id.
   *
   * @param {string} itemId
   * @param {boolean} large Full-size file for the zoom rather than the card.
   * @returns {string}
   * @throws {Error} when the id is not in the dataset.
   */
  function photoSource(itemId, large) {
    var folder = catalog.photoFolder[itemId];
    if (!folder) {
      throw new Error('DEKMY: no photo folder for item ' + itemId);
    }
    return 'assets/img/' + folder + '/' + itemId + (large ? '@lg' : '') + '.webp';
  }

  /** Sources already requested, so hovering a card twice fetches nothing new. */
  var requestedPhotos = Object.create(null);

  /**
   * Warm the HTTP cache with a product's full-size photo.
   *
   * Called on hover and on focus: by the time the card is clicked the file is
   * usually already there, so the preview opens without a visible wait. A
   * failure here is silent — opening the product retries it and reports it.
   *
   * @param {string} productId
   */
  function preloadLargePhoto(productId) {
    var source = photoSource(productId, true);
    if (requestedPhotos[source]) {
      return;
    }
    requestedPhotos[source] = true;
    new Image().src = source;
  }

  /**
   * Leave the loading state once the photo has resolved.
   *
   * Changing `src` aborts the request in flight, so only the photo that is
   * currently wanted can reach this — an earlier, slower one never fires.
   *
   * @param {boolean} loaded False when the file could not be fetched.
   */
  function settleLightboxPhoto(loaded) {
    nodes.lightbox.classList.remove('is-loading');
    nodes.lightbox.classList.toggle('is-failed', !loaded);
    nodes.lightboxError.hidden = loaded;
  }

  /** @param {string} productId */
  function openLightbox(productId) {
    var product = catalog.itemsById[productId];
    if (!product) {
      throw new Error('DEKMY: cannot zoom unknown product ' + productId);
    }

    var brand = brandById(product.brandId);
    var packs = product.packs.length ? product.packs.join(', ') : t('catalog.packsNa');

    nodes.lightboxTitle.textContent = product.name[language];
    nodes.lightboxMeta.textContent =
      brand.name + ' · ' + t('catalog.packs') + ': ' + packs +
      ' · ' + t('catalog.fat') + ': ' + product.fat.join(', ');

    // The element still shows the product opened last until the new file
    // arrives, so hide it before asking for the new one. Skipping this is what
    // made the previous photo appear first and the clicked one a moment later.
    nodes.lightbox.classList.add('is-loading');
    nodes.lightbox.classList.remove('is-failed');
    nodes.lightboxError.hidden = true;

    nodes.lightboxImg.alt = product.name[language] + ' — ' + brand.name;
    nodes.lightboxImg.src = photoSource(product.id, true);

    // An already-cached photo fires no event here, and a cached failure reports
    // `complete` with no pixels, so both are settled before the dialog opens.
    if (nodes.lightboxImg.complete) {
      settleLightboxPhoto(nodes.lightboxImg.naturalWidth > 0);
    }

    nodes.lightbox.showModal();
  }

  function bindLightbox() {
    nodes.lightboxImg.addEventListener('load', function () {
      settleLightboxPhoto(true);
    });
    nodes.lightboxImg.addEventListener('error', function () {
      settleLightboxPhoto(false);
    });

    // Both the catalog grid and the ice-cream blocks are re-rendered on a
    // language change, so the listeners sit on the containers that stay.
    var zoomRoots = [nodes.productGrid, nodes.iceBlocks];

    zoomRoots.forEach(function (root) {
      root.addEventListener('click', function (event) {
        var trigger = /** @type {HTMLElement} */ (event.target).closest('[data-zoom]');
        if (trigger) {
          openLightbox(trigger.getAttribute('data-zoom'));
        }
      });

      // Both events bubble, so one listener per container covers every card.
      ['pointerover', 'focusin'].forEach(function (type) {
        root.addEventListener(type, function (event) {
          var trigger = /** @type {HTMLElement} */ (event.target).closest('[data-zoom]');
          if (trigger) {
            preloadLargePhoto(trigger.getAttribute('data-zoom'));
          }
        });
      });
    });

    nodes.lightboxClose.addEventListener('click', function () {
      nodes.lightbox.close();
    });

    // Clicking the backdrop (the dialog element itself) dismisses the preview.
    nodes.lightbox.addEventListener('click', function (event) {
      if (event.target === nodes.lightbox) {
        nodes.lightbox.close();
      }
    });
  }

  // ---------------------------------------------------------------- reveal

  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) {
        return;
      }
      var step = Number(entry.target.getAttribute('data-reveal-step') || 0);
      entry.target.style.setProperty('--reveal-delay', String(step * REVEAL_STAGGER_MS));
      entry.target.classList.add('is-in');
      revealObserver.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });

  /** @param {ParentNode} [scope] */
  function observeReveals(scope) {
    var targets = (scope || document).querySelectorAll('.reveal:not(.is-in)');
    Array.prototype.forEach.call(targets, function (target) {
      revealObserver.observe(target);
    });
  }

  /**
   * Run a callback once, after the document has finished loading.
   *
   * Images added to the page before the load event are fetched straight away
   * whatever their `loading` attribute says, so rendering the grids earlier
   * would pull all 51 product photos down on first paint. Both grids sit below
   * the fold, so waiting costs the visitor nothing.
   *
   * The timeout keeps the catalog from being held hostage by one slow asset:
   * whichever of the two fires first renders it, and the other becomes a no-op.
   *
   * @param {() => void} callback
   */
  function afterLoad(callback) {
    var done = false;
    function run() {
      if (!done) {
        done = true;
        callback();
      }
    }

    if (document.readyState === 'complete') {
      run();
      return;
    }
    window.addEventListener('load', run, { once: true });
    window.setTimeout(run, LOAD_FALLBACK_MS);
  }

  // ---------------------------------------------------------------- counters

  /** @param {HTMLElement} node */
  function runCounter(node) {
    var target = Number(node.getAttribute('data-count-to'));
    if (!Number.isFinite(target)) {
      throw new Error('DEKMY: data-count-to must be a number');
    }

    if (reduceMotion.matches) {
      node.textContent = String(target);
      return;
    }

    var started = 0;
    function frame(timestamp) {
      if (!started) {
        started = timestamp;
      }
      var progress = Math.min(1, (timestamp - started) / COUNTER_DURATION_MS);
      var eased = 1 - Math.pow(1 - progress, 3);
      node.textContent = String(Math.round(target * eased));
      if (progress < 1) {
        window.requestAnimationFrame(frame);
      }
    }
    window.requestAnimationFrame(frame);
  }

  /**
   * Fill each hero counter's target from the catalog it reports on.
   *
   * The final figure is written immediately as well: if the count-up never runs
   * — no IntersectionObserver callback, a zero-height viewport — the stat still
   * shows the real number instead of a stuck zero.
   *
   * @throws {Error} when a counter names a collection that does not exist.
   */
  function seedCounterTargets() {
    var counters = document.querySelectorAll('[data-count-source]');
    Array.prototype.forEach.call(counters, function (counter) {
      var source = counter.getAttribute('data-count-source');
      var collection = catalog[source];
      if (!Array.isArray(collection)) {
        throw new Error('DEKMY: data-count-source "' + source + '" is not a catalog collection');
      }
      counter.setAttribute('data-count-to', String(collection.length));
      counter.textContent = String(collection.length);
    });
  }

  function bindCounters() {
    var counters = document.querySelectorAll('[data-count-to]');
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          runCounter(/** @type {HTMLElement} */ (entry.target));
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    Array.prototype.forEach.call(counters, function (counter) {
      observer.observe(counter);
    });
  }

  // ---------------------------------------------------------------- chrome

  function bindHeader() {
    function sync() {
      var scrolled = window.scrollY > STUCK_AFTER_PX;
      nodes.header.classList.toggle('is-stuck', scrolled);
      nodes.toTop.classList.toggle('is-visible', window.scrollY > TOP_BUTTON_AFTER_PX);
    }
    window.addEventListener('scroll', sync, { passive: true });
    sync();

    nodes.navToggle.addEventListener('click', function () {
      var open = nodes.nav.classList.toggle('is-open');
      nodes.navToggle.setAttribute('aria-expanded', String(open));
      nodes.navToggle.setAttribute('aria-label', t(open ? 'nav.close' : 'nav.menu'));
    });

    nodes.nav.addEventListener('click', function (event) {
      if (/** @type {HTMLElement} */ (event.target).closest('a')) {
        nodes.nav.classList.remove('is-open');
        nodes.navToggle.setAttribute('aria-expanded', 'false');
        nodes.navToggle.setAttribute('aria-label', t('nav.menu'));
      }
    });

    nodes.toTop.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: reduceMotion.matches ? 'auto' : 'smooth',
      });
    });
  }

  function bindActiveNav() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.site-nav__link'));
    var sections = links
      .map(function (link) { return document.querySelector(link.getAttribute('href')); })
      .filter(Boolean);

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) {
          return;
        }
        links.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(function (section) { observer.observe(section); });
  }

  function bindLanguageSwitch() {
    var buttons = document.querySelectorAll('[data-lang-choice]');
    Array.prototype.forEach.call(buttons, function (button) {
      button.addEventListener('click', function () {
        setLanguage(/** @type {LanguageCode} */ (button.getAttribute('data-lang-choice')));
      });
    });
  }

  // ---------------------------------------------------------------- boot

  nodes.footerYear.textContent = String(new Date().getFullYear());

  seedCounterTargets();
  applyTranslations();
  renderBrands();
  renderFilters();

  bindFilters();
  bindLightbox();
  bindLanguageSwitch();
  bindHeader();
  bindActiveNav();
  bindCounters();
  /* Защёлка из <head>: страница прячет блоки до проявления, только пока этот
     атрибут на месте, то есть пока скрипт дошёл досюда живым. */
  document.documentElement.setAttribute('data-app', 'ready');
  observeReveals();

  nodes.iceFatRange.textContent = iceCreamFatRange();

  // The image grids render last so their lazy loading actually applies.
  afterLoad(function () {
    renderCategories();
    renderProducts();
    renderIceCream();
  });
}());
