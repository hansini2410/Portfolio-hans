const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const navbar = document.querySelector('.navbar');
const resumeBtn = document.getElementById('resumeBtn');
const navLinks = [...document.querySelectorAll('.nav-link')];
const sectionNodes = [...document.querySelectorAll('section[id]')];

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const prefersReducedData = navigator.connection && navigator.connection.saveData;
const isLowPowerDevice = prefersReducedMotion || prefersReducedData || navigator.hardwareConcurrency <= 4;

function setMenuState(isOpen) {
    if (!hamburger || !navMenu) {
        return;
    }

    hamburger.classList.toggle('active', isOpen);
    navMenu.classList.toggle('active', isOpen);
    document.body.classList.toggle('menu-open', isOpen && window.innerWidth <= 768);
}

function smoothScrollToSection(event) {
    const href = event.currentTarget.getAttribute('href');

    if (!href || !href.startsWith('#')) {
        return;
    }

    const target = document.querySelector(href);
    if (!target) {
        return;
    }

    event.preventDefault();
    target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start'
    });
    setMenuState(false);
}

function updateNavigationState() {
    const scrollPosition = window.scrollY;
    let activeSectionId = '';

    if (navbar) {
        navbar.classList.toggle('scrolled', scrollPosition > 16);
    }

    sectionNodes.forEach((section) => {
        const triggerPoint = section.offsetTop - 220;
        if (scrollPosition >= triggerPoint) {
            activeSectionId = section.id;
        }
    });

    navLinks.forEach((link) => {
        const isActive = link.getAttribute('href') === `#${activeSectionId}`;
        link.classList.toggle('active', isActive);
        if (isActive) {
            link.setAttribute('aria-current', 'page');
        } else {
            link.removeAttribute('aria-current');
        }
    });
}

function createScrollToTopButton() {
    const scrollBtn = document.createElement('button');
    scrollBtn.id = 'scrollToTop';
    scrollBtn.type = 'button';
    scrollBtn.setAttribute('aria-label', 'Scroll to top');
    scrollBtn.innerHTML = '<i class="fas fa-arrow-up" aria-hidden="true"></i>';

    document.body.appendChild(scrollBtn);

    const toggleVisibility = () => {
        scrollBtn.classList.toggle('is-visible', window.scrollY > 320);
    };

    scrollBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
    });

    window.addEventListener('scroll', toggleVisibility, { passive: true });
    toggleVisibility();
}

function setupResumeDownload() {
    if (!resumeBtn) {
        return;
    }

    resumeBtn.addEventListener('click', async (event) => {
        event.preventDefault();

        const link = document.createElement('a');
        link.href = 'Hans_Resume.pdf';
        link.download = 'Hans_Resume.pdf';
        link.hidden = true;
        document.body.appendChild(link);

        try {
            const response = await fetch('Hans_Resume.pdf', { method: 'HEAD' });
            if (!response.ok) {
                throw new Error('Resume missing');
            }

            link.click();
        } catch (error) {
            alert('Resume not found. Please add Hans_Resume.pdf to the root folder and refresh.');
        } finally {
            link.remove();
        }
    });
}

function applyReveal(selector, options = {}) {
    const {
        stagger = 0,
        baseDelay = 0,
        direction = 'up'
    } = options;

    document.querySelectorAll(selector).forEach((element, index) => {
        element.classList.add('reveal');

        if (direction !== 'up') {
            element.dataset.reveal = direction;
        }

        const delay = baseDelay + (stagger * index);
        element.style.setProperty('--reveal-delay', `${delay}ms`);
    });
}

function initializeRevealStyles() {
    applyReveal('.hero-title, .hero-subtitle, .hero-description', { stagger: 90 });
    applyReveal('.hero-buttons .btn, .social-links .social-link', { stagger: 110, baseDelay: 180 });
    applyReveal('.hero-image', { baseDelay: 280, direction: 'right' });
    applyReveal('.section-title', { baseDelay: 50 });
    applyReveal('.about-card, .projects-coming-soon, .contact-card', { baseDelay: 80 });
    applyReveal('.education-item', { stagger: 120 });
    applyReveal('.skill-category', { stagger: 110 });
    applyReveal('.skill-card', { stagger: isLowPowerDevice ? 0 : 40 });
    applyReveal('.project-card', { stagger: 100 });
    applyReveal('.certification-item', { stagger: 110, direction: 'left' });
    applyReveal('.achievement-card', { stagger: isLowPowerDevice ? 0 : 70 });
    applyReveal('.language-card', { stagger: 100 });
    applyReveal('.footer-content > *', { stagger: 90 });
}

function setupRevealObserver() {
    const revealElements = document.querySelectorAll('.reveal');

    if (!('IntersectionObserver' in window) || prefersReducedMotion) {
        revealElements.forEach((element) => element.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) {
                return;
            }

            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        });
    }, {
        threshold: 0.12,
        rootMargin: isLowPowerDevice ? '0px 0px -40px 0px' : '0px 0px -70px 0px'
    });

    revealElements.forEach((element) => observer.observe(element));
}

function setupSkillBars() {
    const bars = document.querySelectorAll('.proficiency-fill');

    if (!bars.length) {
        return;
    }

    if (!('IntersectionObserver' in window) || prefersReducedMotion) {
        bars.forEach((bar) => bar.classList.add('is-animated'));
        return;
    }

    const barObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) {
                return;
            }

            entry.target.classList.add('is-animated');
            barObserver.unobserve(entry.target);
        });
    }, {
        threshold: 0.45
    });

    bars.forEach((bar) => barObserver.observe(bar));
}

function setupLazyLoading() {
    if (!('IntersectionObserver' in window)) {
        return;
    }

    const deferredImages = document.querySelectorAll('img[data-src]');
    if (!deferredImages.length) {
        return;
    }

    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) {
                return;
            }

            const image = entry.target;
            image.src = image.dataset.src;
            image.removeAttribute('data-src');
            observer.unobserve(image);
        });
    }, {
        rootMargin: '120px 0px'
    });

    deferredImages.forEach((image) => imageObserver.observe(image));
}

let scrollTicking = false;

function requestScrollUpdate() {
    if (scrollTicking) {
        return;
    }

    scrollTicking = true;
    window.requestAnimationFrame(() => {
        updateNavigationState();
        scrollTicking = false;
    });
}

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', smoothScrollToSection);
});

if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
        setMenuState(!hamburger.classList.contains('active'));
    });
}

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        setMenuState(false);
    }
});

window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        setMenuState(false);
    }
    updateNavigationState();
});

window.addEventListener('scroll', requestScrollUpdate, { passive: true });

window.addEventListener('load', () => {
    document.body.classList.add('is-loaded');
});

setupResumeDownload();
initializeRevealStyles();
setupRevealObserver();
setupSkillBars();
setupLazyLoading();
createScrollToTopButton();
updateNavigationState();
