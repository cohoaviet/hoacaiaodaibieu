/* Cờ Hoa Việt — Lightweight Public Site JS V5.0 (ARIA + AI Agent Accessible, Zero Deps) */
(function () {
  'use strict';

  const dl = (window.dataLayer = window.dataLayer || []);
  const track = (event, params) => {
    try { dl.push(Object.assign({ event }, params || {})); } catch (e) {}
  };

  /* ===== Mobile Drawer (inert + aria-hidden + focus management) ===== */
  const drawer = document.querySelector('.mobile-drawer');
  const drawerOpener = document.querySelector('[data-drawer-open]');
  const drawerCloser = drawer ? drawer.querySelector('[data-drawer-close]') : null;

  const openDrawer = () => {
    if (drawer) {
      drawer.removeAttribute('inert');
      drawer.setAttribute('aria-hidden', 'false');
    }
    if (drawerOpener) drawerOpener.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
    if (drawerCloser) drawerCloser.focus();
  };

  const closeDrawer = (restoreFocus) => {
    const wasOpen = document.body.classList.contains('drawer-open');
    document.body.classList.remove('drawer-open');
    if (drawer) {
      drawer.setAttribute('inert', '');
      drawer.setAttribute('aria-hidden', 'true');
    }
    if (drawerOpener) {
      drawerOpener.setAttribute('aria-expanded', 'false');
      if (wasOpen && restoreFocus) drawerOpener.focus();
    }
  };

  document.querySelectorAll('[data-drawer-open]').forEach(el => el.addEventListener('click', openDrawer));
  document.querySelectorAll('[data-drawer-close]').forEach(el => el.addEventListener('click', () => closeDrawer(true)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeDrawer(true);
      closeLightbox();
    }
  });

  /* ===== Search Panel Toggle ===== */
  const searchPanel = document.getElementById('headerSearchPanel');
  const searchToggle = document.querySelector('[data-search-toggle]');
  const headerSearchInput = document.getElementById('headerSearchInput');
  if (searchToggle && searchPanel) {
    searchToggle.addEventListener('click', () => {
      const open = searchPanel.classList.toggle('open');
      searchToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && headerSearchInput) headerSearchInput.focus();
    });
  }
  const headerSearchForm = document.getElementById('headerSearchForm');
  if (headerSearchForm && headerSearchInput) {
    headerSearchForm.addEventListener('submit', e => {
      const localInput = document.getElementById('catalogSearch');
      if (localInput) {
        e.preventDefault();
        localInput.value = headerSearchInput.value;
        localInput.dispatchEvent(new Event('input', { bubbles: true }));
        localInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        searchPanel.classList.remove('open');
        if (searchToggle) searchToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ===== GTM Conversion Click Tracking (preserves tel:/zalo.me triggers) ===== */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (href.startsWith('tel:')) {
      track('click_call', { phone: href.replace('tel:', ''), label: a.textContent.trim().slice(0, 60) });
    } else if (href.includes('zalo.me')) {
      track('click_zalo', { href, label: a.textContent.trim().slice(0, 60) });
    } else if (href.startsWith('mailto:')) {
      track('click_email', { email: href.replace('mailto:', '') });
    }
  });

  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

  function escapeText(s) {
    const d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  /* ===== Homepage Product Catalog Filter & Search (role="group" + aria-pressed + live status) ===== */
  const catalogGrid = document.getElementById('productGrid');
  const catalogSearch = document.getElementById('catalogSearch');
  const filterTabs = document.querySelectorAll('[data-filter-cat]');
  const filterNote = document.getElementById('activeFilterNote');
  const filterStatus = document.getElementById('filter-results-status');
  let activeCat = 'all';
  let activeTag = '';

  function applyCatalogFilter() {
    if (!catalogGrid) return;
    const q = norm(catalogSearch ? catalogSearch.value.trim() : '');
    const cards = catalogGrid.querySelectorAll('[data-product-card]');
    let visible = 0;

    cards.forEach(card => {
      const cat = card.getAttribute('data-cat') || '';
      const tags = (card.getAttribute('data-tags') || '').split(',').filter(Boolean);
      const text = norm(card.textContent + ' ' + (card.getAttribute('data-search') || ''));

      const matchCat = activeCat === 'all' || cat === activeCat || (activeCat === 'hoa-cai-ao-su-kien' && cat === 'hoa-cai-ao');
      const matchTag = !activeTag || tags.includes(activeTag);
      const matchQ = !q || text.includes(q);
      const show = matchCat && matchTag && matchQ;
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });

    if (filterStatus) {
      filterStatus.textContent = visible === 0
        ? 'Không tìm thấy sản phẩm phù hợp'
        : 'Hiển thị ' + visible + ' sản phẩm';
    }

    let emptyEl = document.getElementById('catalogEmpty');
    if (visible === 0) {
      if (!emptyEl) {
        emptyEl = document.createElement('div');
        emptyEl.id = 'catalogEmpty';
        emptyEl.style.cssText = 'grid-column:1/-1;background:#fff;border:1px solid var(--color-border);border-radius:10px;padding:28px;text-align:center;color:var(--color-muted);';
        emptyEl.textContent = 'Không tìm thấy sản phẩm phù hợp với từ khóa. Vui lòng thử từ khóa khác hoặc liên hệ Zalo 0975 121 636 để được tư vấn mẫu.';
        catalogGrid.appendChild(emptyEl);
      }
      emptyEl.style.display = 'block';
    } else if (emptyEl) {
      emptyEl.style.display = 'none';
    }

    if (filterNote) {
      if (activeTag) {
        filterNote.innerHTML = '<span>Đang lọc theo từ khóa: <strong>#' + escapeText(activeTag) + '</strong> (' + visible + ' sản phẩm)</span> <button type="button" class="btn btn-sm btn-outline" id="clearTagBtn">Xóa lọc</button>';
        filterNote.style.display = 'flex';
        const clr = document.getElementById('clearTagBtn');
        if (clr) clr.addEventListener('click', () => { activeTag = ''; applyCatalogFilter(); });
      } else {
        filterNote.style.display = 'none';
      }
    }
  }

  if (catalogGrid) {
    const params = new URLSearchParams(window.location.search);
    const pCat = params.get('cat');
    const pTag = params.get('tag');
    const pQ = params.get('q');
    if (pCat) activeCat = pCat;
    if (pTag) activeTag = pTag;
    if (pQ && catalogSearch) catalogSearch.value = pQ;

    filterTabs.forEach(btn => {
      const cat = btn.getAttribute('data-filter-cat');
      const isAct = cat === activeCat;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      btn.addEventListener('click', () => {
        activeCat = cat;
        activeTag = '';
        filterTabs.forEach(b => {
          const sel = b === btn;
          b.classList.toggle('active', sel);
          b.setAttribute('aria-pressed', sel ? 'true' : 'false');
        });
        applyCatalogFilter();
        track('filter_catalog', { category: cat });
      });
    });
    if (catalogSearch) catalogSearch.addEventListener('input', applyCatalogFilter);
    applyCatalogFilter();
    if (pCat || pTag || pQ) {
      const sec = document.getElementById('san-pham-noi-bat');
      if (sec) setTimeout(() => sec.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
    }
  }

  /* ===== Blog Topic Filter (role="group" + aria-pressed + live status) ===== */
  const blogGrid = document.getElementById('blogGrid');
  const blogSearch = document.getElementById('blogSearchInput');
  const blogTabs = document.querySelectorAll('[data-blog-topic]');
  const blogStatus = document.getElementById('blog-results-status');
  let activeTopic = 'all';

  function applyBlogFilter() {
    if (!blogGrid) return;
    const q = norm(blogSearch ? blogSearch.value.trim() : '');
    let visible = 0;
    blogGrid.querySelectorAll('[data-blog-card]').forEach(card => {
      const t = card.getAttribute('data-topic') || '';
      const text = norm(card.textContent);
      const show = (activeTopic === 'all' || t === activeTopic) && (!q || text.includes(q));
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    if (blogStatus) {
      blogStatus.textContent = visible === 0 ? 'Không có bài viết phù hợp' : 'Hiển thị ' + visible + ' bài viết';
    }
    let empty = document.getElementById('blogEmpty');
    if (visible === 0) {
      if (!empty) {
        empty = document.createElement('div');
        empty.id = 'blogEmpty';
        empty.style.cssText = 'grid-column:1/-1;background:#fff;border:1px solid var(--color-border);border-radius:10px;padding:28px;text-align:center;color:var(--color-muted);';
        empty.textContent = 'Chưa có bài viết phù hợp.';
        blogGrid.appendChild(empty);
      }
      empty.style.display = 'block';
    } else if (empty) {
      empty.style.display = 'none';
    }
  }

  if (blogGrid) {
    blogTabs.forEach(btn => {
      btn.addEventListener('click', () => {
        activeTopic = btn.getAttribute('data-blog-topic') || 'all';
        blogTabs.forEach(b => {
          const sel = b === btn;
          b.classList.toggle('active', sel);
          b.setAttribute('aria-pressed', sel ? 'true' : 'false');
        });
        applyBlogFilter();
      });
    });
    if (blogSearch) blogSearch.addEventListener('input', applyBlogFilter);
  }

  /* ===== Product Gallery + Accessible Lightbox ===== */
  let lbImages = [];
  let lbIndex = 0;
  let lbEl = null;
  let lbTrigger = null;

  function ensureLightbox() {
    if (lbEl) return lbEl;
    lbEl = document.createElement('div');
    lbEl.className = 'lightbox';
    lbEl.setAttribute('role', 'dialog');
    lbEl.setAttribute('aria-modal', 'true');
    lbEl.setAttribute('aria-label', 'Xem ảnh phóng to');
    lbEl.innerHTML =
      '<button type="button" class="lightbox-close" aria-label="Đóng ảnh">&times;</button>' +
      '<button type="button" class="lightbox-prev" aria-label="Ảnh trước">&#8249;</button>' +
      '<img src="" alt="">' +
      '<button type="button" class="lightbox-next" aria-label="Ảnh tiếp theo">&#8250;</button>' +
      '<div class="lightbox-caption"></div>';
    document.body.appendChild(lbEl);

    lbEl.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
    lbEl.querySelector('.lightbox-prev').addEventListener('click', e => { e.stopPropagation(); stepLightbox(-1); });
    lbEl.querySelector('.lightbox-next').addEventListener('click', e => { e.stopPropagation(); stepLightbox(1); });
    lbEl.addEventListener('click', e => { if (e.target === lbEl) closeLightbox(); });
    return lbEl;
  }

  function renderLightbox() {
    if (!lbEl || !lbImages.length) return;
    const item = lbImages[lbIndex];
    const img = lbEl.querySelector('img');
    img.src = item.src;
    img.alt = item.alt || '';
    lbEl.querySelector('.lightbox-caption').textContent = item.alt || '';
    const multi = lbImages.length > 1;
    lbEl.querySelector('.lightbox-prev').style.display = multi ? 'flex' : 'none';
    lbEl.querySelector('.lightbox-next').style.display = multi ? 'flex' : 'none';
  }

  function openLightbox(images, index, trigger) {
    lbImages = images;
    lbIndex = index || 0;
    lbTrigger = trigger || document.activeElement;
    ensureLightbox();
    renderLightbox();
    lbEl.classList.add('active');
    document.body.style.overflow = 'hidden';
    const closeBtn = lbEl.querySelector('.lightbox-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (!lbEl || !lbEl.classList.contains('active')) return;
    lbEl.classList.remove('active');
    document.body.style.overflow = '';
    if (lbTrigger && typeof lbTrigger.focus === 'function') lbTrigger.focus();
  }

  function stepLightbox(dir) {
    if (!lbImages.length) return;
    lbIndex = (lbIndex + dir + lbImages.length) % lbImages.length;
    renderLightbox();
  }

  document.addEventListener('keydown', e => {
    if (!lbEl || !lbEl.classList.contains('active')) return;
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
  });

  const mainImg = document.getElementById('galleryMainImg');
  const mainCap = document.getElementById('galleryMainCap');
  const thumbs = Array.from(document.querySelectorAll('.gallery-thumb'));
  const galleryItems = thumbs.length
    ? thumbs.map(btn => ({ src: btn.getAttribute('data-full') || '', alt: btn.getAttribute('data-alt') || '' }))
    : (mainImg ? [{ src: mainImg.currentSrc || mainImg.src, alt: mainImg.alt }] : []);

  thumbs.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const full = btn.getAttribute('data-full');
      const alt = btn.getAttribute('data-alt') || '';
      if (mainImg && full) {
        mainImg.src = full;
        mainImg.alt = alt;
        if (mainCap) mainCap.textContent = alt;
      }
      thumbs.forEach(t => {
        const sel = t === btn;
        t.classList.toggle('active', sel);
        t.setAttribute('aria-pressed', sel ? 'true' : 'false');
      });
      if (mainImg) mainImg.setAttribute('data-index', String(idx));
      track('view_product_image', { index: idx, alt });
    });
  });

  const mainWrap = document.getElementById('galleryMainWrap');
  if (mainWrap && mainImg) {
    mainWrap.addEventListener('click', () => {
      const idx = parseInt(mainImg.getAttribute('data-index') || '0', 10) || 0;
      openLightbox(galleryItems, idx, mainWrap);
    });
  }

  const articleImgs = Array.from(document.querySelectorAll('.prose img:not(.yt-thumb), .landing-hero-img img, .blog-hero-img img'));
  if (articleImgs.length) {
    const aItems = articleImgs.map(i => ({ src: i.getAttribute('data-full') || i.src, alt: i.alt || '' }));
    articleImgs.forEach((img, idx) => {
      img.addEventListener('click', () => openLightbox(aItems, idx, img));
    });
  }

  /* ===== Lazy YouTube Embeds ===== */
  document.querySelectorAll('figure.yt-embed[data-yt-id]').forEach(fig => {
    const id = fig.dataset.ytId;
    if (!/^[\w-]{11}$/.test(id)) return;
    const title = fig.dataset.ytTitle || 'Video từ Cờ Hoa Việt';
    const cap = fig.querySelector('figcaption');
    const box = document.createElement('div');
    box.className = 'yt-box';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'yt-play';
    btn.setAttribute('aria-label', 'Phát video: ' + title);
    const img = document.createElement('img');
    img.className = 'yt-thumb';
    img.loading = 'lazy';
    img.width = 480;
    img.height = 360;
    img.alt = title;
    img.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg';
    const icon = document.createElement('span');
    icon.className = 'yt-icon';
    icon.textContent = '▶';
    btn.append(img, icon);
    btn.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
      f.title = title;
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      box.replaceChildren(f);
    }, { once: true });
    box.appendChild(btn);
    fig.replaceChildren(box);
    if (cap) fig.appendChild(cap);
  });

  /* ===== Wrap Wide Tables in Prose for Mobile Scroll ===== */
  document.querySelectorAll('.prose table').forEach(tbl => {
    if (tbl.parentElement && tbl.parentElement.classList.contains('table-scroll')) return;
    const wrap = document.createElement('div');
    wrap.className = 'table-scroll';
    tbl.parentNode.insertBefore(wrap, tbl);
    wrap.appendChild(tbl);
  });
})();
