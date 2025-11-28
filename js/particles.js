/**
 * Particle System with Motion Blur and Scroll Physics
 * Creates an animated particle background effect
 */

class ParticleSystem {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) {
            console.error('Canvas element not found');
            return;
        }

        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.particleCount = 50; // Mild amount of particles
        this.scrollVelocity = 0;
        this.lastScrollY = window.scrollY;

        this.init();
        this.setupEventListeners();
        this.animate();
    }

    init() {
        this.resize();
        this.createParticles();
    }

    resize() {
        this.canvas.width = this.canvas.offsetWidth;
        this.canvas.height = this.canvas.offsetHeight;
    }

    createParticles() {
        this.particles = [];
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5, // Slow horizontal velocity
                vy: (Math.random() - 0.5) * 0.5, // Slow vertical velocity
                radius: Math.random() * 2 + 1, // Small particles (1-3px)
                opacity: Math.random() * 0.3 + 0.2, // Subtle opacity (0.2-0.5)
                color: this.getParticleColor()
            });
        }
    }

    getParticleColor() {
        // Alternate between blue and red tones to match the theme
        const colors = [
            'rgba(30, 136, 229, ', // Primary blue
            'rgba(229, 57, 53, ',  // Primary red
            'rgba(66, 165, 245, ', // Accent blue
            'rgba(239, 83, 80, '   // Accent red
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    setupEventListeners() {
        // Handle window resize
        window.addEventListener('resize', () => {
            this.resize();
            this.createParticles();
        });

        // Handle scroll for physics effect
        let scrollTimeout;
        window.addEventListener('scroll', () => {
            const currentScrollY = window.scrollY;
            this.scrollVelocity = (currentScrollY - this.lastScrollY) * 0.1;
            this.lastScrollY = currentScrollY;

            // Decay scroll velocity
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                this.scrollVelocity *= 0.95;
            }, 50);
        });
    }

    updateParticles() {
        this.particles.forEach(particle => {
            // Apply scroll physics
            particle.vx += this.scrollVelocity * 0.01;
            particle.vy += this.scrollVelocity * 0.02;

            // Apply damping for smooth movement
            particle.vx *= 0.99;
            particle.vy *= 0.99;

            // Update position
            particle.x += particle.vx;
            particle.y += particle.vy;

            // Wrap around edges
            if (particle.x < -10) particle.x = this.canvas.width + 10;
            if (particle.x > this.canvas.width + 10) particle.x = -10;
            if (particle.y < -10) particle.y = this.canvas.height + 10;
            if (particle.y > this.canvas.height + 10) particle.y = -10;

            // Add subtle random movement
            particle.vx += (Math.random() - 0.5) * 0.02;
            particle.vy += (Math.random() - 0.5) * 0.02;

            // Limit velocity
            const maxVelocity = 2;
            const velocity = Math.sqrt(particle.vx ** 2 + particle.vy ** 2);
            if (velocity > maxVelocity) {
                particle.vx = (particle.vx / velocity) * maxVelocity;
                particle.vy = (particle.vy / velocity) * maxVelocity;
            }
        });

        // Decay scroll velocity
        this.scrollVelocity *= 0.95;
    }

    drawParticles() {
        // Create motion blur effect by not clearing the canvas completely
        // Instead, draw a semi-transparent rectangle over it
        this.ctx.fillStyle = 'rgba(227, 242, 253, 0.15)'; // Match hero background with transparency
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw particles
        this.particles.forEach(particle => {
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = particle.color + particle.opacity + ')';
            this.ctx.fill();

            // Draw motion trail for enhanced blur effect
            const trailLength = Math.sqrt(particle.vx ** 2 + particle.vy ** 2) * 3;
            if (trailLength > 0.5) {
                this.ctx.beginPath();
                this.ctx.moveTo(particle.x, particle.y);
                this.ctx.lineTo(
                    particle.x - particle.vx * 5,
                    particle.y - particle.vy * 5
                );
                this.ctx.strokeStyle = particle.color + (particle.opacity * 0.3) + ')';
                this.ctx.lineWidth = particle.radius * 0.5;
                this.ctx.lineCap = 'round';
                this.ctx.stroke();
            }
        });
    }

    animate() {
        this.updateParticles();
        this.drawParticles();
        requestAnimationFrame(() => this.animate());
    }
}

// Initialize particle system when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new ParticleSystem('particleCanvas');
});
