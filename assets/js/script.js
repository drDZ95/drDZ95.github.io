    (() => {
      const header = document.querySelector('header');
      const progress = document.querySelector('.reading-progress');
      const links = [...header.querySelectorAll('nav a[href^="#"]')];
      const sections = links.map(link => ({link, target: document.getElementById(link.hash.slice(1))})).filter(item => item.target);
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      let queued = false;
      let preferred = location.hash;
      let active = null;
      let headerHeight = 0;

      function measureHeader() {
        headerHeight = header.getBoundingClientRect().height;
        document.documentElement.style.setProperty('--header-height', `${headerHeight}px`);
        requestUpdate();
      }

      function update() {
        queued = false;
        const y = Math.max(0, window.scrollY);
        const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        progress.style.transform = `scaleX(${max ? Math.min(1, y / max) : 0})`;
        header.classList.toggle('is-scrolled', y > 12);
        const threshold = headerHeight + Math.min(120, window.innerHeight * .17);
        let next = null;
        let lastTop = -Infinity;
        for (const item of sections) {
          const top = item.target.getBoundingClientRect().top;
          if (top <= threshold && (top > lastTop + 2 || (Math.abs(top - lastTop) <= 2 && item.link.hash === preferred))) {
            next = item;
            lastTop = top;
          }
        }
        if (max > 0 && y >= max - 3 && sections.length) {
          const last = sections[sections.length - 1];
          const previous = sections[sections.length - 2];
          const sameRow = previous && Math.abs(last.target.getBoundingClientRect().top - previous.target.getBoundingClientRect().top) < 3;
          next = sameRow && preferred !== last.link.hash ? previous : last;
        }
        if (next !== active) {
          links.forEach(link => link.removeAttribute('aria-current'));
          if (next) next.link.setAttribute('aria-current', 'location');
          active = next;
        }
      }

      function requestUpdate() {
        if (!queued) {
          queued = true;
          requestAnimationFrame(update);
        }
      }
      links.forEach(link => link.addEventListener('click', () => {preferred = link.hash; requestUpdate();}));
      window.addEventListener('hashchange', () => {preferred = location.hash; requestUpdate();});
      window.addEventListener('scroll', requestUpdate, {passive:true});
      window.addEventListener('resize', measureHeader, {passive:true});
      window.addEventListener('load', measureHeader);
      if ('ResizeObserver' in window) new ResizeObserver(measureHeader).observe(header);
      measureHeader();


      // Smooth, interruptible navigation and conventional mouse-wheel scrolling.
      // Touch, keyboard scrolling and zoom remain native. Desktop wheel inputs are normalized.
      document.documentElement.classList.add('enhanced-scroll');
      let scrollFrame = 0;
      let scrollMode = '';
      let wheelTarget = 0;
      let wheelPosition = 0;
      let lastFrame = 0;
      let wheelDirection = 0;
      const wheelDamping = 180; // milliseconds; higher = longer, softer glide
      const wheelGain = 1.15;
      const clampY = y => Math.max(0, Math.min(y, document.documentElement.scrollHeight - window.innerHeight));
      const moveTo = y => window.scrollTo({top:y, behavior:'instant'});
      function stopScroll() {
        if (scrollFrame) cancelAnimationFrame(scrollFrame);
        scrollFrame = 0;
        scrollMode = '';
        wheelDirection = 0;
      }
      function navigateTo(target) {
        stopScroll();
        const start = window.scrollY;
        const end = target.id === 'top' ? 0 : clampY(start + target.getBoundingClientRect().top - headerHeight - 20);
        if (reducedMotion.matches || Math.abs(end - start) < 2) { moveTo(end); return; }
        const duration = Math.min(1400, Math.max(550, 430 + Math.sqrt(Math.abs(end - start)) * 15));
        const began = performance.now();
        scrollMode = 'anchor';
        function step(now) {
          const t = Math.min(1, (now - began) / duration);
          const eased = t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2;
          moveTo(start + (end - start) * eased);
          if (t < 1) scrollFrame = requestAnimationFrame(step);
          else stopScroll();
        }
        scrollFrame = requestAnimationFrame(step);
      }
      document.querySelectorAll(   'header a[href^="#"], .project-documentation-link[href^="#"]' ).forEach(link => {
        link.addEventListener('click', event => {
          if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          const target = document.getElementById(link.hash.slice(1));
          if (!target) return;
          event.preventDefault();
          preferred = link.hash;
          if (location.hash !== link.hash) history.pushState(null, '', link.hash);
          if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
          target.focus({preventScroll:true});
          navigateTo(target);
          requestUpdate();
        });
      });
      function wheelStep(now) {
        const dt = Math.min(40, Math.max(1, now - lastFrame));
        lastFrame = now;
        wheelTarget = clampY(wheelTarget);
        const remaining = wheelTarget - wheelPosition;
        if (Math.abs(remaining) <= 1) {moveTo(wheelTarget); stopScroll(); return;}
        wheelPosition += remaining * (1 - Math.exp(-dt / wheelDamping));
        moveTo(wheelPosition);
        scrollFrame = requestAnimationFrame(wheelStep);
      }
      window.addEventListener('wheel', event => {
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || reducedMotion.matches || !event.cancelable) {stopScroll(); return;}
        if (!matchMedia('(any-hover:hover) and (any-pointer:fine)').matches) {stopScroll(); return;}
        const unit = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? window.innerHeight : 1;
        const delta = event.deltaY * unit;
        if (!Number.isFinite(delta) || delta === 0) return;
        for (let el = event.target; el instanceof Element && el !== document.body && el !== document.documentElement; el = el.parentElement) {
          if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) {stopScroll(); return;}
        }
        if (scrollMode !== 'wheel') {stopScroll(); wheelTarget = wheelPosition = window.scrollY;}
        event.preventDefault();
        const direction = Math.sign(delta);
        // Discard residual momentum on reversal so the page responds immediately.
        if (wheelDirection && direction !== wheelDirection) wheelTarget = wheelPosition;
        wheelDirection = direction;
        const maxLead = Math.max(window.innerHeight * 1.5, Math.abs(delta) * wheelGain);
        const proposed = wheelTarget + delta * wheelGain;
        wheelTarget = clampY(Math.max(wheelPosition - maxLead, Math.min(wheelPosition + maxLead, proposed)));
        if (!scrollFrame) {scrollMode = 'wheel'; lastFrame = performance.now(); scrollFrame = requestAnimationFrame(wheelStep);}
      }, {passive:false});
      ['pointerdown','touchstart','keydown','popstate','resize'].forEach(type => window.addEventListener(type, stopScroll, {passive:true}));
      if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', stopScroll);
      else if (reducedMotion.addListener) reducedMotion.addListener(stopScroll);

      // Flow the two sides independently. Overlapping periods can sit alongside
      // each other; clearly earlier, non-overlapping periods remain below newer ones.
      const cvGrid = document.querySelector('.cv-grid');
      if (cvGrid) {
      const cvEntries = [...cvGrid.querySelectorAll('.cv-entry')];
      const cvDesktop = matchMedia('(min-width:761px)');
      function layoutCV() {
        if (!cvDesktop.matches) {
          cvGrid.classList.remove('is-flowing');
          cvGrid.style.removeProperty('height');
          return;
        }
        cvGrid.classList.add('is-flowing');
        const next = {education:0, experience:0};
        const placed = [];
        let bottom = 0;
        const heights = cvEntries.map(el => el.offsetHeight);
        cvEntries.forEach((el, i) => {
          const side = el.classList.contains('education') ? 'education' : 'experience';
          const start = Number(el.dataset.start);
          const end = el.dataset.end === 'present' ? Infinity : Number(el.dataset.end);
          let top = next[side];
          for (const prev of placed) {
            if (prev.side !== side && prev.start > end) top = Math.max(top, prev.top + 24);
          }
          // Separate nearby markers, without introducing full-width rows.
          for (const prev of [...placed].sort((a,b)=>a.top-b.top)) {
            if (Math.abs(top - prev.top) < 20) top = prev.top + 20;
          }
          el.style.setProperty('--cv-top', `${top}px`);
          placed.push({side,start,top});
          bottom = Math.max(bottom, top + heights[i]);
          next[side] = top + heights[i] + 24;
        });
        cvGrid.style.height = `${bottom + 14}px`;
      }
      layoutCV();
      window.addEventListener('resize', layoutCV, {passive:true});
      if (document.fonts) document.fonts.ready.then(layoutCV);
      if ('ResizeObserver' in window) {
        const cvObserver = new ResizeObserver(layoutCV);
        cvEntries.forEach(el => cvObserver.observe(el.querySelector('.cv-item')));
      }
      }

      // One-time, restrained reveal; content is always available without JavaScript.
      if ('IntersectionObserver' in window && !reducedMotion.matches) {
        const elements = [...document.querySelectorAll('.section-head, .about-copy, .theme, .statement, .cv-headings, .cv-entry, .closing > div')];
        const observer = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.remove('reveal-pending');
              entry.target.classList.add('reveal-visible');
              observer.unobserve(entry.target);
            }
          });
        }, {rootMargin:'0px 0px 90px 0px', threshold:0});
        elements.forEach(el => {
          if (el.getBoundingClientRect().top > window.innerHeight + 20) {
            if (el.classList.contains('theme')) {
              const index = [...el.parentElement.children].indexOf(el);
              el.style.setProperty('--reveal-delay', `${index * 65}ms`);
            }
            el.classList.add('reveal-pending');
            observer.observe(el);
          }
        });
        // Never leave keyboard-focused or directly linked content visually hidden.
        function revealNow(el) {
          if (!el) return;
          const pending = [...elements].filter(item => item.classList.contains('reveal-pending') && (item.contains(el) || el.contains(item)));
          pending.forEach(item => {item.classList.remove('reveal-pending'); observer.unobserve(item);});
        }
        document.addEventListener('focusin', event => revealNow(event.target));
        window.addEventListener('hashchange', () => revealNow(document.getElementById(location.hash.slice(1))));
        if (location.hash) revealNow(document.getElementById(location.hash.slice(1)));
        const disableMotion = event => {
          if (event.matches) {
            observer.disconnect();
            elements.forEach(el => el.classList.remove('reveal-pending', 'reveal-visible'));
          }
        };
        if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', disableMotion);
        else if (reducedMotion.addListener) reducedMotion.addListener(disableMotion);
      }
    })();
// Open external links in a new tab
document.querySelectorAll('a[href]').forEach(link => {
  if (
    ['http:', 'https:'].includes(link.protocol) &&
    link.origin !== window.location.origin
  ) {
    link.target = '_blank';
    link.relList.add('noopener', 'noreferrer');
  }
});
