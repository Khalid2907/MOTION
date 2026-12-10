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

    /* ======================================================================
       4. DETAIL DIALOG (SERVICES, CLINICAL TEAM & LEGAL)
       ====================================================================== */
    const detailDialog = document.getElementById("detail-dialog");
    const detailEyebrow = document.getElementById("detail-dialog-eyebrow");
    const detailTitle = document.getElementById("detail-dialog-title");
    const detailBody = document.getElementById("detail-dialog-body");
    const detailCloseBtn = document.getElementById("detail-dialog-close");
    const detailTriggers = Array.from(document.querySelectorAll("[data-detail]"));
    let lastFocusedTrigger = null;

    const closeDetailDialog = () => {
        if (!detailDialog) {
            return;
        }

        if (typeof detailDialog.close === "function" && detailDialog.open) {
            detailDialog.close();
        } else {
            detailDialog.removeAttribute("open");
        }

        if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
            lastFocusedTrigger.focus();
            lastFocusedTrigger = null;
        }
    };

    const openDetailDialog = (detailKey, triggerEl) => {
        const prefix = `dialog.${detailKey}.`;
        if (!detailDialog || !MotionI18n.translate(prefix + "title")) {
            return;
        }

        lastFocusedTrigger = triggerEl || null;

        if (detailEyebrow) {
            detailEyebrow.dataset.i18n = prefix + "eyebrow";
            MotionI18n.render(detailEyebrow);
        }

        if (detailTitle) {
            detailTitle.dataset.i18n = prefix + "title";
            MotionI18n.render(detailTitle);
        }

        if (detailBody) {
            detailBody.replaceChildren();
            for (let i = 1; MotionI18n.translate(prefix + "paragraph" + i); i++) {
                const paragraph = document.createElement("p");
                paragraph.dataset.i18n = prefix + "paragraph" + i;
                MotionI18n.render(paragraph);
                detailBody.appendChild(paragraph);
            }
        }

        if (typeof detailDialog.showModal === "function") {
            if (!detailDialog.open) {
                detailDialog.showModal();
            }
        } else {
            detailDialog.setAttribute("open", "");
        }
    };

    detailTriggers.forEach((trigger) => {
        trigger.addEventListener("click", (event) => {
            event.preventDefault();
            const key = trigger.getAttribute("data-detail");
            if (key) {
                openDetailDialog(key, trigger);
            }
        });
    });

    if (detailCloseBtn) {
        detailCloseBtn.addEventListener("click", closeDetailDialog);
    }

    if (detailDialog) {
        detailDialog.addEventListener("click", (event) => {
            if (event.target === detailDialog) {
                closeDetailDialog();
            }
        });

        detailDialog.addEventListener("close", () => {
            if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
                lastFocusedTrigger.focus();
                lastFocusedTrigger = null;
            }
        });
    }

    /* ======================================================================
       5. APPOINTMENTS FORM VALIDATION & SUBMISSION
       ====================================================================== */
    const appointmentsForm = document.getElementById("appointments-form");
    const nameInput = document.getElementById("appointments-input-name");
    const phoneInput = document.getElementById("appointments-input-phone");
    const emailInput = document.getElementById("appointments-input-email");
    const serviceSelect = document.getElementById("appointments-select-service");
    const dateInput = document.getElementById("appointments-input-date");
    const formStatus = document.getElementById("appointments-form-status");

    if (dateInput) {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");
        dateInput.min = `${year}-${month}-${day}`;
    }

    const setFieldValidity = (field, isValid) => {
        if (!field) {
            return;
        }

        field.classList.toggle("is-invalid", !isValid);
        field.setAttribute("aria-invalid", String(!isValid));
    };

    const validateField = (field) => {
        if (!field) {
            return true;
        }

        const value = field.value.trim();

        if (field === nameInput) {
            return value.length >= 2;
        }

        if (field === phoneInput) {
            const normalized = value.replace(/[٠-٩۰-۹]/g, digit => {
                const zero = digit >= "۰" ? "۰" : "٠";
                return String(digit.charCodeAt(0) - zero.charCodeAt(0));
            });
            const digitsOnly = normalized.replace(/\D/g, "");
            return digitsOnly.length >= 8 && /^[+\d\s()-]+$/.test(normalized);
        }

        if (field === emailInput) {
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        }

        if (field === serviceSelect) {
            return value !== "";
        }

        if (field === dateInput) {
            if (!value) {
                return false;
            }
            return !dateInput.min || value >= dateInput.min;
        }

        return true;
    };

    const requiredFields = [nameInput, phoneInput, emailInput, serviceSelect, dateInput].filter(
        Boolean
    );

    requiredFields.forEach((field) => {
        const eventType = field.tagName === "SELECT" || field.type === "date" ? "change" : "input";
        field.addEventListener(eventType, () => {
            if (field.classList.contains("is-invalid") && validateField(field)) {
                setFieldValidity(field, true);
            }
        });
    });

    let confirmation = null;

    function renderConfirmation() {
        if (!formStatus || !confirmation) return;
        const { name, serviceKey, date } = confirmation;
        const formattedDate = new Intl.DateTimeFormat(document.documentElement.lang, {
            dateStyle: "long",
        }).format(new Date(date + "T12:00:00"));
        formStatus.textContent = MotionI18n.translate("form.success", {
            name: `\u2068${name}\u2069`,
            service: MotionI18n.translate(serviceKey),
            date: formattedDate,
        });
    }
    document.addEventListener("motion:languagechange", renderConfirmation);

    if (appointmentsForm) {
        appointmentsForm.addEventListener("submit", (event) => {
            event.preventDefault();

            let firstInvalidField = null;

            requiredFields.forEach((field) => {
                const isValid = validateField(field);
                setFieldValidity(field, isValid);

                if (!isValid && !firstInvalidField) {
                    firstInvalidField = field;
                }
            });

            if (firstInvalidField) {
                if (formStatus) {
                    formStatus.hidden = false;
                    formStatus.classList.add("is-error");
                    confirmation = null;
                    formStatus.dataset.i18n = "form.error";
                    MotionI18n.render(formStatus);
                }
                firstInvalidField.focus();
                return;
            }

            if (formStatus) {
                formStatus.hidden = false;
                formStatus.classList.remove("is-error");
                delete formStatus.dataset.i18n;
                confirmation = {
                    name: nameInput.value.trim(),
                    serviceKey: serviceSelect.selectedOptions[0].dataset.i18n,
                    date: dateInput.value,
                };
                renderConfirmation();
            }

            appointmentsForm.reset();
            requiredFields.forEach((field) => {
                field.classList.remove("is-invalid");
                field.removeAttribute("aria-invalid");
            });
        });
    }
});
