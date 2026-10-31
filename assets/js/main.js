// Shared behaviour: sticky header, mobile menu, active nav link, reveal-on-scroll, lightbox.
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 10); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  var burger = document.querySelector('.burger');
  var links = document.querySelector('.navlinks');
  if (burger && links) {
    burger.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      burger.setAttribute('aria-expanded', open);
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        links.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  if ('IntersectionObserver' in window) {
    var navMap = {};
    document.querySelectorAll('.navlinks a[href^="#"]').forEach(function (a) {
      navMap[a.getAttribute('href').slice(1)] = a;
    });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting || !navMap[entry.target.id]) return;
        Object.keys(navMap).forEach(function (k) { navMap[k].classList.remove('active'); });
        navMap[entry.target.id].classList.add('active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('section[id]').forEach(function (s) { spy.observe(s); });

    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          reveal.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -60px 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { reveal.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Lightbox for every link marked [data-lightbox]; links sharing a value form one set.
  var items = Array.prototype.slice.call(document.querySelectorAll('a[data-lightbox]'));
  if (!items.length) return;

  var box = document.createElement('div');
  box.className = 'lightbox';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Podgląd zdjęcia');
  box.innerHTML =
    '<img alt="">' +
    '<button class="lb-close" type="button" aria-label="Zamknij">&times;</button>' +
    '<button class="lb-prev" type="button" aria-label="Poprzednie">&#8249;</button>' +
    '<button class="lb-next" type="button" aria-label="Następne">&#8250;</button>' +
    '<span class="lb-count"></span>';
  document.body.appendChild(box);

  var img = box.querySelector('img');
  var count = box.querySelector('.lb-count');
  var prev = box.querySelector('.lb-prev');
  var next = box.querySelector('.lb-next');
  var set = [];
  var index = 0;
  var opener = null;

  function show(i) {
    index = (i + set.length) % set.length;
    img.src = set[index].href;
    var thumb = set[index].querySelector('img');
    img.alt = thumb ? thumb.alt : '';
    count.textContent = set.length > 1 ? (index + 1) + ' / ' + set.length : '';
    prev.hidden = next.hidden = set.length < 2;
  }
  function close() {
    box.hidden = true;
    img.removeAttribute('src');
    document.body.style.overflow = '';
    if (opener) opener.focus();
  }

  items.forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      opener = a;
      set = items.filter(function (x) { return x.dataset.lightbox === a.dataset.lightbox; });
      show(set.indexOf(a));
      box.hidden = false;
      document.body.style.overflow = 'hidden';
      box.querySelector('.lb-close').focus();
    });
  });

  prev.addEventListener('click', function () { show(index - 1); });
  next.addEventListener('click', function () { show(index + 1); });
  box.querySelector('.lb-close').addEventListener('click', close);
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft' && set.length > 1) show(index - 1);
    if (e.key === 'ArrowRight' && set.length > 1) show(index + 1);
  });
})();
