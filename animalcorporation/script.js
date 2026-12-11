const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-nav");

const noticeDialog = document.querySelector("#notice-dialog");
const noticeTrack = noticeDialog.querySelector(".notice-track");
const noticeSlides = [...noticeDialog.querySelectorAll(".notice-slide")];
const noticeDots = [...noticeDialog.querySelectorAll(".notice-dot")];
const noticePrevious = noticeDialog.querySelector(".notice-prev");
const noticeNext = noticeDialog.querySelector(".notice-next");
const noticeCount = noticeDialog.querySelector(".notice-count b");
const noticeClose = noticeDialog.querySelector(".notice-close");
const noticeToday = noticeDialog.querySelector(".notice-today");
const noticeDismissKey = "animalunion-notice-dismissed";
let noticeIndex = 0;
let touchStartX = 0;

const setNoticeSlide = (index) => {
    noticeIndex = Math.max(0, Math.min(index, noticeSlides.length - 1));
    noticeTrack.style.transform = `translateX(-${noticeIndex * 100}%)`;
    noticeCount.textContent = String(noticeIndex + 1).padStart(2, "0");
    noticePrevious.disabled = noticeIndex === 0;
    noticeNext.disabled = noticeIndex === noticeSlides.length - 1;

    noticeSlides.forEach((slide, slideIndex) => {
        const isActive = slideIndex === noticeIndex;
        slide.classList.toggle("notice-slide-active", isActive);
        slide.setAttribute("aria-hidden", String(!isActive));
    });

    noticeDots.forEach((dot, dotIndex) => {
        const isActive = dotIndex === noticeIndex;
        dot.classList.toggle("is-active", isActive);
        dot.toggleAttribute("aria-current", isActive);
    });
};

const dismissNotice = (forToday = false) => {
    if (forToday) {
        const tomorrow = new Date();
        tomorrow.setHours(24, 0, 0, 0);
        localStorage.setItem(noticeDismissKey, String(tomorrow.getTime()));
    }

    noticeDialog.close();
};

const shouldShowNotice = () => {
    const dismissedUntil = Number(localStorage.getItem(noticeDismissKey));
    return !dismissedUntil || Date.now() >= dismissedUntil;
};

noticePrevious.addEventListener("click", () => setNoticeSlide(noticeIndex - 1));
noticeNext.addEventListener("click", () => setNoticeSlide(noticeIndex + 1));
noticeDots.forEach((dot) => {
    dot.addEventListener("click", () => setNoticeSlide(Number(dot.dataset.index)));
});
noticeClose.addEventListener("click", () => dismissNotice());
noticeToday.addEventListener("click", () => dismissNotice(true));
noticeDialog.addEventListener("click", (event) => {
    if (event.target === noticeDialog) {
        dismissNotice();
    }
});
noticeDialog.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0].clientX;
}, { passive: true });
noticeDialog.addEventListener("touchend", (event) => {
    const distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) < 50) {
        return;
    }

    setNoticeSlide(noticeIndex + (distance < 0 ? 1 : -1));
}, { passive: true });

if (shouldShowNotice()) {
    noticeDialog.showModal();
}

menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";

    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "메뉴 열기" : "메뉴 닫기");
    menuButton.classList.toggle("active", !isOpen);
    navigation.classList.toggle("open", !isOpen);
});

navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "메뉴 열기");
        menuButton.classList.remove("active");
        navigation.classList.remove("open");
    });
});

const revealObserver = new IntersectionObserver(
    (entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) {
                return;
            }

            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
        });
    },
    { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((element) => {
    revealObserver.observe(element);
});

const numberFormatter = new Intl.NumberFormat("ko-KR");
const counterObserver = new IntersectionObserver(
    (entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) {
                return;
            }

            const counter = entry.target;
            const target = Number(counter.dataset.target);
            const duration = 1400;
            const startedAt = performance.now();

            const updateCounter = (now) => {
                const progress = Math.min((now - startedAt) / duration, 1);
                const easedProgress = 1 - Math.pow(1 - progress, 3);
                counter.textContent = numberFormatter.format(Math.round(target * easedProgress));

                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                }
            };

            requestAnimationFrame(updateCounter);
            observer.unobserve(counter);
        });
    },
    { threshold: 0.7 }
);

document.querySelectorAll(".counter").forEach((counter) => {
    counterObserver.observe(counter);
});
