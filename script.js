const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

// ── Loader ──
window.addEventListener('load', () => {
    setTimeout(() => {
        $('#loader').classList.add('hidden');
        initAnimations();
    }, 1500);
});

// ── Background Canvas ──
function initCanvas() {
    const canvas = $('#bg-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: -1000, y: -1000 };
    let w, h;

    function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    }

    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * w;
            this.y = Math.random() * h;
            this.vx = (Math.random() - 0.5) * 0.3;
            this.vy = (Math.random() - 0.5) * 0.3;
            this.r = Math.random() * 1.5 + 0.5;
            this.alpha = Math.random() * 0.3 + 0.1;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < 0 || this.x > w) this.vx *= -1;
            if (this.y < 0 || this.y > h) this.vy *= -1;

            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 150) {
                this.x -= dx * 0.01;
                this.y -= dy * 0.01;
            }
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(108, 99, 255, ${this.alpha})`;
            ctx.fill();
        }
    }

    function initParticles() {
        const count = Math.min(Math.floor((w * h) / 12000), 120);
        particles = Array.from({ length: count }, () => new Particle());
    }

    function drawLines() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 140) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(108, 99, 255, ${0.06 * (1 - dist / 140)})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, w, h);
        particles.forEach(p => { p.update(); p.draw(); });
        drawLines();
        requestAnimationFrame(animate);
    }

    resize();
    initParticles();
    animate();

    window.addEventListener('resize', () => { resize(); initParticles(); });
    document.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
}

// ── Typing Effect ──
function initTyping() {
    const roles = [
        'Full Stack Developer',
        'مطور ويب متكامل',
        'Flutter Developer',
        'UI/UX Designer',
        'مطور تطبيقات موبايل',
        '.NET Developer',
        'Laravel Developer'
    ];
    const el = $('#typedText');
    let roleIdx = 0, charIdx = 0, isDeleting = false;

    function type() {
        const current = roles[roleIdx];
        if (isDeleting) {
            el.textContent = current.substring(0, charIdx--);
            if (charIdx < 0) {
                isDeleting = false;
                roleIdx = (roleIdx + 1) % roles.length;
                setTimeout(type, 400);
                return;
            }
            setTimeout(type, 30);
        } else {
            el.textContent = current.substring(0, charIdx++);
            if (charIdx > current.length) {
                isDeleting = true;
                setTimeout(type, 2000);
                return;
            }
            setTimeout(type, 80);
        }
    }
    type();
}

// ── Scroll Reveal ──
function initReveal() {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('revealed');
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    $$('.reveal-up').forEach(el => observer.observe(el));
}

// ── Skill Bars ──
function initSkillBars() {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                const fill = e.target.querySelector('.skill-fill');
                if (fill) {
                    fill.style.width = fill.dataset.width + '%';
                }
            }
        });
    }, { threshold: 0.3 });

    $$('.skill-category').forEach(el => observer.observe(el));
}

// ── Counter Animation ──
function initCounters() {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                const nums = e.target.querySelectorAll('.stat-num');
                nums.forEach(num => {
                    const target = parseInt(num.dataset.count);
                    let current = 0;
                    const step = target / 40;
                    const timer = setInterval(() => {
                        current += step;
                        if (current >= target) {
                            num.textContent = target;
                            clearInterval(timer);
                        } else {
                            num.textContent = Math.floor(current);
                        }
                    }, 30);
                });
                observer.unobserve(e.target);
            }
        });
    }, { threshold: 0.5 });

    const stats = $('.hero-stats');
    if (stats) observer.observe(stats);
}

// ── Project Filters ──
function initFilters() {
    $$('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            $$('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;
            $$('.project-card').forEach(card => {
                if (filter === 'all' || card.dataset.category === filter) {
                    card.classList.remove('hidden');
                    card.style.animation = 'fadeIn 0.5s ease forwards';
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });
}

// ── Navbar Scroll ──
function initNav() {
    const navbar = $('#navbar');
    const links = $$('.nav-link');
    const sections = $$('.section, .hero');

    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
        $('#scrollTop').classList.toggle('visible', window.scrollY > 400);

        let current = '';
        sections.forEach(sec => {
            if (window.scrollY >= sec.offsetTop - 200) {
                current = sec.id;
            }
        });
        links.forEach(link => {
            link.classList.toggle('active', link.dataset.section === current);
        });
    });
}

// ── Mobile Menu ──
function initMobile() {
    const toggle = $('#navToggle');
    const menu = $('#mobileMenu');

    toggle.addEventListener('click', () => {
        toggle.classList.toggle('active');
        menu.classList.toggle('active');
        document.body.style.overflow = menu.classList.contains('active') ? 'hidden' : '';
    });

    $$('.mobile-link').forEach((link, i) => {
        link.style.transitionDelay = `${i * 0.08}s`;
        link.addEventListener('click', () => {
            toggle.classList.remove('active');
            menu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
}

// ── Theme Toggle ──
function initTheme() {
    const toggle = $('#themeToggle');
    const saved = localStorage.getItem('theme') || 'dark';
    if (saved === 'light') document.documentElement.setAttribute('data-theme', 'light');

    toggle.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'light' ? '' : 'light';
        if (next) {
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('theme', 'light');
        } else {
            document.documentElement.removeAttribute('data-theme');
            localStorage.setItem('theme', 'dark');
        }
    });
}

// ── Language Toggle ──
let currentLang = localStorage.getItem('lang') || 'ar';

function initLangToggle() {
    const toggle = $('#langToggle');
    const saved = localStorage.getItem('lang') || 'ar';
    if (saved === 'en') {
        currentLang = 'en';
        applyLanguage('en');
    }

    toggle.addEventListener('click', () => {
        currentLang = currentLang === 'ar' ? 'en' : 'ar';
        localStorage.setItem('lang', currentLang);
        applyLanguage(currentLang);
    });
}

function applyLanguage(lang) {
    const html = document.documentElement;
    if (lang === 'en') {
        html.setAttribute('dir', 'ltr');
        html.setAttribute('lang', 'en');
    } else {
        html.setAttribute('dir', 'rtl');
        html.setAttribute('lang', 'ar');
    }

    // Update all elements with data-ar and data-en attributes
    $$('[data-ar][data-en]').forEach(el => {
        const text = lang === 'en' ? el.dataset.en : el.dataset.ar;
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
            // Skip inputs
        } else if (el.querySelector('span') || el.querySelector('strong')) {
            // Handle elements with inner tags
            const inner = lang === 'en' ? el.dataset.en : el.dataset.ar;
            el.innerHTML = inner;
        } else {
            el.textContent = text;
        }
    });

    // Update typing effect roles
    if (typeof typingInterval !== 'undefined') {
        clearInterval(typingInterval);
    }
    initTyping();

    // Update lang toggle button text
    const langToggle = $('#langToggle');
    if (langToggle) {
        langToggle.innerHTML = lang === 'ar' ? '<span>AR</span>/<span>EN</span>' : '<span>EN</span>/<span>AR</span>';
    }
}

// ── Contact Form ──
function initForm() {
    const form = $('#contactForm');
    form.addEventListener('submit', e => {
        e.preventDefault();
        const btn = form.querySelector('button');
        btn.innerHTML = '<span>تم الإرسال ✓</span>';
        btn.style.background = 'var(--accent-secondary)';
        setTimeout(() => {
            btn.innerHTML = '<span>إرسال الرسالة</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>';
            btn.style.background = '';
            form.reset();
        }, 2000);
    });
}

// ── Scroll to Top ──
function initScrollTop() {
    $('#scrollTop').addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ── Mouse Parallax on Hero ──
function initParallax() {
    const hero = $('.hero');
    const visual = $('.hero-visual');
    if (!hero || !visual) return;

    hero.addEventListener('mousemove', e => {
        const rect = hero.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        visual.style.transform = `perspective(1000px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
    });

    hero.addEventListener('mouseleave', () => {
        visual.style.transform = 'perspective(1000px) rotateY(0) rotateX(0)';
    });
}

// ── Stagger Mobile Links ──
function initAnimations() {
    initCanvas();
    initTyping();
    initReveal();
    initSkillBars();
    initCounters();
    initFilters();
    initNav();
    initMobile();
    initTheme();
    initLangToggle();
    initForm();
    initScrollTop();
    initParallax();
}

// ── CSS Keyframe Injection ──
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }
`;
document.head.appendChild(style);
