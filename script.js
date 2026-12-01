document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Balloon Spawner (floating up)
    const BALLOON_COLORS = ['#FF9EAA', '#89CFF0', '#FFD54F', '#81C784', '#BA68C8', '#FF8A65', '#4DD0E1', '#FFD180'];

    function spawnBalloon() {
        // Skip when tab is hidden, and keep the number of balloons low (especially on phones)
        if (document.hidden) return;
        const maxBalloons = window.innerWidth < 768 ? 5 : 10;
        if (document.getElementsByClassName('balloon-anim').length >= maxBalloons) return;

        const balloon = document.createElement('div');
        balloon.classList.add('balloon-anim');
        balloon.setAttribute('aria-hidden', 'true');

        const size = Math.floor(Math.random() * 30) + 40; // 40-70px
        balloon.style.background = BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)];
        balloon.style.width = size + 'px';
        balloon.style.height = (size * 1.2) + 'px';
        balloon.style.left = Math.floor(Math.random() * 96) + '%';
        balloon.style.bottom = '-100px';

        document.body.appendChild(balloon);

        // Remove exactly when the CSS animation is over (no abrupt disappearing)
        balloon.addEventListener('animationend', () => balloon.remove());
    }

    if (!prefersReducedMotion) {
        setInterval(spawnBalloon, 1200);
    }

    // 2. Scroll To Top Button
    const scrollToTopBtn = document.getElementById('scrollToTopBtn');

    if (scrollToTopBtn) {
        const toggleScrollBtn = () => {
            scrollToTopBtn.classList.toggle('visible', window.scrollY > 300);
        };
        window.addEventListener('scroll', toggleScrollBtn, { passive: true });
        toggleScrollBtn();

        scrollToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

    // 3. Calculator
    const packageSelect = document.getElementById('package-select');
    const extraKidsInput = document.getElementById('extra-kids');
    const addons = document.querySelectorAll('.calc-addon');
    const totalDisplay = document.getElementById('calc-total');
    const EXTRA_KID_PRICE = 10;
    let shownTotal = totalDisplay ? parseInt(totalDisplay.textContent, 10) || 0 : 0;
    let animationFrame = null;

    function animateValue(from, to, duration) {
        if (animationFrame) cancelAnimationFrame(animationFrame);
        if (prefersReducedMotion) {
            totalDisplay.textContent = to;
            shownTotal = to;
            return;
        }
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            shownTotal = Math.round(from + (to - from) * progress);
            totalDisplay.textContent = shownTotal;
            if (progress < 1) animationFrame = requestAnimationFrame(step);
        };
        animationFrame = requestAnimationFrame(step);
    }

    function calculateTotal() {
        if (!totalDisplay) return;
        let total = 0;

        if (packageSelect) total += parseInt(packageSelect.value, 10) || 0;

        if (extraKidsInput) {
            const max = parseInt(extraKidsInput.max, 10) || 10;
            const kids = Math.min(max, Math.max(0, parseInt(extraKidsInput.value, 10) || 0));
            total += kids * EXTRA_KID_PRICE;
        }

        addons.forEach((addon) => {
            if (addon.checked) total += parseInt(addon.value, 10) || 0;
        });

        animateValue(shownTotal, total, 400);
    }

    if (packageSelect) packageSelect.addEventListener('change', calculateTotal);
    if (extraKidsInput) {
        extraKidsInput.addEventListener('input', calculateTotal);
        // Keep the field inside its allowed range once the user leaves it
        extraKidsInput.addEventListener('change', () => {
            const max = parseInt(extraKidsInput.max, 10) || 10;
            const kids = Math.min(max, Math.max(0, parseInt(extraKidsInput.value, 10) || 0));
            extraKidsInput.value = kids;
            calculateTotal();
        });
    }
    addons.forEach((addon) => addon.addEventListener('change', calculateTotal));

    // 4. Cookie Consent
    const cookieBanner = document.getElementById('cookieBanner');
    const acceptBtn = document.getElementById('acceptCookies');

    if (cookieBanner) {
        let accepted = false;
        try { accepted = localStorage.getItem('cookiesAccepted') === 'true'; } catch (e) { /* storage blocked */ }

        if (!accepted) {
            setTimeout(() => cookieBanner.classList.add('show'), 1000);
        }

        if (acceptBtn) {
            acceptBtn.addEventListener('click', () => {
                try { localStorage.setItem('cookiesAccepted', 'true'); } catch (e) { /* storage blocked */ }
                cookieBanner.classList.remove('show');
            });
        }
    }

    // 5. Scroll Reveal
    const revealElements = document.querySelectorAll('h2, .package-card, .service-item, .testimonial-card, .hero-content, .about-content, .rule-list');

    if ('IntersectionObserver' in window && !prefersReducedMotion) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, { root: null, threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

        revealElements.forEach((el) => {
            el.classList.add('reveal');
            revealObserver.observe(el);
        });
    }

    // 6. Lightbox (click to enlarge)
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const closeBtn = document.querySelector('.lightbox-close');

    if (lightbox && lightboxImg) {
        const closeLightbox = () => {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
        };

        document.querySelectorAll('.gallery-item-scroll img, .gallery-item img').forEach((img) => {
            img.style.cursor = 'zoom-in';
            img.addEventListener('click', () => {
                lightbox.classList.add('active');
                lightboxImg.src = img.currentSrc || img.src;
                lightboxImg.alt = img.alt;
                lightboxCaption.textContent = img.alt;
                document.body.style.overflow = 'hidden';
                if (closeBtn) closeBtn.focus();
            });
        });

        if (closeBtn) closeBtn.addEventListener('click', closeLightbox);

        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && lightbox.classList.contains('active')) closeLightbox();
        });
    }
});
