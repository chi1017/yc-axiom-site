/* 英文版（/en/）用的介面文字 */
var YC_EN = /^en/i.test(document.documentElement.lang || '');
var YC_TX = {"工具載入的時間比平常久，可能是網路比較慢。": "The tool is taking longer than usual to load; your connection may be slow.", "重新載入": "Reload", "直接開啟工具 ↗": "Open the tool directly ↗", "工具載入中…": "Loading tool…", "切換為深色模式": "Switch to dark mode", "切換為淺色模式": "Switch to light mode", "會員選單": "Member menu", "會員登入": "Sign in", "會員登入或註冊": "Sign in or sign up", "會員專區": "Member area", "會員專區選單": "Member area menu", "我的網站": "My website", "網站編輯器": "Website editor", "管理後台": "Admin", "切換 Google 帳號": "Switch Google account", "登出": "Sign out", "首頁": "Home", "服務": "Services", "方案": "Plans", "網站租用": "Rental", "LINE 諮詢": "LINE", "SEO 優化": "SEO", "選單": "Menu", "主要分頁": "Main tabs", "返回上一頁": "Back", "本文目錄": "In this article", "本頁目錄": "On this page", "段": "sections", "回到頂端": "Back to top", "搜尋網站": "Search this site", "常用搜尋": "Popular searches", "找不到相關頁面，換個關鍵字試試，或直接問我們。": "No matching pages. Try another keyword, or just ask us.", "搜尋服務、價格、文章、工具…": "Search services, pricing, articles, tools…", "關閉": "Close"};
function ycT(s) { return (YC_EN && YC_TX[s]) || s; }


    /* ── Heading entrance ──
       Previously a character-scramble "decode" effect — replaced with a
       quiet fade + rise so headings feel considered rather than glitchy. */
    function decodeTextEffect(element) {
        if (element.hasAttribute('data-keep-html')) {
            // keep inner markup (e.g. the accent-coloured word) instead of flattening it to plain text
            if (!element.dataset.html) element.dataset.html = element.innerHTML;
            element.innerHTML = element.dataset.html;
        } else {
            element.innerText = element.dataset.original || element.innerText;
        }
        element.style.transition = 'none';
        element.style.opacity = '0';
        element.style.transform = 'translateY(10px)';
        void element.offsetHeight;
        element.style.transition = 'opacity 0.6s cubic-bezier(0.16,1,0.3,1), transform 0.6s cubic-bezier(0.16,1,0.3,1)';
        requestAnimationFrame(() => {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        });
    }

    /* ── Magnetic Physics Buttons ──
       Toned down further: low pull strength + a tight clamp, so it reads as
       a faint nudge toward the cursor rather than the button swinging. */
    if (window.innerWidth > 1024) {
        const MAG_STRENGTH = 0.12;
        const MAG_MAX = 7;
        document.querySelectorAll('.magnetic').forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                const tx = Math.max(-MAG_MAX, Math.min(MAG_MAX, x * MAG_STRENGTH));
                const ty = Math.max(-MAG_MAX, Math.min(MAG_MAX, y * MAG_STRENGTH));
                btn.style.transform = `translate(${tx}px, ${ty}px)`;
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = `translate(0px, 0px)`;
            });
        });
    }

    const REDUCE_MOTION = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const FINE_POINTER = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);

    /* ── Retina / High-DPI Hero Particle Canvas ──
       只在主視覺看得到、分頁在前景時才畫；連線合併成一條路徑、用距離平方比較，捲動時不再卡頓。 */
    const canvas = document.getElementById('hero-canvas');
    if (canvas && !REDUCE_MOTION) {
        const ctx = canvas.getContext('2d');
        const particles = [];
        let w = 0, h = 0, rect = null, mouseX = -999, mouseY = -999, rafId = 0, visible = true;
        function resizeCanvas() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = canvas.parentElement.clientWidth; h = canvas.parentElement.clientHeight;
            canvas.width = w * dpr; canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            rect = null;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas, { passive: true });
        window.addEventListener('scroll', () => { rect = null; }, { passive: true });
        if (FINE_POINTER) window.addEventListener('mousemove', (e) => {
            if (!visible) return;
            if (!rect) rect = canvas.getBoundingClientRect();
            mouseX = e.clientX - rect.left; mouseY = e.clientY - rect.top;
        }, { passive: true });
        const N = w < 768 ? 28 : 46;
        for (let i = 0; i < N; i++) {
            particles.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5, size: Math.random() * 2 + 1 });
        }
        const LINK2 = 120 * 120, MOUSE2 = 100 * 100;
        function drawParticles() {
            rafId = 0;
            ctx.clearRect(0, 0, w, h);
            ctx.fillStyle = 'rgba(181, 155, 106, 0.6)';
            ctx.beginPath();
            for (const p of particles) {
                p.x += p.vx; p.y += p.vy;
                if (p.x < 0 || p.x > w) p.vx *= -1;
                if (p.y < 0 || p.y > h) p.vy *= -1;
                ctx.moveTo(p.x + p.size, p.y); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            }
            ctx.fill();
            ctx.strokeStyle = 'rgba(181, 155, 106, 0.08)';
            ctx.beginPath();
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                for (let j = i + 1; j < particles.length; j++) {
                    const q = particles[j], dx = p.x - q.x, dy = p.y - q.y;
                    if (dx * dx + dy * dy < LINK2) { ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); }
                }
            }
            ctx.stroke();
            ctx.strokeStyle = 'rgba(181, 155, 106, 0.25)';
            ctx.beginPath();
            for (const p of particles) {
                const dx = p.x - mouseX, dy = p.y - mouseY;
                if (dx * dx + dy * dy < MOUSE2) { ctx.moveTo(p.x, p.y); ctx.lineTo(mouseX, mouseY); }
            }
            ctx.stroke();
            if (visible && !document.hidden) rafId = requestAnimationFrame(drawParticles);
        }
        const start = () => { if (!rafId && visible && !document.hidden) rafId = requestAnimationFrame(drawParticles); };
        if ('IntersectionObserver' in window) {
            new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) start(); else { cancelAnimationFrame(rafId); rafId = 0; } }).observe(canvas);
        }
        document.addEventListener('visibilitychange', start);
        start();
    }

    /* ── 3D Card Tilt Effect ──
       Kept intentionally understated: divisor pushed way up and each axis
       hard-clamped to ±TILT_MAX degrees, so even a wide card (about-features,
       form-box) never rotates further than a faint tilt — a hint of depth,
       not a wobble. */
    const TILT_MAX = 3.5;
    document.querySelectorAll('.tilt-card').forEach(card => {
        // Cards that contain links/buttons/fields stay still: a tilting, moving target made them jittery and hard to click.
        if (card.querySelector('a, button, input, textarea, select')) return;
        // Measure once on enter: re-measuring a rotated card every move feeds back into the tilt and makes it shake.
        let rect = null;
        card.addEventListener('mouseenter', () => { rect = card.getBoundingClientRect(); });
        card.addEventListener('mousemove', (e) => {
            if (!rect) rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = Math.max(-TILT_MAX, Math.min(TILT_MAX, (y - centerY) / 42));
            const rotateY = Math.max(-TILT_MAX, Math.min(TILT_MAX, (centerX - x) / 42));

            card.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateY(0px)';
        });
    });

    /* ── Number Counter Animation ── */
    function animateCounters() {
        document.querySelectorAll('.counter').forEach(counter => {
            const target = +counter.getAttribute('data-target');
            let count = 0;
            const speed = Math.max(1, target / 30);
            
            const updateCount = () => {
                count += speed;
                if (count < target) {
                    counter.innerText = Math.ceil(count);
                    setTimeout(updateCount, 35);
                } else {
                    counter.innerText = target;
                }
            };
            updateCount();
        });
    }

    /* ── Scroll Progress Bar（減少動態效果時不啟用）── */
    if (!REDUCE_MOTION) window.addEventListener('scroll', () => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        const bar = document.getElementById('scroll-progress'); if (bar) bar.style.width = scrolled + '%';
    });

    /* ── IntersectionObserver Scroll Reveal & Text Decode Trigger ── */
    let counterTriggered = false;
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                if (!counterTriggered && entry.target.querySelector('.counter')) {
                    animateCounters();
                    counterTriggered = true;
                }
                const decodeEl = entry.target.querySelector('.decode-text');
                if (decodeEl && !decodeEl.dataset.decoded) {
                    decodeTextEffect(decodeEl);
                    decodeEl.dataset.decoded = "true";
                }
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    /* 自訂游標跟隨圈已移除：用系統游標，操作不延遲。 */

    /* ── Portfolio Filter System ── */
    function filterWorks(category, btn) {
        document.querySelectorAll('.works-filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const items = document.querySelectorAll('.work-item');
        items.forEach(item => {
            const categories = item.dataset.category.split(' ');
            if (category === 'all' || categories.includes(category)) {
                item.classList.remove('hidden');
                item.classList.add('fade-in');
            } else {
                item.classList.add('hidden');
                item.classList.remove('fade-in');
            }
        });
    }

    /* ── FAQ Accordion ── */
    function toggleFaq(element) {
        const item = element.parentElement;
        const open = item.classList.toggle('open');
        element.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    function faqKeydown(e, element) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
            e.preventDefault();
            toggleFaq(element);
        }
    }

    /* ── Pricing Tabs ── */
    function switchTab(id) {
        document.querySelectorAll('.pricing-tab').forEach((t, i) => {
            t.classList.toggle('active', (t.getAttribute('data-tab') || ['list','buyout','monthly'][i]) === id);
        });
        document.querySelectorAll('.pricing-panel').forEach(p => p.classList.remove('active'));
        document.getElementById('tab-' + id).classList.add('active');
    }

    /* ── Page Navigation ── */
    /* ── 內嵌工具：載入完成就隱藏「工具載入中…」；10 秒仍未完成，顯示重新載入與直接開啟的連結 ── */
    (function () {
        Array.prototype.forEach.call(document.querySelectorAll('.seo-tool-iframe-inner'), function (box) {
            var fr = box.querySelector('iframe'), ld = box.querySelector('.seo-tool-loading');
            if (!fr || !ld) return;
            function done() { box.classList.add('loaded'); ld.hidden = true; }
            if (box.classList.contains('loaded')) { done(); return; }
            fr.addEventListener('load', done);
            setTimeout(function () {
                if (box.classList.contains('loaded')) return;
                var src = fr.getAttribute('src') || '';
                ld.innerHTML = '<div class="seo-tool-slow"><p>' + ycT('工具載入的時間比平常久，可能是網路比較慢。') + '</p>' +
                    '<div class="seo-tool-slow-actions"><button type="button" class="btn-primary">' + ycT('重新載入') + '</button>' +
                    '<a class="btn-secondary" href="' + src.replace(/"/g, '&quot;') + '" target="_blank" rel="noopener">' + ycT('直接開啟工具 ↗') + '</a></div></div>';
                ld.querySelector('button').addEventListener('click', function () {
                    ld.innerHTML = '<span class="seo-tool-spinner"></span>' + ycT('工具載入中…');
                    fr.src = src;
                });
            }, 10000);
        });
    })();

    /* ── SEO tool: auto-size the embedded tool so it scrolls with the page (no inner scrollbar) ── */
    (function () {
        var fr = document.getElementById('seoToolFrame');
        if (!fr) return;
        var raf = 0;
        function sendViewport() {
            raf = 0;
            if (!fr.contentWindow) return;
            var r = fr.getBoundingClientRect();
            // 上方導覽列與手機的下方分頁列會蓋住畫面，扣掉之後才是看得到的範圍
            var nv = document.querySelector('nav'), tb = document.getElementById('yc-tabbar');
            var head = nv ? Math.max(0, nv.getBoundingClientRect().bottom) : 96;
            var foot = tb && getComputedStyle(tb).display !== 'none' ? tb.getBoundingClientRect().height : 0;
            var top = Math.max(0, head - r.top);
            var bottom = Math.min(r.height, window.innerHeight - foot - r.top);
            fr.contentWindow.postMessage({ type: 'seo-viewport', top: top, height: Math.max(0, bottom - top) }, '*');
        }
        function queue() { if (!raf) raf = requestAnimationFrame(sendViewport); }
        window.addEventListener('scroll', queue, { passive: true });
        window.addEventListener('resize', queue);
        // 工具檢測完成：捲動外層頁面，讓分數區塊完整出現在上方導覽列與手機底部選單之間
        var scrollWant = null, scrollTimer = 0;
        function scrollToScore() {
            scrollTimer = 0;
            var d = scrollWant; if (!d) return; scrollWant = null;
            var nv = document.querySelector('body>nav') || document.querySelector('nav'), tb = document.getElementById('yc-tabbar');
            var ns = nv && getComputedStyle(nv);
            var head = nv && (ns.position === 'fixed' || ns.position === 'sticky') ? nv.getBoundingClientRect().height + (parseFloat(ns.top) || 0) : 0;
            var foot = tb && getComputedStyle(tb).display !== 'none' ? tb.getBoundingClientRect().height : 0;
            var avail = window.innerHeight - head - foot;
            var top = window.scrollY + fr.getBoundingClientRect().top + d.top;
            var gap = Math.max(8, Math.min(24, (avail - d.height) / 2));
            var y = Math.max(0, top - head - gap);
            var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
            window.scrollTo({ top: y, behavior: reduce ? 'instant' : 'smooth' });
        }
        window.addEventListener('message', function (e) {
            if (e.source === fr.contentWindow && e.data && e.data.type === 'seo-tool-scroll') {
                scrollWant = { top: Number(e.data.top) || 0, height: Number(e.data.height) || 0 };
                clearTimeout(scrollTimer); scrollTimer = setTimeout(scrollToScore, 60);
                return;
            }
            if (e.source !== fr.contentWindow || !e.data || e.data.type !== 'seo-tool-height') return;
            var h = Math.ceil(e.data.height);
            if (h > 200) fr.style.height = h + 'px';
            queue();
        });
        fr.addEventListener('load', queue);
    })();

    
    /* ── Page load: tracking + heading entrance ── */
    (function () {
        function ready() {
            if (window.ycTrack) window.ycTrack.page();
            var active = document.querySelector('.page.active');
            var h = active && active.id !== 'page-home' && active.querySelector('.decode-text');
            if (h && typeof decodeTextEffect === 'function') decodeTextEffect(h);
        }
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
    })();

    function toggleMobileMenu() {
        const m = document.getElementById('mobile-menu');
        m.classList.toggle('open');
        document.body.style.overflow = m.classList.contains('open') ? 'hidden' : '';
    }
    // 手機選單：按 Esc 關閉
    document.addEventListener('keydown', function (e) {
        var m = document.getElementById('mobile-menu');
        if (e.key === 'Escape' && m && m.classList.contains('open')) toggleMobileMenu();
    });

;

(function(){
    if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var hero = document.querySelector('#page-home .hero');
    var frame = hero ? hero.querySelector('.hero-logo-frame') : null;
    var ring2 = hero ? hero.querySelector('.hero-logo-ring-2') : null;

    var glows = Array.prototype.slice.call(document.querySelectorAll('.page-header-glow'));

    if(!frame && !ring2 && !glows.length) return;

    var ticking = false;
    function update(){
        var y = window.scrollY || window.pageYOffset;

        if(hero){
            var heroH = hero.offsetHeight;
            if(y < heroH){
                if(frame) frame.style.transform = 'translateZ(0) translateY(' + (y * 0.12).toFixed(2) + 'px)';
                if(ring2) ring2.style.transform = 'translateY(' + (y * 0.22).toFixed(2) + 'px)';
            }
        }

        for(var i = 0; i < glows.length; i++){
            var g = glows[i];
            if(g.offsetParent === null) continue; // hidden (inactive) page — skip
            if(y < 640){
                g.style.transform = 'translateY(' + (y * 0.18).toFixed(2) + 'px)';
            }
        }

        ticking = false;
    }
    window.addEventListener('scroll', function(){
        if(!ticking){ window.requestAnimationFrame(update); ticking = true; }
    }, {passive: true});
})();

;

/* Theme toggle: dark (default) / light, remembered per visitor */
(function () {
    var root = document.documentElement;
    var meta = document.querySelector('meta[name="theme-color"]');
    function current() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
    function sync() {
        var light = current() === 'light';
        var btn = document.getElementById('theme-toggle');
        if (btn) {
            var label = light ? ycT('切換為深色模式') : ycT('切換為淺色模式');
            btn.setAttribute('aria-label', label);
            btn.setAttribute('title', label);
        }
        if (meta) meta.setAttribute('content', light ? '#F6F3EC' : '#B59B6A');
    }
    window.toggleTheme = function () {
        var next = current() === 'light' ? 'dark' : 'light';
        root.classList.add('theme-anim');
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('yc-theme', next); } catch (e) {}
        sync();
        setTimeout(function () { root.classList.remove('theme-anim'); }, 400);
    };
    sync();
})();

;

/* Hero 3D monogram: lazy, idle-built, pauses off-screen, skipped for reduced-motion. Flat SVG is the fallback. */
(function(){
    var mark = document.querySelector('.logo-mark--hero');
    var obj = document.getElementById('logo3dObj');
    if(!mark || !obj) return;
    if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var built = false, running = false, visible = false, rafId = null;
    var rx = 0, ry = 0, tx = 0, ty = 0, t0 = 0, pointerOn = false, px = 0, py = 0;

    function build(){
        if(built) return; built = true;
        var html = '', i, n, z, b;
        n = 10;
        for(i = 0; i < n; i++){
            z = -14 + i * 2.6; b = (0.45 + 0.55 * (i / (n - 1))).toFixed(2);
            html += '<svg class="logo3d-layer" viewBox="0 0 64 64" fill="none" style="transform:translateZ(' + z.toFixed(1) + 'px);filter:brightness(' + b + ')"><use href="#ring3d"/></svg>';
        }
        n = 12;
        for(i = 0; i < n; i++){
            z = 18 + i * 2.4; b = (0.4 + 0.6 * (i / (n - 1))).toFixed(2);
            html += '<svg class="logo3d-layer" viewBox="0 0 64 64" fill="none" style="transform:translateZ(' + z.toFixed(1) + 'px);filter:brightness(' + b + ')' + (i === n - 1 ? ' drop-shadow(0 0 4px rgba(95,163,150,.7))' : '') + '"><use href="#y3d"/></svg>';
        }
        obj.innerHTML = html;
        // 3D layers are in the DOM; reveal on the next frame so the cross-fade runs
        requestAnimationFrame(function(){ mark.classList.add('is-3d'); });
    }

    function loop(t){
        if(!running) return;
        if(!t0) t0 = t;
        if(pointerOn && !coarse){
            ty = px * 40; tx = -py * 22;
        } else {
            ty = Math.sin((t - t0) / 1700) * 18;
            tx = Math.cos((t - t0) / 2300) * 6;
        }
        rx += (tx - rx) * 0.08; ry += (ty - ry) * 0.08;
        obj.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
        rafId = requestAnimationFrame(loop);
    }
    function start(){ if(running || !visible || document.hidden) return; running = true; rafId = requestAnimationFrame(loop); }
    function stop(){ running = false; if(rafId){ cancelAnimationFrame(rafId); rafId = null; } }

    if(!coarse){
        window.addEventListener('pointermove', function(e){
            var r = mark.getBoundingClientRect();
            if(!r.width) return;
            px = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)));
            py = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)));
            pointerOn = true;
        }, {passive: true});
        document.addEventListener('pointerleave', function(){ pointerOn = false; });
    }
    document.addEventListener('visibilitychange', function(){ document.hidden ? stop() : start(); });

    function init(){
        if(!('IntersectionObserver' in window)) return;
        var io = new IntersectionObserver(function(es){
            visible = es[0].isIntersecting;
            if(visible){
                (window.requestIdleCallback || function(f){ setTimeout(f, 200); })(function(){ build(); start(); });
            } else stop();
        }, {threshold: 0.1});
        io.observe(mark);
    }
    if(document.readyState === 'complete') init(); else window.addEventListener('load', init);
})();

/* ── 導覽列「會員專區」入口：未登入顯示「會員登入」；已登入顯示「會員專區」下拉選單（會員專區／我的網站／網站編輯器／管理後台／登出） ──
   不需要在每一頁載入 Supabase：用瀏覽器裡的登入紀錄判斷狀態，只有按「登出」時才會載入登入元件。 */
(function () {
    'use strict';
    var navRight = document.querySelector('nav .nav-right');
    if (!navRight || document.getElementById('yc-nav-member')) return;
    var me = document.querySelector('script[src*="assets/site.js"], script[src*="assets/dist/site.min.js"]');
    var root = me ? new URL(me.src.indexOf('/assets/dist/') > -1 ? '../../' : '../', me.src).href : location.origin + '/';
    var CFG = window.YC_CONFIG || {};
    var ref = 'gatgcuntwqibpxhjviqw';
    try { if (CFG.supabaseUrl) ref = new URL(CFG.supabaseUrl).hostname.split('.')[0]; } catch (e) {}
    var KEY = 'sb-' + ref + '-auth-token';

    // 回傳 null（未登入）或 { admin: 是否為管理員 }
    function readState() {
        try {
            var raw = localStorage.getItem(KEY);
            if (!raw) return null;
            var o = JSON.parse(raw);
            if (!o || !(o.access_token || o.refresh_token)) return null;
            var admin = false;
            try {
                var pl = JSON.parse(decodeURIComponent(escape(atob(String(o.access_token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))));
                admin = !!(pl && pl.app_metadata && pl.app_metadata.role === 'admin');
            } catch (e) {}
            return { admin: admin };
        } catch (e) { return null; }
    }
    function loadScript(src) {
        return new Promise(function (ok, no) {
            var s = document.createElement('script');
            s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s);
        });
    }
    async function signOut() {
        try {
            if (window.YC && typeof window.YC.signOut === 'function') {
                await window.YC.signOut();
            } else {
                if (!window.YC_CONFIG) await loadScript(root + 'assets/supabase-config.js');
                if (!window.supabase) await loadScript(root + 'assets/vendor/supabase-2.117.2.min.js');
                var c = window.YC_CONFIG;
                if (window.supabase && c && c.supabaseUrl) {
                    await window.supabase.createClient(c.supabaseUrl, c.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: false, detectSessionInUrl: false } }).auth.signOut();
                }
            }
        } catch (e) { /* 連線失敗時仍清掉這台裝置上的登入紀錄 */ }
        try { localStorage.removeItem(KEY); } catch (e) {}
        render();
    }

    var st = document.createElement('style');
    st.textContent =
        '.nav-member{position:relative;display:flex;align-items:center;margin-right:4px}' +
        '.nav-member>a{font-family:var(--f-ui);font-size:13px;font-weight:600;letter-spacing:.05em;color:var(--accent);padding:8px 6px;text-decoration:none;white-space:nowrap;transition:color .2s}' +
        '.nav-member>a:hover{color:var(--text-bright)}' +
        '.nav-member.has-menu>a::after{content:"";display:inline-block;margin-left:6px;width:5px;height:5px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:translateY(-2px) rotate(45deg)}' +
        '.nav-member-menu{position:absolute;top:100%;right:0;min-width:176px;margin:0;padding:12px 0 0;list-style:none;opacity:0;visibility:hidden;transition:opacity .18s,visibility .18s;z-index:60}' +
        '.nav-member-menu::before{content:"";position:absolute;inset:12px 0 0 0;background:var(--surface);border:1px solid var(--border);border-radius:10px;box-shadow:0 14px 34px rgba(0,0,0,.28);z-index:-1}' +
        '.nav-member.has-menu:hover .nav-member-menu,.nav-member.has-menu:focus-within .nav-member-menu{opacity:1;visibility:visible}' +
        '.nav-member-menu li{padding:0 6px}.nav-member-menu li:first-child{padding-top:6px}.nav-member-menu li:last-child{padding-bottom:6px}' +
        '.nav-member-menu a,.nav-member-menu button{display:block;width:100%;text-align:left;box-sizing:border-box;padding:9px 12px;border:none;background:none;border-radius:7px;cursor:pointer;font-family:var(--f-ui);font-size:14px;font-weight:500;color:var(--text);text-decoration:none;white-space:nowrap;letter-spacing:0}' +
        '.nav-member-menu a:hover,.nav-member-menu button:hover,.nav-member-menu a:focus-visible,.nav-member-menu button:focus-visible{background:var(--accent-dim);color:var(--accent)}' +
        '.nav-member-menu .sep{height:1px;margin:4px 12px;background:var(--border);padding:0}' +
        '@media (max-width:768px){.nav-member{display:none}}';
    document.head.appendChild(st);

    var wrap = document.createElement('div');
    wrap.id = 'yc-nav-member'; wrap.className = 'nav-member';
    var link = document.createElement('a');
    link.href = root + 'dashboard/';
    var menu = document.createElement('ul');
    menu.className = 'nav-member-menu'; menu.setAttribute('aria-label', ycT('會員選單'));
    wrap.appendChild(link); wrap.appendChild(menu);
    navRight.insertBefore(wrap, navRight.firstChild);

    function item(label, href) {
        var li = document.createElement('li'), a = document.createElement('a');
        a.href = href; a.textContent = label; li.appendChild(a); return li;
    }
    var mm = document.getElementById('mobile-menu');
    var mobileEls = [];
    function clearMobile() { mobileEls.forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); }); mobileEls = []; }
    function addMobile(label, href, onclick) {
        if (!mm) return;
        var a = document.createElement('a');
        a.className = 'mobile-nav-btn mobile-member'; a.href = href; a.textContent = label;
        if (onclick) a.onclick = function (e) { e.preventDefault(); onclick(); };
        mm.appendChild(a); mobileEls.push(a);
    }

    var last = '';
    function render() {
        var s = readState();
        var sig = s ? (s.admin ? 'admin' : 'member') : 'out';
        if (sig === last) return;
        last = sig;
        menu.innerHTML = '';
        clearMobile();
        if (!s) {
            link.textContent = ycT('會員登入');
            link.setAttribute('aria-label', ycT('會員登入或註冊'));
            wrap.classList.remove('has-menu');
            addMobile(ycT('會員登入'), root + 'dashboard/');
            return;
        }
        link.textContent = ycT('會員專區');
        link.setAttribute('aria-label', ycT('會員專區選單'));
        wrap.classList.add('has-menu');
        menu.appendChild(item(ycT('會員專區'), root + 'dashboard/'));
        menu.appendChild(item(ycT('我的網站'), root + 'dashboard/#dash-site'));
        menu.appendChild(item(ycT('網站編輯器'), root + 'builder/'));
        if (s.admin) menu.appendChild(item(ycT('管理後台'), root + 'admin/'));
        var sep = document.createElement('li'); sep.className = 'sep'; sep.setAttribute('role', 'separator'); menu.appendChild(sep);
        menu.appendChild(item(ycT('切換 Google 帳號'), root + 'dashboard/?switch=1'));
        var lo = document.createElement('li'), b = document.createElement('button');
        b.type = 'button'; b.textContent = ycT('登出'); b.onclick = signOut; lo.appendChild(b); menu.appendChild(lo);
        addMobile(ycT('會員專區'), root + 'dashboard/');
        addMobile(ycT('網站編輯器'), root + 'builder/');
        if (s.admin) addMobile(ycT('管理後台'), root + 'admin/');
        addMobile(ycT('切換 Google 帳號'), root + 'dashboard/?switch=1');
        addMobile(ycT('登出'), '#', signOut);
    }
    render();
    window.addEventListener('storage', render);
    setInterval(render, 1500);
})();

/* ── 手機版（App 樣式）：下方固定分頁列（首頁／服務／網站租用／LINE 諮詢／選單）。
   只在手機寬度顯示；選單鍵打開原本的全螢幕選單，Threads、Instagram 移到選單最下面。 ── */
(function () {
    'use strict';
    if (/\/admin\//.test(location.pathname)) return;
    var preset = document.getElementById('yc-tabbar');   // 頁面裡已經寫好分頁列（直接顯示，不用等程式）：只補上互動
    var mm = document.getElementById('mobile-menu');
    var me = document.querySelector('script[src*="assets/site.js"], script[src*="assets/dist/site.min.js"]');
    var root = me ? new URL(me.src.indexOf('/assets/dist/') > -1 ? '../../' : '../', me.src).href : location.origin + '/';
    var rel = location.href.indexOf(root) === 0 ? location.href.slice(root.length).split(/[?#]/)[0] : '';
    var rel0 = rel.replace(/^en\//, '');
    var cur = (rel0 === '' || rel0 === 'index.html') ? 'home' : /^services\/(seo-performance|geo-optimization)\//.test(rel0) ? 'seo' : /^rental\//.test(rel0) ? 'rental' : '';
    var lineA = document.querySelector('a.line-float');
    var ico = function (d) { return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
    var tabs = [
        { k: 'home', href: root + (YC_EN ? 'en/' : ''), label: ycT('首頁'), icon: ico('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>') },
        { k: 'rental', href: root + (YC_EN ? 'en/' : '') + 'rental/', label: ycT('網站租用'), icon: ico('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>') },
        { k: 'seo', href: root + (YC_EN ? 'en/' : '') + 'services/seo-performance/', label: ycT('SEO 優化'), icon: ico('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/><path d="M8.5 11.5l1.8 1.8 3.2-3.6"/>') },
        { k: 'line', href: lineA ? lineA.getAttribute('href') : '', label: ycT('LINE 諮詢'), icon: lineA && lineA.querySelector('svg') ? lineA.querySelector('svg').outerHTML.replace(/width="\d+"/, 'width="24"').replace(/height="\d+"/, 'height="24"') : '' },
        { k: 'menu', label: ycT('選單'), icon: ico('<path d="M4 7h16M4 12h16M4 17h16"/>') }
    ];
    var nav = preset;
    if (!nav) {
    var nav = document.createElement('div');   // 不用 <nav>：網站樣式裡的 nav 規則是給上方導覽列的
    nav.id = 'yc-tabbar'; nav.className = 'tabbar'; nav.setAttribute('role', 'navigation'); nav.setAttribute('aria-label', ycT('主要分頁'));
    tabs.forEach(function (t) {
        if (t.k === 'line' && !t.href) return;
        var el;
        if (t.k === 'menu') {
            if (!mm) return;
            el = document.createElement('button'); el.type = 'button';
            el.setAttribute('aria-expanded', 'false'); el.setAttribute('aria-controls', 'mobile-menu');
            el.addEventListener('click', function () { if (typeof toggleMobileMenu === 'function') toggleMobileMenu(); });
        } else {
            el = document.createElement('a'); el.href = t.href;
            if (t.k === 'line') { el.target = '_blank'; el.rel = 'noopener'; el.className = 'tab-line'; el.setAttribute('aria-label', lineA.getAttribute('aria-label') || ycT('LINE 諮詢')); }
            if (t.k === cur) el.setAttribute('aria-current', 'page');
        }
        el.dataset.k = t.k;
        el.innerHTML = t.icon + '<span>' + t.label + '</span>';
        nav.appendChild(el);
    });
    document.body.appendChild(nav);
    }
    document.documentElement.classList.add('has-tabbar');
    // 返回鍵（首頁以外）：從本站其他頁進來就回上一頁；直接打開（或從主畫面的 App 打開）就回上一層
    var inner = document.querySelector('nav .nav-inner');
    if (rel && rel !== 'index.html' && inner && !document.getElementById('yc-back')) {
        var parts = rel.replace(/index\.html$/, '').split('/').filter(Boolean);
        var up = parts.length > 1 ? root + parts.slice(0, -1).join('/') + '/' : root;
        var back = document.createElement('button');
        back.type = 'button'; back.id = 'yc-back'; back.className = 'nav-back'; back.setAttribute('aria-label', ycT('返回上一頁'));
        back.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
        back.addEventListener('click', function () {
            var fromSite = false;
            try { fromSite = !!document.referrer && new URL(document.referrer).href.indexOf(root) === 0 && document.referrer !== location.href; } catch (e) {}
            if (fromSite && history.length > 1) history.back(); else location.href = up;
        });
        inner.insertBefore(back, inner.firstChild);
        document.documentElement.classList.add('has-back');
    }
    if (mm) {
        // 選單打開時，「選單」分頁亮起
        var mb = nav.querySelector('[data-k="menu"]');
        new MutationObserver(function () { if (mb) mb.setAttribute('aria-expanded', mm.classList.contains('open') ? 'true' : 'false'); }).observe(mm, { attributes: true, attributeFilter: ['class'] });
        // Threads、Instagram：手機上放進選單
        var sf = document.querySelectorAll('.social-float a.sf-threads, .social-float a.sf-ig');
        if (sf.length && !mm.querySelector('.mobile-social')) {
            var row = document.createElement('div'); row.className = 'mobile-social';
            sf.forEach(function (a) { var c = a.cloneNode(true); c.removeAttribute('data-tip'); c.className = 'mobile-social-a'; c.insertAdjacentHTML('beforeend', '<span>' + (a.classList.contains('sf-ig') ? 'Instagram' : 'Threads') + '</span>'); row.appendChild(c); });
            mm.appendChild(row);
        }
        // 中英切換：手機上表頭放不下，放進選單
        var lt = document.querySelector('.nav-right .lang-toggle');
        if (lt && !mm.querySelector('.mobile-lang')) {
            var la = lt.cloneNode(true); la.className = 'mobile-social-a mobile-lang';
            la.textContent = YC_EN ? '中文版' : 'English';
            var lr = document.createElement('div'); lr.className = 'mobile-social'; lr.appendChild(la);
            mm.appendChild(lr);
        }
    }
})();

/* ── 早鳥滑出卡片（設定來自後台「價格與活動」，建置時寫成 /assets/site-promo.json）──
   只在設定的頁面出現；捲動到設定的百分比或停留設定的秒數（先到為準）才滑出。
   不用遮罩、不鎖捲動；手機版在下方分頁列上方。工具頁、編輯器、會員專區、後台一律不顯示。 */
(function () {
    var PV = window.YC_PROMO_PREVIEW;   // 後台預覽：直接用傳入的設定，立刻顯示、不記錄關閉
    var path = PV ? PV.path : location.pathname;
    if (/^\/(seo|geo|tools|builder|dashboard|admin)\//.test(path)) return;
    if (!window.fetch && !PV) return;
    var KEY = 'yc-promo-card';
    var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    function ga(e) { try { if (window.gtag) window.gtag('event', e, { placement: 'card' }); } catch (x) { /* ignore */ } }
    function allowed(pages) {
        return (pages || []).some(function (p) { return p.slice(-1) === '*' ? path.indexOf(p.slice(0, -1)) === 0 : (path === p || path === p + 'index.html'); });
    }
    if (YC_EN && !PV) return;
    (PV ? Promise.resolve(PV.cfg) : fetch('/assets/site-promo.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; })).then(function (cfg) {
        var c = cfg && cfg.card;
        if (!c || !c.show || !allowed(c.pages)) return;
        var now = Date.now();
        if (c.start && now < Date.parse(c.start)) return;
        if (c.end && now > Date.parse(c.end)) return;
        if (!PV) { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && v.id === c.id && now - v.t < (c.dismiss_days || 0) * 864e5) return; } catch (e) { /* 讀不到就照常顯示 */ } }
        var shown = false, timer = 0;
        function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }
        function show() {
            if (shown) return; shown = true; clearTimeout(timer); window.removeEventListener('scroll', onScroll);
            var el = document.createElement('aside');
            el.className = 'yc-card' + (reduce ? ' yc-card--still' : '');
            el.setAttribute('aria-label', '優惠資訊');
            el.innerHTML = '<button type="button" class="yc-card-x" aria-label="關閉優惠卡片">×</button>' +
                '<p class="yc-card-t">' + esc(c.title) + '</p>' + (c.body ? '<p class="yc-card-d">' + esc(c.body) + '</p>' : '') +
                '<div class="yc-card-a">' + (c.b1_text ? '<a class="yc-card-b1" href="' + esc(c.b1_link) + '">' + esc(c.b1_text) + '</a>' : '') +
                (c.b2_text ? '<a class="yc-card-b2" href="' + esc(c.b2_link) + '"' + (/^https?:/.test(c.b2_link || '') && (c.b2_link || '').indexOf(location.host) < 0 ? ' target="_blank" rel="noopener"' : '') + '>' + esc(c.b2_text) + '</a>' : '') + '</div>';
            document.body.appendChild(el);
            requestAnimationFrame(function () { el.classList.add('is-in'); });
            ga('early_bird_view');
            function close() {
                el.classList.remove('is-in'); setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, reduce ? 0 : 260);
                document.removeEventListener('keydown', onKey);
                if (!PV) { try { localStorage.setItem(KEY, JSON.stringify({ id: c.id, t: Date.now() })); } catch (e) { /* ignore */ } ga('early_bird_close'); }
            }
            function onKey(e) { if (e.key === 'Escape') close(); }
            el.querySelector('.yc-card-x').addEventListener('click', close);
            Array.prototype.forEach.call(el.querySelectorAll('a'), function (a) { a.addEventListener('click', function () { ga('early_bird_click'); }); });
            document.addEventListener('keydown', onKey);
        }
        function onScroll() {
            var h = document.documentElement.scrollHeight - window.innerHeight;
            if (h > 0 && (window.scrollY / h) * 100 >= (c.scroll_pct || 0)) show();
        }
        if (PV) { show(); return; }
        if (c.scroll_pct > 0) window.addEventListener('scroll', onScroll, { passive: true });
        if (c.delay_sec > 0) timer = setTimeout(show, c.delay_sec * 1000);
        if (!(c.scroll_pct > 0) && !(c.delay_sec > 0)) show();
    }).catch(function () { /* 讀不到設定就不顯示 */ });
})();

/* ── 好用小工具：站內搜尋、文章目錄、回到頂端、LINE 諮詢帶上來源頁 ── */
(function () {
    'use strict';
    if (/^\/(admin|dashboard|builder|demo)\//.test(location.pathname)) return;
    var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var ga = function (e, p) { try { if (window.gtag) window.gtag('event', e, p || {}); } catch (x) { /* ignore */ } };
    var pageName = function () {
        var h = document.querySelector('main h1');
        var t = h ? (h.innerText || h.textContent || '').split('\n')[0] : document.title.split(/[｜|]| - /)[0];
        return t.replace(/[.。]\s*$/, '').trim().slice(0, 30);
    };

    // 1. LINE 諮詢：手機點下去直接開聊天並帶一句開場白（看得出客人是從哪一頁來的）；同時記錄點擊來源
    var LINE_ID = '%40788cblaq';
    var mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href*="line.me/R/ti/p/' + LINE_ID + '"]');
        if (!a) return;
        var where = a.closest('#yc-tabbar') ? 'tabbar' : a.closest('nav,#mobile-menu') ? 'menu' : a.closest('footer') ? 'footer' : a.closest('.social-float,.line-float') ? 'float' : a.closest('.yc-card') ? 'card' : 'page';
        ga('line_click', { link_area: where, page_name: pageName() });
        if (!mobile) return;
        // 服務、行業、方案頁直接帶出「想問哪一項」，其他頁帶出從哪一頁來
        var svc = /^\/(en\/)?(services|industries)\/[^/]+\/?$/.test(location.pathname) || /^\/(en\/)?pricing\//.test(location.pathname);
        var msg = YC_EN ? (svc ? 'Hi, I\'d like to ask about ' + pageName() + ': ' : 'Hi, I found you on your website (' + pageName() + '). I\'d like to ask about: ')
            : (svc ? '你好，我想詢問「' + pageName() + '」：' : '你好，我在官網「' + pageName() + '」看到你們，想詢問：');
        a.href = 'https://line.me/R/oaMessage/' + LINE_ID + '/?' + encodeURIComponent(msg);
    }, true);

    // 1b. 聯絡頁快速詢問：不存資料庫，把填的內容整理成訊息，交給 LINE 或 Email 送出
    var qi = document.getElementById('quick-inquiry');
    if (qi) qi.addEventListener('submit', function (e) {
        e.preventDefault();
        var via = (e.submitter && e.submitter.getAttribute('data-via')) || 'line';
        var f = qi.elements, note = qi.querySelector('.qi-note');
        var name = (f.name.value || '').trim();
        if (!name) { note.textContent = YC_EN ? 'Please tell us your name.' : '請先填寫怎麼稱呼你。'; note.classList.add('is-err'); f.name.focus(); return; }
        note.classList.remove('is-err');
        var needs = Array.prototype.filter.call(qi.querySelectorAll('input[name=need]'), function (c) { return c.checked; }).map(function (c) { return (c.nextElementSibling && c.nextElementSibling.textContent) || c.value; });
        var L = YC_EN ? ['Hi, I\'d like a quote.', 'Name', 'Business', 'Interested in', 'Budget', 'Notes', 'Not sure'] : ['你好，我想詢問網站服務。', '稱呼', '店名／行業', '想做', '預算', '補充', '還不確定'];
        var lines = [L[0], L[1] + '：' + name];
        if (f.biz.value.trim()) lines.push(L[2] + '：' + f.biz.value.trim());
        lines.push(L[3] + '：' + (needs.length ? needs.join('、') : L[6]));
        lines.push(L[4] + '：' + (f.budget.value || L[6]));
        if (f.note.value.trim()) lines.push(L[5] + '：' + f.note.value.trim());
        var msg = lines.join('\n');
        ga('quick_inquiry', { via: via, needs: needs.join(',') || 'none' });
        try { navigator.clipboard && navigator.clipboard.writeText(msg); } catch (err) {}
        if (via === 'mail') {
            location.href = 'mailto:ycaxiom@gmail.com?subject=' + encodeURIComponent((YC_EN ? 'Website inquiry: ' : '網站詢問：') + name) + '&body=' + encodeURIComponent(msg);
            note.textContent = YC_EN ? 'Your email app is opening. Just press send.' : '正在打開 Email，按傳送就完成了。';
        } else {
            window.open('https://line.me/R/oaMessage/' + LINE_ID + '/?' + encodeURIComponent(msg), '_blank', 'noopener');
            note.textContent = YC_EN ? 'LINE is opening with your message ready. The text is also copied, in case you need to paste it.' : '正在打開 LINE，訊息已經幫你填好，按傳送即可。內容也已複製，需要時可以直接貼上。';
        }
    });

    // 2. 文章目錄：文章頁小標有 4 個以上，就在第一個小標前放一個可收合的目錄
    // 服務頁與行業頁：大標 4 個以上，也放一個段落目錄
    if (/\/(services|industries)\/[^/]+\/?$/.test(location.pathname)) {
        var shs = Array.prototype.filter.call(document.querySelectorAll('main h2.sp-h2'), function (h) { return !h.closest('.faq-section,.sp-related,aside') && !h.classList.contains('sp-h2--sm'); });
        if (shs.length >= 4) {
            var sitems = shs.map(function (h, i) {
                if (!h.id) h.id = 'sec-' + (i + 1);
                return '<li><a href="#' + h.id + '">' + esc((h.textContent || '').trim()) + '</a></li>';
            }).join('');
            var stoc = document.createElement('details');
            stoc.className = 'yc-toc yc-toc--svc';
            if (window.innerWidth >= 900) stoc.open = true;
            stoc.innerHTML = '<summary>' + ycT('本頁目錄') + '<span class="yc-toc-n">' + shs.length + ' ' + ycT('段') + '</span></summary><ol>' + sitems + '</ol>';
            var anchor = document.querySelector('main .sp-plain') || shs[0].previousElementSibling;
            if (anchor && anchor.parentNode === shs[0].parentNode && anchor.classList.contains('sp-plain')) anchor.parentNode.insertBefore(stoc, anchor.nextSibling);
            else shs[0].parentNode.insertBefore(stoc, shs[0]);
        }
    }
    var body = document.querySelector('.article-body');
    if (body && /\/(articles|learn)\/[^/]+\/?$/.test(location.pathname)) {
        var hs = Array.prototype.filter.call(body.querySelectorAll('h2'), function (h) { return !h.closest('.faq-section,.cta-box,aside'); });
        if (hs.length >= 4) {
            var items = hs.map(function (h, i) {
                if (!h.id) h.id = 'sec-' + (i + 1);
                return '<li><a href="#' + h.id + '">' + esc((h.textContent || '').trim()) + '</a></li>';
            }).join('');
            var toc = document.createElement('details');
            toc.className = 'yc-toc';
            if (window.innerWidth >= 900) toc.open = true;
            toc.innerHTML = '<summary>' + ycT('本文目錄') + '<span class="yc-toc-n">' + hs.length + ' ' + ycT('段') + '</span></summary><ol>' + items + '</ol>';
            hs[0].parentNode.insertBefore(toc, hs[0]);
        }
    }

    // 3. 回到頂端：頁面很長、往下捲超過兩個畫面才出現
    var top = document.createElement('button');
    top.type = 'button'; top.className = 'yc-top'; top.setAttribute('aria-label', ycT('回到頂端'));
    top.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); var n = document.querySelector('nav a, nav button'); if (n) n.focus({ preventScroll: true }); });
    document.body.appendChild(top);
    var tick = false;
    var onScroll = function () {
        if (tick) return; tick = true;
        requestAnimationFrame(function () {
            tick = false;
            var long = document.documentElement.scrollHeight > window.innerHeight * 2.5;
            top.classList.toggle('is-in', long && window.scrollY > window.innerHeight * 1.2);
        });
    };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    // 4. 站內搜尋：右上角放大鏡；也可以按「/」打開。索引第一次打開時才下載
    var right = document.querySelector('nav .nav-right');
    if (!right) return;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'theme-toggle yc-search-btn'; btn.setAttribute('aria-label', ycT('搜尋網站')); btn.title = ycT('搜尋網站');
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
    var tt = right.querySelector('#theme-toggle');
    right.insertBefore(btn, tt || null);
    // 手機表頭放不下：改放在選單最上面
    var mm = document.getElementById('mobile-menu');
    if (mm) {
        var mb = document.createElement('button');
        mb.type = 'button'; mb.className = 'mobile-nav-btn yc-search-m';
        mb.innerHTML = btn.innerHTML + '<span>' + ycT('搜尋網站') + '</span>';
        mb.addEventListener('click', function () { if (typeof toggleMobileMenu === 'function' && mm.classList.contains('open')) toggleMobileMenu(); open(); });
        var first = mm.querySelector('.mobile-nav-btn');
        mm.insertBefore(mb, first || null);
    }

    var dlg = null, idx = null, loading = null, last = null;
    var load = function () {
        if (idx) return Promise.resolve(idx);
        if (!loading) loading = fetch('/search-index.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (rows) {
            idx = rows.filter(function (r) { return r.l === (YC_EN ? 'en' : 'zh'); }); return idx;
        }).catch(function () { loading = null; return []; });
        return loading;
    };
    var SUGGEST = YC_EN ? ['Website rental', 'Pricing', 'SEO', 'Café website', 'Partner'] : ['網站租用', '價格', '一頁式', 'SEO 檢測', '咖啡廳', '合作轉介'];
    var score = function (r, words) {
        // 每個字都有對到的排前面；只對到部分的也列出來，排在後面
        var t = r.t.toLowerCase(), d = r.d.toLowerCase(), h = r.h.toLowerCase(), s = 0, n = 0;
        for (var i = 0; i < words.length; i++) {
            var w = words[i], hit = 0;
            if (t.indexOf(w) >= 0) hit += 10;
            if (h.indexOf(w) >= 0) hit += 4;
            if (d.indexOf(w) >= 0) hit += 3;
            if (hit) { n++; s += hit; }
        }
        return n ? s + (n === words.length ? 100 : 0) - r.u.split('/').length * 0.1 : 0;
    };
    var snippet = function (r, words) {
        var parts = r.h.split('｜');
        for (var i = 0; i < parts.length; i++) for (var j = 0; j < words.length; j++) if (parts[i].toLowerCase().indexOf(words[j]) >= 0) return parts[i];
        return r.d;
    };
    var render = function () {
        var q = dlg.querySelector('input').value.trim().toLowerCase(), out = dlg.querySelector('.yc-s-res');
        if (!q) { out.innerHTML = '<p class="yc-s-hint">' + ycT('常用搜尋') + '</p><div class="yc-s-chips">' + SUGGEST.map(function (s) { return '<button type="button">' + esc(s) + '</button>'; }).join('') + '</div>'; return; }
        load().then(function (rows) {
            if (dlg.querySelector('input').value.trim().toLowerCase() !== q) return;
            var words = q.split(/\s+/).filter(Boolean);
            var res = rows.map(function (r) { return { r: r, s: score(r, words) }; }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 8);
            out.innerHTML = res.length ? '<ul role="listbox">' + res.map(function (x, i) {
                return '<li><a href="' + esc(x.r.u) + '" role="option"' + (i === 0 ? ' aria-selected="true"' : '') + '><b>' + esc(x.r.t) + '</b><small>' + esc(snippet(x.r, words)) + '</small></a></li>';
            }).join('') + '</ul>' : '<p class="yc-s-hint">' + ycT('找不到相關頁面，換個關鍵字試試，或直接問我們。') + '</p>';
        });
    };
    var close = function () { if (!dlg) return; dlg.hidden = true; document.documentElement.classList.remove('yc-s-open'); if (last) last.focus(); };
    var open = function () {
        last = document.activeElement;
        if (!dlg) {
            dlg = document.createElement('div');
            dlg.className = 'yc-search'; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-label', ycT('搜尋網站'));
            dlg.innerHTML = '<div class="yc-s-box"><div class="yc-s-bar"><input type="search" enterkeyhint="search" autocomplete="off" placeholder="' + esc(ycT('搜尋服務、價格、文章、工具…')) + '" aria-label="' + esc(ycT('搜尋網站')) + '"><button type="button" class="yc-s-x">' + ycT('關閉') + '</button></div><div class="yc-s-res" aria-live="polite"></div></div>';
            document.body.appendChild(dlg);
            var inp = dlg.querySelector('input'), t;
            inp.addEventListener('input', function () { clearTimeout(t); t = setTimeout(render, 80); });
            inp.addEventListener('keydown', function (e) {
                var as = dlg.querySelectorAll('.yc-s-res a'), cur = -1;
                as.forEach(function (a, i) { if (a.getAttribute('aria-selected') === 'true') cur = i; });
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                    e.preventDefault(); if (!as.length) return;
                    var n = (cur + (e.key === 'ArrowDown' ? 1 : -1) + as.length) % as.length;
                    as.forEach(function (a, i) { a.setAttribute('aria-selected', String(i === n)); }); as[n].scrollIntoView({ block: 'nearest' });
                }
                if (e.key === 'Enter' && as.length) { e.preventDefault(); ga('site_search', { search_term: inp.value.trim() }); location.href = as[cur < 0 ? 0 : cur].href; }
            });
            dlg.addEventListener('click', function (e) {
                if (e.target === dlg || e.target.closest('.yc-s-x')) return close();
                var chip = e.target.closest('.yc-s-chips button');
                if (chip) { inp.value = chip.textContent; render(); inp.focus(); }
                if (e.target.closest('.yc-s-res a')) ga('site_search', { search_term: inp.value.trim() });
            });
            dlg.addEventListener('keydown', function (e) {
                if (e.key === 'Escape') close();
                if (e.key === 'Tab') { var f = dlg.querySelectorAll('input,button,a'); if (!f.length) return; var a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
            });
        }
        dlg.hidden = false; document.documentElement.classList.add('yc-s-open');
        render(); load();
        setTimeout(function () { dlg.querySelector('input').focus(); }, 30);
    };
    btn.addEventListener('click', open);
    document.addEventListener('keydown', function (e) {
        if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
        var t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
        e.preventDefault(); open();
    });
})();

// ── 定價頁「月租試算」：價格來自後台設定（data-calc）；後台隱藏價錢時整個區塊在建置時移除 ──
(function () {
    var box = document.getElementById('calc');
    if (!box || !box.dataset.calc) return;
    var P; try { P = JSON.parse(box.dataset.calc); } catch (e) { return; }
    if (!P || !P.sm) return;
    var en = YC_EN, f = box.querySelector('form'), q = function (k) { return box.querySelector('[data-c="' + k + '"]'); };
    var money = function (n) { return 'NT$' + Math.round(n).toLocaleString('en-US'); };
    var T = en ? { one: 'One-page', multi: 'Multi-page', pro: 'Add-ons', mo: '/month', yr: '/year',
        m: 'Monthly, no lock-in. Stop paying any time.', y: function (avg, save) { return 'About ' + money(avg) + ' a month' + (save > 0 ? ', saving ' + money(save) + ' compared with paying monthly.' : '.'); },
        early: function (d) { return 'Early-bird price: start before ' + d + ' and keep it on renewals. Add-ons are at the regular price.'; },
        base: ['Template and online editor (computer or phone)', 'Hosting, unlimited traffic, HTTPS and maintenance', 'Monthly SEO and AI visibility check'],
        pages: 'Separate pages for About, Prices, Photos, News, FAQ and Contact', proInc: 'Booking calendar, custom code and embeds, team editing (up to 5)' }
      : { one: '一頁版', multi: '多頁版', pro: '進階功能', mo: '／月', yr: '／年',
        m: '月繳，不綁約，不想續就不付。', y: function (avg, save) { return '平均每月約 ' + money(avg) + (save > 0 ? '，比月繳省 ' + money(save) + '。' : '。'); },
        early: function (d) { return '早鳥價：' + d + ' 前開始租用，之後續約都維持這個價格（進階功能以一般價格計算）。'; },
        base: ['版型、線上編輯器（電腦、手機都能改）', '主機、不限流量、HTTPS、維護', '每月 SEO 與 AI 可見度體檢'],
        pages: '關於、價目、照片、消息、常見問題、聯絡獨立頁面', proInc: '預約行事曆、自訂程式碼與嵌入、多人協作（最多 5 人）' };
    var esc = function (s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };
    function calc() {
        var multi = f.multi.checked, pro = !!f.querySelector('input[name="pro"]:checked'), year = f.querySelector('input[name="cycle"]:checked').value === 'y';
        var m = (multi ? P.mm : P.sm) + (pro ? P.pm : 0), y = (multi ? P.my : P.sy) + (pro ? P.py : 0);
        q('plan').textContent = (multi ? T.multi : T.one) + (pro ? ' + ' + T.pro : '');
        q('total').textContent = money(year ? y : m);
        q('unit').textContent = year ? T.yr : T.mo;
        q('detail').textContent = year ? T.y(y / 12, m * 12 - y) : T.m;
        var e = q('early'); e.hidden = !P.early; if (P.early) e.textContent = T.early(P.until);
        var inc = T.base.slice();
        if (multi) inc.push(T.pages);
        if (pro) inc.push(T.proInc);
        var picked = [].map.call(f.querySelectorAll('input[name="inc"]:checked'), function (x) { return x.nextElementSibling.textContent; });
        if (picked.length) inc.push((en ? 'Included: ' : '已包含：') + picked.join(en ? ', ' : '、'));
        q('inc').innerHTML = inc.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    }
    var sent = false;
    f.addEventListener('change', function () { calc(); if (!sent && typeof gtag === 'function') { sent = true; try { gtag('event', 'rental_calc'); } catch (e) { /* ignore */ } } });
    calc();
})();

// ── 報價試算頁（/quote/）：方案與項目價格來自後台設定（data-quote）；後台隱藏價錢時整塊在建置時移除 ──
(function () {
    var box = document.getElementById('quote');
    if (!box || !box.dataset.quote) return;
    var Q; try { Q = JSON.parse(box.dataset.quote); } catch (e) { return; }
    if (!Q || !Q.plans || !Q.items) return;
    var en = YC_EN, f = box.querySelector('form'), $ = function (k) { return box.querySelector('[data-q="' + k + '"]'); };
    var money = function (n) { return 'NT$' + Math.round(n).toLocaleString('en-US'); };
    var D = Q.deposit >= 0 && Q.deposit <= 100 ? Q.deposit : 30, depOf = function (n) { return Math.round(n * D / 100); };
    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var nm = function (x) { return en && x.en ? x.en : x.name; };
    var ds = function (x) { return en && x.d_en ? x.d_en : x.d; };
    var T = en ? { inc: 'Included', ask: 'Quoted separately', yr: '/year', yearly: 'Yearly', mo: '/month', each: ' each', from: '', byItem: 'Priced by item', more: 'Details', less: 'Hide',
        split: function (a, b) { return 'Deposit on signing (' + D + '%): ' + money(a) + ' · On delivery (' + (100 - D) + '%): ' + money(b); },
        askNote: function (n) { return n + ' item' + (n > 1 ? 's are' : ' is') + ' quoted separately after we review your needs.'; },
        copied: 'Copied. Paste it into LINE or an email.', copyFail: 'Could not copy automatically; please select and copy the text.',
        title: 'YC AXIOM quote estimate', who: 'For', date: 'Date', no: 'Ref.', item: 'Item', amt: 'Amount', once: 'One-off total', monthly: 'Monthly',
        pay: 'Payment: ' + D + '% on signing, ' + (100 - D) + '% on acceptance and delivery.', valid: 'Valid for 30 days from the date above.', empty: 'Tick at least one service.',
        groups: { '規模': 'Scope', '內容與設計': 'Content and design', '功能': 'Features', 'SEO 與 AI 搜尋': 'SEO and AI search', '數據與市場': 'Data and market research', '網域與信箱': 'Domain and email', '上線後（每年）': 'After launch (yearly)', '上線後（每月）': 'After launch (monthly)', 'SEO': 'SEO' } }
      : { inc: '已包含', ask: '另外報價', yr: '／年', yearly: '每年費用', mo: '／月', each: '／每個', from: ' 起', byItem: '依項目計價', more: '說明', less: '收合',
        split: function (a, b) { return '簽約訂金 ' + D + '%：' + money(a) + '・驗收交付 ' + (100 - D) + '%：' + money(b); },
        askNote: function (n) { return '另有 ' + n + ' 項需要看過需求後另外報價。'; },
        copied: '已複製，可以直接貼到 LINE 或 Email。', copyFail: '無法自動複製，請手動選取文字複製。',
        title: '報價試算單', who: '報價對象', date: '日期', no: '試算編號', item: '項目', amt: '金額', once: '一次性費用合計', monthly: '每月費用',
        pay: '付款方式：簽約時支付 ' + D + '% 訂金，驗收交付後支付 ' + (100 - D) + '% 尾款。', valid: '本試算自上列日期起 30 天內有效。', empty: '請至少勾選一項服務。', groups: {} };
    var qty = {};
    // 「另外報價」的項目：只有用管理員帳號登入時，才能在這台裝置上填金額（一般訪客只會看到「另外報價」）
    var ADMIN = (function () {
        try {
            for (var k = 0; k < localStorage.length; k++) {
                var key = localStorage.key(k);
                if (/^sb-.+-auth-token$/.test(key)) { var j = JSON.parse(localStorage.getItem(key)); var u = j && (j.user || (j.currentSession && j.currentSession.user)); if (u && u.app_metadata && u.app_metadata.role === 'admin') return true; }
            }
        } catch (e) { /* 沒有登入資料 */ }
        return false;
    })();
    // 手機版：在勾選區時，底部顯示目前總價，點一下捲到試算結果
    var pill = document.createElement('button');
    pill.type = 'button'; pill.className = 'yc-q-pill'; pill.setAttribute('aria-hidden', 'true'); pill.tabIndex = -1;
    pill.innerHTML = '<span>' + (en ? 'Estimate' : '試算') + '</span><b></b><span>' + (en ? 'See total ↓' : '看結果 ↓') + '</span>';
    document.body.appendChild(pill);
    pill.addEventListener('click', function () { box.querySelector('.yc-q-out').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    if ('IntersectionObserver' in window) {
        var vis = { form: false, out: false }, upd = function () { pill.classList.toggle('is-on', vis.form && !vis.out); };
        new IntersectionObserver(function (es) { es.forEach(function (e) { vis.form = e.isIntersecting; }); upd(); }, { rootMargin: '-80px 0px -140px 0px' }).observe(f);
        new IntersectionObserver(function (es) { es.forEach(function (e) { vis.out = e.isIntersecting; }); upd(); }).observe(box.querySelector('.yc-q-out'));
    }
    // 方案（可用網址 ?plan=A 預選）
    var plans = Q.plans.filter(function (p) { return !p.off; });
    var want = (new URLSearchParams(location.search).get('plan') || '').toUpperCase();
    if (!plans.some(function (p) { return p.id === want; })) want = plans.some(function (p) { return p.id === 'B'; }) ? 'B' : plans[0].id;
    $('plans').innerHTML = plans.map(function (p) {
        return '<label class="yc-q-plan"><input type="radio" name="plan" value="' + p.id + '"' + (p.id === want ? ' checked' : '') + '><span class="yc-q-plan-in">' +
            '<b>' + esc(nm(p)) + '</b><span class="yc-q-plan-p">' + (p.price ? money(p.price) + T.from : T.byItem) + '</span><small>' + esc(en && p.desc_en ? p.desc_en : p.desc) + '</small></span></label>';
    }).join('');
    // 項目（依分組）；每項可展開說明
    var html = '', g = null;
    Q.items.forEach(function (x, i) {
        if (x.g !== g) { if (g !== null) html += '</div>'; g = x.g; html += '<div class="yc-q-grp"><p class="yc-q-g">' + esc(en ? (T.groups[g] || g) : g) + '</p>'; }
        var type = x.excl ? 'radio' : 'checkbox', did = 'yc-qd-' + i;
        html += '<div class="yc-q-item" data-i="' + i + '"><label class="yc-q-lab"><input type="' + type + '" name="' + (x.excl ? 'x-' + esc(x.excl) : 'i' + i) + '" value="' + i + '"><span class="yc-q-name">' + esc(nm(x)) + '</span></label>' +
            (x.unit === 'qty' ? '<span class="yc-q-qty" data-qty="' + i + '" hidden><button type="button" data-d="-1" aria-label="' + (en ? 'Fewer' : '減少') + '">−</button><output>1</output><button type="button" data-d="1" aria-label="' + (en ? 'More' : '增加') + '">+</button></span>' : '') +
            (x.unit === 'ask' && ADMIN ? '<label class="yc-q-askamt" hidden><span>' + (en ? 'Amount (admin)' : '管理員填金額') + '</span><input type="number" min="0" step="500" inputmode="numeric" data-ask="' + i + '" placeholder="NT$"></label>' : '') +
            '<span class="yc-q-price"></span>' +
            (ds(x) ? '<button type="button" class="yc-q-more" aria-expanded="false" aria-controls="' + did + '" aria-label="' + esc(nm(x)) + '：' + T.more + '">' + T.more + '</button><p class="yc-q-desc" id="' + did + '" hidden>' + esc(ds(x)) + '</p>' : '') + '</div>';
        if (x.unit === 'qty') qty[i] = 1;
    });
    $('items').innerHTML = html + (g !== null ? '</div>' : '');
    $('note').textContent = Q.note || '';
    var plan = function () { var r = f.querySelector('input[name="plan"]:checked'); return plans.filter(function (p) { return p.id === (r ? r.value : want); })[0] || plans[0]; };
    function state() {
        var P = plan(), lines = P.price ? [{ name: nm(P), amt: P.price, plan: true }] : [], once = P.price, month = 0, mlines = [], year = 0, ylines = [], asks = [];
        Q.items.forEach(function (x, i) {
            var row = box.querySelector('.yc-q-item[data-i="' + i + '"]'), inp = row.querySelector('input'), pr = x.p[P.id];
            var off = pr === null || pr === undefined, ask = x.unit === 'ask', inc = !ask && pr === 0;
            row.classList.toggle('is-off', off); row.classList.toggle('is-inc', inc);
            inp.disabled = off || inc;
            if (inc) { if (!inp.checked) inp.dataset.auto = '1'; inp.checked = true; } else if (inp.dataset.auto) { inp.checked = false; delete inp.dataset.auto; }
            row.querySelector('.yc-q-price').textContent = off ? '' : ask ? T.ask : inc ? T.inc : money(pr) + (x.unit === 'month' ? T.mo : x.unit === 'year' ? T.yr : x.unit === 'qty' ? T.each : '');
            var q = row.querySelector('.yc-q-qty');
            if (q) { q.hidden = off || !inp.checked; q.querySelector('output').textContent = qty[i]; q.querySelector('[data-d="-1"]').disabled = qty[i] <= 1; q.querySelector('[data-d="1"]').disabled = qty[i] >= (x.max || 10); }
            var am = row.querySelector('.yc-q-askamt');
            if (am) am.hidden = off || !inp.checked;
            if (off || !inp.checked) return;
            if (ask) {
                var av = am ? Math.max(0, Math.round(+am.querySelector('input').value || 0)) : 0;
                if (av) { once += av; lines.push({ name: nm(x), amt: av }); } else asks.push({ name: nm(x), ask: true });
                return;
            }
            var n = x.unit === 'qty' ? qty[i] : 1, a = pr * n;
            var r = { name: nm(x) + (n > 1 ? ' ×' + n : ''), amt: a, inc: inc, unit: x.unit };
            if (x.unit === 'month') { month += a; mlines.push(r); } else if (x.unit === 'year') { year += a; ylines.push(r); } else { once += a; lines.push(r); }
        });
        box.querySelectorAll('.yc-q-grp').forEach(function (gp) { gp.hidden = !gp.querySelector('.yc-q-item:not(.is-off)'); });
        return { P: P, lines: lines.concat(asks), mlines: mlines, ylines: ylines, asks: asks.length, once: once, month: month, year: year, who: (f.who.value || '').trim() };
    }
    var cell = function (l) { return l.ask ? T.ask : l.inc ? T.inc : money(l.amt) + (l.unit === 'month' ? T.mo : l.unit === 'year' ? T.yr : ''); };
    function draw() {
        var s = state(), all = s.lines.concat(s.ylines, s.mlines);
        $('lines').innerHTML = all.length ? all.map(function (l) { return '<li' + (l.plan ? ' class="is-plan"' : '') + '><span>' + esc(l.name) + '</span><span>' + cell(l) + '</span></li>'; }).join('') : '<li class="is-empty"><span>' + T.empty + '</span></li>';
        $('total').textContent = money(s.once);
        $('split').textContent = (s.once ? T.split(depOf(s.once), s.once - depOf(s.once)) : '') + (s.asks ? (s.once ? ' ' : '') + T.askNote(s.asks) : '');
        $('mbox').hidden = !s.month;
        $('month').textContent = money(s.month) + T.mo;
        if ($('ybox')) { $('ybox').hidden = !s.year; $('year').textContent = money(s.year) + T.yr; }
        pill.querySelector('b').textContent = money(s.once) + (s.year ? ' + ' + money(s.year) + T.yr : '') + (s.month ? ' + ' + money(s.month) + T.mo : '');
        return s;
    }
    var today = function () { var d = new Date(); return d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate(); };
    var qno = function () { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return 'YC-' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()); };
    var sep = en ? ': ' : '：';
    function text(s) {
        var out = ['【YC AXIOM ' + (en ? 'quote estimate' : '報價試算') + '】' + today()];
        if (s.who) out.push(T.who + sep + s.who);
        s.lines.forEach(function (l, i) { out.push((i ? '＋' : '') + l.name + '　' + cell(l)); });
        if (s.once) out.push(T.once + sep + money(s.once) + (en ? ' (' : '（') + T.split(depOf(s.once), s.once - depOf(s.once)) + (en ? ')' : '）'));
        if (s.year) { out.push(T.yearly + sep + money(s.year) + T.yr); s.ylines.forEach(function (l) { out.push('・' + l.name + '　' + cell(l)); }); }
        if (s.month) { out.push(T.monthly + sep + money(s.month) + T.mo); s.mlines.forEach(function (l) { out.push('・' + l.name + '　' + cell(l)); }); }
        if (s.asks) out.push(T.askNote(s.asks));
        if (Q.note) out.push(Q.note);
        out.push(location.origin + location.pathname + '?plan=' + s.P.id);
        return out.join('\n');
    }
    function msg(t) { var m = $('msg'); m.textContent = t; clearTimeout(msg.t); msg.t = setTimeout(function () { m.textContent = ''; }, 5000); }
    function ga(n) { try { if (typeof gtag === 'function') gtag('event', n, { plan: plan().id }); } catch (e) { /* ignore */ } }
    $('copy').addEventListener('click', function () {
        var s = draw(); if (!s.lines.length && !s.mlines.length && !s.ylines.length) return msg(T.empty);
        var t = text(s), done = function () { msg(T.copied); ga('quote_copy'); };
        var fall = function () { var ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* ignore */ } ta.remove(); ok ? done() : msg(T.copyFail); };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, fall); else fall();
    });
    // 手機（尤其是 LINE、IG 內建瀏覽器）常常不支援列印：改成畫一張報價單圖片，長按就能儲存或分享
    var touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (touch) $('print').textContent = en ? 'Save as image' : '存成圖片';
    function sheetImage(s) {
        var W = 1240, P = 80, lineH = 56, rows = [];
        var add = function (t, a, o) { rows.push({ t: t, a: a || '', o: o || {} }); };
        s.lines.forEach(function (l) { add(l.name, cell(l), { b: l.plan }); });
        if (s.lines.length) add(T.once, money(s.once), { tot: true });
        if (s.once) add(T.split(depOf(s.once), s.once - depOf(s.once)), '', { note: true });
        if (s.year) { add(T.yearly, '', { head: true }); s.ylines.forEach(function (l) { add(l.name, cell(l)); }); add(T.yearly, money(s.year) + T.yr, { tot: true }); }
        if (s.month) { add(T.monthly, '', { head: true }); s.mlines.forEach(function (l) { add(l.name, cell(l)); }); add(T.monthly, money(s.month) + T.mo, { tot: true }); }
        if (s.asks) add(T.askNote(s.asks), '', { note: true });
        [T.pay, T.valid, Q.note].forEach(function (x) { if (x) add(x, '', { note: true }); });
        var H = 330 + rows.length * lineH + 140, c = document.createElement('canvas'); c.width = W; c.height = H;
        var g = c.getContext('2d'), F = '"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif';
        g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#111'; g.textBaseline = 'middle';
        g.font = '700 34px ' + F; g.fillText('Y C   A X I O M', P, 90);
        g.font = '800 54px ' + F; g.fillText(T.title, P, 160);
        g.font = '400 26px ' + F; g.fillStyle = '#555'; g.textAlign = 'right';
        g.fillText(T.no + sep + qno(), W - P, 80); g.fillText(T.date + sep + today(), W - P, 118); if (s.who) g.fillText(T.who + sep + s.who, W - P, 156);
        g.textAlign = 'left'; g.fillStyle = '#111'; g.fillRect(P, 210, W - P * 2, 4);
        var y = 270;
        var wrap = function (t, max) { var out = [], cur = ''; String(t).split('').forEach(function (ch) { if (g.measureText(cur + ch).width > max) { out.push(cur); cur = ch; } else cur += ch; }); if (cur) out.push(cur); return out; };
        rows.forEach(function (r) {
            g.font = (r.o.tot || r.o.b || r.o.head ? '700 ' : '400 ') + (r.o.note ? '24px ' : r.o.tot ? '32px ' : '28px ') + F;
            g.fillStyle = r.o.note ? '#555' : '#111';
            var ls = wrap(r.t, r.a ? W - P * 2 - 330 : W - P * 2);
            ls.forEach(function (ln, i) { g.fillText(ln, P, y + i * 34); });
            if (r.a) { g.textAlign = 'right'; g.fillText(r.a, W - P, y); g.textAlign = 'left'; }
            var h = Math.max(lineH, ls.length * 34 + 22);
            if (!r.o.note) { g.fillStyle = r.o.tot ? '#111' : '#ddd'; g.fillRect(P, y + h / 2 - 4, W - P * 2, r.o.tot ? 2 : 1); }
            y += h;
        });
        var contact = [].map.call(box.querySelectorAll('.yc-q-contact a'), function (a) { return a.textContent; });
        g.font = '400 24px ' + F; g.fillStyle = '#555'; g.fillText(['YC AXIOM', location.host].concat(contact).join('　'), P, y + 50);
        if (y + 110 < H) { var d = g.getImageData(0, 0, W, y + 110); c.height = y + 110; g.putImageData(d, 0, 0); }
        return c.toDataURL('image/png');
    }
    function showImage(s) {
        var url = sheetImage(s), name = 'YC-AXIOM-' + (s.who ? s.who + '-' : '') + qno() + '.png';
        var ov = document.createElement('div'); ov.className = 'yc-qimg'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', T.title);
        ov.innerHTML = '<div class="yc-qimg-bar"><span>' + (en ? 'Press and hold the image to save or share it' : '長按圖片就能儲存或分享') + '</span><button type="button" data-x>' + (en ? 'Close' : '關閉') + '</button></div>' +
            '<img alt="' + esc(T.title) + '" src="' + url + '">' +
            '<div class="yc-qimg-acts"><button type="button" class="btn-primary" data-d>' + (en ? 'Save image' : '儲存圖片') + '</button><button type="button" class="btn-secondary" data-p>' + (en ? 'Print' : '列印') + '</button></div>';
        document.body.appendChild(ov); document.documentElement.style.overflow = 'hidden';
        var close = function () { ov.remove(); document.documentElement.style.overflow = ''; };
        ov.querySelector('[data-x]').onclick = close;
        ov.querySelector('[data-p]').onclick = function () { close(); doPrint(s); };
        // iPhone／Android 的 Safari、Chrome 不支援 <a download> 存圖片：改用分享選單（可選「儲存影像」），不支援時才用下載連結
        ov.querySelector('[data-d]').onclick = function () {
            var bin = atob(url.split(',')[1]), arr = new Uint8Array(bin.length);
            for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
            var blob = new Blob([arr], { type: 'image/png' }), file = null;
            try { file = new File([blob], name, { type: 'image/png' }); } catch (e) { /* 舊瀏覽器 */ }
            if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
                navigator.share({ files: [file], title: T.title }).catch(function () { /* 使用者取消 */ });
                return;
            }
            var a = document.createElement('a'), bu = URL.createObjectURL(blob);
            a.href = bu; a.download = name; document.body.appendChild(a); a.click(); a.remove();
            setTimeout(function () { URL.revokeObjectURL(bu); }, 4000);
        };
        ov.querySelector('[data-x]').focus();
        ga('quote_image');
    }
    $('print').addEventListener('click', function () {
        var s = draw(); if (!s.lines.length && !s.mlines.length && !s.ylines.length) return msg(T.empty);
        if (touch) return showImage(s);
        doPrint(s);
    });
    // 管理員：產生報價單或合約。先用登入資料判斷要不要檢查，再向伺服器確認登入有效、是管理員、而且是 ALAN 本人的帳號，才出現這些工具
    function buildAdmin() {
        var adm = document.createElement('div'); adm.className = 'yc-q-admin';
        adm.innerHTML = '<p class="yc-q-admin-h">管理員：產生文件</p>' +
            '<label>合約期間<select data-c="term"><option value="0">買斷（只含一次性費用）</option><option value="1" selected>買斷＋1 年服務約</option><option value="2">買斷＋2 年服務約（年費 95 折）</option><option value="3">買斷＋3 年服務約（年費 9 折）</option></select></label>' +
            '<details><summary>交付天數與網址（甲乙雙方資料在合約上一律留空，簽約時手寫）</summary>' +
            '<label>客戶名稱（只用於檔名，不印在合約上）<input data-c="name" autocomplete="off" placeholder="預設帶入報價對象"></label>' +
            '<label>素材齊全後幾個工作天交付初稿<input data-c="days" type="number" min="1" value="14"></label>' +
            '<label>網址（網站預計使用的網域，選填）<input data-c="site" autocomplete="off" placeholder="www.example.com"></label></details>' +
            '<label>特別約定（選填，會印在報價單與合約上，例如簽約優惠、贈送項目）<textarea data-c="extra" rows="3"></textarea></label>' +
            '<div class="yc-q-admin-acts"><button type="button" class="btn-secondary" data-c="quote">產生報價單</button><button type="button" class="btn-primary" data-c="contract">產生合約</button></div>' +
            '<p class="yc-q-admin-n">只有管理員看得到。合約範本依台灣民法承攬、著作權法、個人資料保護法撰寫，正式簽約前建議請律師看過一次。</p>';
        var acts = box.querySelector('.yc-q-acts'); acts.parentNode.insertBefore(adm, acts.nextSibling);
        var cv = function (k) { var el = adm.querySelector('[data-c="' + k + '"]'); return el ? String(el.value || '').trim() : ''; };
        adm.querySelector('[data-c="quote"]').onclick = function () { $('print').click(); };
        window.YCQuoteExtra = function () { return cv('extra'); };
        adm.querySelector('[data-c="contract"]').onclick = function () {
            var s = draw(); if (!s.lines.length && !s.mlines.length && !s.ylines.length) return msg(T.empty);
            var b = this; b.disabled = true;
            var go = function () {
                b.disabled = false;
                window.YCContract.open({ s: s, Q: Q, money: money, depOf: depOf, today: today, qno: qno, esc: esc, touch: touch, cell: cell,
                    extra: cv('extra'), term: +cv('term'), party: { name: cv('name') || s.who, rep: cv('rep'), tax: cv('tax'), addr: cv('addr'), tel: cv('tel'), mail: cv('mail') }, days: +cv('days') || 14, site: cv('site') });
            };
            if (window.YCContract) return go();
            var sc = document.createElement('script'); sc.src = (document.querySelector('script[src*="site.min.js"]') || {}).src.replace(/dist\/site\.min\.js.*$/, 'quote-contract.js?v=2026-12-03b');
            sc.onload = go; sc.onerror = function () { b.disabled = false; msg('合約程式載入失敗，請重新整理再試一次。'); }; document.head.appendChild(sc);
        };
    }
    var OWNER = 'ycaxiom@gmail.com';
    if (ADMIN && !en) (async function () {
        try {
            var base = ((document.querySelector('script[src*="site.min.js"]') || {}).src || '').replace(/assets\/dist\/site\.min\.js.*$/, '');
            var load = function (src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); };
            if (!window.YC_CONFIG) await load(base + 'assets/supabase-config.js');
            if (!window.supabase) await load(base + 'assets/vendor/supabase-2.117.2.min.js');
            var c = window.YC_CONFIG;
            var cl = window.YC_SB_QUOTE || (window.YC_SB_QUOTE = window.supabase.createClient(c.supabaseUrl, c.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } }));
            var r = await cl.auth.getUser();
            var u = r && r.data && r.data.user;
            if (u && u.app_metadata && u.app_metadata.role === 'admin' && String(u.email || '').toLowerCase() === OWNER) return buildAdmin();
        } catch (e) { /* 連不到伺服器或沒登入：不顯示管理工具 */ }
        // 確認不是本人：連「另外報價」的填金額欄也拿掉
        Array.prototype.forEach.call(document.querySelectorAll('.yc-q-askamt'), function (el) { el.remove(); });
    })();
    function doPrint(s) {
        var contact = [].map.call(box.querySelectorAll('.yc-q-contact a'), function (a) { return esc(a.textContent); });
        var row = function (l) { return '<tr><td>' + esc(l.name) + '</td><td class="n">' + cell(l) + '</td></tr>'; };
        var sh = document.getElementById('yc-qsheet') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'yc-qsheet' }));
        sh.innerHTML = '<div class="qs-top"><div><div class="qs-brand">YC AXIOM</div><h1>' + T.title + '</h1></div><div class="qs-meta">' + T.no + sep + qno() + '<br>' + T.date + sep + today() + (s.who ? '<br>' + T.who + sep + esc(s.who) : '') + '</div></div>' +
            (s.lines.length ? '<table><thead><tr><th>' + T.item + '</th><th class="n">' + T.amt + '</th></tr></thead><tbody>' + s.lines.map(row).join('') + '</tbody>' +
            '<tfoot><tr class="qs-tot"><td>' + T.once + '</td><td class="n">' + money(s.once) + '</td></tr></tfoot></table>' : '') +
            (s.once ? '<p class="qs-note">' + T.split(depOf(s.once), s.once - depOf(s.once)) + '</p>' : '') +
            (s.year ? '<table><thead><tr><th>' + T.yearly + '</th><th class="n">' + T.amt + '</th></tr></thead><tbody>' + s.ylines.map(row).join('') + '</tbody><tfoot><tr class="qs-tot"><td>' + T.yearly + '</td><td class="n">' + money(s.year) + T.yr + '</td></tr></tfoot></table>' : '') +
            (s.month ? '<table><thead><tr><th>' + T.monthly + '</th><th class="n">' + T.amt + '</th></tr></thead><tbody>' + s.mlines.map(row).join('') + '</tbody><tfoot><tr class="qs-tot"><td>' + T.monthly + '</td><td class="n">' + money(s.month) + T.mo + '</td></tr></tfoot></table>' : '') +
            (s.asks ? '<p class="qs-note">' + T.askNote(s.asks) + '</p>' : '') +
            '<p class="qs-note">' + T.pay + '</p><p class="qs-note">' + T.valid + '</p>' + (Q.note ? '<p class="qs-note">' + esc(Q.note) + '</p>' : '') +
            (window.YCQuoteExtra && window.YCQuoteExtra() ? '<p class="qs-note"><b>特別約定：</b>' + esc(window.YCQuoteExtra()).replace(/\n/g, '<br>') + '</p>' : '') +
            '<div class="qs-foot"><span>YC AXIOM</span><span>' + esc(location.host) + '</span>' + contact.map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</div>';
        var html = document.documentElement, t0 = document.title;
        document.title = 'YC-AXIOM-' + (s.who ? s.who + '-' : '') + qno();
        html.classList.add('yc-printing');
        var off = function () { html.classList.remove('yc-printing'); document.title = t0; window.removeEventListener('afterprint', off); };
        window.addEventListener('afterprint', off);
        ga('quote_print');
        window.print();
        setTimeout(off, 1500);
    }
    f.addEventListener('change', function (e) { if (e.target && e.target.dataset) delete e.target.dataset.auto; draw(); });
    f.addEventListener('input', function (e) { if (e.target.name === 'who' || (e.target.dataset && e.target.dataset.ask)) draw(); });
    $('items').addEventListener('click', function (e) {
        var mo = e.target.closest('.yc-q-more');
        if (mo) { var d = document.getElementById(mo.getAttribute('aria-controls')), open = mo.getAttribute('aria-expanded') !== 'true'; d.hidden = !open; mo.setAttribute('aria-expanded', open); mo.textContent = open ? T.less : T.more; return; }
        var b = e.target.closest('[data-d]'); if (!b) return;
        e.preventDefault();
        var i = +b.closest('[data-qty]').getAttribute('data-qty'), x = Q.items[i];
        qty[i] = Math.max(1, Math.min(x.max || 10, qty[i] + Number(b.getAttribute('data-d'))));
        draw();
    });
    var allBtn = $('all');
    if (allBtn) allBtn.addEventListener('click', function () {
        var open = allBtn.getAttribute('aria-pressed') !== 'true';
        allBtn.setAttribute('aria-pressed', open); allBtn.textContent = open ? (en ? 'Hide all details' : '收合全部說明') : (en ? 'Show all details' : '展開全部說明');
        box.querySelectorAll('.yc-q-more').forEach(function (mo) { document.getElementById(mo.getAttribute('aria-controls')).hidden = !open; mo.setAttribute('aria-expanded', open); mo.textContent = open ? T.less : T.more; });
    });
    // 互斥的月費項目（技術維護／進階運營）：再點一次已選的可以取消
    $('items').addEventListener('mousedown', function (e) { var r = e.target.closest('.yc-q-lab'); var inp = r && r.querySelector('input[type=radio]'); if (inp) inp.dataset.was = inp.checked ? '1' : ''; });
    $('items').addEventListener('click', function (e) { var r = e.target.closest('.yc-q-lab'); var inp = r && r.querySelector('input[type=radio]'); if (inp && e.target === inp && inp.dataset.was === '1') { inp.checked = false; inp.dataset.was = ''; draw(); } });
    var used = false;
    f.addEventListener('change', function () { if (!used) { used = true; ga('quote_use'); } });
    // 網址 ?pick=copy,page:3 預先勾選項目（定價頁「依你的狀況選方案」一鍵帶入）
    (new URLSearchParams(location.search).get('pick') || '').split(',').forEach(function (s) {
        var m = s.split(':'), i = -1;
        Q.items.forEach(function (x, k) { if (x.id === m[0]) i = k; });
        if (i < 0) return;
        var inp = f.querySelector('.yc-q-item[data-i="' + i + '"] input'); if (inp) inp.checked = true;
        if (m[1] && Q.items[i].unit === 'qty') qty[i] = Math.max(1, Math.min(Q.items[i].max || 10, +m[1] || 1));
    });
    // 複製試算連結：把方案與勾選項目放進網址，對方打開就看到同一份試算（不存任何資料）
    var lb = $('link');
    if (lb) lb.addEventListener('click', function () {
        var picks = [];
        Q.items.forEach(function (x, i) {
            var inp = f.querySelector('.yc-q-item[data-i="' + i + '"] input');
            if (!inp || !inp.checked || inp.disabled || inp.dataset.auto || !x.id) return;
            picks.push(x.id + (x.unit === 'qty' && qty[i] > 1 ? ':' + qty[i] : ''));
        });
        var u = location.origin + location.pathname + '?plan=' + encodeURIComponent(plan().id) + (picks.length ? '&pick=' + picks.map(encodeURIComponent).join(',') : '');
        var done = function (ok) { $('msg').textContent = ok ? (en ? 'Link copied. Anyone who opens it sees this same estimate.' : '連結已複製，對方打開就會看到同一份試算。') : u; };
        ga('quote_link');
        if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { done(true); }, function () { done(false); }); else done(false);
    });
    draw();
})();

/* ── 換頁加速：滑鼠移到（或手指按到）站內連結就先下載下一頁；Chrome 用 Speculation Rules，其他瀏覽器用 prefetch ── */
(function () {
    var SKIP = /^\/(admin|dashboard|builder|auth|member|api)\b|\.(pdf|zip|png|jpe?g|webp|svg|xml|txt)$/i;
    var conn = navigator.connection;
    if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ''))) return;
    try {
        if (HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
            var sr = document.createElement('script');
            sr.type = 'speculationrules';
            sr.textContent = JSON.stringify({ prefetch: [{ source: 'document', where: { and: [
                { href_matches: '/*' },
                { not: { href_matches: ['/admin/*', '/dashboard/*', '/builder/*', '/auth/*', '/member/*', '/*.pdf'] } },
                { not: { selector_matches: '[target=_blank], [download], [rel~=nofollow]' } }
            ] }, eagerness: 'moderate' }] });
            document.head.appendChild(sr);
            return;
        }
    } catch (e) { /* ignore */ }
    var done = {};
    function pre(e) {
        var a = e.target.closest && e.target.closest('a[href]');
        if (!a || a.target === '_blank' || a.hasAttribute('download') || a.origin !== location.origin) return;
        var u = a.pathname + a.search;
        if (u === location.pathname + location.search || done[u] || SKIP.test(a.pathname)) return;
        done[u] = 1;
        var l = document.createElement('link'); l.rel = 'prefetch'; l.href = u; document.head.appendChild(l);
    }
    document.addEventListener('mouseover', pre, { passive: true });
    document.addEventListener('touchstart', pre, { passive: true });
})();


/* 服務總覽：電腦版把「包含哪些」預設打開，手機版維持收合 */
(function () {
    if (window.innerWidth < 900) return;
    Array.prototype.forEach.call(document.querySelectorAll('details.svc-more'), function (d) { d.open = true; });
})();

/* 換頁轉場被中斷（例如連點兩個連結）時，瀏覽器會丟出一個沒人接的錯誤；在這裡接住，不影響換頁 */
(function () {
    var quiet = function (e) { try { if (e.viewTransition) { e.viewTransition.finished.catch(function () {}); e.viewTransition.ready.catch(function () {}); e.viewTransition.updateCallbackDone.catch(function () {}); } } catch (x) { /* ignore */ } };
    window.addEventListener('pageswap', quiet);
    window.addEventListener('pagereveal', quiet);
})();

/* 自動更新：加到主畫面（或分頁開很久）時，回到網站會檢查有沒有新版本。
   有新版、而且使用者沒有正在填的表單，就直接重新載入；有填到一半的內容，改成跳出提示讓使用者自己按。 */
(function () {
    if (!window.fetch || location.protocol !== 'https:') return;
    var base = null, hiddenAt = 0, lastCheck = 0, typed = false, shown = false;
    var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    function get() {
        return fetch('/version.txt?t=' + Date.now(), { cache: 'no-store' })
            .then(function (r) { return r.ok ? r.text() : null; })
            .then(function (t) { t = (t || '').trim(); return /^[0-9a-f]{7,40}$/.test(t) ? t : null; })
            .catch(function () { return null; });
    }
    function tip() {
        if (shown) return; shown = true;
        var d = document.createElement('div');
        d.className = 'yc-update'; d.setAttribute('role', 'status');
        d.innerHTML = YC_EN ? '<span>A new version is available</span><button type="button">Update</button><button type="button" class="yc-update-x">Later</button>' : '<span>網站有新版本</span><button type="button">更新</button><button type="button" class="yc-update-x">稍後</button>';
        d.querySelector('button').onclick = function () { location.reload(); };
        d.querySelector('.yc-update-x').onclick = function () { d.remove(); };
        document.body.appendChild(d);
    }
    function check() {
        var now = Date.now();
        if (base === null || now - lastCheck < 60000) return;
        lastCheck = now;
        get().then(function (v) {
            if (!v || v === base) return;
            if (typed || document.querySelector('.yc-printing')) tip(); else location.reload();
        });
    }
    document.addEventListener('input', function (e) { if (e.isTrusted) typed = true; }, true);
    get().then(function (v) { base = v; lastCheck = Date.now(); });
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) { hiddenAt = Date.now(); return; }
        if (standalone || Date.now() - hiddenAt > 30 * 60000) check();
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) { lastCheck = 0; check(); } });
    window.addEventListener('focus', function () { if (standalone) check(); });
})();
