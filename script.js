
// =================================
// HR MASTER - JAVASCRIPT
// =================================

document.addEventListener("DOMContentLoaded", () => {

    // 1. HERO ENTRANCE ANIMATION
    const heroElements = document.querySelectorAll(
        ".hero-content, .hero-visual"
    );

    heroElements.forEach((element, index) => {
        element.style.opacity = "0";
        element.style.transform = "translateY(30px)";
        element.style.transition =
            "opacity 0.9s ease, transform 0.9s ease";

        setTimeout(() => {
            element.style.opacity = "1";
            element.style.transform = "translateY(0)";
        }, 200 + index * 300);
    });

    // 2. SCROLL REVEAL ANIMATION
    const revealElements = document.querySelectorAll(
        ".about, .features, .feature-card, .contact"
    );

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("revealed");
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15
    });

    revealElements.forEach(element => {
        element.classList.add("reveal");
        observer.observe(element);
    });

    // 3. NAVIGATION ACTIVE LINK
    const navLinks = document.querySelectorAll(".navbar nav a");

    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            navLinks.forEach(item => {
                item.classList.remove("active");
            });

            link.classList.add("active");
        });
    });

    // 4. SMOOTH SCROLL
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener("click", function(event) {
            const target = document.querySelector(this.getAttribute("href"));

            if (target) {
                event.preventDefault();

                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        });
    });

    console.log("HR Master JavaScript Loaded Successfully!");
});

