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

function initHatChick(chick) {
    if (!chick || !chick.animate) return;
    const photo = chick.previousElementSibling;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let timer, last, visible = true;
    const pending = [];

    // The wings stay planted on the brim while the head moves independently.
    function move(part, frames, property = 'transform') {
        const keys = frames.map(([offset, value]) => ({
            offset, [property]: value, easing: 'ease-in-out'
        }));
        const target = chick.querySelector('.chick-' + part);
        target.animate(keys, duration);
    }
    function closeEyes(from, to) {
        move('eyes', [[0, 1], [from - .04, 1], [from, 0], [to, 0], [to + .04, 1], [1, 1]], 'opacity');
        move('lids', [[0, 0], [from - .02, 0], [from, 1], [to, 1], [to + .02, 0], [1, 0]], 'opacity');
    }
    const actions = {
        blink() {
            move('eyes', [[0,'none'], [.13,'scaleY(.09)'], [.28,'none'], [.56,'none'], [.69,'scaleY(.09)'], [.84,'none'], [1,'none']]);
            move('head', [[0,'none'], [.16,'scaleY(.96)'], [.4,'none'], [.7,'scaleY(.97)'], [1,'none']]);
        },
        tilt() {
            move('head', [[0,'none'], [.24,'rotate(-7deg)'], [.34,'rotate(-5deg)'], [.73,'rotate(-5deg)'], [1,'none']]);
            move('face', [[0,'none'], [.26,'translateX(-3px) rotate(-21deg)'], [.7,'translateX(-3px) rotate(-21deg)'], [1,'none']]);
            move('notice', [[0,'scale(0)'], [.16,'scale(0)'], [.28,'scale(1.12)'], [.42,'scale(1)'], [.68,'scale(1)'], [.8,'scale(0)'], [1,'scale(0)']]);
            move('notice', [[0,0], [.19,0], [.24,1], [.66,1], [.79,0], [1,0]], 'opacity');
        },
        flutter() {
            for (const [side, sign] of [['left', 1], ['right', -1]]) {
                const beats = [[0,0], [.14,-12], [.3,88], [.46,8], [.61,78], [.77,2], [.89,12], [1,0]];
                move('wing-' + side, beats.map(([t, angle]) => [
                    t, 'rotate(' + sign * angle + 'deg) scaleY(' + (1 + Math.max(0, angle) / 205) + ')'
                ]));
            }
            move('head', [[0,'none'], [.14,'scaleY(.91)'], [.32,'scaleY(1.09)'], [.46,'scaleY(.97)'], [.62,'scaleY(1.06)'], [.78,'scaleY(.96)'], [1,'none']]);
            move('face', [[0,'none'], [.32,'translateY(-3px) rotate(-8deg)'], [.63,'translateY(-3px) rotate(-8deg)'], [1,'none']]);
        },
        doze() {
            closeEyes(.17, .84);
            move('head', [[0,'none'], [.27,'scale(1.04,.81)'], [.45,'scale(1.02,.87)'], [.68,'scale(1.05,.79)'], [.78,'scale(1.04,.81)'], [.91,'scaleY(1.055)'], [1,'none']]);
            move('face', [[0,'none'], [.27,'translateY(5px) rotate(-6deg)'], [.78,'translateY(5px) rotate(-6deg)'], [.92,'translateY(-2px)'], [1,'none']]);
        },
        nuzzle() {
            closeEyes(.16, .78);
            move('head', [[0,'none'], [.24,'rotate(6deg) scaleY(.92)'], [.46,'rotate(-6deg) scaleY(.91)'], [.68,'rotate(5deg) scaleY(.93)'], [1,'none']]);
            move('cheeks', [[0,'#ffa98a'], [.3,'#ff856e'], [.68,'#ff856e'], [1,'#ffa98a']], 'fill');
            move('heart', [[0,'scale(0)'], [.22,'scale(0)'], [.39,'scale(1.13)'], [.53,'translateY(-3px) scale(.97)'], [.91,'translate(4px,-16px) scale(.74)'], [1,'scale(0)']]);
            move('heart', [[0,0], [.22,0], [.34,1], [.65,1], [.9,0], [1,0]], 'opacity');
        },
        look() {
            move('head', [[0,'none'], [.19,'rotate(-2deg) scaleY(1.12)'], [.3,'rotate(-2deg) scaleY(1.08)'], [.72,'rotate(-2deg) scaleY(1.08)'], [1,'none']]);
            move('face', [[0,'none'], [.2,'translateY(-4px) rotate(-10deg)'], [.71,'translateY(-4px) rotate(-10deg)'], [1,'none']]);
            move('eyes', [[0,'none'], [.45,'none'], [.51,'scaleY(.1)'], [.58,'none'], [1,'none']]);
        }
    };
    const lengths = { blink: 710, tilt: 1550, flutter: 1120, doze: 3050, nuzzle: 1890, look: 1490 };
    let duration;
    function stop() {
        clearTimeout(timer);
        chick.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
        delete chick.dataset.action;
    }
    function schedule(delay) {
        if (!visible || reduced.matches || document.hidden) return;
        timer = setTimeout(() => {
            // Give every gesture a turn before the next random draw.
            if (!pending.length) pending.push('blink', 'tilt', 'flutter', 'doze', 'nuzzle');
            const pool = pending.filter(name => name !== last);
            const name = pool[Math.floor(Math.random() * pool.length)];
            pending.splice(pending.indexOf(name), 1);
            last = name;
            play(name);
        }, delay);
    }
    function play(name) {
        stop();
        if (!visible || reduced.matches || document.hidden) return;
        chick.dataset.action = name;
        duration = lengths[name];
        actions[name]();
        timer = setTimeout(() => {
            delete chick.dataset.action;
            schedule(2300 + Math.random() * 2700);
        }, duration);
    }
    function resume() {
        stop();
        schedule(850 + Math.random() * 550);
    }
    for (const target of [photo, chick]) {
        target.addEventListener('pointerenter', event => {
            if (event.relatedTarget === photo || chick.contains(event.relatedTarget)) return;
            if (chick.dataset.action !== 'look') play('look');
        });
    }
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            visible = entries[entries.length - 1].isIntersecting;
            resume();
        });
        observer.observe(chick);
    } else resume();
    document.addEventListener('visibilitychange', resume);
    reduced.addEventListener('change', resume);
    return play;
}

document.addEventListener('DOMContentLoaded', () => {
    initHatChick(document.querySelector('.hat-chick'));
    initNavToggle();
    initSmoothScroll();
    initSidebarFilm();
    initPublicationYearFilter();
});
