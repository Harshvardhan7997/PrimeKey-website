/* ============================================
   PRIMEKEY PROPERTIES — Full Experience JS
   Phase 1: Intro  →  Phase 2: Rooms  →  Phase 3: Walkthrough
   + Exit, Modals, Auth
   ============================================ */

(function () {
    'use strict';

    /* ═══════════════════════════════════════════
       PHASE 1 — INTRO VIDEO
       ═══════════════════════════════════════════ */

    const introOverlay = document.getElementById('introOverlay');
    const introVideo   = document.getElementById('introVideo');
    const introPrompt  = document.getElementById('introPrompt');
    const scene        = document.getElementById('scene');

    const PAUSE_TIME   = 2.0;
    let videoStarted   = false;
    let doorClicked    = false;
    let introDone      = false;

    function initIntro() {
        introOverlay.style.cursor = 'pointer';
        introVideo.currentTime = 0;
        introVideo.play().then(() => {
            videoStarted = true;
        }).catch(() => {
            introPrompt.classList.add('visible');
        });

        introVideo.addEventListener('timeupdate', onIntroTimeUpdate);
        introOverlay.addEventListener('click', onOverlayClick);
        introVideo.addEventListener('ended', onIntroEnded);
    }

    function onIntroTimeUpdate() {
        if (!doorClicked && introVideo.currentTime >= PAUSE_TIME) {
            introVideo.pause();
            introPrompt.classList.add('visible');
        }
    }

    function onOverlayClick() {
        if (introDone) return;
        if (!videoStarted) {
            videoStarted = true;
            introPrompt.classList.remove('visible');
            introVideo.play().catch(() => {});
            return;
        }
        if (!doorClicked) {
            doorClicked = true;
            introPrompt.classList.remove('visible');
            introOverlay.style.cursor = 'default';
            introVideo.play();
        }
    }

    function onIntroEnded() {
        if (introDone) return;
        introDone = true;
        introOverlay.classList.add('fade-out');

        setTimeout(() => {
            scene.classList.add('active');
            initParticles();
            animateParticles();
            triggerPrismEntrance();
        }, 400);

        setTimeout(() => {
            introOverlay.classList.add('hidden');
            introVideo.removeEventListener('timeupdate', onIntroTimeUpdate);
            introOverlay.removeEventListener('click', onOverlayClick);
            introVideo.removeEventListener('ended', onIntroEnded);
            introVideo.src = '';
        }, 2000);
    }


    /* ═══════════════════════════════════════════
       PHASE 2 — PARTICLE SYSTEM
       ═══════════════════════════════════════════ */

    const canvas = document.getElementById('particleCanvas');
    const ctx    = canvas.getContext('2d');
    let particles = [];
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    function resizeCanvas() {
        canvas.width  = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x  = Math.random() * canvas.width;
            this.y  = Math.random() * canvas.height;
            this.sz = Math.random() * 1.5 + 0.3;
            this.vx = (Math.random() - 0.5) * 0.15;
            this.vy = (Math.random() - 0.5) * 0.1 - 0.05;
            this.op = Math.random() * 0.3 + 0.05;
            this.fs = Math.random() * 0.003 + 0.001;
            this.fd = 1;
            this.life = 0;
            this.max  = Math.random() * 600 + 300;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.x += (mouseX - this.x) * 0.00003;
            this.y += (mouseY - this.y) * 0.00003;
            this.op += this.fs * this.fd;
            if (this.op >= 0.35) this.fd = -1;
            if (this.op <= 0.03) this.fd =  1;
            this.life++;
            if (this.life > this.max || this.x < -10 || this.x > canvas.width + 10 ||
                this.y < -10 || this.y > canvas.height + 10) this.reset();
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.sz, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255,255,255,${this.op})`;
            ctx.fill();
        }
    }

    function initParticles() {
        resizeCanvas();
        const n = Math.min(Math.floor((canvas.width * canvas.height) / 12000), 120);
        particles = [];
        for (let i = 0; i < n; i++) particles.push(new Particle());
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const p of particles) { p.update(); p.draw(); }
        requestAnimationFrame(animateParticles);
    }

    window.addEventListener('mousemove', e => { mouseX = e.clientX; mouseY = e.clientY; }, { passive: true });
    window.addEventListener('resize', resizeCanvas);


    /* ═══════════════════════════════════════════
       PHASE 2 — STAGGERED PRISM ENTRANCE
       ═══════════════════════════════════════════ */

    const FLOAT_DELAYS = ['0s', '0.5s', '1s', '1.5s'];

    function triggerPrismEntrance() {
        const prisms = document.querySelectorAll('.prism-card');
        const delays = [1000, 1450, 1900, 2350];

        prisms.forEach((p, i) => {
            setTimeout(() => {
                p.classList.add('visible');
                const glow = p.querySelector('.prism-glow');
                if (glow) {
                    glow.style.transition = 'opacity 0.6s ease';
                    glow.style.opacity = '0.5';
                    setTimeout(() => { glow.style.opacity = ''; glow.style.transition = ''; }, 800);
                }
                setTimeout(() => {
                    p.style.setProperty('--float-d', FLOAT_DELAYS[i]);
                    p.classList.add('floating');
                }, 700);
            }, delays[i]);
        });
    }


    /* ═══════════════════════════════════════════
       PHASE 2 → 3 — ROOM CLICK TRANSITION
       ═══════════════════════════════════════════ */

    let transitioning = false;
    let currentRoom   = null;
    let textTimer     = null;
    let textShown     = false;

    const ROOM_CONTENT = {
        hall: {
            heading: 'WHERE COMFORT MEETS LIFE',
            desc: 'Every living space is thoughtfully designed to balance elegance, functionality, and warmth. From premium furnishings to carefully planned layouts, we create interiors that feel as beautiful as they are comfortable.'
        },
        bedroom: {
            heading: 'DESIGNED FOR MODERN LIVING',
            desc: 'Every element is carefully selected to create a harmonious space where luxury, comfort, and functionality come together. Experience interiors that reflect timeless craftsmanship and contemporary design.'
        },
        kitchen: {
            heading: 'CRAFTED TO IMPRESS',
            desc: 'Experience thoughtfully designed interiors where elegant aesthetics meet practical living. Every corner is planned to maximize comfort, natural flow, and timeless luxury.'
        },
        washroom: {
            heading: 'LIVE BEAUTIFULLY',
            desc: 'Clean lines, thoughtful layouts, premium finishes, and timeless interiors designed to bring elegance into every moment of your daily life.'
        }
    };

    function handleRoomClick(e) {
        if (transitioning) return;
        transitioning = true;

        // Close any open modals
        closeAllModals();

        const clicked   = e.currentTarget;
        const videoSrc  = clicked.dataset.video;
        currentRoom     = clicked.dataset.room;
        textShown       = false;
        const allPrisms = document.querySelectorAll('.prism-card');

        allPrisms.forEach(p => { p.classList.remove('floating'); p.style.animation = 'none'; });
        allPrisms.forEach(p => { if (p !== clicked) p.classList.add('fading-out'); });

        const title = document.getElementById('title');
        title.style.opacity = '0';
        title.style.transform = 'translateY(-20px)';

        // Hide FABs
        const fabGroup = document.getElementById('fabGroup');
        fabGroup.style.transition = 'opacity 0.4s ease';
        fabGroup.style.opacity = '0';

        clicked.classList.add('selected');

        const r  = clicked.getBoundingClientRect();
        const cx = window.innerWidth  / 2 - (r.left + r.width  / 2);
        const cy = window.innerHeight / 2 - (r.top  + r.height / 2);

        setTimeout(() => {
            clicked.style.transition = 'transform 1.5s cubic-bezier(0.22,1,0.36,1), opacity 0.5s ease';
            clicked.style.transform  = `translate(${cx}px,${cy}px) scale(1.15)`;
            const glow = clicked.querySelector('.prism-glow');
            if (glow) { glow.style.transition = 'opacity 1s ease'; glow.style.opacity = '0.8'; }
        }, 100);

        setTimeout(() => {
            clicked.style.transition = 'transform 1.2s cubic-bezier(0.22,1,0.36,1), opacity 0.8s ease 0.3s';
            clicked.style.transform  = `translate(${cx}px,${cy}px) scale(5)`;
            clicked.style.opacity    = '0';
            const lbl = clicked.querySelector('.room-label');
            const ref = clicked.querySelector('.prism-reflect');
            if (lbl) lbl.style.opacity = '0';
            if (ref) ref.style.opacity = '0';
        }, 800);

        setTimeout(() => {
            const overlay = document.getElementById('videoOverlay');
            const video   = document.getElementById('roomVideo');
            video.src = videoSrc;
            video.currentTime = 0;
            overlay.classList.add('active');
            video.play().catch(() => {});
        }, 1600);
    }

    document.querySelectorAll('.prism-card').forEach(p => p.addEventListener('click', handleRoomClick));


    /* ═══════════════════════════════════════════
       EXIT BUTTON — RETURN TO HOME
       ═══════════════════════════════════════════ */

    document.getElementById('exitBtn').addEventListener('click', returnToHome);

    function returnToHome() {
        const overlay = document.getElementById('videoOverlay');
        const video   = document.getElementById('roomVideo');

        // Stop video
        video.pause();

        // Hide text overlay immediately
        hideRoomText(true);

        // Fade out overlay
        overlay.classList.remove('active');

        // After fade transition completes, reset room selection
        setTimeout(() => {
            video.src = '';

            // Reset all prism cards
            const allPrisms = document.querySelectorAll('.prism-card');
            allPrisms.forEach((p, i) => {
                p.classList.remove('fading-out', 'selected');
                p.removeAttribute('style');
                p.style.setProperty('--float-d', FLOAT_DELAYS[i]);
                p.classList.add('visible', 'floating');
            });

            // Reset glow, labels, reflections
            document.querySelectorAll('.prism-glow, .room-label, .prism-reflect').forEach(el => {
                el.removeAttribute('style');
            });

            // Reset title
            const title = document.getElementById('title');
            title.removeAttribute('style');

            // Show FABs again
            const fabGroup = document.getElementById('fabGroup');
            fabGroup.removeAttribute('style');

            // Reset room tracking
            currentRoom = null;
            textShown   = false;

            // Allow clicking again
            transitioning = false;
        }, 900);
    }


    /* ═══════════════════════════════════════════
       ROOM TEXT OVERLAY (end of walkthrough)
       ═══════════════════════════════════════════ */

    const roomTextOverlay = document.getElementById('roomTextOverlay');
    const roomTextHeading = document.getElementById('roomTextHeading');
    const roomTextDesc    = document.getElementById('roomTextDesc');
    const roomVideo       = document.getElementById('roomVideo');

    // Listen for video end — use both 'ended' and 'timeupdate' as fallback
    // Some videos (like Hall.mp4) may not fire 'ended' reliably in all browsers
    roomVideo.addEventListener('ended', onRoomVideoEnded);
    roomVideo.addEventListener('timeupdate', onRoomVideoTimeUpdate);

    function onRoomVideoEnded() {
        if (textShown || !currentRoom || !ROOM_CONTENT[currentRoom]) return;
        textShown = true;
        showRoomText(currentRoom);
    }

    function onRoomVideoTimeUpdate() {
        if (textShown || !currentRoom) return;
        // Trigger when video reaches its last 0.5 seconds
        if (roomVideo.duration && roomVideo.currentTime >= roomVideo.duration - 0.5) {
            textShown = true;
            showRoomText(currentRoom);
        }
    }

    function showRoomText(room) {
        const content = ROOM_CONTENT[room];
        if (!content) return;

        // Clear any running timer
        if (textTimer) { clearTimeout(textTimer); textTimer = null; }

        // Reset state
        roomTextOverlay.classList.remove('visible', 'fade-out');

        // Set content
        roomTextHeading.textContent = content.heading;
        roomTextDesc.textContent    = content.desc;

        // Trigger reflow so transition plays from initial state
        void roomTextOverlay.offsetWidth;

        // Fade in + slide up
        roomTextOverlay.classList.add('visible');

        // After 4.5s, fade out
        textTimer = setTimeout(() => {
            roomTextOverlay.classList.remove('visible');
            roomTextOverlay.classList.add('fade-out');

            // Clean up fade-out class after transition
            setTimeout(() => {
                roomTextOverlay.classList.remove('fade-out');
            }, 1100);
            textTimer = null;
        }, 4500);
    }

    function hideRoomText(immediate) {
        if (textTimer) { clearTimeout(textTimer); textTimer = null; }
        if (immediate) {
            roomTextOverlay.style.transition = 'none';
            roomTextOverlay.classList.remove('visible', 'fade-out');
            void roomTextOverlay.offsetWidth;
            roomTextOverlay.style.transition = '';
        } else {
            roomTextOverlay.classList.remove('visible');
            roomTextOverlay.classList.add('fade-out');
            setTimeout(() => roomTextOverlay.classList.remove('fade-out'), 1100);
        }
    }


    /* ═══════════════════════════════════════════
       MODALS — OPEN / CLOSE
       ═══════════════════════════════════════════ */

    function openModal(id) {
        const modal = document.getElementById(id);
        if (modal) modal.classList.add('open');
    }

    function closeModal(id) {
        const modal = document.getElementById(id);
        if (modal) modal.classList.remove('open');
    }

    function closeAllModals() {
        document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
    }

    // Contact button
    document.getElementById('contactBtn').addEventListener('click', () => openModal('contactModal'));

    // Account button
    document.getElementById('accountBtn').addEventListener('click', () => openModal('authModal'));

    // Close buttons (×)
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', () => {
            const modalId = btn.dataset.modal;
            if (modalId) closeModal(modalId);
        });
    });

    // Click backdrop to close
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) overlay.classList.remove('open');
        });
    });

    // Escape key closes modals
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeAllModals();
    });


    /* ═══════════════════════════════════════════
       AUTH TABS — LOGIN / REGISTER
       ═══════════════════════════════════════════ */

    const authTabs     = document.querySelectorAll('.auth-tab');
    const loginPanel   = document.getElementById('loginPanel');
    const registerPanel = document.getElementById('registerPanel');
    const tabContainer = document.querySelector('.auth-tabs');

    authTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.tab;

            // Update tab active state
            authTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Move indicator
            tabContainer.dataset.active = target;

            // Show correct panel
            if (target === 'login') {
                loginPanel.style.display = '';
                registerPanel.style.display = 'none';
            } else {
                loginPanel.style.display = 'none';
                registerPanel.style.display = '';
            }
        });
    });


    /* ═══════════════════════════════════════════
       LOGIN — PHONE / EMAIL TOGGLE
       ═══════════════════════════════════════════ */

    const toggleOpts     = document.querySelectorAll('.toggle-opt');
    const loginPhoneGrp  = document.getElementById('loginPhoneGroup');
    const loginEmailGrp  = document.getElementById('loginEmailGroup');
    const loginPhone     = document.getElementById('loginPhone');
    const loginEmail     = document.getElementById('loginEmail');

    toggleOpts.forEach(opt => {
        opt.addEventListener('click', () => {
            toggleOpts.forEach(o => o.classList.remove('active'));
            opt.classList.add('active');

            if (opt.dataset.mode === 'phone') {
                loginPhoneGrp.style.display = '';
                loginEmailGrp.style.display = 'none';
                loginPhone.required = true;
                loginEmail.required = false;
            } else {
                loginPhoneGrp.style.display = 'none';
                loginEmailGrp.style.display = '';
                loginPhone.required = false;
                loginEmail.required = true;
            }
        });
    });


    /* ═══════════════════════════════════════════
       FORM VALIDATION
       ═══════════════════════════════════════════ */

    // Visual feedback on inputs
    document.querySelectorAll('.form-input').forEach(input => {
        input.addEventListener('invalid', () => input.classList.add('invalid'));
        input.addEventListener('input', () => input.classList.remove('invalid'));
    });

    // Login form submit
    document.getElementById('loginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const form = e.target;

        // Check validity
        const inputs = form.querySelectorAll('.form-input[required]');
        let valid = true;
        inputs.forEach(inp => {
            if (!inp.value.trim()) {
                inp.classList.add('invalid');
                valid = false;
            }
            // Only validate visible inputs
            if (inp.closest('.form-group').style.display === 'none') return;
            if (!inp.checkValidity()) {
                inp.classList.add('invalid');
                valid = false;
            }
        });

        if (valid) {
            // Success feedback — can connect to backend later
            const btn = form.querySelector('.form-btn');
            btn.textContent = '✓  LOGGED IN';
            btn.style.background = 'rgba(80,200,120,0.15)';
            btn.style.borderColor = 'rgba(80,200,120,0.3)';
            setTimeout(() => {
                btn.textContent = 'LOGIN';
                btn.style.background = '';
                btn.style.borderColor = '';
                closeModal('authModal');
                form.reset();
            }, 1500);
        }
    });

    // Register form submit
    document.getElementById('registerForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const form = e.target;

        const inputs = form.querySelectorAll('.form-input[required]');
        let valid = true;
        inputs.forEach(inp => {
            if (!inp.value.trim() || !inp.checkValidity()) {
                inp.classList.add('invalid');
                valid = false;
            }
        });

        if (valid) {
            const btn = form.querySelector('.form-btn');
            btn.textContent = '✓  REGISTERED';
            btn.style.background = 'rgba(80,200,120,0.15)';
            btn.style.borderColor = 'rgba(80,200,120,0.3)';
            setTimeout(() => {
                btn.textContent = 'REGISTER';
                btn.style.background = '';
                btn.style.borderColor = '';
                closeModal('authModal');
                form.reset();
            }, 1500);
        }
    });


    /* ═══════════════════════════════════════════
       INIT
       ═══════════════════════════════════════════ */

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initIntro);
    } else {
        initIntro();
    }
})();
