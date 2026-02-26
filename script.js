        // Typing
        const roles = ['Front-End Web Developer', 'AI Agent Developer', 'Graphics Designer', 'Affiliate Marketing', 'Digital Marketer'];
        let ri = 0, ci = 0, del = false;
        const tel = document.getElementById('typedText');
        function type() {
            const cur = roles[ri];
            if (!del) { tel.textContent = cur.slice(0, ci + 1); ci++; if (ci === cur.length) { del = true; setTimeout(type, 1800); return; } }
            else { tel.textContent = cur.slice(0, ci - 1); ci--; if (ci === 0) { del = false; ri = (ri + 1) % roles.length; } }
            setTimeout(type, del ? 55 : 95);
        }
        setTimeout(type, 700);

        // Navbar scroll
        const nb = document.getElementById('navbar');
        window.addEventListener('scroll', () => {
            nb.classList.toggle('scrolled', window.scrollY > 40);
            document.getElementById('scrollTop').classList.toggle('show', window.scrollY > 400);
            document.querySelectorAll('section[id]').forEach(s => {
                const t = s.offsetTop - 110, b = t + s.offsetHeight;
                const lk = document.querySelector(`.nav-links a[href="#${s.id}"]`);
                if (lk) lk.classList.toggle('active', window.scrollY >= t && window.scrollY < b);
            });
        }, { passive: true });

        // Reveal
        const obs = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } }); }, { threshold: 0.07, rootMargin: '0px 0px -36px 0px' });
        document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
        window.addEventListener('DOMContentLoaded', () => {
            document.querySelectorAll('#hero .reveal').forEach((el, i) => setTimeout(() => el.classList.add('visible'), 80 + i * 110));
        });

        // Hamburger
        const hb = document.getElementById('hamburger'), nl = document.getElementById('navLinks');
        hb.addEventListener('click', () => { hb.classList.toggle('open'); nl.classList.toggle('open'); });
        nl.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { hb.classList.remove('open'); nl.classList.remove('open'); }));

        // Scroll top
        document.getElementById('scrollTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

        // Form
        const form = document.getElementById('contactForm');
        function se(fid, eid, msg) { document.getElementById(fid).style.borderColor = 'var(--a3)'; document.getElementById(eid).textContent = msg; }
        function ce(fid, eid) { document.getElementById(fid).style.borderColor = ''; document.getElementById(eid).textContent = ''; }
        form.addEventListener('submit', e => {
            e.preventDefault(); let ok = true;
            const n = document.getElementById('fname').value.trim(), em = document.getElementById('femail').value.trim(), m = document.getElementById('fmsg').value.trim(), s = document.getElementById('formSuccess');
            ce('fname', 'nameError'); ce('femail', 'emailError'); ce('fmsg', 'messageError'); s.classList.remove('show');
            if (!n || n.length < 2) { se('fname', 'nameError', 'Please enter your name.'); ok = false; }
            if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { se('femail', 'emailError', 'Please enter a valid email.'); ok = false; }
            if (!m || m.length < 10) { se('fmsg', 'messageError', 'Message too short (min 10 chars).'); ok = false; }
            if (ok) { s.classList.add('show'); form.reset(); setTimeout(() => s.classList.remove('show'), 5000); }
        });
        ['fname', 'femail', 'fmsg'].forEach((id, i) => {
            const errs = ['nameError', 'emailError', 'messageError'];
            document.getElementById(id).addEventListener('input', () => ce(id, errs[i]));
        });
