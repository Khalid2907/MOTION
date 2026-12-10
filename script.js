document.addEventListener("DOMContentLoaded", () => {
    /* ======================================================================
       1. MOBILE & TABLET NAVIGATION MENU
       ====================================================================== */
    const navbar = document.getElementById("navbar");
    const navLinksContainer = document.getElementById("nav-links");
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    const navMenuToggle = document.getElementById("nav-menu-toggle");
    const navMenuToggleIcon = document.getElementById("nav-menu-toggle-icon");

    const setMenuOpen = (isOpen) => {
        if (!navLinksContainer || !navMenuToggle) {
            return;
        }

        navLinksContainer.classList.toggle("is-open", isOpen);
        navMenuToggle.setAttribute("aria-expanded", String(isOpen));

        if (navMenuToggleIcon) {
            navMenuToggleIcon.textContent = isOpen ? "×" : "≡";
        }
    };

    if (navMenuToggle && navLinksContainer) {
        navMenuToggle.addEventListener("click", () => {
            const isCurrentlyOpen = navLinksContainer.classList.contains("is-open");
            setMenuOpen(!isCurrentlyOpen);
        });

        navLinks.forEach((link) => {
            link.addEventListener("click", () => {
                setMenuOpen(false);
            });
        });

        document.addEventListener("click", (event) => {
            if (
                navLinksContainer.classList.contains("is-open") &&
                navbar &&
                !navbar.contains(event.target)
            ) {
                setMenuOpen(false);
            }
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && navLinksContainer.classList.contains("is-open")) {
                setMenuOpen(false);
                navMenuToggle.focus();
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 1024 && navLinksContainer.classList.contains("is-open")) {
                setMenuOpen(false);
            }
        });
    }

    /* ======================================================================
       2. ACTIVE NAVIGATION LINK TRACKING
       ====================================================================== */
    const setActiveNavLink = (targetHash) => {
        if (!targetHash) {
            return;
        }

        navLinks.forEach((link) => {
            const isMatch = link.getAttribute("href") === targetHash;
            link.classList.toggle("is-active", isMatch);
        });
    };

    navLinks.forEach((link) => {
        link.addEventListener("click", () => {
            const href = link.getAttribute("href");
            if (href && href.startsWith("#")) {
                setActiveNavLink(href);
            }
        });
    });

    if ("IntersectionObserver" in window) {
        const trackedSectionIds = [
            "hero",
            "approach",
            "what-we-do",
            "the-difference",
            "team",
            "location-and-contact",
        ];

        const sectionObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setActiveNavLink(`#${entry.target.id}`);
                    }
                });
            },
            {
                rootMargin: "-35% 0px -55% 0px",
                threshold: 0,
            }
        );

        trackedSectionIds.forEach((sectionId) => {
            const sectionEl = document.getElementById(sectionId);
            if (sectionEl) {
                sectionObserver.observe(sectionEl);
            }
        });
    }

    /* ======================================================================
       3. FAQ ACCORDION (09 / GOOD TO KNOW)
       ====================================================================== */
    const faqCards = Array.from(document.querySelectorAll(".good-to-know-card"));

    const setFaqCardState = (card, shouldOpen) => {
        const button = card.querySelector(".good-to-know-button");
        const icon = card.querySelector(".good-to-know-icon");
        const answerId = button ? button.getAttribute("aria-controls") : null;
        const answerContainer = answerId
            ? document.getElementById(answerId)
            : card.querySelector(".good-to-know-answer-container");

        card.classList.toggle("is-open", shouldOpen);

        if (button) {
            button.setAttribute("aria-expanded", String(shouldOpen));
        }

        if (answerContainer) {
            answerContainer.hidden = !shouldOpen;
        }

        if (icon) {
            icon.textContent = shouldOpen ? "-" : "+";
        }
    };

    faqCards.forEach((card) => {
        const button = card.querySelector(".good-to-know-button");
        if (!button) {
            return;
        }

        button.addEventListener("click", () => {
            const isExpanded = button.getAttribute("aria-expanded") === "true";

            faqCards.forEach((otherCard) => {
                if (otherCard !== card) {
                    setFaqCardState(otherCard, false);
                }
            });

            setFaqCardState(card, !isExpanded);
        });
    });

});
