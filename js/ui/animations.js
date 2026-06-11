const Animations = {
    fadeIn(element, duration = 300) {
        return new Promise(resolve => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(10px)';
            element.style.transition = `all ${duration}ms ease`;
            
            requestAnimationFrame(() => {
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            });
            
            setTimeout(resolve, duration);
        });
    },

    fadeOut(element, duration = 300) {
        return new Promise(resolve => {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
            element.style.transition = `all ${duration}ms ease`;
            
            requestAnimationFrame(() => {
                element.style.opacity = '0';
                element.style.transform = 'translateY(-10px)';
            });
            
            setTimeout(resolve, duration);
        });
    },

    stagger(elements, delay = 100, callback) {
        elements.forEach((element, index) => {
            setTimeout(() => {
                if (callback) {
                    callback(element, index);
                } else {
                    this.fadeIn(element);
                }
            }, index * delay);
        });
    },

    pulse(element, times = 1) {
        return new Promise(resolve => {
            let count = 0;
            const interval = setInterval(() => {
                element.style.transform = 'scale(1.05)';
                element.style.boxShadow = '0 0 20px rgba(99, 102, 241, 0.5)';
                
                setTimeout(() => {
                    element.style.transform = 'scale(1)';
                    element.style.boxShadow = '';
                }, 200);
                
                count++;
                if (count >= times) {
                    clearInterval(interval);
                    setTimeout(resolve, 300);
                }
            }, 400);
        });
    },

    shake(element) {
        return new Promise(resolve => {
            element.style.animation = 'none';
            element.offsetHeight;
            element.style.animation = 'shake 0.4s ease';
            
            setTimeout(() => {
                element.style.animation = '';
                resolve();
            }, 400);
        });
    },

    scoreIncrease(element, from, to, duration = 1000) {
        return new Promise(resolve => {
            const startTime = performance.now();
            
            function animate(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const easeOut = 1 - Math.pow(1 - progress, 3);
                const currentValue = Math.floor(from + (to - from) * easeOut);
                
                element.textContent = currentValue;
                
                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    element.textContent = to;
                    resolve();
                }
            }
            
            requestAnimationFrame(animate);
        });
    },

    progressFill(element, percentage, duration = 500) {
        return new Promise(resolve => {
            element.style.transition = `width ${duration}ms ease`;
            
            requestAnimationFrame(() => {
                element.style.width = `${percentage}%`;
            });
            
            setTimeout(resolve, duration);
        });
    },

    highlightErrorLine(element) {
        return new Promise(resolve => {
            element.style.background = 'rgba(239, 68, 68, 0.3)';
            
            setTimeout(() => {
                element.style.background = '';
                resolve();
            }, 1500);
        });
    },

    confetti(container) {
        const colors = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];
        const particleCount = 50;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: absolute;
                width: ${Math.random() * 10 + 5}px;
                height: ${Math.random() * 10 + 5}px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                left: 50%;
                top: 50%;
                pointer-events: none;
                border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
                z-index: 9999;
            `;
            
            container.appendChild(particle);
            
            const angle = (Math.PI * 2 * i) / particleCount;
            const velocity = Math.random() * 300 + 200;
            const vx = Math.cos(angle) * velocity;
            const vy = Math.sin(angle) * velocity - 200;
            
            let x = 0, y = 0, opacity = 1;
            let startTime = performance.now();
            
            function animate(currentTime) {
                const dt = (currentTime - startTime) / 1000;
                startTime = currentTime;
                
                x += vx * dt;
                y += vy * dt;
                vy += 500 * dt;
                opacity -= dt * 0.8;
                
                particle.style.transform = `translate(${x}px, ${y}px)`;
                particle.style.opacity = opacity;
                
                if (opacity > 0) {
                    requestAnimationFrame(animate);
                } else {
                    particle.remove();
                }
            }
            
            requestAnimationFrame(animate);
        }
    },

    typingEffect(element, text, speed = 30) {
        return new Promise(resolve => {
            element.textContent = '';
            let index = 0;
            
            function type() {
                if (index < text.length) {
                    element.textContent += text[index];
                    index++;
                    setTimeout(type, speed + Math.random() * 20);
                } else {
                    resolve();
                }
            }
            
            type();
        });
    }
};

window.Animations = Animations;
