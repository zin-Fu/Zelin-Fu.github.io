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

function initPublicationYearFilter() {
    const section = document.querySelector('#publications');
    if (!section) return;
    const buttons = section.querySelectorAll('.publication-year-button');
    const publications = section.querySelectorAll('.publication[data-year]');
    if (!buttons.length || !publications.length) return;

    const selectYear = (year) => {
        buttons.forEach((button) => {
            button.setAttribute('aria-pressed', String(button.dataset.year === year));
        });
        publications.forEach((publication) => {
            publication.hidden = publication.dataset.year !== year;
        });
    };

    buttons.forEach((button) => {
        button.addEventListener('click', () => selectYear(button.dataset.year));
    });
    const selected = section.querySelector('.publication-year-button[aria-pressed="true"]') || buttons[0];
    selectYear(selected.dataset.year);
}

document.addEventListener('DOMContentLoaded', () => {
    initNavToggle();
    initSmoothScroll();
    initSidebarFilm();
    initPublicationYearFilter();
});
