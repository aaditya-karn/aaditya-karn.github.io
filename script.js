(function () {
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  // 0. Typewriter / "Being Written" Animation for Name on First Screen
  const typedNameEl = document.getElementById('typed-name');
  const fullName = 'Aaditya Karn';
  if (typedNameEl && !prefersReducedMotion) {
    typedNameEl.textContent = '';
    let charIdx = 0;
    function typeNextChar() {
      if (charIdx < fullName.length) {
        typedNameEl.textContent += fullName.charAt(charIdx);
        charIdx++;
        setTimeout(typeNextChar, 95);
      }
    }
    setTimeout(typeNextChar, 260);
  }

  // 1. Mobile menu toggle
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  function setMenuOpen(isOpen) {
    mobileMenu.classList.toggle('hidden', !isOpen);
    iconOpen.classList.toggle('hidden', isOpen);
    iconClose.classList.toggle('hidden', !isOpen);
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
  }

  mobileMenuBtn.addEventListener('click', function () {
    const isCurrentlyOpen = !mobileMenu.classList.contains('hidden');
    setMenuOpen(!isCurrentlyOpen);
  });

  mobileLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      setMenuOpen(false);
    });
  });

  // 2. Smooth Section Transitions on Anchor Navigation
  document.querySelectorAll('.anchor-nav[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = anchor.getAttribute('href').slice(1);
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;
      e.preventDefault();
      if (!prefersReducedMotion && targetEl.classList.contains('theme-section')) {
        targetEl.classList.add('is-transitioning');
        setTimeout(function () {
          targetEl.classList.remove('is-transitioning');
        }, 360);
      }
      targetEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    });
  });

  // 3. Custom Cursor Follower
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  if (hasFinePointer && !prefersReducedMotion && cursorDot && cursorRing) {
    let mouseX = -100, mouseY = -100;
    let ringX = -100, ringY = -100;
    let cursorVisible = false;

    document.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!cursorVisible) {
        cursorVisible = true;
        cursorDot.style.opacity = '1';
        cursorRing.style.opacity = '1';
      }
      cursorDot.style.transform = 'translate3d(' + mouseX + 'px, ' + mouseY + 'px, 0)';
    }, { passive: true });

    document.addEventListener('mouseleave', function () {
      cursorVisible = false;
      cursorDot.style.opacity = '0';
      cursorRing.style.opacity = '0';
    });

    function animateCursor() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      cursorRing.style.transform = 'translate3d(' + ringX.toFixed(2) + 'px, ' + ringY.toFixed(2) + 'px, 0)';
      window.requestAnimationFrame(animateCursor);
    }
    window.requestAnimationFrame(animateCursor);

    document.querySelectorAll('a, button, .tilt-card, input, textarea').forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        cursorRing.classList.add('is-hovering');
      });
      el.addEventListener('mouseleave', function () {
        cursorRing.classList.remove('is-hovering');
      });
    });
  }

  // 4. Magnetic Buttons
  if (hasFinePointer && !prefersReducedMotion) {
    document.querySelectorAll('.magnetic-btn').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        btn.style.transform = 'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }

  // 5. Card Hover Distortion (3D Tilt + Reveal Overlay)
  if (hasFinePointer && !prefersReducedMotion) {
    document.querySelectorAll('.tilt-card').forEach(function (card) {
      const overlay = card.querySelector('.tilt-overlay');
      card.addEventListener('mousemove', function (e) {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = ((y / rect.height) - 0.5) * -6;
        const ry = ((x / rect.width) - 0.5) * 6;
        card.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) scale(1.012)';
        if (overlay) {
          overlay.style.setProperty('--mx', ((x / rect.width) * 100).toFixed(1) + '%');
          overlay.style.setProperty('--my', ((y / rect.height) * 100).toFixed(1) + '%');
        }
      });
      card.addEventListener('mouseleave', function () {
        card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)';
      });
    });
  }

  // 6. Hero Subtle Starfield (Three.js round soft star sprites + 2D Canvas fallback)
  const heroCanvas = document.getElementById('hero-webgl-canvas');
  if (heroCanvas && !prefersReducedMotion) {
    let pointerX = 0, pointerY = 0;
    window.addEventListener('mousemove', function (e) {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });

    function createStarTexture() {
      const c = document.createElement('canvas');
      c.width = 32;
      c.height = 32;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, 'rgba(204, 208, 207, 1)');
      grad.addColorStop(0.28, 'rgba(155, 168, 171, 0.7)');
      grad.addColorStop(1, 'rgba(155, 168, 171, 0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 32, 32);
      return c;
    }

    let webglInitialized = false;
    if (window.THREE) {
      try {
        const renderer = new THREE.WebGLRenderer({ canvas: heroCanvas, alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(50, heroCanvas.clientWidth / (heroCanvas.clientHeight || 1), 0.1, 100);
        camera.position.z = 16;

        const count = 85;
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 28;
          positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const starTex = new THREE.CanvasTexture(createStarTexture());
        const material = new THREE.PointsMaterial({
          map: starTex,
          color: 0xCCD0CF,
          size: 0.13,
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const points = new THREE.Points(geometry, material);
        scene.add(points);

        function resizeThree() {
          const w = heroCanvas.parentElement ? heroCanvas.parentElement.clientWidth : window.innerWidth;
          const h = heroCanvas.parentElement ? heroCanvas.parentElement.clientHeight : 600;
          renderer.setSize(w, h, false);
          camera.aspect = w / (h || 1);
          camera.updateProjectionMatrix();
        }
        resizeThree();
        window.addEventListener('resize', resizeThree);

        function renderThree() {
          points.rotation.y += (pointerX * 0.12 - points.rotation.y) * 0.03;
          points.rotation.x += (pointerY * 0.08 - points.rotation.x) * 0.03;
          points.rotation.z += 0.00035;
          renderer.render(scene, camera);
          window.requestAnimationFrame(renderThree);
        }
        window.requestAnimationFrame(renderThree);
        webglInitialized = true;
      } catch (err) {
        webglInitialized = false;
      }
    }

    if (!webglInitialized) {
      const ctx = heroCanvas.getContext('2d');
      if (ctx) {
        const stars = Array.from({ length: 48 }, function () {
          return {
            x: Math.random(),
            y: Math.random(),
            r: 0.7 + Math.random() * 1.1,
            alpha: 0.2 + Math.random() * 0.3,
            vx: (Math.random() - 0.5) * 0.00018,
            vy: (Math.random() - 0.5) * 0.00018,
          };
        });
        function resize2D() {
          const parent = heroCanvas.parentElement;
          heroCanvas.width = parent ? parent.clientWidth : window.innerWidth;
          heroCanvas.height = parent ? parent.clientHeight : 600;
        }
        resize2D();
        window.addEventListener('resize', resize2D);
        function draw2D() {
          ctx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
          stars.forEach(function (s) {
            s.x = (s.x + s.vx + 1) % 1;
            s.y = (s.y + s.vy + 1) % 1;
            const px = s.x * heroCanvas.width + pointerX * 10;
            const py = s.y * heroCanvas.height - pointerY * 10;
            ctx.fillStyle = 'rgba(204, 208, 207, ' + s.alpha + ')';
            ctx.beginPath();
            ctx.arc(px, py, s.r, 0, Math.PI * 2);
            ctx.fill();
          });
          window.requestAnimationFrame(draw2D);
        }
        window.requestAnimationFrame(draw2D);
      }
    }
  }


  // 6b. Stargazing Falling / Shooting Stars Overlay
  const shootingCanvas = document.getElementById('shooting-stars-canvas');
  if (shootingCanvas && !prefersReducedMotion) {
    const sCtx = shootingCanvas.getContext('2d');
    if (sCtx) {
      function resizeShooting() {
        const parent = shootingCanvas.parentElement;
        shootingCanvas.width = parent ? parent.clientWidth : window.innerWidth;
        shootingCanvas.height = parent ? parent.clientHeight : 600;
      }
      resizeShooting();
      window.addEventListener('resize', resizeShooting);

      // Gentle downward-drifting soft background stars
      const driftStars = Array.from({ length: 38 }, function () {
        return {
          x: Math.random(),
          y: Math.random(),
          r: 0.6 + Math.random() * 1.15,
          speedY: 0.00018 + Math.random() * 0.00032,
          speedX: -0.00006 - Math.random() * 0.00012,
          twinkleOffset: Math.random() * Math.PI * 2,
          baseAlpha: 0.22 + Math.random() * 0.35
        };
      });

      const fallingStars = [];
      function spawnFallingStar(initialDelay) {
        const w = shootingCanvas.width || window.innerWidth;
        const h = shootingCanvas.height || 600;
        const speed = 4.5 + Math.random() * 4.5;
        const angle = (Math.PI / 4) + (Math.random() - 0.5) * 0.24; // ~45 deg diagonal fall
        fallingStars.push({
          x: w * (0.15 + Math.random() * 0.85),
          y: -20 + Math.random() * (h * 0.3),
          vx: -Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          length: 65 + Math.random() * 85,
          alpha: 0,
          life: -(initialDelay || 0),
          maxLife: 55 + Math.random() * 35
        });
      }

      // Seed a couple immediately so stargazing starts right away
      spawnFallingStar(0);
      spawnFallingStar(35);

      let frameTick = 0;
      let nextSpawn = 90;
      function drawStargazing() {
        const w = shootingCanvas.width;
        const h = shootingCanvas.height;
        sCtx.clearRect(0, 0, w, h);
        frameTick++;

        // Draw gently falling/drifting ambient stars
        driftStars.forEach(function (st) {
          st.x = (st.x + st.speedX + 1) % 1;
          st.y = (st.y + st.speedY) % 1;
          const twinkle = 0.65 + 0.35 * Math.sin(frameTick * 0.03 + st.twinkleOffset);
          sCtx.fillStyle = 'rgba(255, 255, 255, ' + (st.baseAlpha * twinkle).toFixed(3) + ')';
          sCtx.beginPath();
          sCtx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
          sCtx.fill();
        });

        // Periodically spawn falling / shooting stars
        if (frameTick >= nextSpawn) {
          spawnFallingStar(0);
          nextSpawn = frameTick + 75 + Math.floor(Math.random() * 95);
        }

        for (let i = fallingStars.length - 1; i >= 0; i--) {
          const fs = fallingStars[i];
          fs.life++;
          if (fs.life < 0) continue;

          fs.x += fs.vx;
          fs.y += fs.vy;

          const progress = fs.life / fs.maxLife;
          const fade = progress < 0.2 ? (progress / 0.2) : Math.max(0, 1 - (progress - 0.2) / 0.8);

          const mag = Math.hypot(fs.vx, fs.vy) || 1;
          const tailX = fs.x - (fs.vx / mag) * fs.length;
          const tailY = fs.y - (fs.vy / mag) * fs.length;

          const grad = sCtx.createLinearGradient(fs.x, fs.y, tailX, tailY);
          grad.addColorStop(0, 'rgba(255, 255, 255, ' + (0.85 * fade).toFixed(3) + ')');
          grad.addColorStop(0.35, 'rgba(217, 217, 217, ' + (0.4 * fade).toFixed(3) + ')');
          grad.addColorStop(1, 'rgba(217, 217, 217, 0)');

          sCtx.strokeStyle = grad;
          sCtx.lineWidth = 1.6;
          sCtx.lineCap = 'round';
          sCtx.beginPath();
          sCtx.moveTo(fs.x, fs.y);
          sCtx.lineTo(tailX, tailY);
          sCtx.stroke();

          // Soft head glow
          sCtx.fillStyle = 'rgba(255, 255, 255, ' + (0.9 * fade).toFixed(3) + ')';
          sCtx.beginPath();
          sCtx.arc(fs.x, fs.y, 1.5, 0, Math.PI * 2);
          sCtx.fill();

          if (fs.life >= fs.maxLife || fs.x < -120 || fs.y > h + 120) {
            fallingStars.splice(i, 1);
          }
        }

        window.requestAnimationFrame(drawStargazing);
      }
      window.requestAnimationFrame(drawStargazing);
    }
  }

  // 7. Active Section Highlight & Greeting Fidget Interaction
  const fidgetBtn = document.getElementById('greeting-fidget');
  const fidgetIcon = document.getElementById('fidget-icon');
  const fidgetText = document.getElementById('fidget-greeting-text');
  const greetings = [
    'Welcome to my page!',
    'Glad you stopped by!',
    'Exploring code & systems',
    'Check out my hobbies below!'
  ];
  let greetingIdx = 0;
  if (fidgetBtn && fidgetIcon && fidgetText) {
    fidgetBtn.addEventListener('click', function () {
      greetingIdx = (greetingIdx + 1) % greetings.length;
      fidgetText.textContent = greetings[greetingIdx];
      if (!prefersReducedMotion) {
        fidgetIcon.classList.remove('fidget-spinning');
        void fidgetIcon.offsetWidth;
        fidgetIcon.classList.add('fidget-spinning');
      }
    });
  }

  const navLinks = document.querySelectorAll('.nav-underline[data-section]');
  const sections = ['about', 'hobbies', 'learning', 'contact'].map(function (id) {
    return document.getElementById(id);
  });

  let scrollTicking = false;
  function onScrollUpdate() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    let currentId = '';
    const offset = scrollTop + 150;
    sections.forEach(function (sec) {
      if (sec && sec.offsetTop <= offset) {
        currentId = sec.id;
      }
    });
    navLinks.forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('data-section') === currentId);
    });
    scrollTicking = false;
  }

  window.addEventListener('scroll', function () {
    if (!scrollTicking) {
      window.requestAnimationFrame(onScrollUpdate);
      scrollTicking = true;
    }
  }, { passive: true });
  onScrollUpdate();

  // 8. Scroll-Reveal Animations
  const revealEls = document.querySelectorAll('.reveal:not(.is-visible)');
  if (prefersReducedMotion) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    revealEls.forEach(function (el) {
      window.gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
          onEnter: function () { el.classList.add('is-visible'); },
        },
      });
    });
  } else if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // 8b. Interactive Focus & Learning Tabs
  const tabData = {
    programming: {
      title: 'Programming & Problem Solving',
      badge: 'Core Track',
      desc: 'Building fluency in writing clean, readable code and breaking tricky problems into small, testable steps using data structures and algorithmic thinking.',
      tags: ['Problem Solving', 'Data Structures', 'Clean Code'],
    },
    systems: {
      title: 'Computer Systems & Architecture',
      badge: 'Hardware + OS',
      desc: 'Exploring digital logic, memory organization, and how low-level hardware executes the instructions written in high-level languages.',
      tags: ['Digital Logic', 'Computer Architecture', 'Operating Systems'],
    },
    web: {
      title: 'Web Fundamentals & Git Workflows',
      badge: 'Shipping Soon',
      desc: 'Learning semantic HTML, responsive CSS, JavaScript, and version control with Git & GitHub so I can publish my upcoming projects cleanly.',
      tags: ['HTML / CSS / JS', 'Git & GitHub', 'Responsive Design'],
    },
  };
  const focusTabs = document.querySelectorAll('.focus-tab');
  const tabTitle = document.getElementById('tab-title');
  const tabBadge = document.getElementById('tab-badge');
  const tabDesc = document.getElementById('tab-desc');
  const tabTags = document.getElementById('tab-tags');
  focusTabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const item = tabData[btn.getAttribute('data-tab')];
      if (!item) return;
      focusTabs.forEach(function (b) {
        const active = b === btn;
        b.setAttribute('aria-selected', String(active));
        b.classList.toggle('bg-ink', active);
        b.classList.toggle('text-paper', active);
        b.classList.toggle('border', !active);
        b.classList.toggle('border-[var(--border)]', !active);
        b.classList.toggle('bg-paper', !active);
        b.classList.toggle('text-ink', !active);
      });
      tabTitle.textContent = item.title;
      tabBadge.textContent = item.badge;
      tabDesc.textContent = item.desc;
      tabTags.innerHTML = item.tags
        .map(function (t) {
          return '<span class="tag-chip rounded-md border border-[var(--border)]/60 bg-cream px-2.5 py-1 font-mono text-xs text-ink">' + t + '</span>';
        })
        .join('');
    });
  });

  // 8c. Photography Lightbox Modal
  const lightbox = document.getElementById('photo-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  function closeLightbox() {
    lightbox.classList.add('hidden');
    lightbox.classList.remove('flex');
  }

  document.querySelectorAll('[data-lightbox-src]').forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      lightboxImg.src = trigger.getAttribute('data-lightbox-src');
      lightboxImg.alt = trigger.getAttribute('data-lightbox-title') || '';
      lightboxTitle.textContent = trigger.getAttribute('data-lightbox-title') || '';
      lightboxCaption.textContent = trigger.getAttribute('data-lightbox-caption') || '';
      lightbox.classList.remove('hidden');
      lightbox.classList.add('flex');
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lightbox && !lightbox.classList.contains('hidden')) {
      closeLightbox();
    }
  });

  // 9. Contact form validation and mailto preparation
  const form = document.getElementById('contact-form');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const subjectInput = document.getElementById('subject');
  const messageInput = document.getElementById('message');

  const nameError = document.getElementById('name-error');
  const emailError = document.getElementById('email-error');
  const subjectError = document.getElementById('subject-error');
  const messageError = document.getElementById('message-error');

  const errorBanner = document.getElementById('form-error-banner');
  const successBanner = document.getElementById('form-success-banner');
  const preparedMailtoLink = document.getElementById('prepared-mailto-link');
  const copyMessageBtn = document.getElementById('copy-message-btn');
  const resetFormBtn = document.getElementById('reset-form-btn');

  let lastPreparedText = '';

  function setFieldError(input, errorEl, message) {
    if (message) {
      errorEl.textContent = message;
      errorEl.classList.remove('hidden');
      input.classList.add('border-rose-500');
      input.setAttribute('aria-invalid', 'true');
      return false;
    } else {
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
      input.classList.remove('border-rose-500');
      input.removeAttribute('aria-invalid');
      return true;
    }
  }

  function validateForm() {
    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const subjectVal = subjectInput.value.trim();
    const messageVal = messageInput.value.trim();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const isNameValid = setFieldError(
      nameInput,
      nameError,
      nameVal.length < 2 ? 'Please enter your name (at least 2 characters).' : ''
    );

    const isEmailValid = setFieldError(
      emailInput,
      emailError,
      !emailPattern.test(emailVal) ? 'Please enter a valid email address.' : ''
    );

    const isSubjectValid = setFieldError(
      subjectInput,
      subjectError,
      subjectVal.length < 3 ? 'Please enter a subject (at least 3 characters).' : ''
    );

    const isMessageValid = setFieldError(
      messageInput,
      messageError,
      messageVal.length < 10 ? 'Please enter a message (at least 10 characters).' : ''
    );

    return isNameValid && isEmailValid && isSubjectValid && isMessageValid;
  }

  [nameInput, emailInput, subjectInput, messageInput].forEach(function (input) {
    input.addEventListener('input', function () {
      if (input.getAttribute('aria-invalid') === 'true') {
        validateForm();
      }
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    successBanner.classList.add('hidden');

    if (!validateForm()) {
      errorBanner.classList.remove('hidden');
      return;
    }

    errorBanner.classList.add('hidden');

    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const subjectVal = subjectInput.value.trim();
    const messageVal = messageInput.value.trim();

    const formattedBody =
      'From: ' + nameVal + ' (' + emailVal + ')\n\n' + messageVal;

    lastPreparedText =
      'To: aadityakarn1o8@gmail.com\nSubject: ' + subjectVal + '\n\n' + formattedBody;

    preparedMailtoLink.href =
      'mailto:aadityakarn1o8@gmail.com?subject=' +
      encodeURIComponent(subjectVal) +
      '&body=' +
      encodeURIComponent(formattedBody);

    copyMessageBtn.textContent = 'Copy Message';
    successBanner.classList.remove('hidden');
  });

  copyMessageBtn.addEventListener('click', function () {
    if (!lastPreparedText) return;

    function markCopied() {
      copyMessageBtn.textContent = 'Copied!';
      setTimeout(function () {
        copyMessageBtn.textContent = 'Copy Message';
      }, 2000);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastPreparedText).then(markCopied).catch(function () {
        fallbackCopy(lastPreparedText, markCopied);
      });
    } else {
      fallbackCopy(lastPreparedText, markCopied);
    }
  });

  function fallbackCopy(text, onDone) {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'absolute';
    temp.style.left = '-9999px';
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand('copy');
      onDone();
    } catch (err) {
      copyMessageBtn.textContent = 'Copy failed';
    }
    document.body.removeChild(temp);
  }

  resetFormBtn.addEventListener('click', function () {
    form.reset();
    errorBanner.classList.add('hidden');
    successBanner.classList.add('hidden');
    setFieldError(nameInput, nameError, '');
    setFieldError(emailInput, emailError, '');
    setFieldError(subjectInput, subjectError, '');
    setFieldError(messageInput, messageError, '');
  });
})();
