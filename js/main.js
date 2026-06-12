/* ============================================================
   NEXUSVAULT — main.js
   UI Interactions, Animations, Form Validation
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Navbar scroll effect ─────────────────────────────────── */
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    const onScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ── Mobile nav toggle ────────────────────────────────────── */
  const toggle   = document.querySelector('.nav-toggle');
  const mobileNav = document.querySelector('.nav-mobile');
  if (toggle && mobileNav) {
    toggle.addEventListener('click', () => {
      const open = toggle.classList.toggle('open');
      mobileNav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    // Close on link click
    mobileNav.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        mobileNav.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ── Scroll-triggered fade-in ─────────────────────────────── */
  const fadeEls = document.querySelectorAll('.fade-in');
  if (fadeEls.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          observer.unobserve(e.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    fadeEls.forEach(el => observer.observe(el));
  }

  /* ── Active nav link ──────────────────────────────────────── */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  /* ── Toast notifications ──────────────────────────────────── */
  window.showToast = (message, type = 'info', duration = 3500) => {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const icons = { success: 'fa-check-circle success-icon', error: 'fa-exclamation-circle error-icon', info: 'fa-info-circle info-icon' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('out');
      toast.addEventListener('animationend', () => toast.remove());
    }, duration);
  };

  /* ── Password visibility toggle ──────────────────────────── */
  document.querySelectorAll('.pass-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.closest('.input-group').querySelector('input');
      if (!input) return;
      const isText = input.type === 'text';
      input.type = isText ? 'password' : 'text';
      btn.querySelector('i').className = `fas fa-eye${isText ? '' : '-slash'}`;
    });
  });

  /* ── Password strength meter ──────────────────────────────── */
  const pwdInputs = document.querySelectorAll('input[data-strength]');
  pwdInputs.forEach(input => {
    const fill = document.getElementById(input.dataset.strength + '-fill');
    const text = document.getElementById(input.dataset.strength + '-text');
    if (!fill || !text) return;
    input.addEventListener('input', () => {
      const val = input.value;
      let score = 0;
      if (val.length >= 8)  score++;
      if (/[A-Z]/.test(val)) score++;
      if (/[0-9]/.test(val)) score++;
      if (/[^A-Za-z0-9]/.test(val)) score++;
      const levels = [
        { pct: '0%',   color: 'transparent', label: '' },
        { pct: '25%',  color: '#ff3366',     label: 'Weak' },
        { pct: '50%',  color: '#ff9900',     label: 'Fair' },
        { pct: '75%',  color: '#ffc740',     label: 'Good' },
        { pct: '100%', color: '#00ff87',     label: 'Strong' },
      ];
      const lvl = levels[score];
      fill.style.width = lvl.pct;
      fill.style.background = lvl.color;
      text.textContent = lvl.label;
      text.style.color = lvl.color;
    });
  });

  /* ── Form validation ──────────────────────────────────────── */
  const showError = (input, msg) => {
    input.classList.add('error');
    const errEl = input.closest('.form-group')?.querySelector('.form-error');
    if (errEl) {
      errEl.textContent = msg;
      errEl.classList.add('visible');
    }
  };
  const clearError = (input) => {
    input.classList.remove('error');
    const errEl = input.closest('.form-group')?.querySelector('.form-error');
    if (errEl) errEl.classList.remove('visible');
  };

  const validators = {
    required: (v) => v.trim() !== '' || 'This field is required',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Enter a valid email address',
    minLen: (n) => (v) => v.length >= n || `Must be at least ${n} characters`,
    username: (v) => /^[a-zA-Z0-9_]{3,20}$/.test(v) || 'Username: 3-20 chars, letters/numbers/underscores',
  };

  const validateField = (input) => {
    const rules = (input.dataset.validate || '').split(' ').filter(Boolean);
    for (const rule of rules) {
      let check;
      if (rule === 'required') check = validators.required(input.value);
      else if (rule === 'email')    check = validators.email(input.value);
      else if (rule === 'username') check = validators.username(input.value);
      else if (rule.startsWith('min:')) check = validators.minLen(parseInt(rule.split(':')[1]))(input.value);
      else if (rule === 'match') {
        const targetId = input.dataset.match;
        const target = document.getElementById(targetId);
        check = (target && input.value === target.value) || 'Passwords do not match';
      }
      if (check !== true) { showError(input, check); return false; }
    }
    clearError(input);
    return true;
  };

  // Live validation
  document.querySelectorAll('[data-validate]').forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) validateField(input);
    });
  });

  // Form submit validation
  document.querySelectorAll('form[data-validate-form]').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const inputs = form.querySelectorAll('[data-validate]');
      let valid = true;
      inputs.forEach(inp => { if (!validateField(inp)) valid = false; });
      if (valid) {
        const submitBtn = form.querySelector('[type="submit"]');
        if (submitBtn) {
          const original = submitBtn.innerHTML;
          submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
          submitBtn.disabled = true;
          setTimeout(() => {
            submitBtn.innerHTML = original;
            submitBtn.disabled = false;
            showToast(form.dataset.successMsg || 'Success!', 'success');
          }, 1800);
        }
      } else {
        showToast('Please fix the errors above.', 'error');
      }
    });
  });

  /* ── Smooth scroll anchors ─────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) + 20);
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ── Product card hover tilt ──────────────────────────────── */
  document.querySelectorAll('.product-card, .blog-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  /* ── Add to cart button ripple ─────────────────────────────── */
  document.querySelectorAll('.btn-primary, .btn-violet').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.style.cssText = `
        position:absolute;left:${e.clientX - rect.left}px;top:${e.clientY - rect.top}px;
        width:4px;height:4px;background:rgba(255,255,255,0.5);border-radius:50%;
        transform:scale(0);animation:rippleAnim 0.6s ease-out;pointer-events:none;
      `;
      if (!document.getElementById('ripple-style')) {
        const style = document.createElement('style');
        style.id = 'ripple-style';
        style.textContent = '@keyframes rippleAnim{to{transform:scale(80);opacity:0}}';
        document.head.appendChild(style);
      }
      btn.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });

  /* ── Screenshot gallery on product_detail ─────────────────── */
  const mainImg = document.getElementById('main-product-img');
  if (mainImg) {
    document.querySelectorAll('.product-screenshots img').forEach(thumb => {
      thumb.addEventListener('click', () => {
        mainImg.src = thumb.src;
        mainImg.style.animation = 'none';
        requestAnimationFrame(() => {
          mainImg.style.animation = 'imgSwap 0.3s ease';
        });
      });
    });
  }

  /* ── Cart count animation ─────────────────────────────────── */
  const cartBtns = document.querySelectorAll('.btn-add-cart');
  cartBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const counter = document.querySelector('.cart-count');
      if (counter) {
        const num = parseInt(counter.textContent || '0') + 1;
        counter.textContent = num;
        counter.style.animation = 'none';
        requestAnimationFrame(() => {
          counter.style.animation = 'cartBounce 0.4s var(--transition-bounce)';
        });
      }
      showToast('Added to cart!', 'success');
    });
  });

  /* ── Search bar interaction ───────────────────────────────── */
  const searchInput = document.querySelector('.search-input');
  if (searchInput) {
    searchInput.addEventListener('focus', () => {
      searchInput.closest('.search-wrap')?.classList.add('active');
    });
    searchInput.addEventListener('blur', () => {
      searchInput.closest('.search-wrap')?.classList.remove('active');
    });
  }

  /* ── Genre filter (products page) ────────────────────────── */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card[data-genre]');
  if (filterBtns.length && productCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const genre = btn.dataset.genre;
        productCards.forEach(card => {
          const match = genre === 'all' || card.dataset.genre === genre;
          card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
          if (match) {
            card.style.opacity = '1';
            card.style.transform = '';
            card.style.display = '';
          } else {
            card.style.opacity = '0';
            card.style.transform = 'scale(0.95)';
            setTimeout(() => { if (!match) card.style.display = 'none'; }, 300);
          }
        });
      });
    });
  }

  /* ── Contact form ─────────────────────────────────────────── */
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', function() {
    const btn = this.querySelector('button[type="submit"]');
    btn.innerHTML = 'Sending...';
    btn.disabled = true;
  });
}

  /* ── Sticky newsletter ─────────────────────────────────────── */
  const nlForm = document.querySelector('.newsletter-form');
  if (nlForm) {
    nlForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = nlForm.querySelector('input');
      if (!input.value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
        showToast('Please enter a valid email.', 'error');
        return;
      }
      showToast('You\'ve been subscribed! Welcome to NexusVault.', 'success');
      input.value = '';
    });
  }

  /* ── Typing animation (hero) ──────────────────────────────── */
  const typingEl = document.querySelector('[data-typing]');
  if (typingEl) {
    const words = typingEl.dataset.typing.split(',');
    let wIdx = 0, cIdx = 0, deleting = false;
    const type = () => {
      const word = words[wIdx];
      typingEl.textContent = deleting ? word.slice(0, cIdx--) : word.slice(0, ++cIdx);
      if (!deleting && cIdx === word.length) { setTimeout(() => deleting = true, 1800); }
      else if (deleting && cIdx === 0) { deleting = false; wIdx = (wIdx + 1) % words.length; }
      setTimeout(type, deleting ? 60 : 110);
    };
    type();
  }

});

/* Style for img swap on product detail */
const imgSwapStyle = document.createElement('style');
imgSwapStyle.textContent = '@keyframes imgSwap{from{opacity:0;transform:scale(0.97)}to{opacity:1;transform:scale(1)}} @keyframes cartBounce{0%,100%{transform:scale(1)}50%{transform:scale(1.5)}}';
document.head.appendChild(imgSwapStyle);
