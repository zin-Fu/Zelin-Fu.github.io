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
    let timer, last, visible = true, away = false;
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
        if (away || !visible || reduced.matches || document.hidden) return;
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
        if (away || !visible || reduced.matches || document.hidden) return;
        chick.dataset.action = name;
        duration = lengths[name];
        actions[name]();
        timer = setTimeout(() => {
            delete chick.dataset.action;
            schedule(2300 + Math.random() * 2700);
        }, duration);
    }
    function resume() {
        if (away) return;
        stop();
        schedule(850 + Math.random() * 550);
    }
    for (const target of [photo, chick]) {
        target.addEventListener('pointerenter', event => {
            if (away || event.relatedTarget === photo || chick.contains(event.relatedTarget)) return;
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
    return {
        pause() { away = true; stop(); },
        returnHome(affection) {
            away = false;
            if (affection) play('nuzzle');
            else resume();
        }
    };
}

// The resting portrait and the side view share one schedule. Only one is visible.
function initChickWalk(home, idle) {
    const bird = document.querySelector('.roaming-chick');
    if (!bird || !home || !idle) return;
    const photo = home.previousElementSibling;
    const nav = document.querySelector('.top-nav');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const rect = el => el.getBoundingClientRect();
    const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, hi));
    const lerp = (a, b, t) => a + (b - a) * t;
    const rand = (a, b) => lerp(a, b, Math.random());
    const ease = t => t * t * (3 - 2 * t);
    const pi = Math.PI;
    const width = () => document.documentElement.clientWidth;
    const part = name => bird.querySelector('.' + name);
    const turn = part('chick-turn'), body = part('chick-body'), face = part('roam-face');
    const shadow = part('step-shadow'), wings = [part('near-wing'), part('far-wing')];
    const legs = [part('foot-front'), part('foot-back')], spark = part('roam-spark');
    const transform = (node, pose) => node.setAttribute('transform', pose);
    const pivot = (x, y, angle, sx=1, sy=1) =>
        `translate(${x} ${y}) rotate(${angle}) scale(${sx} ${sy}) translate(${-x} ${-y})`;
    let trip, timer, frame, previous;

    function hat() {
        const r = rect(home);
        return { x: r.left + r.width / 2, y: r.top + 37 };
    }

    // Restrict the walk to unused space measured from rendered text, not the
    // full-width heading box. All coordinates are in viewport CSS pixels.
    function headingEnd(h) {
        const range = document.createRange();
        range.selectNodeContents(h);
        return range.getBoundingClientRect().right;
    }
    function rails() {
        const spots = [], bottom = rect(nav).bottom;
        function add(id, left, right, y, scale = 1) {
            const edge = 26 * scale;
            const a = Math.max(0, left) + edge, b = Math.min(width(), right) - edge;
            if (b - a < 42 || y > innerHeight - 16 || y < (id === 'logo' ? 0 : bottom) + 43 * scale) return;
            spots.push({id, a, b, y, scale});
        }
        for (const id of ['about', 'news']) {
            const h = document.querySelector('#' + id + ' h2');
            add(id, headingEnd(h) + 8, rect(h).right, rect(h).bottom - 2, .91);
        }
        const school = rect(document.querySelector('.education-card'));
        add('education', headingEnd(document.querySelector('#education h2')) + 8, school.right - 6, school.top + 1);
        const paper = document.querySelector('.publication:not([hidden])');
        if (paper) {
            const buttons = document.querySelectorAll('.publication-year-button');
            const right = Math.max(...Array.from(buttons, b => rect(b).right));
            add('papers', right + 6, rect(paper).right - 6, rect(paper).top + 1);
        }
        const film = rect(document.querySelector('.film-toggle svg'));
        const globe = rect(document.querySelector('.sidebar-visitors > div'));
        if (!globe.height || globe.bottom <= film.top - 30) {
            add('film', film.left + 4, film.right - 4, film.top + film.height * 5 / 94, .84);
        }
        const brand = rect(document.querySelector('.top-nav-brand'));
        const links = rect(document.querySelector('.top-nav-links'));
        const menu = rect(document.querySelector('.nav-toggle'));
        if (menu.width && links.height) return spots;
        if (brand.left >= 110) {
            add('logo', Math.max(5, brand.left - 165), brand.left - 5, bottom - 2, .84);
        } else {
            add('logo', brand.right + 5, (menu.width ? menu : links).left - 5, bottom - 2, .84);
        }
        return spots;
    }

    // The planted foot travels backwards at walking speed. Lift the other foot
    // on its way forward, and dip the body when weight transfers between legs.
    function draw(x, y, scale, dir, gait, flight, nod = 0, peek = 0, squash = 0) {
        const stride = gait === null ? 0 : Math.sin(gait);
        const lift = Math.abs(stride);
        const beat = Math.sin(performance.now() * .031);
        const wing = flight * (70 + 62 * beat);
        bird.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale})`;
        transform(turn, pivot(56, 104, 0, dir, 1));
        shadow.setAttribute('opacity', .16 * (1-flight));
        for (let i = 0; i < 2; i++) {
            const phase = gait === null ? 0 : gait + i * pi;
            const step = gait === null ? 0 : 10 * Math.cos(phase);
            const height = Math.max(0, -Math.sin(phase)) * 10;
            const joint = i ? 68 : 44;
            transform(legs[i], `translate(${step*.42} ${-height*.55}) ` +
                pivot(joint, 86, -step * 1.95 + flight * (i ? 63 : 48), 1, 1-height*.03));
        }
        const angle = 3*stride + 7*flight + 42*nod - 13*peek;
        const bounce = -4*lift - flight*beat*2 + 3*nod;
        transform(body, `translate(0 ${bounce}) ` + pivot(56, 88, angle, 1+squash*.09, 1-squash*.16));
        transform(wings[0], pivot(46, 60, -10 + wing + 12*stride, 1 + .45*flight, 1 + .18*flight));
        transform(wings[1], pivot(72, 61, -90 + wing*.68));
        transform(face, `translate(${2*peek} ${4*nod-3*peek})`);
        spark.setAttribute('opacity', Math.max(0, 2*peek - 1));
        trip.position = {x, y, scale, dir};
    }

    function updateRecall() {
        if (trip) {
            photo.setAttribute('role', 'button');
            photo.tabIndex = 0;
            photo.setAttribute('aria-label', 'Call the chick home');
            photo.title = 'Call the chick home';
        } else {
            for (const attr of ['role', 'tabindex', 'aria-label', 'title']) photo.removeAttribute(attr);
        }
    }
    function arm() {
        clearTimeout(timer);
        if (!trip && !document.hidden && !reduced.matches) timer = setTimeout(depart, rand(40000, 90000));
    }
    function settle(affection) {
        cancelAnimationFrame(frame);
        trip = null;
        delete bird.dataset.phase;
        delete bird.dataset.place;
        home.removeAttribute('data-away');
        updateRecall();
        idle.returnHome(affection);
        arm();
    }
    function depart() {
        if (trip || document.hidden || reduced.matches) return;
        const origin = hat();
        if (origin.y < rect(nav).bottom || origin.y > innerHeight + 12) return arm();
        const options = rails();
        if (!options.length) return arm();
        const fresh = options.filter(r => r.id !== previous);
        const pool = fresh.length ? fresh : options;
        const r = pool[Math.floor(rand(0,pool.length))];
        previous = r.id;
        const span = Math.min(rand(104, 178), r.b-r.a);
        const left = rand(r.a, r.b-span);
        const dir = left + span/2 > origin.x ? 1 : -1;
        const start = dir > 0 ? left : left + span;
        const now = performance.now();
        clearTimeout(timer);
        idle.pause();
        trip = {r, start, span, dir, phase:'ready', since:now, position:origin,
            length:rand(8000, 15000), peckFirst:Math.random() < .5};
        updateRecall();
        const pose = (name, keys) => home.querySelector('.chick-'+name).animate(keys, {duration:780, easing:'ease-in-out'});
        pose('face', {transform:['none','translateX(-6px)','translateX(6px)','translateX(5px)','none']});
        pose('head', {transform:['none','rotate(-4deg)','rotate(3deg)','scale(1.07,.8)','scaleY(1.07)']});
        for (const [side, sign] of [['left',1],['right',-1]]) {
            pose('wing-'+side, {transform:[0,0,0,12,88,20,103].map(a => 'rotate(' + sign*a + 'deg)')});
        }
        frame = requestAnimationFrame(tick);
    }
    // Round the corners of a route through the gutter and the space above a
    // heading. A detached SVG path lets the bird travel by distance, not by
    // the number of bends. Reverse this same path if called back in midair.
    function route(origin, end, spot) {
        const main = rect(document.querySelector('.main-content'));
        const side = rect(document.querySelector('.sidebar'));
        const stacked = main.top >= side.bottom - 1;
        const gutter = stacked ? width() - 22 : main.left + 2;
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const points = [[origin.x,origin.y]];
        const y0 = origin.y < 0 ? origin.y : Math.max(rect(nav).bottom + 33, origin.y - 34);
        if (spot.id === 'logo') {
            points.push([end.x, y0]);
        } else if (spot.id === 'film') {
            const x = side.right - 13;
            points.push([x, y0], [x, end.y - 42], [end.x, end.y - 16]);
        } else {
            const section = spot.id === 'papers' ? 'publications' : spot.id;
            const row = rect(document.querySelector('#' + section + ' h2'));
            const lane = Math.max(rect(nav).bottom+32, row.top - 4);
            if (Math.abs(lane - y0) > 60) points.push([gutter,y0], [gutter,lane]);
            else points.push([lerp(origin.x,end.x,.46),Math.min(lane,y0)]);
            points.push([end.x,lane]);
        }
        points.push([end.x,end.y]);
        const inset = (a,b) => {
            const t = Math.min(.47, 46 / Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])));
            return [lerp(a[0],b[0],t),lerp(a[1],b[1],t)].join(' ');
        };
        let d = 'M' + points[0].join(' ');
        for (let i=1; i<points.length-1; ++i) {
            const p = points[i];
            d += ' L'+inset(p,points[i-1])+' Q'+p.join(' ')+' '+inset(p,points[i+1]);
        }
        path.setAttribute('d',d+' L'+points[points.length-1].join(' '));
        return { path, length:path.getTotalLength(), origin, end };
    }
    function flightOrigin() {
        const p = hat();
        if (p.y < 0) return {x:width()-22,y:-10};
        return {x:p.x, y:Math.min(p.y,innerHeight+48)};
    }
    function fly(back, now) {
        const s = trip;
        if (back && s.phase === 'fly') {
            s.startAt = s.progress;
        } else {
            s.route = route(flightOrigin(), back ? s.position : {x:s.start,y:s.r.y}, s.r);
            s.startAt = back ? 1 : 0;
        }
        s.phase = back ? 'return' : 'fly';
        s.since = now;
        s.flightTime = clamp(600 + s.route.length*(back ? s.startAt : 1)*1.2, 750, 2290);
        s.facing = back ? -s.dir : s.dir;
        home.setAttribute('data-away','');
        bird.dataset.phase = s.phase;
        bird.dataset.place = s.r.id;
    }
    function recall() {
        if (!trip || trip.phase === 'return') return;
        if (trip.phase === 'ready') return settle(true);
        fly(true, performance.now());
    }
    function flyFrame(s, now) {
        const back = s.phase === 'return';
        const t = clamp((now-s.since)/s.flightTime,0,1);
        const p = s.progress = lerp(s.startAt, back ? 0 : 1, ease(t));
        const {path,length,origin,end} = s.route;
        const point = path.getPointAtLength(p*length);
        const look = path.getPointAtLength(clamp(p*length + (back ? -7 : 7), 0, length));
        if (Math.abs(look.x-point.x) > 2) s.facing = Math.sign(look.x-point.x);
        const target = back ? flightOrigin() : {x:s.start,y:s.r.y};
        const last = back ? origin : end;
        const x = point.x + (target.x - last.x)*ease(t);
        const y = point.y + (target.y - last.y)*ease(t) + Math.sin(6*pi*p)*Math.sin(pi*p)*2;
        const scale = lerp(1.12, s.r.scale,p) - .18*Math.sin(pi*p);
        draw(x,y,scale,s.facing,null,.46+.54*Math.sin(t*pi));
        if (t < 1) return;
        if (back) return settle(true);
        s.phase = 'walk';
        bird.dataset.phase = 'walk';
        s.since = now;
    }
    function walkFrame(s, now) {
        const clock = (now - s.since)/s.length;
        if (clock >= 1) return fly(true, now);
        const out = clock < .5;
        const cycle = (clock % .5)*2;
        const p = clamp((cycle-.06)/.59, 0, 1);
        const walk = p > 0 && p < 1;
        const stepCount = Math.max(3, Math.round(s.span/(18*s.r.scale)));
        const gait = walk ? p*stepCount*2*pi : null;
        const x = s.start + s.span*s.dir*(out ? p : 1-p);
        const pause = clamp((cycle-.65)/.35, 0, 1);
        const peck = out === s.peckFirst;
        const nod = peck ? Math.pow(Math.sin(2*pi*pause), 4) : 0;
        const peek = peck ? 0 : Math.sin(pi*pause);
        const settle = cycle < .06 ? Math.sin(pi*cycle/.06) : 0;
        draw(x, s.r.y, s.r.scale, out ? s.dir : -s.dir, gait, 0, nod, peek, settle);
    }
    function tick(now) {
        const s = trip;
        if (!s) return;
        if (s.phase === 'ready' && now-s.since >= 780) {
            fly(false, now);
        }
        if (s.phase === 'walk') walkFrame(s,now);
        else if (s.phase !== 'ready') flyFrame(s,now);
        if (trip) frame = requestAnimationFrame(tick);
    }
    function adjust() {
        const s = trip;
        if (!s || s.phase === 'return') return;
        const r = rails().find(spot => spot.id === s.r.id);
        if (!r || Math.abs(r.y-s.r.y) > 36 || Math.abs(r.a-s.r.a) > 20 || s.span > r.b-r.a) return recall();
        s.start = s.dir > 0 ? clamp(s.start,r.a,r.b-s.span) : clamp(s.start,r.a+s.span,r.b);
        s.r = r;
    }
    photo.addEventListener('click', recall);
    photo.addEventListener('keydown', event => {
        if (trip && ['Enter',' '].includes(event.key)) {
            event.preventDefault();
            recall();
        }
    });
    window.addEventListener('scroll', adjust, {passive:true});
    window.addEventListener('resize', adjust);
    if ('ResizeObserver' in window) {
        const resize = new ResizeObserver(adjust);
        document.querySelectorAll('.sidebar,.main-content,.top-nav').forEach(el => resize.observe(el));
    }
    document.querySelectorAll('.publication-year-button,.nav-toggle').forEach(el =>
        el.addEventListener('click', () => requestAnimationFrame(adjust)));
    document.addEventListener('visibilitychange', () => settle(false));
    reduced.addEventListener('change', () => settle(false));
    arm();
}

document.addEventListener('DOMContentLoaded', () => {
    const chick = document.querySelector('.hat-chick');
    initChickWalk(chick, initHatChick(chick));
    initNavToggle();
    initSmoothScroll();
    initSidebarFilm();
    initPublicationYearFilter();
});
