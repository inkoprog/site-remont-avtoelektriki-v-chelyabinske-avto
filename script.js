(() => {
  'use strict';

  document.documentElement.classList.add('js');

  /* меню */
  const burger = document.querySelector('.burger');
  const mobileMenu = document.getElementById('mobile-menu');

  function setMenu(open) {
    if (!burger || !mobileMenu) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    mobileMenu.classList.toggle('open', open);
  }

  if (burger && mobileMenu) {
    burger.addEventListener('click', () => {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        burger.focus();
      }
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', (event) => {
      if (event.matches) setMenu(false);
    });
  }

  /* появление секций */
  const revealItems = document.querySelectorAll('.reveal');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('in'));
  }

  /* галерея */
  const stageImg = document.getElementById('stage-img');
  const stageCaption = document.getElementById('stage-caption');
  const stageCounter = document.getElementById('stage-counter');
  const thumbs = Array.from(document.querySelectorAll('.thumb'));
  const prevBtn = document.querySelector('.stage-prev');
  const nextBtn = document.querySelector('.stage-next');
  let current = 0;
  let swapToken = 0;

  function showPhoto(index, moveFocus) {
    if (!stageImg || !thumbs.length) return;
    current = (index + thumbs.length) % thumbs.length;
    const thumb = thumbs[current];
    const token = ++swapToken;

    thumbs.forEach((t, i) => {
      if (i === current) t.setAttribute('aria-current', 'true');
      else t.removeAttribute('aria-current');
    });

    const applyPhoto = () => {
      stageImg.src = thumb.dataset.src;
      stageImg.alt = thumb.dataset.alt;
      stageImg.width = Number(thumb.dataset.w) || stageImg.width;
      stageImg.height = Number(thumb.dataset.h) || stageImg.height;
      stageCaption.textContent = thumb.dataset.caption;
      stageCounter.textContent = (current + 1) + ' / ' + thumbs.length;
    };

    if (reduceMotion) {
      applyPhoto();
    } else {
      stageImg.classList.add('is-swapping');
      window.setTimeout(() => {
        if (token !== swapToken) return;
        applyPhoto();
        const reveal = () => stageImg.classList.remove('is-swapping');
        if (stageImg.complete) reveal();
        else {
          stageImg.addEventListener('load', reveal, { once: true });
          stageImg.addEventListener('error', reveal, { once: true });
        }
      }, 180);
    }

    if (moveFocus) thumb.focus();
    if (thumb.scrollIntoView) {
      const strip = thumb.parentElement;
      const left = thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2;
      if (strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }

  thumbs.forEach((thumb, i) => {
    thumb.addEventListener('click', () => showPhoto(i, false));
    thumb.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') { event.preventDefault(); showPhoto(i + 1, true); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); showPhoto(i - 1, true); }
      if (event.key === 'Home') { event.preventDefault(); showPhoto(0, true); }
      if (event.key === 'End') { event.preventDefault(); showPhoto(thumbs.length - 1, true); }
    });
  });
  if (prevBtn) prevBtn.addEventListener('click', () => showPhoto(current - 1, false));
  if (nextBtn) nextBtn.addEventListener('click', () => showPhoto(current + 1, false));

  /* вопросы */
  const faqButtons = document.querySelectorAll('.faq-q');
  faqButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      button.setAttribute('aria-expanded', String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  });

  /* заявка */
  const form = document.getElementById('request-form');
  const status = document.getElementById('form-status');

  if (form && status) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = form.elements.name.value.trim();
      const phone = form.elements.phone.value.trim();
      const message = form.elements.message.value.trim();
      const digits = phone.replace(/\D/g, '');

      if (!name) {
        status.textContent = 'Укажите имя, чтобы мы знали, как к вам обращаться.';
        form.elements.name.focus();
        return;
      }
      if (digits.length < 10) {
        status.textContent = 'Проверьте телефон: нужно минимум 10 цифр.';
        form.elements.phone.focus();
        return;
      }

      const body = [
        'Имя: ' + name,
        'Телефон: ' + phone,
        'Что случилось: ' + (message || 'не указано')
      ].join('\n');
      const href = 'mailto:alekskor@inbox.ru?subject=' + encodeURIComponent('Заявка на ремонт с сайта') + '&body=' + encodeURIComponent(body);

      status.textContent = 'Открываем почтовую программу с готовым письмом. Если она не открылась, позвоните: 8 909 078-77-69.';
      window.location.href = href;
    });
  }

  /* год в подвале */
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
