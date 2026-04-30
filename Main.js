
document.addEventListener("DOMContentLoaded", () => {
  const revealSection = document.querySelector(".reveal-section");
  const revealText = document.querySelector(".reveal-mask-text-secondary");
  const finalText = document.querySelector(".reveal-final-text");

  if (!revealSection || !revealText || !finalText) return;

  function easeOutCubic(x) {
    return 1 - Math.pow(1 - x, 3);
  }

  function updateRevealSection() {
    const rect = revealSection.getBoundingClientRect();
    const viewportHeight = window.innerHeight;

    const totalScrollable = revealSection.offsetHeight - viewportHeight;
    const scrolled = Math.min(Math.max(-rect.top, 0), totalScrollable);

    const rawProgress = totalScrollable > 0 ? scrolled / totalScrollable : 0;
    const easedProgress = easeOutCubic(rawProgress);

    /* controla a máscara do texto */
    const revealProgress = 100 - (easedProgress * 100);
    revealText.style.setProperty("--reveal-progress", `${revealProgress}%`);

    /* mostra o texto final no fim da rolagem */
    if (rawProgress > 0.72) {
      finalText.classList.add("text-visible");
    } else {
      finalText.classList.remove("text-visible");
    }
  }

  updateRevealSection();

  window.addEventListener("scroll", updateRevealSection, { passive: true });
  window.addEventListener("resize", updateRevealSection);
});
/* header */
document.addEventListener("DOMContentLoaded", () => {
  const menuLinks = document.querySelectorAll(".nav-list li a");
  const menuItems = document.querySelectorAll(".nav-list li");

  if (!menuLinks.length) return;

  menuLinks.forEach((link) => {
    link.addEventListener("click", function () {
      menuItems.forEach((item) => {
        item.classList.remove("active-menu");
      });

      this.parentElement.classList.add("active-menu");
    });
  });
});
document.addEventListener("DOMContentLoaded", () => {
  const track = document.querySelector(".highlights-slider");
  const viewport = document.querySelector(".highlights-slider-viewport");
  const dots = Array.from(document.querySelectorAll(".slider-dot"));

  if (!track || !viewport || !dots.length) return;

  let originalSlides = Array.from(track.querySelectorAll(".slide-card"));
  if (!originalSlides.length) return;

  /*
    Clona o primeiro e o último slide para criar o loop infinito real
  */
  const firstClone = originalSlides[0].cloneNode(true);
  const lastClone = originalSlides[originalSlides.length - 1].cloneNode(true);

  firstClone.classList.add("clone");
  lastClone.classList.add("clone");

  track.appendChild(firstClone);
  track.insertBefore(lastClone, originalSlides[0]);

  /*
    Atualiza a lista de slides já com clones
  */
  const slides = Array.from(track.querySelectorAll(".slide-card"));

  /*
    Começamos no índice 1, porque o índice 0 agora é o clone do último
  */
  let currentIndex = 1;
  let isTransitioning = false;
  let autoplay;
  const autoplayDelay = 4000;

  function getSlideWidth() {
    const slideWidth = slides[0].offsetWidth;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    return slideWidth + gap;
  }

  function updateDots() {
    /*
      Converte o índice atual (que inclui clones)
      para o índice real dos dots
    */
    let realIndex = currentIndex - 1;

    if (currentIndex === 0) {
      realIndex = originalSlides.length - 1;
    }

    if (currentIndex === slides.length - 1) {
      realIndex = 0;
    }

    dots.forEach((dot, index) => {
      dot.classList.toggle("is-active", index === realIndex);
    });
  }

  function updateActiveSlide() {
    slides.forEach((slide) => slide.classList.remove("active-slide"));

    if (slides[currentIndex]) {
      slides[currentIndex].classList.add("active-slide");
    }
  }

  function moveToSlide(withTransition = true) {
    const slideWidth = getSlideWidth();

    track.style.transition = withTransition ? "transform 0.5s ease" : "none";
    track.style.transform = `translateX(-${currentIndex * slideWidth}px)`;

    updateDots();
    updateActiveSlide();
  }

  function nextSlide() {
    if (isTransitioning) return;
    isTransitioning = true;
    currentIndex++;
    moveToSlide(true);
  }

  function prevSlide() {
    if (isTransitioning) return;
    isTransitioning = true;
    currentIndex--;
    moveToSlide(true);
  }

  function startAutoplay() {
    stopAutoplay();
    autoplay = setInterval(() => {
      nextSlide();
    }, autoplayDelay);
  }

  function stopAutoplay() {
    clearInterval(autoplay);
  }

  /*
    Quando a animação terminar, verifica se caiu num clone.
    Se caiu, reposiciona instantaneamente pro slide real.
  */
  track.addEventListener("transitionend", () => {
    if (slides[currentIndex].classList.contains("clone")) {
      track.style.transition = "none";

      if (currentIndex === 0) {
        currentIndex = originalSlides.length;
      } else if (currentIndex === slides.length - 1) {
        currentIndex = 1;
      }

      moveToSlide(false);
    }

    isTransitioning = false;
  });

  /*
    Clique nos dots
  */
  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      if (isTransitioning) return;

      currentIndex = index + 1;
      moveToSlide(true);
      startAutoplay();
    });
  });

  /*
    Drag com mouse
  */
  let isDragging = false;
  let startX = 0;
  let currentTranslate = 0;
  let previousTranslate = 0;

  function dragStart(e) {
    if (isTransitioning) return;

    isDragging = true;
    startX = e.clientX;
    stopAutoplay();

    const matrix = new DOMMatrixReadOnly(getComputedStyle(track).transform);
    previousTranslate = matrix.m41;
    currentTranslate = previousTranslate;

    track.style.transition = "none";
  }

  function dragMove(e) {
    if (!isDragging) return;

    const movedBy = e.clientX - startX;
    currentTranslate = previousTranslate + movedBy;
    track.style.transform = `translateX(${currentTranslate}px)`;
  }

  function dragEnd(e) {
    if (!isDragging) return;

    isDragging = false;

    const movedBy = e.clientX - startX;
    const threshold = 80;

    if (movedBy < -threshold) {
      nextSlide();
    } else if (movedBy > threshold) {
      prevSlide();
    } else {
      moveToSlide(true);
    }

    startAutoplay();
  }

  track.addEventListener("mousedown", dragStart);
  window.addEventListener("mousemove", dragMove);
  window.addEventListener("mouseup", dragEnd);

  track.addEventListener("dragstart", (e) => e.preventDefault());

  viewport.addEventListener("mouseenter", stopAutoplay);
  viewport.addEventListener("mouseleave", startAutoplay);

  window.addEventListener("resize", () => {
    moveToSlide(false);
  });

  /*
    Posiciona inicialmente no primeiro slide real
  */
  moveToSlide(false);
  startAutoplay();
});
/*closer look */
document.addEventListener("DOMContentLoaded", () => {

  // Botões da lateral
  const tabButtons = document.querySelectorAll(".feature-tab-button");

  // Textos abaixo dos botões
  const tabContents = document.querySelectorAll(".feature-tab-content");

  // Painéis da direita (imagens)
  const panels = document.querySelectorAll(".feature-panel");

  // Segurança: se algo não existir, para
  if (!tabButtons.length || !tabContents.length || !panels.length) return;

  tabButtons.forEach((button) => {

    button.addEventListener("click", () => {

      // 1. Remove ativo de TODOS os botões
      tabButtons.forEach((btn) => {
        btn.classList.remove("active-tab");
      });

      // 2. Fecha TODOS os textos
      tabContents.forEach((content) => {
        content.classList.remove("is-open");
      });

      // 3. Esconde TODOS os painéis
      panels.forEach((panel) => {
        panel.classList.remove("active-panel");
      });

      // 4. Ativa o botão clicado
      button.classList.add("active-tab");

      // 5. Abre o texto logo abaixo do botão
      const content = button.nextElementSibling;

      if (content && content.classList.contains("feature-tab-content")) {
        content.classList.add("is-open");
      }

      // 6. Troca o painel da direita
      const targetId = button.getAttribute("data-target");
      const targetPanel = document.getElementById(targetId);

      if (targetPanel) {
        targetPanel.classList.add("active-panel");
      }

    });

  });

});
// entrance animations
document.addEventListener("DOMContentLoaded", () => {
  const revealElements = document.querySelectorAll(
    ".reveal, .reveal-text, .reveal-img, .reveal-fade"
  );

  if (!revealElements.length) return;

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15
  });

  revealElements.forEach((element) => {
    observer.observe(element);
  });
});
// mobile menu
const mobileMenu = document.querySelector(".mobile-menu");
const headerNav = document.querySelector(".header-nav");
const navLinks = document.querySelectorAll(".nav-list a");

function toggleMenu() {
  const isOpen = headerNav.classList.toggle("is-open");

  mobileMenu.classList.toggle("active", isOpen);
  mobileMenu.setAttribute("aria-expanded", isOpen);
}

mobileMenu.addEventListener("click", toggleMenu);

mobileMenu.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    toggleMenu();
  }
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    headerNav.classList.remove("is-open");
    mobileMenu.classList.remove("active");
    mobileMenu.setAttribute("aria-expanded", "false");
  });
});