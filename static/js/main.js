/**
 * Background Animation — Neural Network / Particle Field
 * Premium AI-inspired animated background for landing page
 * Respects prefers-reduced-motion
 */

(function() {
    'use strict';

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
        return;
    }

    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let animationId = null;
    let time = 0;

    // Configuration - Light Theme (subtle on white)
    const CONFIG = {
        particleCount: 120,
        connectionDistance: 180,
        particleMinSize: 1.5,
        particleMaxSize: 3.5,
        baseSpeed: 0.3,
        speedVariation: 0.15,
        glowIntensity: 0.6,
        colorPrimary: { r: 6, g: 182, b: 212 },   // cyan-600
        colorSecondary: { r: 124, g: 58, b: 237 }, // violet-600
        colorTertiary: { r: 8, g: 145, b: 178 },   // cyan-700
    };

    // Particle class
    class Particle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * CONFIG.baseSpeed * 2;
            this.vy = (Math.random() - 0.5) * CONFIG.baseSpeed * 2;
            this.size = CONFIG.particleMinSize + Math.random() * (CONFIG.particleMaxSize - CONFIG.particleMinSize);
            this.alpha = 0.15 + Math.random() * 0.25;  // SUBTLE on white
            this.colorType = Math.floor(Math.random() * 3);
            this.pulsePhase = Math.random() * Math.PI * 2;
            this.pulseSpeed = 0.003 + Math.random() * 0.004;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.pulsePhase += this.pulseSpeed;

            // Wrap around edges
            if (this.x < -50) this.x = width + 50;
            if (this.x > width + 50) this.x = -50;
            if (this.y < -50) this.y = height + 50;
            if (this.y > height + 50) this.y = -50;
        }

        getColor() {
            const pulse = Math.sin(this.pulsePhase) * 0.4 + 0.6;
            const alpha = this.alpha * pulse;

            switch (this.colorType) {
                case 0:
                    return `rgba(${CONFIG.colorPrimary.r}, ${CONFIG.colorPrimary.g}, ${CONFIG.colorPrimary.b}, ${alpha})`;
                case 1:
                    return `rgba(${CONFIG.colorSecondary.r}, ${CONFIG.colorSecondary.g}, ${CONFIG.colorSecondary.b}, ${alpha})`;
                default:
                    return `rgba(${CONFIG.colorTertiary.r}, ${CONFIG.colorTertiary.g}, ${CONFIG.colorTertiary.b}, ${alpha})`;
            }
        }

        getGlowColor() {
            const pulse = Math.sin(this.pulsePhase) * 0.6 + 0.4;
            switch (this.colorType) {
                case 0:
                    return `rgba(${CONFIG.colorPrimary.r}, ${CONFIG.colorPrimary.g}, ${CONFIG.colorPrimary.b}, ${0.35 * pulse})`;
                case 1:
                    return `rgba(${CONFIG.colorSecondary.r}, ${CONFIG.colorSecondary.g}, ${CONFIG.colorSecondary.b}, ${0.3 * pulse})`;
                default:
                    return `rgba(${CONFIG.colorTertiary.r}, ${CONFIG.colorTertiary.g}, ${CONFIG.colorTertiary.b}, ${0.25 * pulse})`;
            }
        }

        draw() {
            const x = this.x;
            const y = this.y;
            const size = this.size * (0.7 + Math.sin(this.pulsePhase) * 0.3);

            // Large glow
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 10);
            gradient.addColorStop(0, this.getGlowColor());
            gradient.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.beginPath();
            ctx.arc(x, y, size * 10, 0, Math.PI * 2);
            ctx.fillStyle = gradient;
            ctx.fill();

            // Core
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fillStyle = this.getColor();
            ctx.fill();

            // Inner highlight
            ctx.beginPath();
            ctx.arc(x - size * 0.3, y - size * 0.3, size * 0.3, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,255,255,0.3)';
            ctx.fill();
        }
    }

    // Mouse interaction
    const mouse = { x: -10000, y: -10000, radius: 250 };
    let particles = [];

    function init() {
        resize();
        createParticles();
        animate();
        bindEvents();
    }

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }

    function createParticles() {
        particles = [];
        const count = Math.min(CONFIG.particleCount, Math.floor((width * height) / 8000));
        for (let i = 0; i < count; i++) {
            particles.push(new Particle());
        }
    }

    function bindEvents() {
        window.addEventListener('resize', debounce(resizeAndRecreate, 150));
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('touchmove', onTouchMove, { passive: true });
    }

    function resizeAndRecreate() {
        const oldWidth = width;
        const oldHeight = height;
        resize();

        particles.forEach(p => {
            p.x = (p.x / oldWidth) * width;
            p.y = (p.y / oldHeight) * height;
        });

        const targetCount = Math.min(CONFIG.particleCount, Math.floor((width * height) / 8000));
        if (particles.length < targetCount) {
            for (let i = particles.length; i < targetCount; i++) {
                particles.push(new Particle());
            }
        }
    }

    function debounce(fn, delay) {
        let timeoutId;
        return (...args) => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => fn(...args), delay);
        };
    }

    function onMouseMove(e) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    }

    function onTouchMove(e) {
        if (e.touches[0]) {
            mouse.x = e.touches[0].clientX;
            mouse.y = e.touches[0].clientY;
        }
    }

    function drawConnections() {
        const maxDist = CONFIG.connectionDistance;
        const maxDistSq = maxDist * maxDist;

        for (let i = 0; i < particles.length; i++) {
            const p1 = particles[i];

            // Mouse connection - BRIGHTER
            const dxMouse = p1.x - mouse.x;
            const dyMouse = p1.y - mouse.y;
            const distMouseSq = dxMouse * dxMouse + dyMouse * dyMouse;
            const mouseRadiusSq = mouse.radius * mouse.radius;

            if (distMouseSq < mouseRadiusSq) {
                const ratio = 1 - distMouseSq / mouseRadiusSq;
                const alpha = ratio * 0.25 * (0.7 + Math.sin(time * 0.003 + i) * 0.3);
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(mouse.x, mouse.y);
                ctx.strokeStyle = `rgba(6, 182, 212, ${alpha})`;
                ctx.lineWidth = 1;
                ctx.stroke();
            }

            // Particle connections
            for (let j = i + 1; j < particles.length; j++) {
                const p2 = particles[j];
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const distSq = dx * dx + dy * dy;

                if (distSq < maxDistSq) {
                    const ratio = 1 - distSq / maxDistSq;
                    const pulse = Math.sin(time * 0.0015 + i * 0.5 + j * 0.3) * 0.4 + 0.6;
                    const alpha = ratio * 0.15 * pulse;

                    if (alpha > 0.015) {
                        const gradient = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
                        gradient.addColorStop(0, `rgba(6, 182, 212, ${alpha})`);
                        gradient.addColorStop(0.5, `rgba(124, 58, 237, ${alpha * 0.8})`);
                        gradient.addColorStop(1, `rgba(8, 145, 178, ${alpha})`);

                        ctx.beginPath();
                        ctx.moveTo(p1.x, p1.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.strokeStyle = gradient;
                        ctx.lineWidth = 1 + ratio * 1.5;
                        ctx.stroke();
                    }
                }
            }
        }
    }

    function drawAmbientGlow() {
        const orbCount = 4;
        const timeSlow = time * 0.0004;

        for (let i = 0; i < orbCount; i++) {
            const angle = timeSlow + i * (Math.PI * 2 / orbCount);
            const radius = Math.min(width, height) * 0.35;
            const x = width * 0.5 + Math.cos(angle) * radius * 0.7;
            const y = height * 0.5 + Math.sin(angle) * radius * 0.7;
            const r = Math.max(width, height) * 0.55;

            let gradient;
            switch (i) {
                case 0:
                    gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
                    gradient.addColorStop(0, 'rgba(6, 182, 212, 0.04)');
                    gradient.addColorStop(1, 'rgba(6, 182, 212, 0)');
                    break;
                case 1:
                    gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
                    gradient.addColorStop(0, 'rgba(124, 58, 237, 0.035)');
                    gradient.addColorStop(1, 'rgba(124, 58, 237, 0)');
                    break;
                case 2:
                    gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
                    gradient.addColorStop(0, 'rgba(8, 145, 178, 0.03)');
                    gradient.addColorStop(1, 'rgba(8, 145, 178, 0)');
                    break;
                default:
                    gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
                    gradient.addColorStop(0, 'rgba(236, 72, 153, 0.025)');
                    gradient.addColorStop(1, 'rgba(236, 72, 153, 0)');
            }

            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fillStyle = gradient;
            ctx.fill();
        }
    }

    function animate() {
        time += 16;

        ctx.clearRect(0, 0, width, height);

        drawAmbientGlow();
        drawConnections();

        particles.forEach(p => {
            p.update();
            p.draw();
        });

        animationId = requestAnimationFrame(animate);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            cancelAnimationFrame(animationId);
        } else if (!animationId) {
            animate();
        }
    });
})();