/* ============================================================
   script.js — Full portfolio JavaScript
   All JS from index.html extracted here (unchanged)
   ============================================================ */

// Disable browser auto-scroll restoration so the page ALWAYS opens at Home (top)
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

if (window.location.hash === '#activities') {
    try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) {}
}

window.addEventListener('DOMContentLoaded', () => {
    if (!window.location.hash || window.location.hash === '#activities') {
        window.scrollTo(0, 0);
    }
});

window.addEventListener('load', () => {
    if (!window.location.hash || window.location.hash === '#activities') {
        window.scrollTo(0, 0);
    }
});

/* ── Typing animation (Hero) ── */
const roles = ['Welcome to My Portfolio', 'Welcome to My Digital Space', 'Turning Ideas into Digital Reality', 'Crafting Beautiful Web Experiences', 'Where Creativity Meets Code'];
let ri = 0, ci = 0, del = false;
const tel = document.getElementById('typedText');
function type() {
    const cur = roles[ri];
    if (!del) {
        tel.textContent = cur.slice(0, ci + 1); ci++;
        if (ci === cur.length) { del = true; setTimeout(type, 1800); return; }
    } else {
        tel.textContent = cur.slice(0, ci - 1); ci--;
        if (ci === 0) { del = false; ri = (ri + 1) % roles.length; }
    }
    setTimeout(type, del ? 55 : 95);
}
setTimeout(type, 700);

/* ── Navbar scroll + active link ──
   Throttled to one pass per animation frame. The DOM queries are cached, so a
   scroll no longer re-queries every section and nav link on every event. */
const nb = document.getElementById('navbar');
(function () {
    const scrollTopBtn = document.getElementById('scrollTop');
    let sections = [];
    let navAnchors = [];
    let lastActive = null;
    let ticking = false;

    function refreshNodes() {
        sections = Array.from(document.querySelectorAll('section[id]'));
        navAnchors = Array.from(document.querySelectorAll('.nav-links a'));
    }

    function update() {
        ticking = false;
        const y = window.scrollY;
        nb.classList.toggle('scrolled', y > 40);
        if (scrollTopBtn) scrollTopBtn.classList.toggle('show', y > 400);

        if (window.navTravelLock) return;
        if (!sections.length) refreshNodes();

        // determine active section based on scroll position
        const mid = window.innerHeight / 2;
        let activeId = '';
        if (y < 80) {
            activeId = 'hero';
        } else if (window.innerHeight + y >= document.documentElement.scrollHeight - 50) {
            activeId = 'contact';
        } else {
            for (let i = sections.length - 1; i >= 0; i--) {
                if (sections[i].getBoundingClientRect().top <= mid) {
                    activeId = sections[i].id;
                    break;
                }
            }
        }
        // Experiences shares the combined "Leadership & Experience" nav link
        const mappedId = activeId === 'Experince' ? 'activities' : activeId;
        if (mappedId === lastActive) return;          // nothing changed — skip DOM writes
        lastActive = mappedId;
        for (const lk of navAnchors) {
            lk.classList.toggle('active', lk.getAttribute('href') === '#' + mappedId);
        }
    }

    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
    }

    refreshNodes();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => { refreshNodes(); onScroll(); }, { passive: true });
    update();
})();

/* ── Reveal on scroll ──
   One-way: once an element has been revealed it stays visible. Hiding it again
   on exit made tall blocks (skills, timeline, activities) blank out while they
   were still filling the screen, which left empty gaps mid-scroll. */
(function () {
    'use strict';
    var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    if (!revealEls.length) return;

    function show(el) {
        el.classList.remove('exit-up');
        el.classList.add('visible');
    }

    /* Anything already at or above the fold is shown right away, so the page is
       never blank if the observer is slow, unsupported or throttled. */
    function showInView() {
        var vh = window.innerHeight || document.documentElement.clientHeight;
        revealEls.forEach(function (el) {
            if (el.classList.contains('visible')) return;
            var r = el.getBoundingClientRect();
            if (r.top < vh * 0.92 && r.bottom > 0) show(el);
        });
    }

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduce.matches || !('IntersectionObserver' in window)) {
        revealEls.forEach(show);
    } else {
        var obs = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                show(entry.target);
                obs.unobserve(entry.target);   // one-way — never hide it again
            });
        }, { threshold: 0, rootMargin: '0px 0px 40px 0px' });
        revealEls.forEach(function (el) { obs.observe(el); });

        window.addEventListener('load', showInView);
        window.addEventListener('resize', showInView, { passive: true });
        window.addEventListener('orientationchange', showInView);
        showInView();

        /* Failsafe: nothing may stay invisible forever. */
        setTimeout(showInView, 1200);
    }

    document.querySelectorAll('#hero .reveal').forEach(function (el, i) {
        setTimeout(function () { show(el); }, 80 + i * 110);
    });
})();

/* ── Hamburger menu ── */
const hb = document.getElementById('hamburger'), nl = document.getElementById('navLinks');
hb.addEventListener('click', () => { hb.classList.toggle('open'); nl.classList.toggle('open'); });
nl.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { hb.classList.remove('open'); nl.classList.remove('open'); }));
document.getElementById('scrollTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ── Contact form validation ── */
const form = document.getElementById('contactForm');
function se(fid, eid, msg) { document.getElementById(fid).style.borderColor = 'var(--a3)'; document.getElementById(eid).textContent = msg; }
function ce(fid, eid) { document.getElementById(fid).style.borderColor = ''; document.getElementById(eid).textContent = ''; }
form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    const n = document.getElementById('fname').value.trim(),
        em = document.getElementById('femail').value.trim(),
        m = document.getElementById('fmsg').value.trim(),
        s = document.getElementById('formSuccess');
    ce('fname', 'nameError'); ce('femail', 'emailError'); ce('fmsg', 'messageError');
    s.classList.remove('show');
    if (!n || n.length < 2) { se('fname', 'nameError', 'Please enter your name.'); ok = false; }
    if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { se('femail', 'emailError', 'Please enter a valid email.'); ok = false; }
    if (!m || m.length < 10) { se('fmsg', 'messageError', 'Message too short (min 10 chars).'); ok = false; }
    if (ok) { s.classList.add('show'); form.reset(); setTimeout(() => s.classList.remove('show'), 5000); }
});
['fname', 'femail', 'fmsg'].forEach((id, i) => {
    const errs = ['nameError', 'emailError', 'messageError'];
    document.getElementById(id).addEventListener('input', () => ce(id, errs[i]));
});

/* ── Theme toggle ── */
const themeToggle = document.getElementById('themeToggle');
const body = document.body;
if (document.documentElement.classList.contains('light-mode-pre')) {
    body.classList.add('light-mode');
    document.documentElement.classList.remove('light-mode-pre');
}
const savedTheme = localStorage.getItem('portfolioTheme');
if (savedTheme === 'light') body.classList.add('light-mode');
function updateToggleIcon() {
    const isLight = body.classList.contains('light-mode');
    themeToggle.textContent = isLight ? '☀️' : '🌙';
    themeToggle.title = isLight ? 'Switch to dark mode' : 'Switch to light mode';
}
updateToggleIcon();
themeToggle.addEventListener('click', () => {
    body.classList.toggle('light-mode');
    const isLight = body.classList.contains('light-mode');
    themeToggle.textContent = isLight ? '☀️' : '🌙';
    themeToggle.title = isLight ? 'Switch to dark mode' : 'Switch to light mode';
    localStorage.setItem('portfolioTheme', isLight ? 'light' : 'dark');
});

/* ── Achievement sticky slides ── */
const achSlides = document.querySelectorAll('.ach-slide');
achSlides.forEach((slide, i) => {
    const baseTop = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 68;
    slide.style.top = (baseTop + 20 + i * 12) + 'px';
});

/* ── Projects show more ── */
function toggleProjRow2() {
    var wrap = document.getElementById('projRow2Wrap');
    var btn = document.getElementById('projShowMoreTxt');
    var arrow = document.getElementById('projShowMoreArrow');
    var visible = wrap.style.display !== 'none';
    wrap.style.display = visible ? 'none' : 'block';
    btn.textContent = visible ? 'Show More Projects' : 'Show Less';
    arrow.style.transform = visible ? 'rotate(0deg)' : 'rotate(180deg)';
}
window.toggleProjRow2 = toggleProjRow2;

function adjustSliderSpeed() {
    const vw = window.innerWidth;
    const speed = vw < 600 ? '20s' : vw < 900 ? '25s' : '30s';
    document.querySelectorAll('.proj-track').forEach(t => { t.style.animationDuration = speed; });
}
adjustSliderSpeed();
window.addEventListener('resize', adjustSliderSpeed);

/* ── Skills timeline (expandable stages) ── */
const sktItems = document.querySelectorAll('.skt-item');
sktItems.forEach(item => {
    const head = item.querySelector('.skt-head');
    if (!head) return;
    head.addEventListener('click', () => {
        const wasOpen = item.classList.contains('open');
        sktItems.forEach(i => {
            i.classList.remove('open');
            const h = i.querySelector('.skt-head');
            if (h) h.setAttribute('aria-expanded', 'false');
        });
        if (!wasOpen) {
            item.classList.add('open');
            head.setAttribute('aria-expanded', 'true');
        }
    });
});

/* ── About read more ── */
function toggleReadMore() {
    const extra = document.getElementById('aboutExtra');
    const btn = document.getElementById('readMoreBtn');
    if (!extra || !btn) return;
    const isOpen = extra.classList.contains('expanded');
    extra.classList.toggle('expanded', !isOpen);
    btn.classList.toggle('open', !isOpen);
    btn.innerHTML = (isOpen ? 'Read More' : 'Read Less') + ' <i class="rm-arrow">' + (isOpen ? '↓' : '↑') + '</i>';
}
window.toggleReadMore = toggleReadMore;

/* ── About info card typing ── */
const aicRoles = ['Front-End Web Developer', 'AI Agent Developer', 'Graphics Designer', 'Affiliate Marketer', 'Digital Marketer'];
let aicRi = 0, aicCi = 0, aicDel = false;
const aicEl = document.getElementById('aicTyped');
function aicType() {
    if (!aicEl) return;
    const cur = aicRoles[aicRi];
    if (!aicDel) {
        aicEl.textContent = cur.slice(0, aicCi + 1); aicCi++;
        if (aicCi === cur.length) { aicDel = true; setTimeout(aicType, 2000); return; }
    } else {
        aicEl.textContent = cur.slice(0, aicCi - 1); aicCi--;
        if (aicCi === 0) { aicDel = false; aicRi = (aicRi + 1) % aicRoles.length; }
    }
    setTimeout(aicType, aicDel ? 55 : 100);
}
setTimeout(aicType, 1200);

/* ── Live clock (Dhaka) ── */
function updateClock() {
    const now = new Date();
    const dhaka = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Dhaka' }));
    const h = String(dhaka.getHours()).padStart(2, '0');
    const m = String(dhaka.getMinutes()).padStart(2, '0');
    const s = String(dhaka.getSeconds()).padStart(2, '0');
    const te = document.getElementById('clock-time');
    if (te) te.textContent = h + ':' + m + ':' + s;
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const de = document.getElementById('clock-date');
    if (de) de.textContent = days[dhaka.getDay()] + ', ' + dhaka.getDate() + ' ' + months[dhaka.getMonth()] + ' ' + dhaka.getFullYear();
}
updateClock();
setInterval(updateClock, 1000);

/* ── Privacy overlay ── */
const privOverlay = document.getElementById('privacy-overlay'),
    privClose = document.getElementById('privacyClose'),
    privLink = document.getElementById('privacyLink'),
    privNavItems = document.querySelectorAll('.priv-nav-item'),
    privContent = document.getElementById('privContent');
function openPrivacy(e) {
    if (e) e.preventDefault();
    privOverlay.style.display = 'flex';
    requestAnimationFrame(() => requestAnimationFrame(() => privOverlay.classList.add('visible')));
    document.body.style.overflow = 'hidden';
}
function closePrivacy() {
    privOverlay.classList.remove('visible');
    setTimeout(() => { privOverlay.style.display = 'none'; document.body.style.overflow = ''; }, 300);
}
// Privacy now opens as separate page
// if (privLink) privLink.addEventListener('click', openPrivacy);
if (privClose) privClose.addEventListener('click', closePrivacy);
if (privOverlay) privOverlay.addEventListener('click', e => { if (e.target === privOverlay) closePrivacy(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && privOverlay && privOverlay.classList.contains('visible')) closePrivacy(); });
privNavItems.forEach(item => {
    item.addEventListener('click', () => {
        privNavItems.forEach(n => n.classList.remove('active'));
        item.classList.add('active');
        const t = document.getElementById(item.dataset.target);
        if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
});
if (privContent) {
    const ppSecs = document.querySelectorAll('.pp-sec');
    const sObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                privNavItems.forEach(n => n.classList.remove('active'));
                const a = document.querySelector('.priv-nav-item[data-target="' + e.target.id + '"]');
                if (a) a.classList.add('active');
            }
        });
    }, { root: privContent, threshold: 0.3, rootMargin: '-5% 0px -60% 0px' });
    ppSecs.forEach(s => sObs.observe(s));
}

/* ── Terms overlay ── */
const termsOverlay = document.getElementById('terms-overlay'),
    termsClose = document.getElementById('termsClose'),
    termsLink = document.getElementById('termsLink'),
    termsNavItems = document.querySelectorAll('.terms-nav-item'),
    termsContent = document.getElementById('termsContent');
function openTerms(e) {
    if (e) e.preventDefault();
    termsOverlay.style.display = 'flex';
    requestAnimationFrame(() => requestAnimationFrame(() => termsOverlay.classList.add('visible')));
    document.body.style.overflow = 'hidden';
}
function closeTerms() {
    termsOverlay.classList.remove('visible');
    setTimeout(() => { termsOverlay.style.display = 'none'; document.body.style.overflow = ''; }, 300);
}
// Terms now opens as separate page
// if (termsLink) termsLink.addEventListener('click', openTerms);
if (termsClose) termsClose.addEventListener('click', closeTerms);
if (termsOverlay) termsOverlay.addEventListener('click', e => { if (e.target === termsOverlay) closeTerms(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && termsOverlay && termsOverlay.classList.contains('visible')) closeTerms(); });
termsNavItems.forEach(item => {
    item.addEventListener('click', () => {
        termsNavItems.forEach(n => n.classList.remove('active'));
        item.classList.add('active');
        const t = document.getElementById(item.dataset.target);
        if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
});
if (termsContent) {
    const tsSecs = document.querySelectorAll('.ts-sec');
    const tsObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                termsNavItems.forEach(n => n.classList.remove('active'));
                const a = document.querySelector('.terms-nav-item[data-target="' + e.target.id + '"]');
                if (a) a.classList.add('active');
            }
        });
    }, { root: termsContent, threshold: 0.3, rootMargin: '-5% 0px -60% 0px' });
    tsSecs.forEach(s => tsObs.observe(s));
}

/* ── CV Modal ── */
var cvModal = document.getElementById('cv-modal'),
    cvModalBox = document.getElementById('cv-modal-box');
function openCvModal() {
    cvModal.style.display = 'flex';
    requestAnimationFrame(function () {
        requestAnimationFrame(function () {
            cvModal.style.opacity = '1';
            cvModalBox.style.transform = 'scale(1) translateY(0)';
            cvModalBox.style.opacity = '1';
        });
    });
    document.body.style.overflow = 'hidden';
}
function closeCvModal() {
    cvModal.style.opacity = '0';
    cvModalBox.style.transform = 'scale(.92) translateY(16px)';
    setTimeout(function () { cvModal.style.display = 'none'; document.body.style.overflow = ''; }, 250);
}
function confirmCvDownload() {
    var link = document.createElement('a');
    link.href = 'Nafisa_Tabassum_Nusrat_CV.pdf';
    link.download = 'Nafisa_Tabassum_Nusrat_CV.pdf';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    closeCvModal();
}
window.openCvModal = openCvModal;
window.closeCvModal = closeCvModal;
window.confirmCvDownload = confirmCvDownload;
cvModal.addEventListener('click', function (e) { if (e.target === cvModal) closeCvModal(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cvModal.style.display === 'flex') closeCvModal(); });

/* ── 3D Tilt effect ── */
(function () {
    function applyTilt(card, e, maxTilt, maxShift, scale) {
        var rect = card.getBoundingClientRect();
        var nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        var ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        var rotY = nx * maxTilt, rotX = -ny * maxTilt;
        var tx = nx * maxShift, ty = ny * maxShift;
        card.style.transform = 'translate(' + tx + 'px, ' + ty + 'px) rotateX(' + rotX + 'deg) rotateY(' + rotY + 'deg) scale(' + scale + ')';
        card.style.transition = 'transform .08s linear, border-color .25s, box-shadow .25s';
    }
    function resetTilt(card) {
        card.classList.add('tilt-reset');
        card.style.transform = 'translate(0,0) rotateX(0deg) rotateY(0deg) scale(1)';
        var onEnd = function () { card.classList.remove('tilt-reset'); card.style.transition = ''; card.removeEventListener('transitionend', onEnd); };
        card.addEventListener('transitionend', onEnd);
    }
    function initTilt() {
        document.querySelectorAll('.tl-block').forEach(function (card) {
            card.style.transformStyle = 'preserve-3d';
            var wrapper = card.parentElement;
            if (wrapper) wrapper.style.perspective = '1100px';
            card.addEventListener('mousemove', function (e) { applyTilt(card, e, 5, 4, 1.02); });
            card.addEventListener('mouseleave', function () { resetTilt(card); });
        });
        document.querySelectorAll('.about-info-card').forEach(function (card) {
            card.style.transformStyle = 'preserve-3d';
            var wrapper = card.parentElement;
            if (wrapper) wrapper.style.perspective = '1000px';
            card.addEventListener('mousemove', function (e) { applyTilt(card, e, 5, 4, 1.02); });
            card.addEventListener('mouseleave', function () { resetTilt(card); });
        });
    }
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', initTilt); } else { initTilt(); }
    if ('ontouchstart' in window) {
        document.querySelectorAll('.tl-block, .about-info-card').forEach(function (card) { card.style.transform = ''; });
    }
})();

/* ── Static Chatbot ── */
(function () {
    'use strict';
    const KB = {
        greet: { triggers: ['hello','hi','hey','hiya','howdy','good morning','good evening','good afternoon','sup',"what's up",'greetings'], response: () => `Hey there! 👋 I'm <strong> Portfolio Chatbot</strong>, Nusrat's AI assistant. I can tell you all about her skills, education, projects, and achievements. What would you like to know?` },
        identity: { triggers: ['who is nusrat','who is she','tell me about nusrat','about nusrat','introduce','who are you','about yourself','tell me about yourself','nusrat','nafisa','nusu'], response: () => `👩‍💻 <strong>Nafisa Tabassum Nusrat</strong> (nicknamed <em>Nusu</em>) is a passionate Computer Science student majoring in Artificial Intelligence at Daffodil International University, Bangladesh.<br><br>She's a developer, designer, and AI enthusiast who has competed in hackathons, organized tech events, and built impressive projects — all while maintaining an active role in multiple university clubs. 🚀` },
        education: { triggers: ['education','study','studies','studying','degree','university','college','school','diu','daffodil','academic','hsc','ssc','major','graduation','graduate','batch','semester'], response: () => `🎓 <strong>Nusrat's Education:</strong><br><br>🏛️ <strong>B.Sc. — Computing & Information Systems</strong><br>&nbsp;&nbsp;&nbsp;Major: Artificial Intelligence<br>&nbsp;&nbsp;&nbsp;Daffodil International University<br>&nbsp;&nbsp;&nbsp;Expected Graduation: <strong>2029</strong><br><br>📚 <strong>HSC — Science</strong><br>&nbsp;&nbsp;&nbsp;Sena Public School & College · <em>2024</em><br><br>📚 <strong>SSC — Science</strong><br>&nbsp;&nbsp;&nbsp;Tangail Residential School & College · <em>2022</em>` },
        skills: { triggers: ['skill','skills','know','knows','tech stack','technologies','tools','programming','code','coding','framework','frameworks','what can she do','expertise','proficient','ability','abilities'], response: () => `⚡ <strong>Nusrat's Skills:</strong><br><br>💻 <strong>Programming:</strong> C, C++, Python, JavaScript, HTML, CSS<br><br>🔧 <strong>Frameworks & Tools:</strong> React, Bootstrap, Node.js, Git, GitHub, VS Code, WordPress, Astropy<br><br>🤖 <strong>AI & Automation:</strong> Prompt Engineering, AI Agents, ChatGPT, N8N, Notion AI<br><br>🎨 <strong>Design:</strong> Canva, Adobe Illustrator, Adobe Photoshop` },
        projects: { triggers: ['project','projects','built','build','made','created','work','portfolio','developed','application','app','system','game','games','website','websites','automation'], response: () => `🚀 <strong>Nusrat's Projects:</strong><br><br>📅 <strong>Exam Scheduling & Invigilation System</strong> — Smart academic scheduling tool<br><br>📦 <strong>Bookstore Management System</strong> — Full-featured inventory & sales app<br><br>🌐 <strong>Web Development Projects</strong> — Various HTML/CSS/JS & React builds<br><br>🎮 <strong>Browser-Based Games</strong> — Fun interactive JavaScript games<br><br>🤖 <strong>AI Automation Agents</strong> — N8N-powered workflow automations` },
        achievements: { triggers: ['achievement','achievements','award','awards','win','winner','won','rank','prize','recognition','competition','contest','certificate','certified','agentx','nasa','ai fest','programming hero'], response: () => `🏆 <strong>Nusrat's Achievements:</strong><br><br>🥉 <strong>2nd Runner Up</strong> — AI Fest 2025<br><br>🌍 <strong>NASA Space Apps Challenge</strong> — Certified Galactic Problem Solver<br><br>⚡ <strong>AgentX AI Innovation Event</strong> — Ranked <strong>#29</strong> nationally (50,000+ participants)<br><br>💻 <strong>Programming Hero C Contest</strong> — Ranked <strong>#11</strong>` },
        activities: { triggers: ['club','clubs','activity','activities','volunteer','volunteering','event','events','organizer','organize','campus','ambassador','workshop','hackathon','space apps','ai fest','cpc','cis','power bi','community'], response: () => `🌐 <strong>Nusrat's Activities & Clubs:</strong><br><br>🤖 AI Hackathons participant<br>🚀 NASA Space Apps Challenge participant<br>🎪 AI Fest Organizer<br>📣 Campus Ambassador<br>📊 Power BI Workshop attendee<br>🥽 AR/VR Club Volunteer<br>💻 CPC (Competitive Programming Club) member<br>🧠 CIS Club member<br>🤝 DIU Volunteer` },
        languages: { triggers: ['language','languages','speak','spoken','fluent','bangla','english','hindi','bengali','communication'], response: () => `🗣️ <strong>Nusrat speaks:</strong><br><br>🇧🇩 Bangla (Native)<br>🇬🇧 English (Proficient)<br>🇮🇳 Hindi (Conversational)` },
        Hobby: { triggers: ['hobby','hobbies','interest','interests','free time','pastime','pastimes'], response: () => `🎨 <strong>Nusrat's Hobbies:</strong><br><br>📚 Reading<br>🎮 Gaming<br>🎬 Watching Movies<br>💃 Singing and Dancing <br> 🎨Painting` },
        experience: { triggers: ['experience','work','job','falcon','delta','kaizen','ysse','cdc','intern','founder'], response: () => `💼 <strong>Nusrat's Experiences:</strong><br>• <strong>Co-Founder</strong> at Falcon Bots &amp; Delta Initiatives<br>• <strong>Growth &amp; Marketing Intern &amp; Team Lead</strong> at Kaizenext<br>• <strong>Graphics Designing Intern</strong> at YSSE<br>• <strong>Career Ambassador</strong> at CDC (DIU)` },
        contact: { triggers: ['contact','reach','hire','hiring','email','linkedin','github','social','connect','get in touch','available','freelance','collaborate'], response: () => `📬 Want to connect with Nusrat? Scroll down to the <strong>Contact section</strong> of this portfolio! She's open to collaborations, opportunities, and interesting projects Or Email to nafisa.nusrat1234@gmail.com . 🤝` },
        thanks: { triggers: ['thank','thanks','thank you','ty','thx','appreciate','awesome','great','cool','nice','perfect','helpful'], response: () => `You're so welcome! 😊 Happy to help. Feel free to ask me anything else about Nusrat anytime!` },
        bye: { triggers: ['bye','goodbye','see you','cya','later','take care','good night','farewell'], response: () => `Goodbye! 👋 Thanks for checking out Nusrat's portfolio. Have a great day! ✨` }
    };
    const FALLBACK = `I'm <strong>Novi</strong>, Nusrat's interactive AI mascot! I can chat, speak, or give you a <strong>Guided Tour</strong> of the portfolio:<br><br>🗺️ <strong>Tour Website</strong> · 👩‍💻 <strong>Who she is</strong> · 💼 <strong>Experience</strong><br>⚡ <strong>Skills</strong> · 🚀 <strong>Projects</strong> · 🏆 <strong>Achievements</strong><br><br>Click <strong>Tour Website</strong> or ask anything below!`;
    let voiceEnabled = true;
    function stripForSpeech(html) {
        const tmp = document.createElement('div');
        tmp.innerHTML = html.replace(/<br\s*\/?>/gi, '. ');
        return (tmp.textContent || tmp.innerText || '').replace(/[\u{1F300}-\u{1FAFF}]/gu, '').replace(/\s+/g, ' ').trim();
    }
    function speakText(html) {
        if (!voiceEnabled || !('speechSynthesis' in window)) return;
        try {
            window.speechSynthesis.cancel();
            const text = stripForSpeech(html);
            if (!text) return;
            const utter = new SpeechSynthesisUtterance(text);
            utter.rate = 1.02;
            utter.pitch = 1.08;
            const voices = window.speechSynthesis.getVoices();
            const preferred = voices.find(v => /en/i.test(v.lang) && /female|zira|aria|samantha|google/i.test(v.name)) || voices.find(v => /en/i.test(v.lang));
            if (preferred) utter.voice = preferred;
            const fabEl = document.getElementById('nbot-fab');
            utter.onstart = () => { if (fabEl) fabEl.classList.add('mascot-speaking'); };
            utter.onend = utter.onerror = () => { if (fabEl) fabEl.classList.remove('mascot-speaking'); };
            window.speechSynthesis.speak(utter);
        } catch (e) { }
    }
    const TOUR_STEPS = [
        { selector: '#hero', title: 'Welcome / Home', text: '👋 Welcome to <strong>Nafisa Tabassum Nusrat\'s Portfolio</strong>! She is an AI-focused CIS student, Full-Stack Developer, and Graphic Designer.' },
        { selector: '#about', title: 'About Me', text: '👩‍💻 Here is the <strong>About Me</strong> section — highlighting her B.Sc. in Computing & Information Systems (Major in AI) at DIU and her creative engineering mindset.' },
        { selector: '#skills', title: 'Skills', text: '⚡ In <strong>Skills</strong>, you can explore her technical stack across AI/ML, Python, JavaScript, Full-Stack Web, and Design tools like Illustrator & Figma.' },
        { selector: '#projects', title: 'Projects', text: '🚀 These are her <strong>Projects</strong> — including AI/ML solutions, MedAI Diagnosis, web platforms, and software builds.' },
        { selector: '#achievements', title: 'Achievements', text: '🏆 Here are her <strong>Achievements</strong> — featuring national awards like Agent X AI Prompting Challenge and robotics competitions.' },
        { selector: '#activities', title: 'Leadership', text: '🌐 In <strong>Leadership</strong>, see her campus initiatives, workshops, and community contributions.' },
        { selector: '#Experince', title: 'Experiences', text: '💼 Here is her <strong>Experience</strong> timeline — Co-Founder at Falcon Bots & Delta Initiatives, Team Lead at Kaizenext, Intern at YSSE, and Career Ambassador at CDC.' },
        { selector: '#contact', title: 'Contact', text: '📬 Finally, here is the <strong>Contact</strong> section! Feel free to send a message or connect via LinkedIn, GitHub, or Behance.' }
    ];
    let tourIdx = -1;
    function clearTourHighlight() {
        document.querySelectorAll('.mascot-tour-highlight').forEach(el => el.classList.remove('mascot-tour-highlight'));
    }
    function getResponse(query) { const q = query.toLowerCase().trim(); for (const key in KB) { if (KB[key].triggers.some(t => q.includes(t))) return KB[key].response(); } return FALLBACK; }
    function getTime() { return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
    function scrollToBottom(c) { requestAnimationFrame(() => { c.scrollTop = c.scrollHeight; }); }
    function renderMessage(container, html, type, shouldSpeak) {
        const row = document.createElement('div');
        row.className = 'nbot-msg-row' + (type === 'user' ? ' nbot-user-row' : '');
        if (type === 'bot') { const av = document.createElement('div'); av.className = 'nbot-msg-avatar'; av.textContent = '🤖'; row.appendChild(av); }
        const col = document.createElement('div');
        col.style.cssText = 'display:flex;flex-direction:column;gap:3px;' + (type === 'user' ? 'align-items:flex-end;' : 'align-items:flex-start;');
        const bubble = document.createElement('div'); bubble.className = 'nbot-bubble'; bubble.innerHTML = html;
        const ts = document.createElement('div'); ts.className = 'nbot-timestamp'; ts.textContent = getTime();
        col.appendChild(bubble); col.appendChild(ts); row.appendChild(col);
        container.appendChild(row); scrollToBottom(container);
        if (type === 'bot' && shouldSpeak !== false) speakText(html);
    }
    function showTyping(container) {
        const row = document.createElement('div'); row.className = 'nbot-msg-row'; row.id = 'nbot-typing';
        const av = document.createElement('div'); av.className = 'nbot-msg-avatar'; av.textContent = '🤖';
        const bubble = document.createElement('div'); bubble.className = 'nbot-typing-bubble';
        bubble.innerHTML = '<span class="nbot-dot"></span><span class="nbot-dot"></span><span class="nbot-dot"></span>';
        row.appendChild(av); row.appendChild(bubble); container.appendChild(row); scrollToBottom(container);
        return row;
    }
    function sendMessage(query, messages, sendBtn, input, startTourFn) {
        if (!query.trim()) return;
        if (/\btour\b|\bguide\b|ঘুরে/i.test(query) && startTourFn) {
            renderMessage(messages, query, 'user', false);
            if (input) { input.value = ''; input.style.height = 'auto'; }
            startTourFn();
            return;
        }
        renderMessage(messages, query, 'user', false);
        if (input) { input.value = ''; input.style.height = 'auto'; }
        if (sendBtn) sendBtn.disabled = true;
        const typingRow = showTyping(messages);
        setTimeout(() => {
            typingRow.remove();
            renderMessage(messages, getResponse(query), 'bot', true);
            if (sendBtn) sendBtn.disabled = false;
            if (input) input.focus();
        }, 650 + Math.random() * 400);
    }
    function init() {
        const fab = document.getElementById('nbot-fab');
        const win = document.getElementById('nbot-window');
        const closeBtn = document.getElementById('nbot-close');
        const messages = document.getElementById('nbot-messages');
        const input = document.getElementById('nbot-input');
        const send = document.getElementById('nbot-send');
        const badge = document.getElementById('nbot-badge');
        const chips = document.querySelectorAll('.nbot-chip');
        const voiceBtn = document.getElementById('nbot-voice-toggle');
        const tourBtn = document.getElementById('nbot-tour-btn');
        const tourBar = document.getElementById('nbot-tour-bar');
        const tourStatus = document.getElementById('nbot-tour-status');
        const tourNext = document.getElementById('nbot-tour-next');
        const tourStop = document.getElementById('nbot-tour-stop');
        const micBtn = document.getElementById('nbot-mic');
        const mascotBubble = document.getElementById('mascot-bubble');
        if (!fab || !win || !messages) return;
        let isOpen = false;
        function stopTour() {
            tourIdx = -1;
            clearTourHighlight();
            if (tourBar) tourBar.style.display = 'none';
            if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        }
        function showTourStep(idx) {
            if (idx >= TOUR_STEPS.length) {
                stopTour();
                renderMessage(messages, '✨ <strong>Tour complete!</strong> Ask me anything or click any section to explore more.', 'bot', true);
                return;
            }
            tourIdx = idx;
            const step = TOUR_STEPS[idx];
            clearTourHighlight();
            const target = document.querySelector(step.selector);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                target.classList.add('mascot-tour-highlight');
            }
            if (tourBar) tourBar.style.display = 'flex';
            if (tourStatus) tourStatus.textContent = `Tour: ${idx + 1} / ${TOUR_STEPS.length} — ${step.title}`;
            if (tourNext) tourNext.textContent = (idx === TOUR_STEPS.length - 1) ? 'Finish ✓' : 'Next →';
            renderMessage(messages, step.text, 'bot', true);
        }
        function startTour() {
            if (!isOpen) openChat(true);
            showTourStep(0);
        }
        function openChat(skipWelcome) {
            isOpen = true; fab.classList.add('nbot-open'); win.classList.add('nbot-visible');
            if (badge) badge.classList.add('nbot-hidden');
            if (mascotBubble) mascotBubble.classList.add('hidden');
            if (!skipWelcome && messages.childElementCount === 0) {
                setTimeout(() => {
                    renderMessage(messages, `Hi there! 👋 I'm <strong>Novi</strong>, Nusrat's AI mascot.<br>I can <strong>chat</strong>, <strong>speak</strong>, or give you a <strong>Guided Tour</strong> of the website!`, 'bot', true);
                }, 280);
            }
            setTimeout(() => { if (input) input.focus(); }, 420);
        }
        function closeChat() {
            isOpen = false; fab.classList.remove('nbot-open'); win.classList.remove('nbot-visible');
            stopTour();
        }
        fab.addEventListener('click', () => isOpen ? closeChat() : openChat(false));
        if (mascotBubble) mascotBubble.addEventListener('click', () => openChat(false));
        if (closeBtn) closeBtn.addEventListener('click', closeChat);
        if (voiceBtn) {
            voiceBtn.addEventListener('click', () => {
                voiceEnabled = !voiceEnabled;
                voiceBtn.textContent = voiceEnabled ? '🔊' : '🔇';
                voiceBtn.title = voiceEnabled ? 'Voice On' : 'Voice Muted';
                if (!voiceEnabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
            });
        }
        if (tourBtn) tourBtn.addEventListener('click', startTour);
        if (tourNext) tourNext.addEventListener('click', () => showTourStep(tourIdx + 1));
        if (tourStop) tourStop.addEventListener('click', stopTour);
        if (micBtn && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
            const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recog = new SR();
            recog.lang = 'en-US';
            micBtn.style.display = 'inline-flex';
            micBtn.addEventListener('click', () => {
                try { recog.start(); micBtn.classList.add('listening'); } catch (e) { }
            });
            recog.onresult = (ev) => {
                micBtn.classList.remove('listening');
                const transcript = ev.results[0][0].transcript;
                sendMessage(transcript, messages, send, input, startTour);
            };
            recog.onerror = recog.onend = () => micBtn.classList.remove('listening');
        }
        document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen) closeChat(); });
        if (send) send.addEventListener('click', () => sendMessage(input.value, messages, send, input, startTour));
        if (input) {
            input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input.value, messages, send, input, startTour); } });
            input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 100) + 'px'; });
        }
        chips.forEach(chip => {
            chip.addEventListener('click', () => {
                if (chip.getAttribute('data-tour') === 'start') { startTour(); return; }
                const q = chip.getAttribute('data-query') || chip.textContent.trim();
                sendMessage(q, messages, send, input, startTour);
            });
        });
    }
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();

/* ── Always open at the top (Home) ──
   Browsers restore the previous scroll position on reload, which lands the
   visitor mid-page. A real deep link (#projects etc.) is still honoured. */
(function () {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    var h = (location.hash || '').toLowerCase();
    if (!h || h === '#hero' || h === '#') {
        window.scrollTo(0, 0);
        window.addEventListener('load', function () { window.scrollTo(0, 0); }, { once: true });
    }
})();

/* ── Page loader ── */
(function () {
    var bar = document.getElementById('loaderBar');
    var txt = document.getElementById('loaderText');
    var loader = document.getElementById('portfolioLoader');
    if (!bar || !loader) return;

    // Make sure loader is visible
    loader.style.display = 'flex';
    loader.style.opacity = '1';

    var msgs = ['Loading Portfolio...', 'Setting up UI...', 'Almost ready...', 'Welcome!'];
    var msgIdx = 0;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var DURATION = reduce ? 0 : 800;
    var done = false;

    // The bar is driven frame-by-frame, so no CSS transition should fight it.
    bar.style.transition = 'none';

    function hide() {
        if (done) return;
        done = true;
        loader.style.transition = 'opacity .4s ease';
        loader.style.opacity = '0';
        setTimeout(function () {
            loader.style.display = 'none';
            document.body.style.overflow = '';
        }, 420);
    }

    var start = null;
    function frame(now) {
        if (start === null) start = now;
        var t = DURATION ? Math.min(1, (now - start) / DURATION) : 1;
        var eased = 1 - Math.pow(1 - t, 3);          // easeOutCubic — glides, never jumps
        bar.style.width = (eased * 100).toFixed(2) + '%';
        if (eased > 0.3 && msgIdx < 1) { msgIdx = 1; if (txt) txt.textContent = msgs[1]; }
        if (eased > 0.65 && msgIdx < 2) { msgIdx = 2; if (txt) txt.textContent = msgs[2]; }
        if (t < 1) {
            requestAnimationFrame(frame);
        } else {
            if (txt) txt.textContent = msgs[3];
            setTimeout(hide, 120);
        }
    }
    requestAnimationFrame(frame);

    // Failsafe: never let the loader trap the page
    setTimeout(hide, 3500);
})();

/* ── Custom Cursor + Fade Trail Effect ── */
(function () {
    // Hide default cursor
    document.documentElement.style.cursor = 'none';

    // Create main cursor (favicon-style dot)
    const cursor = document.createElement('div');
    cursor.id = 'custom-cursor';
    cursor.innerHTML = `<svg width="28" height="28" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="cGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#C78A6D"/>
                <stop offset="100%" stop-color="#FCD0A3"/>
            </linearGradient>
        </defs>
        <rect width="32" height="32" rx="8" fill="url(#cGrad)"/>
        <text x="50%" y="50%" dominant-baseline="central" text-anchor="middle"
              font-family="Arial Black,sans-serif" font-weight="900"
              font-size="20" fill="white">N</text>
    </svg>`;
    cursor.style.cssText = `
        position: fixed;
        top: 0; left: 0;
        width: 28px; height: 28px;
        pointer-events: none;
        z-index: 999999;
        transform: translate(-50%, -50%);
        transition: opacity 0.15s ease;
        will-change: transform;
    `;
    document.body.appendChild(cursor);

    // Track mouse
    let mouseX = -100, mouseY = -100;
    let cursorVisible = false;

    document.addEventListener('mousemove', function (e) {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursor.style.left = mouseX + 'px';
        cursor.style.top  = mouseY + 'px';

        if (!cursorVisible) {
            cursor.style.opacity = '1';
            cursorVisible = true;
        }

        spawnTrail(mouseX, mouseY);
    });

    document.addEventListener('mouseleave', function () {
        cursor.style.opacity = '0';
        cursorVisible = false;
    });

    document.addEventListener('mouseenter', function () {
        cursor.style.opacity = '1';
        cursorVisible = true;
    });

    // Slightly scale up on click
    document.addEventListener('mousedown', function () {
        cursor.style.transform = 'translate(-50%, -50%) scale(1.4)';
    });
    document.addEventListener('mouseup', function () {
        cursor.style.transform = 'translate(-50%, -50%) scale(1)';
    });

    // Restore pointer on interactive elements
    const hoverEls = 'a, button, input, textarea, select, [role="button"], .btn, .nav-cta, .nbot-chip, .pc-btn, .skt-head';
    document.querySelectorAll(hoverEls).forEach(function(el) {
        el.style.cursor = 'none';
    });

    // Trail dots — fade in/out
    let lastTrail = 0;
    function spawnTrail(x, y) {
        const now = Date.now();
        if (now - lastTrail < 40) return; // throttle: one trail every 40ms
        lastTrail = now;

        const dot = document.createElement('div');
        const size = Math.random() * 8 + 5; // 5–13px
        const colors = ['rgba(199, 138, 109,0.7)', 'rgba(252, 208, 163,0.7)', 'rgba(221, 176, 157,0.6)'];
        const color = colors[Math.floor(Math.random() * colors.length)];

        dot.style.cssText = `
            position: fixed;
            left: ${x}px;
            top: ${y}px;
            width: ${size}px;
            height: ${size}px;
            border-radius: 50%;
            background: ${color};
            pointer-events: none;
            z-index: 999998;
            transform: translate(-50%, -50%) scale(1);
            opacity: 0.8;
            transition: opacity 0.5s ease, transform 0.5s ease;
            will-change: opacity, transform;
        `;
        document.body.appendChild(dot);

        // Fade out + shrink
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                dot.style.opacity = '0';
                dot.style.transform = 'translate(-50%, -50%) scale(0.2)';
            });
        });

        // Remove after animation
        setTimeout(function () {
            if (dot.parentNode) dot.parentNode.removeChild(dot);
        }, 520);
    }
})();

/* ── Project Slider Arrow Scroll ── */
(function() {
    function scrollSlider(trackId, dir) {
        var track = document.getElementById(trackId);
        if (!track) return;

        // Pause animation
        track.style.animationPlayState = 'paused';

        // Get current transform
        var style = window.getComputedStyle(track);
        var matrix = new WebKitCSSMatrix(style.transform);
        var currentX = matrix.m41;

        // Scroll amount = one card width + gap
        var cardW = 460 + 20;
        var newX = currentX + (dir * -cardW);

        // Clamp: don't go past half (duplicate content starts at -50%)
        var totalW = track.scrollWidth;
        var minX = -(totalW / 2);
        if (newX < minX) newX = 0;
        if (newX > 0) newX = minX;

        track.style.transition = 'transform 0.5s cubic-bezier(.25,.8,.25,1)';
        track.style.transform = 'translateX(' + newX + 'px)';

        // Resume animation after delay
        setTimeout(function() {
            track.style.transition = '';
            track.style.animationPlayState = 'running';
        }, 2500);
    }
    window.scrollSlider = scrollSlider;
})();


/* ── Hero → About scroll transition (scroll-linked, reversible) ── */
(function () {
    'use strict';
    var hero = document.getElementById('hero');
    var about = document.getElementById('about');
    if (!hero || !about) return;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var ticking = false;
    function update() {
        ticking = false;
        if (reduceMotion.matches) return;
        var h = hero.offsetHeight || 1;
        var hp = Math.min(Math.max(window.scrollY / (h * 0.85), 0), 1);
        hero.style.setProperty('--hp', hp.toFixed(4));
        var rect = about.getBoundingClientRect();
        var vh = window.innerHeight || 1;
        var ap = Math.min(Math.max((vh - rect.top) / (vh * 0.8), 0), 1);
        about.style.setProperty('--ap', ap.toFixed(4));
    }
    function onScroll() {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
})();

/* ── Top scroll progress bar ── */
(function () {
    'use strict';
    var bar = document.getElementById('scrollProgressBar');
    if (!bar) return;
    var ticking = false;
    function update() {
        ticking = false;
        var doc = document.documentElement;
        var max = (doc.scrollHeight - window.innerHeight) || 1;
        var p = Math.min(Math.max(window.scrollY / max, 0), 1);
        bar.style.width = (p * 100).toFixed(2) + '%';
    }
    function onScroll() {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
})();

/* ── Achievements stacked folders: equal heights, sticky stacking, dim covered cards ── */
(function () {
    'use strict';
    var stack = document.querySelector('.acf-stack');
    if (!stack) return;
    var items = Array.prototype.slice.call(stack.querySelectorAll('.acf-item'));
    if (items.length < 2) return;
    var last = items.map(function () { return ''; });
    var ticking = false;

    function size() {
        stack.style.removeProperty('--acf-h');
        stack.style.removeProperty('--acf-top');
        items.forEach(function (c, i) { c.style.removeProperty('--dim'); last[i] = ''; });
        var h = 0;
        items.forEach(function (c) {
            var p = c.querySelector('.acf-body');
            if (p && p.offsetHeight > h) h = p.offsetHeight;
        });
        var tab = items[0].querySelector('.acf-tab');
        var tabH = tab ? tab.offsetHeight : 34;
        var nav = document.getElementById('navbar');
        var navH = nav ? nav.offsetHeight : 68;
        // Cards stick cleanly below the floating glass navbar with breathing room
        var top = navH + 12;
        stack.style.setProperty('--acf-h', h + 'px');
        stack.style.setProperty('--acf-top', top + 'px');
        upd();
    }

    function upd() {
        ticking = false;
        var covered = 0;
        for (var i = items.length - 1; i >= 0; i--) {
            var dim = Math.min(0.55, covered * 0.45).toFixed(3);
            if (last[i] !== dim) { items[i].style.setProperty('--dim', dim); last[i] = dim; }
            if (i > 0) {
                var prev = items[i - 1].getBoundingClientRect();
                var cur = items[i].getBoundingClientRect();
                var a = Math.min(1, Math.max(0, (prev.bottom - cur.top) / Math.max(prev.height, 1)));
                covered += a;
            }
        }
    }

    function onScroll() {
        if (!ticking) { ticking = true; requestAnimationFrame(upd); }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', size, { passive: true });
    window.addEventListener('load', size);
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(size); }
    size();
})();


/* ── Section travel: smooth, natural eased scroll across all sections ── */
(function () {
    'use strict';
    var rootEl = document.documentElement;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var travel = null;

    function endTravel() {
        window.navTravelLock = false;
        if (!travel) return;
        cancelAnimationFrame(travel.raf);
        travel = null;
    }
    ['wheel', 'touchstart', 'mousedown'].forEach(function (t) {
        window.addEventListener(t, function () { if (travel) endTravel(); }, { passive: true });
    });
    window.addEventListener('keydown', function (e) {
        if (travel && ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].indexOf(e.key) !== -1) endTravel();
    });

    function targetY(el) {
        var nav = document.getElementById('navbar');
        var navH = nav ? nav.offsetHeight : 68;
        var max = rootEl.scrollHeight - window.innerHeight;
        return Math.max(0, Math.min(max, Math.round(el.getBoundingClientRect().top + window.scrollY - navH - 12)));
    }

    function setActive(id) {
        var mappedId = id === 'Experince' ? 'activities' : id;
        document.querySelectorAll('.nav-links a').forEach(function (lk) {
            lk.classList.toggle('active', lk.getAttribute('href') === '#' + mappedId);
        });
    }

    function goTo(id) {
        var el = document.getElementById(id);
        if (!el) return;
        endTravel();
        window.navTravelLock = true;
        if (location.hash !== '#' + id) {
            try { history.pushState(null, '', '#' + id); } catch (e) {}
        }
        setActive(id);
        var from = window.scrollY;
        var y = targetY(el);
        var dist = y - from;
        if (reduce.matches || Math.abs(dist) < 2) {
            window.scrollTo(0, y);
            window.navTravelLock = false;
            return;
        }

        /* Smooth, natural eased scroll for all distances with zero flickering */
        var dur = Math.min(750, Math.max(380, 260 + Math.abs(dist) * 0.16));
        var t0 = performance.now();
        travel = { raf: 0 };
        var step = function (now) {
            var p = Math.min(1, (now - t0) / dur);
            window.scrollTo(0, Math.round(from + dist * ease(p)));
            if (p < 1) {
                travel.raf = requestAnimationFrame(step);
                return;
            }
            travel = null;
            window.navTravelLock = false;
        };
        travel.raf = requestAnimationFrame(step);
    }

    document.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
        if (!a) return;
        var id = decodeURIComponent((a.hash || '').slice(1));
        if (!id || !document.getElementById(id)) return;
        e.preventDefault();
        goTo(id);
    });
})();

/* ════════════════ ACTIVITIES SHOWCASE ════════════════ */
(function () {
    const ACTIVITIES = [
        {
            img: 'image/act-mun.jpg',
            kicker: 'Creative & Design',
            title: 'Daffodil International MUN ’25',
            role: 'Conference Officer',
            org: 'DIU Model United Nations Association',
            year: '2025'
        },
        {
            img: 'image/act-cdc.jpg',
            kicker: 'Career Development Center',
            title: 'CDC Career Ambassador',
            role: 'Career Ambassador',
            org: 'Daffodil International University',
            year: '2026'
        },
        {
            img: 'image/act-cisclub.jpg',
            kicker: 'Executive Committee 25–26',
            title: 'DIU CIS Club',
            role: 'Deputy Design Secretary',
            org: 'Dept. of Computing & Information Systems',
            year: '2025 – 26'
        },
        {
            img: 'image/act-interactivecares.jpg',
            kicker: 'Campus Partnership',
            title: 'Interactive Cares',
            role: 'Brand Representative',
            org: 'Interactive Cares × DIU',
            year: '2025'
        },
        {
            img: 'image/act-diuvsc.jpg',
            kicker: 'Executive Committee 2026–27',
            title: 'DIU Voluntary Service Club',
            role: 'Creative Designer',
            org: 'DIUVSC',
            year: '2026 – 27'
        },
        {
            img: 'image/act-siliconriver.jpg',
            kicker: 'Media & Public Relations',
            title: 'Silicon River Student Branch',
            role: 'Deputy Director',
            org: 'Central Committee · BSIA',
            year: '2026'
        },
        {
            img: 'image/act-ysse.jpg',
            kicker: 'Graphic Design Team',
            title: 'YSSE',
            role: 'Graphic Design Intern',
            org: 'Youth School for Social Entrepreneurs',
            year: '2026'
        },
        {
            img: 'image/act-kaizenext.jpg',
            kicker: 'Growth & Marketing',
            title: 'Kaizenext',
            role: 'Growth & Marketing Intern',
            org: 'Kaizenext · Building AI, the Kaizen way',
            year: '2026'
        },
        {
            img: 'image/act-daic.jpg',
            kicker: 'Development Wing',
            title: 'Daffodil AI Club',
            role: 'Executive Member',
            org: 'DAIC · Executive Members 2026–27',
            year: '2026 – 27'
        },
        {
            img: 'image/act-nrc.jpg',
            kicker: 'National Robotics Championship',
            title: 'NRC 2026 · IUBAT',
            role: 'Campus Ambassador',
            org: 'IUBAT Innovation & Entrepreneurship Center',
            year: '2026'
        },
        {
            img: 'image/act-falconbots.jpg',
            kicker: 'Robotics Team',
            title: 'Team Falcon Bots',
            role: 'AI Engineer & Designer',
            org: 'Falcon Bots · Create. Design. Innovate.',
            year: '2026'
        },
        {
            img: 'image/act-fastrobox.jpg',
            kicker: 'National Robotics & Tech Carnival',
            title: 'FastRoboX 1.0',
            role: 'Campus Ambassador',
            org: 'BUBT & IEEE BUBT Student Branch',
            year: '2026'
        },
        {
            img: 'image/act-dda.jpg',
            kicker: 'Executive Committee 2026–27',
            title: 'Daffodil Dhaka Association',
            role: 'Executive Member',
            org: 'Daffodil International University',
            year: '2026 – 27'
        }
    ];

    const section = document.getElementById('activities');
    const showcase = document.getElementById('actShowcase');
    const wheelEl = document.getElementById('actOrbitWheel');
    const cardsWrap = document.getElementById('actOrbitCards');
    const thumbsWrap = document.getElementById('actThumbs');
    const prevBtn = document.getElementById('actPrev');
    const nextBtn = document.getElementById('actNext');
    const starCanvas = document.getElementById('actStarCanvas');
    if (!section || !showcase || !cardsWrap) return;

    const pad = n => String(n).padStart(2, '0');
    const ORBIT_GRADIENTS = [
        'linear-gradient(155deg, #58352F 0%, #8A5344 55%, #C78A6D 100%)',
        'linear-gradient(155deg, #383330 0%, #58352F 55%, #9B614C 100%)',
        'linear-gradient(155deg, #4A2C27 0%, #7C4B3E 55%, #C78A6D 100%)',
    ];

    // Build all 9 orbital cards (AetherMind-style 2-panel split cards)
    const cardEls = ACTIVITIES.map((a, i) => {
        const card = document.createElement('div');
        card.className = 'act-orb-card';
        card.innerHTML = `
            <div class="act-orb-card-left" style="background:${ORBIT_GRADIENTS[i % ORBIT_GRADIENTS.length]};">
                <div class="act-orb-card-head">
                    <span class="act-orb-num">ROLE ${pad(i + 1)}</span>
                    <span class="act-orb-kicker">${a.kicker}</span>
                </div>
                <div class="act-orb-planet" role="button" tabindex="0" aria-label="View full image for ${a.title}">
                    <img src="${a.img}" alt="${a.title} — ${a.role}" loading="lazy" decoding="async">
                </div>
                <span class="act-orb-badge">${a.year}</span>
            </div>
            <div class="act-orb-card-right">
                <h3 class="act-orb-title">${a.title}</h3>
                <ul class="act-orb-bullets">
                    <li><strong>Role:</strong> ${a.role}</li>
                    <li><strong>Organization:</strong> ${a.org}</li>
                    <li><strong>Timeline:</strong> ${a.year}</li>
                </ul>
                <button type="button" class="act-orb-view-btn">View Photo ↗</button>
            </div>
        `;
        const openImg = (e) => { e.stopPropagation(); current = i; openLightbox(); };
        card.querySelector('.act-orb-planet').addEventListener('click', openImg);
        card.querySelector('.act-orb-view-btn').addEventListener('click', openImg);
        card.addEventListener('click', () => snapToIndex(i));
        cardsWrap.appendChild(card);
        return card;
    });

    // Build dot indicators
    const thumbBtns = ACTIVITIES.map((a, i) => {
        const btn = document.createElement('button');
        btn.className = 'act-orbit-dot';
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-label', a.title + ' — ' + a.role);
        btn.innerHTML = `<span class="act-dot-pip"></span><span class="act-dot-num">${pad(i + 1)}</span>`;
        btn.addEventListener('click', () => snapToIndex(i));
        thumbsWrap.appendChild(btn);
        return btn;
    });

    let current = 0;
    let lbOpen = false;
    let targetProgress = 0;
    let smoothProgress = 0;
    let manualOverride = false;
    let rafId = null;

    function snapToIndex(i) {
        current = (i + ACTIVITIES.length) % ACTIVITIES.length;
        manualOverride = true;
        targetProgress = current / Math.max(1, ACTIVITIES.length - 1);
        // Also scroll page gently if inside sticky range so wheel stays synced
        const rect = section.getBoundingClientRect();
        const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
        if (rect.top <= 0 && rect.bottom >= window.innerHeight) {
            const targetTop = window.scrollY + rect.top + targetProgress * scrollable;
            window.scrollTo({ top: targetTop, behavior: 'smooth' });
        }
    }

    function updateOrbitLayout(prog) {
        const isMobile = window.innerWidth < 768;
        const R = isMobile ? 480 : 1080;
        const F = isMobile ? 48 : 44;
        const N = prog * (ACTIVITIES.length - 1);
        const nearest = Math.round(N);
        current = Math.max(0, Math.min(ACTIVITIES.length - 1, nearest));

        if (wheelEl) {
            wheelEl.style.transform = `translate3d(-50%, 0, 0) rotate(${(-24 * (prog - 0.5)).toFixed(2)}deg)`;
        }

        cardEls.forEach((card, r) => {
            const a = r - N;
            const s = a * F;
            const n = s * Math.PI / 180;
            const x = Math.sin(n) * R;
            const y = R - Math.cos(n) * R - 20;
            const absA = Math.abs(a);
            const opacity = Math.max(0, 1 - 1.55 * Math.max(0, absA - 1.05));
            const rot = (0.72 * s).toFixed(2);
            card.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0) rotate(${rot}deg)`;
            card.style.opacity = opacity.toFixed(3);
            card.style.zIndex = String(30 - Math.round(10 * absA));
            card.style.pointerEvents = opacity > 0.15 ? 'auto' : 'none';
            card.classList.toggle('is-active', absA < 0.35);
        });

        thumbBtns.forEach((b, j) => {
            b.classList.toggle('active', j === current);
            b.setAttribute('aria-selected', j === current ? 'true' : 'false');
        });
    }

    function onScroll() {
        manualOverride = false;
        const rect = section.getBoundingClientRect();
        const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
        if (rect.top > 0) { targetProgress = 0; return; }
        targetProgress = Math.min(1, Math.max(0, -rect.top / scrollable));
    }

    function tick() {
        const diff = targetProgress - smoothProgress;
        if (Math.abs(diff) > 0.0005) {
            smoothProgress += diff * 0.14;
            updateOrbitLayout(smoothProgress);
        }
        rafId = requestAnimationFrame(tick);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => updateOrbitLayout(smoothProgress), { passive: true });
    updateOrbitLayout(0);
    rafId = requestAnimationFrame(tick);

    // Starfield canvas (subtle warm stars)
    if (starCanvas) {
        const ctx = starCanvas.getContext('2d');
        const stars = Array.from({ length: 85 }, () => ({
            x: Math.random(), y: Math.random(), r: 0.6 + 1.4 * Math.random(),
            speed: 1 + 2.2 * Math.random(), phase: Math.random() * Math.PI * 2,
            color: Math.random() > 0.6 ? '#FCD0A3' : Math.random() > 0.4 ? '#DDB09D' : '#FFFFFF'
        }));
        function resizeStars() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            starCanvas.width = starCanvas.offsetWidth * dpr;
            starCanvas.height = starCanvas.offsetHeight * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        resizeStars();
        window.addEventListener('resize', resizeStars, { passive: true });
        let t = 0;
        (function drawStars() {
            t += 0.016;
            const w = starCanvas.offsetWidth, h = starCanvas.offsetHeight;
            ctx.clearRect(0, 0, w, h);
            const isLight = document.body.classList.contains('light-mode');
            stars.forEach(st => {
                const alpha = (isLight ? 0.28 : 0.65) * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * st.speed + st.phase)));
                ctx.globalAlpha = alpha;
                ctx.fillStyle = isLight ? '#58352F' : st.color;
                ctx.beginPath();
                ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
                ctx.fill();
            });
            requestAnimationFrame(drawStars);
        })();
    }

    function step(dir) {
        snapToIndex(current + dir);
    }

    prevBtn.addEventListener('click', () => step(-1));
    nextBtn.addEventListener('click', () => step(1));

    /* ── Fullscreen lightbox ── */
    const lb = document.getElementById('actLightbox');
    const lbImg = document.getElementById('actLbImg');
    const lbTitle = document.getElementById('actLbTitle');
    const lbRole = document.getElementById('actLbRole');
    const lbCount = document.getElementById('actLbCount');
    const lbClose = document.getElementById('actLbClose');
    const lbPrev = document.getElementById('actLbPrev');
    const lbNext = document.getElementById('actLbNext');
    let lastFocus = null;

    function paintLightbox(i) {
        const a = ACTIVITIES[i];
        lbImg.classList.add('fading');
        setTimeout(() => {
            lbImg.src = a.img;
            lbImg.alt = a.title + ' — ' + a.role;
            lbImg.classList.remove('fading');
        }, 180);
        lbTitle.textContent = a.title;
        lbRole.textContent = a.role;
        lbCount.textContent = pad(i + 1) + ' / ' + pad(ACTIVITIES.length);
    }

    function openLightbox() {
        if (!lb || lbOpen) return;
        lbOpen = true;
        lastFocus = document.activeElement;
        const a = ACTIVITIES[current];
        lbImg.src = a.img;
        lbImg.alt = a.title + ' — ' + a.role;
        lbTitle.textContent = a.title;
        lbRole.textContent = a.role;
        lbCount.textContent = pad(current + 1) + ' / ' + pad(ACTIVITIES.length);
        lb.classList.add('open');
        document.body.style.overflow = 'hidden';
        requestAnimationFrame(() => requestAnimationFrame(() => lb.classList.add('visible')));
        lbClose.focus();
    }

    function closeLightbox() {
        if (!lb || !lbOpen) return;
        lbOpen = false;
        lb.classList.remove('visible');
        document.body.style.overflow = '';
        setTimeout(() => lb.classList.remove('open'), 300);
        if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    }

    function lbStep(dir) {
        const next = (current + dir + ACTIVITIES.length) % ACTIVITIES.length;
        snapToIndex(next);
        paintLightbox(next);
    }

    if (lb) {
        lbClose.addEventListener('click', closeLightbox);
        lbPrev.addEventListener('click', e => { e.stopPropagation(); lbStep(-1); });
        lbNext.addEventListener('click', e => { e.stopPropagation(); lbStep(1); });
        lb.addEventListener('click', e => { if (e.target === lb || e.target.tagName === 'FIGURE') closeLightbox(); });
        document.addEventListener('keydown', e => {
            if (!lbOpen) return;
            if (e.key === 'Escape') closeLightbox();
            else if (e.key === 'ArrowLeft') lbStep(-1);
            else if (e.key === 'ArrowRight') lbStep(1);
        });
    }

    setActive(0);
})();
