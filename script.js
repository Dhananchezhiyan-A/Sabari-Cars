'use strict';

/* ============================================================
   UTILITY HELPERS
============================================================ */

/** Query single element */
const $ = (selector, parent = document) => parent.querySelector(selector);

/** Query all elements */
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

/** Add event listener(s) — supports single or array of elements */
const on = (el, event, handler, options) => {
  if (!el) return;
  const elements = Array.isArray(el) ? el : [el];
  elements.forEach(e => e?.addEventListener(event, handler, options));
};

/* ============================================================
   1. STICKY NAVBAR — add shadow on scroll
============================================================ */
const initNavbar = () => {
  const navbar = $('#navbar');
  if (!navbar) return;

  const handleScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 10);
  };

  on(window, 'scroll', handleScroll, { passive: true });
  handleScroll(); // run once on load
};

/* ============================================================
   2. MOBILE MENU — hamburger toggle
============================================================ */
const initMobileMenu = () => {
  const hamburger = $('#hamburger');
  const mobileMenu = $('#mobile-menu');
  const body = document.body;

  if (!hamburger || !mobileMenu) return;

  const openMenu = () => {
    hamburger.classList.add('is-active');
    mobileMenu.classList.add('is-open');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileMenu.setAttribute('aria-hidden', 'false');
    body.style.overflow = 'hidden'; // prevent background scroll
  };

  const closeMenu = () => {
    hamburger.classList.remove('is-active');
    mobileMenu.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    body.style.overflow = '';
  };

  on(hamburger, 'click', () => {
    hamburger.classList.contains('is-active') ? closeMenu() : openMenu();
  });

  // Close on nav link click (smooth scroll to section)
  const mobileLinks = $$('.mobile-menu__link', mobileMenu);
  on(mobileLinks, 'click', closeMenu);

  // Close on Escape key
  on(document, 'keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
      closeMenu();
      hamburger.focus();
    }
  });

  // Close when clicking outside menu area
  on(document, 'click', (e) => {
    if (!mobileMenu.contains(e.target) && !hamburger.contains(e.target)) {
      if (mobileMenu.classList.contains('is-open')) closeMenu();
    }
  });
};

/* ============================================================
   3. SMOOTH SCROLLING — for all anchor links
============================================================ */
const initSmoothScroll = () => {
  on(document, 'click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;

    const target = $(link.getAttribute('href'));
    if (!target) return;

    e.preventDefault();

    const navbarH = document.getElementById('navbar')?.offsetHeight || 68;
    const targetY = target.getBoundingClientRect().top + window.scrollY - navbarH - 12;

    window.scrollTo({ top: targetY, behavior: 'smooth' });
  });
};

/* ============================================================
   4. SCROLL ANIMATIONS — Intersection Observer
============================================================ */
const initScrollAnimations = () => {
  const animatables = $$('.animate-fade-up, .animate-fade-left, .animate-fade-right');
  if (!animatables.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target); // fire once
        }
      });
    },
    {
      threshold: 0.12,       // trigger when 12% visible
      rootMargin: '0px 0px -40px 0px'
    }
  );

  animatables.forEach(el => observer.observe(el));
};

/* ============================================================
   5. CAR FILTERS — type & price range
============================================================ */
const initCarFilters = () => {
  const filterBtns = $$('.filter-btn');
  const priceSlider = $('#price-range');
  const priceDisplay = $('#price-display');
  const carCards = $$('.car-card', $('#cars-grid'));
  const noResults = $('#no-results');

  if (!filterBtns.length || !carCards.length) return;

  let activeFilter = 'all';
  let maxPrice = 30; // in lakhs

  const applyFilters = () => {
    let visibleCount = 0;

    carCards.forEach(card => {
      const type = card.dataset.type;
      const price = parseInt(card.dataset.price, 10);

      const matchesType = activeFilter === 'all' || type === activeFilter;
      const matchesPrice = price <= maxPrice;

      if (matchesType && matchesPrice) {
        card.style.display = '';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });

    // Show/hide no-results message
    if (noResults) {
      noResults.hidden = visibleCount > 0;
    }
  };

  // Type filter buttons
  on(filterBtns, 'click', function () {
    filterBtns.forEach(btn => btn.classList.remove('active'));
    this.classList.add('active');
    activeFilter = this.dataset.filter;
    applyFilters();
  });

  // Price range slider
  if (priceSlider && priceDisplay) {
    on(priceSlider, 'input', function () {
      maxPrice = parseInt(this.value, 10);
      priceDisplay.textContent = maxPrice >= 30 ? 'Any' : `₹${maxPrice}L`;
      applyFilters();
    });
  }
};

/* ============================================================
   6. SEARCH BAR — demo functionality
============================================================ */
const initSearch = () => {
  const searchBtn = $('#search-btn');
  const brandInput = $('#search-brand');
  const budgetSelect = $('#search-budget');
  const typeSelect = $('#search-type');
  const carsSection = $('#cars');

  if (!searchBtn) return;

  const scrollToCars = () => {
    if (!carsSection) return;
    const navbarH = document.getElementById('navbar')?.offsetHeight || 68;
    const targetY = carsSection.getBoundingClientRect().top + window.scrollY - navbarH - 12;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  on(searchBtn, 'click', () => {
    // Map budget value to price filter equivalent
    const budgetMap = {
      'under5':  5,
      '5to10':  10,
      '10to20': 20,
      'above20': 30,
      '': 30
    };

    const selectedBudget = budgetSelect?.value || '';
    const maxPrice = budgetMap[selectedBudget] ?? 30;

    // Sync price slider if present
    const slider = $('#price-range');
    const display = $('#price-display');
    if (slider) slider.value = maxPrice;
    if (display) display.textContent = maxPrice >= 30 ? 'Any' : `₹${maxPrice}L`;

    // Sync type filter
    const selectedType = typeSelect?.value || 'all';
    const filterBtns = $$('.filter-btn');
    filterBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === (selectedType || 'all'));
    });

    // Trigger filter re-apply
    const filterEvent = new Event('input', { bubbles: true });
    const filterBtn = $('.filter-btn.active');
    if (filterBtn) {
      // Re-apply filter logic
      const carCards = $$('.car-card', $('#cars-grid'));
      const noResults = $('#no-results');
      let visibleCount = 0;

      carCards.forEach(card => {
        const type = card.dataset.type;
        const price = parseInt(card.dataset.price, 10);
        const matchesType = !selectedType || selectedType === 'all' || type === selectedType;
        const matchesPrice = price <= maxPrice;
        card.style.display = (matchesType && matchesPrice) ? '' : 'none';
        if (matchesType && matchesPrice) visibleCount++;
      });

      if (noResults) noResults.hidden = visibleCount > 0;
    }

    scrollToCars();
  });

  // Allow Enter key in search input
  if (brandInput) {
    on(brandInput, 'keydown', (e) => {
      if (e.key === 'Enter') searchBtn.click();
    });
  }
};

/* ============================================================
   7. WISHLIST TOGGLE — heart button on car cards
============================================================ */
const initWishlist = () => {
  on(document, 'click', (e) => {
    const wishBtn = e.target.closest('.car-card__wish');
    if (!wishBtn) return;

    const icon = wishBtn.querySelector('i');
    wishBtn.classList.toggle('is-active');

    if (wishBtn.classList.contains('is-active')) {
      icon.classList.replace('ph-heart', 'ph-fill');
      // Insert fill heart
      icon.className = 'ph-fill ph-heart';
      wishBtn.setAttribute('aria-label', 'Remove from wishlist');
    } else {
      icon.className = 'ph ph-heart';
      wishBtn.setAttribute('aria-label', 'Add to wishlist');
    }
  });
};

/* ============================================================
   8. TESTIMONIALS SLIDER
============================================================ */
const initTestimonialsSlider = () => {
  const track = $('#testimonial-track');
  const prevBtn = $('#prev-btn');
  const nextBtn = $('#next-btn');
  const dotsContainer = $('#slider-dots');

  if (!track) return;

  const cards = $$('.testimonial-card', track);
  const total = cards.length;
  let current = 0;
  let autoplayInterval = null;

  // Create dots
  const createDots = () => {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';

    cards.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = `dot ${i === 0 ? 'active' : ''}`;
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
      dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');

      on(dot, 'click', () => goTo(i));
      dotsContainer.appendChild(dot);
    });
  };

  // Update UI to reflect current slide
  const updateUI = () => {
    track.style.transform = `translateX(-${current * 100}%)`;

    const dots = $$('.dot', dotsContainer);
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
      dot.setAttribute('aria-selected', i === current ? 'true' : 'false');
    });
  };

  // Navigate to a specific slide
  const goTo = (index) => {
    current = (index + total) % total;
    updateUI();
    resetAutoplay();
  };

  // Previous / Next
  on(prevBtn, 'click', () => goTo(current - 1));
  on(nextBtn, 'click', () => goTo(current + 1));

  // Keyboard navigation
  on(document, 'keydown', (e) => {
    const slider = e.target.closest('.testimonials-slider');
    if (!slider && !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;

    if (e.key === 'ArrowLeft') goTo(current - 1);
    if (e.key === 'ArrowRight') goTo(current + 1);
  });

  // Touch/swipe support
  let touchStartX = 0;
  on(track, 'touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  on(track, 'touchend', (e) => {
    const dx = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(dx) > 50) { // minimum swipe distance
      goTo(dx > 0 ? current + 1 : current - 1);
    }
  });

  // Autoplay
  const startAutoplay = () => {
    autoplayInterval = setInterval(() => goTo(current + 1), 5000);
  };

  const resetAutoplay = () => {
    clearInterval(autoplayInterval);
    startAutoplay();
  };

  // Pause on hover
  const sliderEl = $('.testimonials-slider');
  if (sliderEl) {
    on(sliderEl, 'mouseenter', () => clearInterval(autoplayInterval));
    on(sliderEl, 'mouseleave', startAutoplay);
  }

  // Init
  createDots();
  updateUI();
  startAutoplay();
};

/* ============================================================
   9. CONTACT FORM VALIDATION
============================================================ */
const initContactForm = () => {
  const form = $('#contact-form');
  if (!form) return;

  const nameInput = $('#f-name');
  const phoneInput = $('#f-phone');
  const emailInput = $('#f-email');
  const submitBtn = $('#submit-btn');
  const btnText = $('#btn-text');
  const formSuccess = $('#form-success');

  // Validation rules
  const rules = {
    name: {
      input: nameInput,
      errorEl: $('#name-error'),
      validate: (v) => {
        if (!v.trim()) return 'Name is required.';
        if (v.trim().length < 2) return 'Name must be at least 2 characters.';
        return '';
      }
    },
    phone: {
      input: phoneInput,
      errorEl: $('#phone-error'),
      validate: (v) => {
        if (!v.trim()) return 'Phone number is required.';
        // Allow formats: +91..., 91..., 10 digit mobile
        if (!/^(\+?91)?[6-9]\d{9}$/.test(v.replace(/[\s\-()]/g, ''))) {
          return 'Enter a valid 10-digit Indian mobile number.';
        }
        return '';
      }
    },
    email: {
      input: emailInput,
      errorEl: $('#email-error'),
      validate: (v) => {
        if (!v.trim()) return ''; // optional
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter a valid email address.';
        return '';
      }
    }
  };

  // Show / clear error on a field
  const setError = (rule, message) => {
    if (!rule.input || !rule.errorEl) return;
    rule.errorEl.textContent = message;
    rule.input.classList.toggle('error', !!message);
  };

  // Validate a single field
  const validateField = (rule) => {
    const error = rule.validate(rule.input?.value || '');
    setError(rule, error);
    return !error;
  };

  // Real-time validation on blur
  Object.values(rules).forEach(rule => {
    on(rule.input, 'blur', () => validateField(rule));
    on(rule.input, 'input', () => {
      if (rule.input.classList.contains('error')) validateField(rule);
    });
  });

  // Submit handler
  on(form, 'submit', async (e) => {
    e.preventDefault();

    // Validate all
    const isValid = Object.values(rules).map(validateField).every(Boolean);
    if (!isValid) return;

    // Loading state
    submitBtn.disabled = true;
    if (btnText) btnText.textContent = 'Sending…';

     // from EmailJS dashboard
  emailjs.send("service_75r8bjh", "template_o8x1umc", {
  name: nameInput.value,
  phone: phoneInput.value,
  email: emailInput.value,
  service: document.getElementById('f-service').value,
  budget: document.getElementById('f-budget').value,
  message: document.getElementById('f-message').value
})
.then(function(response) {
    console.log("SUCCESS!", response.status, response.text);

    submitBtn.disabled = false;
    btnText.textContent = 'Submit Enquiry';
    formSuccess.hidden = false;
    form.reset();
    setTimeout(() => {
      formSuccess.hidden = true;
    }, 6000);

}, function(error) {
    console.log("FAILED...", error);

    submitBtn.disabled = false;
    btnText.textContent = 'Submit Enquiry';
    alert("Failed to send. Try again.");
});

    // // Success state
    // submitBtn.disabled = false;
    // if (btnText) btnText.textContent = 'Submit Enquiry';

    // if (formSuccess) {
    //   formSuccess.hidden = false;
    //   formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    // }

    // form.reset();

    // // Hide success after 6 seconds
    // setTimeout(() => {
    //   if (formSuccess) formSuccess.hidden = true;
    // }, 6000);
  });
};

/* ============================================================
   10. SCROLL TO TOP BUTTON
============================================================ */
const initScrollTop = () => {
  const btn = $('#scroll-top');
  if (!btn) return;

  const toggle = () => {
    const shouldShow = window.scrollY > 400;
    btn.classList.toggle('visible', shouldShow);
    btn.hidden = !shouldShow;
  };

  on(window, 'scroll', toggle, { passive: true });

  on(btn, 'click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  toggle(); // run on load
};

/* ============================================================
   11. ACTIVE NAV LINK — highlight current section
============================================================ */
const initActiveNav = () => {
  const sections = $$('section[id]');
  const navLinks = $$('.nav__link');
  const navbarH = document.getElementById('navbar')?.offsetHeight || 68;

  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            const isActive = link.getAttribute('href') === `#${id}`;
            link.style.color = isActive ? 'var(--color-primary)' : '';
            link.style.background = isActive ? 'var(--color-primary-light)' : '';
          });
        }
      });
    },
    {
      threshold: 0.35,
      rootMargin: `-${navbarH}px 0px -35% 0px`
    }
  );

  sections.forEach(section => observer.observe(section));
};

/* ============================================================
   12. INIT — run all modules on DOMContentLoaded
============================================================ */
const init = () => {
  initNavbar();
  initMobileMenu();
  initSmoothScroll();
  initScrollAnimations();
  initCarFilters();
  initSearch();
  initWishlist();
  initTestimonialsSlider();
  initContactForm();
  initScrollTop();
  initActiveNav();

  console.log('🚗 Sabari Cars — Website loaded successfully');
};

// Wait for DOM to be fully parsed
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  // DOM is already ready (e.g., script is deferred)
  init();
}
