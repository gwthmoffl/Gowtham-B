/* GOWTHAM B — Portfolio interactions */

(() => {
    const loader = document.getElementById("loader");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Loader: never keep the page covered if the load event has already fired.
    const hideLoader = () => {
        if (loader) window.setTimeout(() => loader.classList.add("hide"), reduceMotion ? 0 : 650);
    };
    if (document.readyState === "complete") hideLoader();
    else window.addEventListener("load", hideLoader, { once: true });

    // Reveal elements only when IntersectionObserver is available.
    const revealItems = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && !reduceMotion) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("show");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
        revealItems.forEach((item) => revealObserver.observe(item));
    } else {
        revealItems.forEach((item) => item.classList.add("show"));
    }

    // Gentle pointer tilt on fine-pointer devices only.
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (finePointer && !reduceMotion) {
        document.querySelectorAll("[data-tilt]").forEach((card) => {
            card.addEventListener("pointermove", (event) => {
                const rect = card.getBoundingClientRect();
                const x = (event.clientX - rect.left) / rect.width - 0.5;
                const y = (event.clientY - rect.top) / rect.height - 0.5;
                card.style.transform = `perspective(1100px) rotateX(${y * -1.2}deg) rotateY(${x * 1.2}deg)`;
            });
            card.addEventListener("pointerleave", () => { card.style.transform = ""; });
        });
    }

    // Theme preference.
    const themeButton = document.getElementById("theme");
    try {
        const savedTheme = localStorage.getItem("gb-theme");
        if (savedTheme === "light") document.body.classList.add("light");
    } catch (_) { /* Storage can be unavailable in private browsing. */ }

    const syncThemeButton = () => {
        if (!themeButton) return;
        const isLight = document.body.classList.contains("light");
        themeButton.textContent = isLight ? "☼" : "◐";
        themeButton.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
        themeButton.setAttribute("aria-pressed", String(isLight));
    };
    syncThemeButton();

    themeButton?.addEventListener("click", () => {
        document.body.classList.toggle("light");
        const isLight = document.body.classList.contains("light");
        try { localStorage.setItem("gb-theme", isLight ? "light" : "dark"); } catch (_) {}
        syncThemeButton();
    });

    // Accessible mobile navigation.
    const navToggle = document.getElementById("navToggle");
    const mobileNav = document.getElementById("mobileNav");
    const closeMobileNav = () => {
        if (!navToggle || !mobileNav) return;
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open navigation");
        mobileNav.hidden = true;
    };
    navToggle?.addEventListener("click", () => {
        const isOpen = navToggle.getAttribute("aria-expanded") === "true";
        navToggle.setAttribute("aria-expanded", String(!isOpen));
        navToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
        mobileNav.hidden = isOpen;
    });
    mobileNav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMobileNav));
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeMobileNav();
    });
    document.addEventListener("click", (event) => {
        if (mobileNav && navToggle && !mobileNav.hidden &&
            !mobileNav.contains(event.target) && !navToggle.contains(event.target)) {
            closeMobileNav();
        }
    });

    // Smooth in-page navigation, respecting reduced-motion preference.
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener("click", (event) => {
            const targetId = link.getAttribute("href");
            if (!targetId || targetId === "#") return;
            const target = document.querySelector(targetId);
            if (!target) return;
            event.preventDefault();
            target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        });
    });
})();
