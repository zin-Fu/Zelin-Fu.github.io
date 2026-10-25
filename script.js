function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
            const href = anchor.getAttribute('href');
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

function initNavToggle() {
    const toggle = document.querySelector('.nav-toggle');
    const links = document.querySelector('.top-nav-links');
    if (!toggle || !links) return;
    toggle.addEventListener('click', () => {
        links.classList.toggle('open');
        toggle.classList.toggle('open');
    });
}

function initSidebarFilm() {
    const toggle = document.querySelector('.film-toggle');
    if (!toggle) return;
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = () => {
        toggle.disabled = motionPreference.matches;
        if (motionPreference.matches) {
            toggle.title = 'Animation paused: reduced motion is enabled';
            toggle.setAttribute('aria-label', 'Decorative scene; reduced motion is enabled');
        } else {
            const paused = toggle.getAttribute('data-paused') === 'true';
            toggle.title = paused ? 'Play animation' : 'Pause animation';
            toggle.setAttribute('aria-label', paused ? 'Play decorative animation' : 'Pause decorative animation');
        }
    };
    toggle.addEventListener('click', () => {
        const paused = toggle.getAttribute('data-paused') !== 'true';
        toggle.setAttribute('data-paused', String(paused));
        updateMotionPreference();
    });
    motionPreference.addEventListener('change', updateMotionPreference);
    updateMotionPreference();
}

document.addEventListener('DOMContentLoaded', () => {
    initNavToggle();
    initSmoothScroll();
    initSidebarFilm();
});
