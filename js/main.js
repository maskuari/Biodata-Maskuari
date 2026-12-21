const pages = document.querySelectorAll(".page");
const pageButtons = document.querySelectorAll("[data-page-target]");
const navPills = document.querySelectorAll(".nav-pill");
const skillBars = document.querySelectorAll(".skill-bar");
const copyEmailButton = document.querySelector("[data-copy-email]");
const modal = document.querySelector("[data-modal]");
const modalTitle = document.querySelector("#modal-title");
const modalBody = document.querySelector(".modal-card [data-modal-body]");
const modalClose = document.querySelector("[data-modal-close]");
const themeButtons = document.querySelectorAll("[data-theme-toggle]");
const portfolioToggle = document.querySelector("[data-portfolio-toggle]");
const portfolioPanel = document.querySelector("[data-portfolio-panel]");
const mobileMenu = document.querySelector("[data-mobile-menu]");
const mobileMenuBackdrop = document.querySelector("[data-mobile-menu-backdrop]");
const mobileMenuToggle = document.querySelector("[data-menu-toggle]");
const mobileMenuClose = document.querySelector("[data-menu-close]");
const mobileNav = document.querySelector(".mobile-nav");
const dockButtons = Array.from(mobileNav.querySelectorAll("button"));
const menuBackground = document.querySelectorAll(".mobile-header, .page-stage, .mobile-nav, .credit-bar");

// Browser controls can reduce the visible height without resizing the fixed layout.
const viewport = window.visualViewport;
function syncVisibleEdge() {
    const root = document.documentElement;
    if (!viewport || viewport.scale > 1.01 || viewport.height <= 0) {
        root.style.removeProperty("--visible-edge");
        return;
    }
    const edge = Math.floor(viewport.offsetTop + viewport.height);
    root.style.setProperty("--visible-edge", edge + "px");
}

syncVisibleEdge();
viewport?.addEventListener("resize", syncVisibleEdge);
viewport?.addEventListener("scroll", syncVisibleEdge);
window.addEventListener("pageshow", syncVisibleEdge);
window.addEventListener("resize", syncVisibleEdge);

function refreshIcons() {
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

function getSavedTheme() {
    try {
        return localStorage.getItem("maskuari-theme");
    } catch {
        return null;
    }
}

function saveTheme(theme) {
    try {
        localStorage.setItem("maskuari-theme", theme);
    } catch {
        return;
    }
}

function applyTheme(theme) {
    const nextTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = nextTheme;

    themeButtons.forEach((button) => {
        button.setAttribute("aria-pressed", String(nextTheme === "dark"));
        button.setAttribute("aria-label", nextTheme === "dark" ? "Ganti ke mode terang" : "Ganti ke mode gelap");
    });
}

const preferredTheme = getSavedTheme()
    || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

applyTheme(preferredTheme);

const clock = document.querySelector("[data-clock]");
const localTime = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Makassar", hour: "2-digit", minute: "2-digit"
});
function updateClock() {
    clock.textContent = localTime.format(new Date()) + " WITA";
}
updateClock();
setInterval(updateClock, 15000);

function setActiveButtons(pageName) {
    pageButtons.forEach((button) => {
        const current = button.dataset.pageTarget === pageName;
        button.classList.toggle("active", current);
        if (current) button.setAttribute("aria-current", "page");
        else button.removeAttribute("aria-current");
    });
    const activeIndex = dockButtons.findIndex((button) => button.dataset.pageTarget === pageName);
    mobileMenuToggle.classList.toggle("active", activeIndex === -1);
    mobileNav.style.setProperty("--position", activeIndex === -1 ? dockButtons.indexOf(mobileMenuToggle) : activeIndex);
}

function closeMobileMenu() {
    if (mobileMenu.hidden) return;
    mobileMenu.hidden = true;
    mobileMenuBackdrop.hidden = true;
    mobileMenuToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
    menuBackground.forEach((element) => { element.inert = false; });
    mobileMenuToggle.focus({ preventScroll: true });
}

function toggleMobileMenu() {
    if (!mobileMenu || !mobileMenuBackdrop || !mobileMenuToggle) return;
    if (!mobileMenu.hidden) {
        closeMobileMenu();
        return;
    }
    mobileMenu.hidden = false;
    mobileMenuBackdrop.hidden = false;
    mobileMenuToggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("menu-open");
    menuBackground.forEach((element) => { element.inert = true; });
    const firstItem = mobileMenu.querySelector(".active") || mobileMenu.querySelector("[data-page-target]");
    firstItem.focus({ preventScroll: true });
}

function pauseVideos() {
    document.querySelectorAll("video").forEach((video) => video.pause());
}

skillBars.forEach((bar) => {
    bar.querySelector("b").style.width = `${bar.dataset.skill || 0}%`;
});

function showPage(pageName, push = true) {
    const target = Array.from(pages).find((page) => page.dataset.page === pageName) || pages[0];
    closeMobileMenu();
    if (modal.open) modal.close();
    if (push && !target.classList.contains("active")) {
        history.pushState(null, "", "#" + target.id);
    }

    pauseVideos();
    pages.forEach((page) => page.classList.toggle("active", page === target));
    setActiveButtons(target.id);
    window.scrollTo(0, 0);
    if (push) {
        const heading = target.querySelector("h1,h2");
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
    }
}

window.addEventListener("popstate", () => showPage(location.hash.slice(1), false));

const showcase = document.querySelector(".showcase");
const projectGrid = document.querySelector(".project-grid");
const filters = document.querySelectorAll("[data-filter]");

// Reuse the original links and images so featured projects stay in sync.
projectGrid.querySelectorAll(".project-card > img").forEach((image) => {
    const card = image.parentElement;
    const link = card.querySelector("a").cloneNode(false);
    const label = document.createElement("span");
    label.textContent = card.querySelector("h3").textContent;
    const icon = card.querySelector("a i, a svg");
    if (icon) label.append(icon.cloneNode(true));
    const preview = image.cloneNode();
    preview.alt = "";
    link.append(preview, label);
    showcase.append(link);
});

function moveShowcase(step) {
    const [first, second] = showcase.children;
    if (!second) return;
    const stride = second.offsetLeft - first.offsetLeft;
    const end = showcase.scrollWidth - showcase.clientWidth;
    let left = showcase.scrollLeft + step * stride;
    if (step > 0 && showcase.scrollLeft >= end - 2) left = 0;
    if (step < 0 && showcase.scrollLeft <= 2) left = end;
    showcase.scrollTo({ left, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

document.querySelectorAll("[data-step]").forEach((button) => {
    button.addEventListener("click", () => moveShowcase(Number(button.dataset.step)));
});

filters.forEach((button) => {
    button.addEventListener("click", () => {
        const category = button.dataset.filter;
        pauseVideos();
        filters.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
        document.querySelectorAll("[data-category]").forEach((item) => {
            item.hidden = category !== "all" && category !== item.dataset.category;
        });
        projectGrid.hidden = category === "android";
    });
});

async function copyEmail() {
    const email = copyEmailButton.dataset.copyEmail;
    const original = copyEmailButton.innerHTML;

    try {
        await navigator.clipboard.writeText(email);
        copyEmailButton.innerHTML = '<i data-lucide="check"></i>Email tersalin';
        refreshIcons();
        window.setTimeout(() => {
            copyEmailButton.innerHTML = original;
            refreshIcons();
        }, 1500);
    } catch {
        window.location.href = `mailto:${email}`;
    }
}

pageButtons.forEach((button) => {
    button.addEventListener("click", () => showPage(button.dataset.pageTarget));
});

mobileMenuToggle?.addEventListener("click", toggleMobileMenu);
mobileMenuClose.addEventListener("click", closeMobileMenu);
mobileMenuBackdrop?.addEventListener("click", closeMobileMenu);
window.matchMedia("(min-width: 1001px)").addEventListener("change", closeMobileMenu);

if (copyEmailButton) {
    copyEmailButton.addEventListener("click", copyEmail);
}

themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        applyTheme(nextTheme);
        saveTheme(nextTheme);
    });
});

if (portfolioToggle && portfolioPanel) {
    portfolioToggle.addEventListener("click", () => {
        const isOpen = portfolioPanel.hidden;
        portfolioPanel.hidden = !isOpen;
        portfolioToggle.setAttribute("aria-expanded", String(isOpen));
    });
}

document.querySelectorAll("[data-modal-title][data-modal-body]").forEach((card) => {
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-haspopup", "dialog");
    card.addEventListener("click", () => {
        modalTitle.textContent = card.dataset.modalTitle;
        modalBody.textContent = card.dataset.modalBody;
        modal.showModal();
        document.body.classList.add("modal-open");
    });
    card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            card.click();
        }
    });
});

modalClose.addEventListener("click", () => modal.close());
modal.addEventListener("close", () => document.body.classList.remove("modal-open"));
modal.addEventListener("click", (event) => {
    if (event.target === modal) modal.close();
});

document.addEventListener("keydown", (event) => {
    if (modal.open) return;
    if (!mobileMenu.hidden) {
        if (event.key === "Escape") {
            closeMobileMenu();
        }
        return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest("video,.device-gallery")) return;
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    if (event.target.closest(".featured")) {
        event.preventDefault();
        moveShowcase(event.key === "ArrowLeft" ? -1 : 1);
        return;
    }

    const order = Array.from(navPills).map((button) => button.dataset.pageTarget);
    if (!order.length) return;

    const active = document.querySelector(".page.active")?.dataset.page || "home";
    const index = order.indexOf(active);

    if (event.key === "ArrowRight") {
        showPage(order[(index + 1) % order.length]);
    }

    if (event.key === "ArrowLeft") {
        showPage(order[(index - 1 + order.length) % order.length]);
    }
});

refreshIcons();
showPage(location.hash.slice(1), false);
