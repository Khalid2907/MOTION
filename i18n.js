window.MotionI18n = (() => {
    const catalogs = new Map();
    const storageKey = "motion.language";
    const fallback = "en";
    const html = document.documentElement;
    const attributes = ["alt", "aria-label", "placeholder", "title"];
    const selector = ["[data-i18n]", ...attributes.map(name => `[data-i18n-${name}]`)].join(",");
    let language = fallback;

    function readPreference() {
        try {
            return localStorage.getItem(storageKey) || fallback;
        } catch {
            return language;
        }
    }

    const initialPreference = readPreference();
    if (initialPreference !== fallback) html.classList.add("language-pending");

    function register(code, direction, messages) {
        catalogs.set(code, { direction, messages });
    }

    function translate(key, values = {}) {
        const lookup = code => {
            const messages = catalogs.get(code)?.messages;
            return messages && Object.hasOwn(messages, key) ? messages[key] : undefined;
        };
        const message = lookup(language) ?? lookup(fallback);
        return message?.replace(/\{(\w+)\}/g, (token, name) => values[name] ?? token);
    }

    function render(element) {
        const key = element.dataset.i18n;
        if (key) {
            const value = translate(key);
            if (value !== undefined && element.textContent.trim() !== value) element.textContent = value;
        }
        for (const name of attributes) {
            const attributeKey = element.getAttribute(`data-i18n-${name}`);
            if (!attributeKey) continue;
            const value = translate(attributeKey);
            if (value !== undefined && element.getAttribute(name) !== value) element.setAttribute(name, value);
        }
    }

    function apply(code) {
        language = catalogs.has(code) ? code : fallback;
        html.lang = language;
        html.dir = catalogs.get(language)?.direction || "ltr";
        document.querySelectorAll(selector).forEach(render);
        document.querySelectorAll("[data-localized-src]").forEach(image => {
            const src = image.getAttribute(`data-src-${language}`) || image.dataset.srcEn;
            if (src && image.getAttribute("src") !== src) image.setAttribute("src", src);
        });
        document.querySelectorAll("[data-language]").forEach(button => {
            button.setAttribute("aria-pressed", String(button.dataset.language === language));
        });
        document.dispatchEvent(new Event("motion:languagechange"));
    }

    document.addEventListener("DOMContentLoaded", () => {
        apply(initialPreference);
        html.classList.remove("language-pending");
        document.querySelectorAll(".language-switch").forEach(group => {
            group.hidden = false;
            group.addEventListener("click", event => {
                const code = event.target.closest("[data-language]")?.dataset.language;
                if (!catalogs.has(code) || code === language) return;
                apply(code);
                try {
                    localStorage.setItem(storageKey, code);
                } catch {
                    
                }
            });
        });
        window.addEventListener("storage", event => {
            if (event.key === storageKey || event.key === null) apply(readPreference());
        });
        window.addEventListener("pageshow", event => {
            if (event.persisted) {
                const preference = readPreference();
                if (preference !== language) apply(preference);
            }
        });
    });

    return { register, translate, render };
})();
