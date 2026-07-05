/**
 * script.js - Outpro.India Interactive Functionality
 * Created: June 2026
 * Author: Antigravity AI
 */

document.addEventListener('DOMContentLoaded', async () => {
    // Load reusable header and footer components
    await Promise.all([
        loadComponent('header-placeholder', 'header.html'),
        loadComponent('footer-placeholder', 'footer.html')
    ]);

    // Initialize Lucide Icons (critical to run after HTML elements are injected)
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
    
    initNavigation();
    initStickyHeader();
    initMobileMenu();
    initMetricCounters();
    initTestimonialSlider();
    initPortfolioFilter();
    initContactForms();
    initPortfolioModals();
    initLogout();
});

async function loadComponent(placeholderId, filePath) {
    const placeholder = document.getElementById(placeholderId);
    if (!placeholder) return;
    try {
        const response = await fetch(filePath);
        if (response.ok) {
            const html = await response.text();
            placeholder.outerHTML = html;
        } else {
            console.error(`Failed to load component: ${filePath}`);
        }
    } catch (error) {
        console.error(`Error loading component: ${filePath}`, error);
    }
}

function initLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            sessionStorage.removeItem('isLoggedIn');
            window.location.href = 'login.html';
        });
    }
}

/* ---------------------------------------------------
 * NAVIGATION & ACTIVE PAGES
 * --------------------------------------------------- */
function initNavigation() {
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('nav a');
    
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (currentPath.includes(href) && href !== 'index.html' && href !== '') {
            link.classList.add('active');
        } else if (href === 'index.html' && (currentPath.endsWith('/') || currentPath.endsWith('index.html'))) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

/* ---------------------------------------------------
 * STICKY HEADER
 * --------------------------------------------------- */
function initStickyHeader() {
    const header = document.querySelector('header');
    
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });
    }
}

/* ---------------------------------------------------
 * MOBILE HAMBURGER MENU
 * --------------------------------------------------- */
function initMobileMenu() {
    const toggleBtn = document.querySelector('.menu-toggle');
    const nav = document.querySelector('nav');
    
    if (toggleBtn && nav) {
        toggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            nav.classList.toggle('active');
            
            // Toggle hamburger animation state if classes exist
            const spans = toggleBtn.querySelectorAll('span');
            if (nav.classList.contains('active')) {
                spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
                spans[1].style.opacity = '0';
                spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
            } else {
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!nav.contains(e.target) && !toggleBtn.contains(e.target) && nav.classList.contains('active')) {
                nav.classList.remove('active');
                const spans = toggleBtn.querySelectorAll('span');
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });
    }
}

/* ---------------------------------------------------
 * METRIC COUNTER ANIMATIONS
 * --------------------------------------------------- */
function initMetricCounters() {
    const counters = document.querySelectorAll('.stat-num');
    
    if (counters.length === 0) return;
    
    const countUp = (counter) => {
        const target = parseFloat(counter.getAttribute('data-target'));
        const suffix = counter.getAttribute('data-suffix') || '';
        const duration = 2000; // ms
        const startTime = performance.now();
        
        const updateCount = (currentTime) => {
            const elapsedTime = currentTime - startTime;
            const progress = Math.min(elapsedTime / duration, 1);
            
            // Easing function (easeOutQuad)
            const easeProgress = progress * (2 - progress);
            
            const currentVal = easeProgress * target;
            
            if (target % 1 === 0) {
                counter.innerText = Math.floor(currentVal) + suffix;
            } else {
                counter.innerText = currentVal.toFixed(1) + suffix;
            }
            
            if (progress < 1) {
                requestAnimationFrame(updateCount);
            } else {
                counter.innerText = target + suffix;
            }
        };
        
        requestAnimationFrame(updateCount);
    };
    
    // Intersection Observer to trigger when visible
    const observerOptions = {
        threshold: 0.2
    };
    
    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                countUp(entry.target);
                observer.unobserve(entry.target); // Run once
            }
        });
    }, observerOptions);
    
    counters.forEach(counter => observer.observe(counter));
}

/* ---------------------------------------------------
 * TESTIMONIAL SLIDER
 * --------------------------------------------------- */
function initTestimonialSlider() {
    const sliderWrapper = document.querySelector('.slider-wrapper');
    const slides = document.querySelectorAll('.testimonial-slide');
    const dots = document.querySelectorAll('.slider-dot');
    
    if (!sliderWrapper || slides.length === 0) return;
    
    let currentSlide = 0;
    const totalSlides = slides.length;
    let autoSlideInterval;
    
    const goToSlide = (index) => {
        currentSlide = index;
        sliderWrapper.style.transform = `translateX(-${currentSlide * 100}%)`;
        
        // Update active dot
        dots.forEach((dot, idx) => {
            if (idx === currentSlide) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    };
    
    const startAutoSlide = () => {
        autoSlideInterval = setInterval(() => {
            let nextSlide = (currentSlide + 1) % totalSlides;
            goToSlide(nextSlide);
        }, 6000);
    };
    
    const stopAutoSlide = () => {
        clearInterval(autoSlideInterval);
    };
    
    // Dot click listeners
    dots.forEach((dot, idx) => {
        dot.addEventListener('click', () => {
            stopAutoSlide();
            goToSlide(idx);
            startAutoSlide();
        });
    });
    
    // Hover controls to pause auto slide
    const sliderContainer = document.querySelector('.testimonial-slider');
    if (sliderContainer) {
        sliderContainer.addEventListener('mouseenter', stopAutoSlide);
        sliderContainer.addEventListener('mouseleave', startAutoSlide);
    }
    
    // Initialize
    goToSlide(0);
    startAutoSlide();
}

/* ---------------------------------------------------
 * PORTFOLIO FILTER
 * --------------------------------------------------- */
function initPortfolioFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const portfolioCards = document.querySelectorAll('.portfolio-card');
    
    if (filterButtons.length === 0) return;
    
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            const filterValue = button.getAttribute('data-filter');
            
            portfolioCards.forEach(card => {
                const category = card.getAttribute('data-category');
                
                if (filterValue === 'all' || category === filterValue) {
                    card.style.display = 'block';
                    // Animation trigger
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
}

/* ---------------------------------------------------
 * CONTACT & NEWSLETTER FORMS
 * --------------------------------------------------- */
function initContactForms() {
    const contactForm = document.getElementById('contactForm');
    const newsletterForm = document.querySelector('.newsletter-form');
    
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const service = document.getElementById('service') ? document.getElementById('service').value : 'General Inquiry';
            const message = document.getElementById('message').value;
            
            // Premium Submission Feedback
            showToast(`Thank you, ${name}! Your inquiry regarding ${service} has been successfully simulated and integrated. A representative from Outpro.India will contact you shortly.`);
            
            // Reset fields
            contactForm.reset();
        });
    }
    
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = newsletterForm.querySelector('input[type="email"]');
            if (emailInput) {
                showToast(`Subscribed! ${emailInput.value} has been added to our Outpro.India Insights dispatch list.`);
                emailInput.value = '';
            }
        });
    }
}

/* ---------------------------------------------------
 * PORTFOLIO DETAIL LIGHTBOX / MODAL
 * --------------------------------------------------- */
function initPortfolioModals() {
    const portfolioCards = document.querySelectorAll('.portfolio-card');
    const modal = document.querySelector('.modal');
    const modalClose = document.querySelector('.modal-close');
    
    if (portfolioCards.length === 0 || !modal) return;
    
    portfolioCards.forEach(card => {
        card.addEventListener('click', () => {
            const title = card.querySelector('.portfolio-name').innerText;
            const category = card.querySelector('.portfolio-category').innerText;
            const kpi = card.querySelector('.portfolio-kpi').innerText;
            const desc = card.getAttribute('data-desc') || 'Outpro.India delivered operational optimization, workflow planning, and custom technical framework configurations, matching target service level agreements.';
            const imgPath = card.querySelector('.portfolio-thumb').getAttribute('src');
            
            // Populating modal content
            modal.querySelector('.modal-title').innerText = title;
            modal.querySelector('.modal-tag').innerText = category;
            modal.querySelector('.modal-kpi-highlight').innerText = kpi;
            modal.querySelector('.modal-body-text').innerText = desc;
            modal.querySelector('.modal-image').setAttribute('src', imgPath);
            
            modal.classList.add('active');
        });
    });
    
    if (modalClose) {
        modalClose.addEventListener('click', () => {
            modal.classList.remove('active');
        });
    }
    
    // Close modal on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            modal.classList.remove('active');
        }
    });
    
    // Close modal on click background
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
}

/* ---------------------------------------------------
 * PREMIUM TOAST NOTIFICATION
 * --------------------------------------------------- */
function showToast(message) {
    // Create toast container if it doesn't exist
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.style.cssText = `
            position: fixed;
            bottom: 30px;
            right: 30px;
            z-index: 9999;
            display: flex;
            flex-direction: column;
            gap: 10px;
            max-width: 380px;
        `;
        document.body.appendChild(toastContainer);
    }
    
    const toast = document.createElement('div');
    toast.style.cssText = `
        background: rgba(13, 18, 34, 0.95);
        border: 1px solid var(--primary, #3b82f6);
        box-shadow: 0 10px 30px rgba(59, 130, 246, 0.25);
        color: #ffffff;
        padding: 16px 24px;
        border-radius: 8px;
        font-size: 0.95rem;
        font-family: 'Inter', sans-serif;
        line-height: 1.4;
        backdrop-filter: blur(8px);
        transform: translateY(50px);
        opacity: 0;
        transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    `;
    
    toast.innerHTML = `
        <div style="display: flex; align-items: flex-start; gap: 12px;">
            <div style="color: var(--accent, #06b6d4); font-size: 1.2rem; line-height: 1;">✓</div>
            <div>${message}</div>
        </div>
    `;
    
    toastContainer.appendChild(toast);
    
    // Trigger animation
    setTimeout(() => {
        toast.style.transform = 'translateY(0)';
        toast.style.opacity = '1';
    }, 10);
    
    // Remove toast after duration
    setTimeout(() => {
        toast.style.transform = 'translateY(20px)';
        toast.style.opacity = '0';
        setTimeout(() => {
            toast.remove();
        }, 400);
    }, 5000);
}