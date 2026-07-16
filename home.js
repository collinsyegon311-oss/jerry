/* ===================================================================
   HopeBridge — index.html interactive behaviour
=================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  animateCounters();
  initCaseCarousel();
  initTestimonialCarousel();
});

/* ---- Animated stat counters, triggered once visible ---- */
function animateCounters() {
  const counters = document.querySelectorAll("[data-count]");
  if (!counters.length) return;

  const animate = (el) => {
    const target = parseFloat(el.dataset.count);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const duration = 1400;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(eased * target);
      el.textContent = prefix + value.toLocaleString("en-US") + suffix;
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = prefix + target.toLocaleString("en-US") + suffix;
    }
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animate(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  counters.forEach(c => io.observe(c));
}

/* ---- Verified cases: horizontal scroll carousel with arrows ---- */
function initCaseCarousel() {
  const track = document.getElementById("case-grid");
  const prev = document.getElementById("case-prev");
  const next = document.getElementById("case-next");
  if (!track || !prev || !next) return;

  const scrollAmount = () => track.querySelector(".case-card")?.offsetWidth + 22 || 300;

  prev.addEventListener("click", () => track.scrollBy({ left: -scrollAmount(), behavior: "smooth" }));
  next.addEventListener("click", () => track.scrollBy({ left: scrollAmount(), behavior: "smooth" }));

  // animate progress bars into view
  const bars = document.querySelectorAll(".progress-fill[data-pct]");
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        el.style.width = el.dataset.pct + "%";
        io.unobserve(el);
      }
    });
  }, { threshold: 0.3 });
  bars.forEach(b => io.observe(b));
}

/* ---- Testimonials: paginated groups of 3, with dot navigation ---- */
function initTestimonialCarousel() {
  const groups = document.querySelectorAll(".testi-group");
  const dotsWrap = document.getElementById("testi-dots");
  if (!groups.length || !dotsWrap) return;

  let index = 0;
  let timer;

  groups.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.className = "dot" + (i === 0 ? " active" : "");
    dot.setAttribute("aria-label", "Show testimonial group " + (i + 1));
    dot.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  function goTo(i) {
    groups[index].classList.remove("active");
    dotsWrap.children[index].classList.remove("active");
    index = i;
    groups[index].classList.add("active");
    dotsWrap.children[index].classList.add("active");
    restart();
  }

  function nextGroup() {
    goTo((index + 1) % groups.length);
  }

  function restart() {
    clearInterval(timer);
    timer = setInterval(nextGroup, 5500);
  }

  restart();
}
