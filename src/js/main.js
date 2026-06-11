/** Before DOMContentLoaded */
/** Wizard card for calculator */
try {
    (function () {
        const wizardContainer = document.querySelector('.calc-card');
        if (!wizardContainer) {
            console.warn('Wizard: контейнер .calc-card не найден');
            return;
        }

        const navItems = Array.from(wizardContainer.querySelectorAll('.calc-nav li'));
        const panes = Array.from(wizardContainer.querySelectorAll('.tab-pane'));
        const nextBtn = wizardContainer.querySelector('.btn-next');
        const prevBtn = wizardContainer.querySelector('.btn-prev');
        const finishBtn = wizardContainer.querySelector('.btn-finish');

        if (navItems.length === 0 || panes.length === 0) {
            console.warn('Wizard: не найдены пункты меню или панели', { navItems: navItems.length, panes: panes.length });
            return;
        }

        let movingTab = wizardContainer.querySelector('.moving-tab');

        if (!movingTab) {
            movingTab = document.createElement('div');
            movingTab.className = 'moving-tab';
            const nav = wizardContainer.querySelector('.calc-navigation');
            if (nav) nav.appendChild(movingTab);
        }

        let currentIndex = 0;
        const totalTabs = navItems.length;

        function updateUI(instant) {
            navItems.forEach((item, idx) => {
                const link = item.querySelector('a');
                if (idx === currentIndex) {
                    item.classList.add('active');
                    if (link) link.setAttribute('aria-expanded', 'true');
                } else {
                    item.classList.remove('active');
                    if (link) link.setAttribute('aria-expanded', 'false');
                }
            });

            panes.forEach((pane, idx) => {
                if (idx === currentIndex) pane.classList.add('active');
                else pane.classList.remove('active');
            });

            const isLast = (currentIndex === totalTabs - 1);
            if (nextBtn) nextBtn.style.display = isLast ? 'none' : 'inline-flex';
            if (finishBtn) finishBtn.style.display = isLast ? 'inline-flex' : 'none';
            if (prevBtn) prevBtn.disabled = (currentIndex === 0);

            if (movingTab && navItems[currentIndex]) {
                const activeLink = navItems[currentIndex].querySelector('a');
                if (activeLink) movingTab.textContent = activeLink.textContent.trim();

                const navRect = wizardContainer.querySelector('.calc-nav')?.getBoundingClientRect();
                if (navRect) {
                    const stepWidth = navRect.width / totalTabs;
                    let moveDistance = stepWidth * currentIndex;
                    // if (currentIndex === 0) moveDistance -= 8;
                    // if (currentIndex === totalTabs - 1) moveDistance += 8;

                    const isMobile = window.innerWidth < 600 && totalTabs > 3;
                    let verticalOffset = 0;
                    if (isMobile) {
                        const rowIndex = Math.floor(currentIndex / 2);
                        verticalOffset = rowIndex * 38;
                        const colIndex = currentIndex % 2;
                        moveDistance = (navRect.width / 2) * colIndex;
                        if (colIndex === 0) moveDistance -= 8;
                        if (colIndex === 1) moveDistance += 8;
                    }

                    movingTab.style.width = stepWidth + 'px';
                    movingTab.style.transform = `translate3d(${moveDistance}px, ${verticalOffset}px, 0)`;
                    if (instant) {
                        movingTab.style.transition = 'none';
                        setTimeout(() => { if (movingTab) movingTab.style.transition = ''; }, 50);
                    } else {
                        movingTab.style.transition = 'all 0.5s cubic-bezier(0.29, 1.42, 0.79, 1)';
                    }
                }
            }
        }

        function switchToTab(index) {
            if (index === currentIndex || index < 0 || index >= totalTabs) return;
            currentIndex = index;
            updateUI(false);
        }

        navItems.forEach((item, idx) => {
            const link = item.querySelector('a');
            if (link) {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    switchToTab(idx);
                });
            }
        });

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (currentIndex + 1 < totalTabs) switchToTab(currentIndex + 1);
            });
        }
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (currentIndex - 1 >= 0) switchToTab(currentIndex - 1);
            });
        }

        window.addEventListener('resize', () => updateUI(true));

        currentIndex = 0;
        updateUI(true);
        console.log('Wizard инициализирован, активен первый таб');
    })();
} catch (error) {
    console.error('Wizard script error:', error);
}

/** FAQ */
try {
    document.addEventListener('click', (e) => {
        const question = e.target.closest('.faq__question');
        if (!question) return;

        const answer = question.nextElementSibling;
        if (!answer || !answer.classList) return;

        if (question.classList.contains('active')) {
            question.classList.remove('active');
            answer.classList.remove('open');
        } else {
            document.querySelectorAll('.faq__question').forEach(q => {
                q.classList.remove('active');
                const sibling = q.nextElementSibling;
                if (sibling && sibling.classList) sibling.classList.remove('open');
            });
            question.classList.add('active');
            answer.classList.add('open');
        }
    });
} catch (error) { console.error('FAQ error:', error); }

let scrollY = 0;

function initScrollReveal() {
    const revealElements = document.querySelectorAll('.left, .right, .up, .down');
    if (!revealElements.length) return;

    function isElementInViewport(el) {
        const rect = el.getBoundingClientRect();
        return rect.top < window.innerHeight && rect.bottom > 0;
    }

    function revealVisibleElements() {
        revealElements.forEach(el => {
            if (isElementInViewport(el)) {
                el.classList.add('revealed');
            }
        });
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
            } else {
                entry.target.classList.remove('revealed');
            }
        });
    }, { threshold: 0 });

    revealElements.forEach(el => observer.observe(el));
    revealVisibleElements();

    window.addEventListener('load', revealVisibleElements);
}

function lockScroll() {
    scrollY = window.scrollY;

    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
}

function unlockScroll() {
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.width = '';

    window.scrollTo(0, scrollY);
}

function hidePreloader() {
    const preloadElement = document.getElementById("preload");

    if (!preloadElement) return;

    preloadElement.style.opacity = "0";

    preloadElement.addEventListener('transitionend', () => {
        preloadElement.style.display = "none";

        document.body.classList.remove('is-loading');
        unlockScroll();

        initScrollReveal();
    }, { once: true });
}

lockScroll();

if (document.readyState === "complete") {
    hidePreloader();
} else {
    window.addEventListener("load", hidePreloader);
}

document.addEventListener('DOMContentLoaded', function () {

    /** Mobile menu */
    const navbarMenu = document.getElementById('navbar__menu');
    const navbarCollapse = document.getElementById('navbar');
    const body = document.body;

    function closeAllSubmenus() {
        const allSubwraps = document.querySelectorAll('.navbar__subwrap');
        allSubwraps.forEach(subwrap => {
            subwrap.classList.remove('open');
        });
        if (navbarMenu) {
            navbarMenu.classList.remove('open-submenu');
        }
    }

    function updateBurgerSubmenuClass() {
        const anyOpenSubmenu = document.querySelector('.navbar__subwrap.open');
        if (anyOpenSubmenu) {
            navbarMenu.classList.add('open-submenu');
        } else {
            navbarMenu.classList.remove('open-submenu');
        }
    }

    if (navbarMenu && navbarCollapse) {
        navbarMenu.addEventListener('click', function (e) {
            e.stopPropagation();

            const isMenuOpen = navbarCollapse.classList.contains('open');
            const hasOpenSubmenu = this.classList.contains('open-submenu');

            if (isMenuOpen && hasOpenSubmenu) {
                closeAllSubmenus();
                return;
            }

            if (!isMenuOpen) {
                this.classList.add('open');
                navbarCollapse.classList.add('open');
                body.classList.add('menu-open');
                closeAllSubmenus();
                return;
            }

            if (isMenuOpen && !hasOpenSubmenu) {
                this.classList.remove('open');
                navbarCollapse.classList.remove('open');
                setTimeout(() => {
                    body.classList.remove('menu-open');
                }, 350);
                closeAllSubmenus();
                return;
            }
        });

        const navLinks = navbarCollapse.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', function () {
                navbarMenu.classList.remove('open');
                navbarCollapse.classList.remove('open');
                setTimeout(() => {
                    body.classList.remove('menu-open');
                }, 350);
                closeAllSubmenus();
            });
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && navbarCollapse.classList.contains('open')) {
                navbarMenu.classList.remove('open');
                navbarCollapse.classList.remove('open');
                setTimeout(() => {
                    body.classList.remove('menu-open');
                }, 350);
                closeAllSubmenus();
            }
        });

        document.addEventListener('click', function (e) {
            if (!navbarMenu.contains(e.target) &&
                !navbarCollapse.contains(e.target) &&
                navbarCollapse.classList.contains('open')) {
                navbarMenu.classList.remove('open');
                navbarCollapse.classList.remove('open');
                setTimeout(() => {
                    body.classList.remove('menu-open');
                }, 350);
                closeAllSubmenus();
            }
        });

        const submenuToggles = document.querySelectorAll('.nav-submenu');
        submenuToggles.forEach(toggle => {
            toggle.addEventListener('click', function (e) {
                e.stopPropagation();
                const navItem = this.closest('.nav-item');
                if (!navItem) return;
                const subwrap = navItem.querySelector('.navbar__subwrap');
                if (!subwrap) return;

                if (subwrap.classList.contains('open')) {
                    subwrap.classList.remove('open');
                    updateBurgerSubmenuClass();
                } else {
                    closeAllSubmenus();
                    subwrap.classList.add('open');
                    updateBurgerSubmenuClass();
                }
            });
        });
    }

    /** Active parent */
    const allNavItems = document.querySelectorAll('.nav-item');
    allNavItems.forEach(function (navItem) {
        const subwrap = navItem.querySelector('.navbar__subwrap');
        if (subwrap) {
            const activeChild = subwrap.querySelector('a.nav-link.active');
            if (activeChild) {
                const parentLink = navItem.querySelector(':scope > a.nav-link');
                if (parentLink) parentLink.classList.add('active-parent');
            }
        }
    });

    /** To top and Call buttons */
    const scrollTopButton = document.getElementById('scroll-top');
    const callButton = document.getElementById('call');

    const getViewportHeight = () => window.innerHeight;

    const setupButtonVisibility = (button, showThreshold, viewportHeight) => {
        if (!button) return;

        const scrollPosition = window.scrollY || document.documentElement.scrollTop;

        if (scrollPosition > showThreshold) {
            button.style.display = 'block';
            setTimeout(() => {
                button.style.opacity = '1';
            }, 10);
        } else {
            button.style.opacity = '0';
            setTimeout(() => {
                if (window.scrollY <= showThreshold) {
                    button.style.display = 'none';
                }
            }, 300);
        }
    };

    const initButtonStyles = (button) => {
        if (!button) return;
        button.style.opacity = '0';
        button.style.display = 'none';
        button.style.transition = 'opacity 0.3s ease';
    };

    scrollTopButton.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // if (callButton) {
    //     callButton.addEventListener('click', (e) => {
    //         e.preventDefault();
    //     });
    // }

    const toggleButtons = () => {
        const viewportHeight = getViewportHeight();

        setupButtonVisibility(scrollTopButton, viewportHeight, viewportHeight);
        // setupButtonVisibility(callButton, viewportHeight * 0.01, viewportHeight);
    };

    initButtonStyles(scrollTopButton);
    // initButtonStyles(callButton);

    window.addEventListener('scroll', toggleButtons);

    toggleButtons();

    /** Swiper Slider */
    try {
        const swiper = new Swiper(".swiper-slider", {
            loop: true,
            centeredSlides: true,
            slidesPerView: "auto",
            spaceBetween: 40,
            speed: 800,

            autoplay: {
                delay: 10000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
            },

            keyboard: {
                enabled: true,
                onlyInViewport: true,
                pageUpDown: true,
            },

            navigation: {
                nextEl: ".swiper-next",
                prevEl: ".swiper-prev",
            },

            breakpoints: {
                0: {
                    slidesPerView: 1,
                    spaceBetween: 12,
                    centeredSlides: false
                },
                768: {
                    slidesPerView: "auto",
                    spaceBetween: 20,
                    centeredSlides: true
                }
            }
        });
    } catch (error) {
        console.error(error);
    }

    /** Article sticky menu */
    try {
        const stickyMenu = document.querySelector('.article__menu');
        if (!stickyMenu) return;

        const menuList = stickyMenu.querySelector('.article__list');
        let originalTop = stickyMenu.getBoundingClientRect().top + window.pageYOffset;
        let spacer = null;

        spacer = document.createElement('div');
        stickyMenu.parentNode.insertBefore(spacer, stickyMenu);

        function checkSticky() {
            if (window.innerWidth < 992) {
                if (stickyMenu.hasAttribute('data-sticky')) {
                    stickyMenu.removeAttribute('data-sticky');
                    spacer.style.display = 'none';
                    stickyMenu.style.position = '';
                    stickyMenu.style.top = '';
                    stickyMenu.style.left = '';
                    stickyMenu.style.width = '';
                    stickyMenu.style.zIndex = '';
                    if (menuList) {
                        menuList.style.maxHeight = '';
                        menuList.style.overflowY = '';
                    }
                }
                return;
            }

            const scrollTop = window.pageYOffset;
            const shouldSticky = scrollTop + 20 > originalTop;

            if (shouldSticky && !stickyMenu.hasAttribute('data-sticky')) {
                stickyMenu.setAttribute('data-sticky', 'true');
                const rect = stickyMenu.getBoundingClientRect();

                spacer.style.display = 'block';
                spacer.style.height = rect.height + 'px';

                stickyMenu.style.position = 'fixed';
                stickyMenu.style.top = '20px';
                stickyMenu.style.left = rect.left + 'px';
                stickyMenu.style.width = rect.width + 'px';
                stickyMenu.style.zIndex = '1000';

                // if (menuList) {
                //     menuList.style.maxHeight = 'calc(100vh - 40px)';
                //     menuList.style.overflowY = 'auto';
                // }
            } else if (!shouldSticky && stickyMenu.hasAttribute('data-sticky')) {
                stickyMenu.removeAttribute('data-sticky');

                spacer.style.display = 'none';
                stickyMenu.style.position = '';
                stickyMenu.style.top = '';
                stickyMenu.style.left = '';
                stickyMenu.style.width = '';
                stickyMenu.style.zIndex = '';

                if (menuList) {
                    menuList.style.maxHeight = '';
                    menuList.style.overflowY = '';
                }
            }
        }

        function handleResize() {
            originalTop = stickyMenu.getBoundingClientRect().top + window.pageYOffset;
            if (stickyMenu.hasAttribute('data-sticky')) {
                const rect = stickyMenu.getBoundingClientRect();
                stickyMenu.style.left = rect.left + 'px';
                stickyMenu.style.width = rect.width + 'px';
            }
            checkSticky();
        }

        window.addEventListener('scroll', checkSticky);
        window.addEventListener('resize', handleResize);

        checkSticky();
    } catch (error) { }


    /** Build article menu */
    try {
        buildArticleMenu();

        function buildArticleMenu({
            contentSelector = '.article__content',
            menuSelector = '.article__list',
            offset = 130
        } = {}) {
            const section = document.querySelector(contentSelector);
            const sidebarMenu = document.querySelector(menuSelector);

            if (!section || !sidebarMenu) return;

            const headings = section.querySelectorAll('h1, h2, h3, h4, h5, h6');

            headings.forEach((heading, index) => {
                const id = heading.id || `heading-${index}`;
                heading.id = id;

                const li = document.createElement('li');
                const a = document.createElement('a');

                a.classList.add('article__link');
                a.textContent = heading.textContent;
                a.href = `#${id}`;

                a.addEventListener('click', (e) => {
                    e.preventDefault();

                    const target = document.getElementById(id);
                    if (!target) return;

                    const top =
                        target.getBoundingClientRect().top +
                        window.pageYOffset -
                        offset;

                    window.scrollTo({
                        top,
                        behavior: 'smooth'
                    });
                });

                li.appendChild(a);
                sidebarMenu.appendChild(li);
            });
        }
    } catch (e) {
        console.error('Article script error:', e);
    }


});