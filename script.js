(() => {
  'use strict';

  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scroll-progress');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const sections = document.querySelectorAll('.section-target');
  const backToTopBtn = document.getElementById('back-to-top');
  const copyEmailBtn = document.getElementById('copy-email');
  const currentYearEl = document.getElementById('current-year');

  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     1. Navbar Scroll State & Scroll Progress Indicator
     ------------------------------------------------------------------------ */
  let ticking = false;

  function updateScrollUI() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${progress}%`;
    }
    if (navbar) {
      navbar.classList.toggle('scrolled', scrollY > 24);
    }
    ticking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollUI);
        ticking = true;
      }
    },
    { passive: true }
  );
  updateScrollUI();

  /* ------------------------------------------------------------------------
     2. Mobile Hamburger Navigation Drawer
     ------------------------------------------------------------------------ */
  function setMobileMenu(open) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileMenu.hidden = !open;
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenu(!isOpen);
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileMenu.hidden) {
        setMobileMenu(false);
        menuToggle.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (!mobileMenu.hidden && !navbar.contains(e.target)) {
        setMobileMenu(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Active Section Highlighting (Scroll Spy)
     ------------------------------------------------------------------------ */
  function setActiveNav(id) {
    const targetHref = `#${id}`;
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === targetHref);
    });
    mobileNavLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === targetHref);
    });
  }

  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id === 'achievements' ? 'education' : entry.target.id;
            setActiveNav(id);
          }
        });
      },
      {
        rootMargin: '-30% 0px -55% 0px',
        threshold: 0.01
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     4. Scroll Reveal Animations (Staggered Entrance)
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll('[data-reveal]');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('revealed'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = Number(entry.target.dataset.delay || 0);
            if (delay > 0) {
              entry.target.style.transitionDelay = `${delay}ms`;
            }
            entry.target.classList.add('revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     5. Interactive Card Spotlight Hover Glow
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Copy Email Utility & Back to Top
     ------------------------------------------------------------------------ */
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const value = copyEmailBtn.dataset.copy;
      if (!value) return;

      try {
        await navigator.clipboard.writeText(value);
        copyEmailBtn.classList.add('copied');
        copyEmailBtn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i>';
        copyEmailBtn.setAttribute('title', 'Copied!');
        setTimeout(() => {
          copyEmailBtn.classList.remove('copied');
          copyEmailBtn.innerHTML = '<i class="far fa-copy" aria-hidden="true"></i>';
          copyEmailBtn.setAttribute('title', 'Copy email');
        }, 2000);
      } catch {
        window.location.href = `mailto:${value}`;
      }
    });
  }

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     7. Contact Form Validation & FormSubmit AJAX Submission
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');
  const formFeedback = document.getElementById('form-feedback');
  const nextUrlInput = document.getElementById('form-next-url');

  if (nextUrlInput && window.location.protocol.startsWith('http')) {
    nextUrlInput.value = new URL('thanks.html', window.location.href).href;
  }

  function setFieldError(inputEl, message) {
    const wrapper = inputEl.closest('.form-field');
    const errorEl = document.getElementById(`${inputEl.id}-error`);
    if (!wrapper || !errorEl) return;

    if (message) {
      wrapper.classList.add('has-error');
      errorEl.textContent = message;
    } else {
      wrapper.classList.remove('has-error');
      errorEl.textContent = '';
    }
  }

  function showFeedback(type, message) {
    if (!formFeedback) return;
    formFeedback.hidden = false;
    formFeedback.className = `form-feedback is-${type}`;
    const icon = type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation';
    formFeedback.innerHTML = `<i class="fas ${icon}" aria-hidden="true"></i><span>${message}</span>`;
  }

  function validateForm() {
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const subjectInput = document.getElementById('subject');
    const messageInput = document.getElementById('message');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    let valid = true;

    if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
      setFieldError(nameInput, 'Please enter your name (at least 2 characters).');
      valid = false;
    } else {
      setFieldError(nameInput, '');
    }

    if (!emailRegex.test(emailInput.value.trim())) {
      setFieldError(emailInput, 'Please enter a valid email address.');
      valid = false;
    } else {
      setFieldError(emailInput, '');
    }

    if (!subjectInput.value.trim() || subjectInput.value.trim().length < 3) {
      setFieldError(subjectInput, 'Please enter a brief subject.');
      valid = false;
    } else {
      setFieldError(subjectInput, '');
    }

    if (!messageInput.value.trim() || messageInput.value.trim().length < 10) {
      setFieldError(messageInput, 'Please enter a message of at least 10 characters.');
      valid = false;
    } else {
      setFieldError(messageInput, '');
    }

    return valid;
  }

  if (contactForm && submitBtn) {
    ['name', 'email', 'subject', 'message'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => setFieldError(el, ''));
      }
    });

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (formFeedback) formFeedback.hidden = true;

      if (!validateForm()) {
        showFeedback('error', 'Please review the highlighted fields and try again.');
        return;
      }

      const defaultBtnHTML = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i><span>Sending Message...</span>';

      try {
        const response = await fetch(contactForm.action, {
          method: 'POST',
          body: new FormData(contactForm),
          headers: { Accept: 'application/json' }
        });

        const data = await response.json();

        if (response.ok && String(data.success) === 'true') {
          showFeedback('success', 'Message sent successfully! Redirecting you now...');
          submitBtn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i><span>Sent Successfully</span>';
          contactForm.reset();

          setTimeout(() => {
            window.location.href = 'thanks.html';
          }, 1600);
        } else {
          throw new Error(data.message || 'Unable to send your message right now.');
        }
      } catch (err) {
        showFeedback(
          'error',
          'Could not send your message right now. Please try again or email singhsagarkumar0@gmail.com directly.'
        );
        submitBtn.innerHTML = defaultBtnHTML;
        submitBtn.disabled = false;
      }
    });
  }
})();