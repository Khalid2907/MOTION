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
    const detailContentMap = {
        "sports-injury": {
            eyebrow: "01 / REHABILITATION",
            title: "SPORTS INJURY REHABILITATION",
            paragraphs: [
                "Whether you are managing an acute sprain, muscle strain or tendinopathy, we start by assessing how your body handles load and sport-specific movement.",
                "Your program progresses from early symptom control and foundational strength into deceleration, agility and return-to-play drills tailored to your court, pitch or track demands.",
            ],
        },
        "post-surgical": {
            eyebrow: "02 / REHABILITATION",
            title: "POST-SURGICAL REHABILITATION",
            paragraphs: [
                "Recovering from ACL reconstruction, meniscus repair, shoulder stabilization or joint replacement requires clear milestones and steady progression.",
                "We follow your surgical team’s protocol while adapting exercises to the practical movements you need at home, at work and in future activity.",
            ],
        },
        "back-neck-pain": {
            eyebrow: "03 / REHABILITATION",
            title: "BACK & NECK PAIN",
            paragraphs: [
                "Spinal stiffness and persistent back or neck discomfort often respond best to graded movement, ergonomic adjustments and targeted strength work.",
                "Together we identify aggravating patterns in your workday or training week and build simple routines that restore comfort and confidence.",
            ],
        },
        "joint-muscle": {
            eyebrow: "04 / REHABILITATION",
            title: "JOINT & MUSCLE REHABILITATION",
            paragraphs: [
                "Focused care for shoulder, hip, knee, ankle and muscular limitations affecting your everyday routines.",
                "Sessions combine hands-on mobility work with progressive resistance training so improvements carry directly into lifting, walking and climbing stairs.",
            ],
        },
        "posture-movement": {
            eyebrow: "05 / REHABILITATION",
            title: "POSTURE & MOVEMENT CORRECTION",
            paragraphs: [
                "We observe how you sit, stand, reach and lift to uncover habits that overload certain joints or leave you fatigued by the end of the day.",
                "You leave with practical movement cues and a concise exercise routine designed to fit naturally into your schedule.",
            ],
        },
        "performance-prevention": {
            eyebrow: "06 / REHABILITATION",
            title: "PERFORMANCE & INJURY PREVENTION",
            paragraphs: [
                "Designed for active individuals looking to build resilience before increasing training volume or returning to competition.",
                "We screen single-leg control, mobility symmetry and force capacity to address weak links before they interrupt your training.",
            ],
        },
        "dr-adam-hassan": {
            eyebrow: "01 / CLINICAL TEAM • SPORTS PHYSIOTHERAPIST",
            title: "DR. ADAM HASSAN",
            paragraphs: [
                "Adam specializes in lower-limb sports injuries, tendon loading programs and return-to-court testing for basketball, football and racket-sport athletes.",
                "Fictional portfolio profile created for the MOTION clinic demonstration.",
            ],
        },
        "dr-lina-adel": {
            eyebrow: "02 / CLINICAL TEAM • MUSCULOSKELETAL PHYSIOTHERAPIST",
            title: "DR. LINA ADEL",
            paragraphs: [
                "Lina focuses on spinal mobility, desk-related neck and shoulder pain, and sustainable movement routines that fit busy professional schedules.",
                "Fictional portfolio profile created for the MOTION clinic demonstration.",
            ],
        },
        "dr-omar-nabil": {
            eyebrow: "03 / CLINICAL TEAM • REHABILITATION SPECIALIST",
            title: "DR. OMAR NABIL",
            paragraphs: [
                "Omar guides patients through structured post-orthopedic surgical recovery, helping rebuild gait confidence, joint range and everyday strength.",
                "Fictional portfolio profile created for the MOTION clinic demonstration.",
            ],
        },
        privacy: {
            eyebrow: "LEGAL / PORTFOLIO DEMO",
            title: "PRIVACY POLICY",
            paragraphs: [
                "MOTION is a fictional Movement & Recovery Clinic created as a front-end web development portfolio project.",
                "No personal, medical or booking information entered on this page is transmitted to a server, stored in a database or shared with third parties.",
            ],
        },
        terms: {
            eyebrow: "LEGAL / PORTFOLIO DEMO",
            title: "TERMS AND CONDITIONS",
            paragraphs: [
                "All clinical profiles, patient journeys, testimonials, contact numbers and clinic hours displayed on this website are illustrative portfolio examples.",
                "Content on this demonstration site does not constitute medical or physiotherapy advice.",
            ],
        },
    };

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
        const entry = detailContentMap[detailKey];
        if (!detailDialog || !entry) {
            return;
        }

        lastFocusedTrigger = triggerEl || null;

        if (detailEyebrow) {
            detailEyebrow.textContent = entry.eyebrow;
        }

        if (detailTitle) {
            detailTitle.textContent = entry.title;
        }

        if (detailBody) {
            detailBody.replaceChildren();
            entry.paragraphs.forEach((text) => {
                const paragraph = document.createElement("p");
                paragraph.textContent = text;
                detailBody.appendChild(paragraph);
            });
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
       5. APPOINTMENTS FORM VALIDATION & DEMO SUBMISSION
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
            const digitsOnly = value.replace(/\D/g, "");
            return digitsOnly.length >= 8 && /^[+\d\s()-]+$/.test(value);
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
                    formStatus.textContent =
                        "Please complete all highlighted fields with valid contact details and an upcoming date.";
                }
                firstInvalidField.focus();
                return;
            }

            const selectedOption =
                serviceSelect && serviceSelect.selectedIndex >= 0
                    ? serviceSelect.options[serviceSelect.selectedIndex].text.trim()
                    : "physiotherapy";
            const clientName = nameInput ? nameInput.value.trim() : "";
            const preferredDate = dateInput ? dateInput.value : "";

            if (formStatus) {
                formStatus.hidden = false;
                formStatus.classList.remove("is-error");
                formStatus.textContent = `Thank you, ${clientName}. Your demo request for ${selectedOption} on ${preferredDate} has been recorded.`;
            }

            appointmentsForm.reset();
            requiredFields.forEach((field) => {
                field.classList.remove("is-invalid");
                field.removeAttribute("aria-invalid");
            });
        });
    }
});
