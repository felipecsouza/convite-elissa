// ============================================== NAV PRIMARIA MENU HAMBURGER
const nav = document.querySelector("[data-menu]");
const btnMenu = document.querySelector("[data-menu-btn]");

if (nav && btnMenu) {
  const toggleMenu = (forcarFechar = false) => {
    const aberto = forcarFechar ? false : !nav.classList.contains("ativo");
    nav.classList.toggle("ativo", aberto);
    btnMenu.setAttribute("aria-expanded", String(aberto));
    btnMenu.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
  };

  btnMenu.addEventListener("click", () => toggleMenu());

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => toggleMenu(true));
  });

  document.addEventListener("click", (event) => {
    if (nav.classList.contains("ativo") && !nav.contains(event.target)) {
      toggleMenu(true);
    }
  });
}

// ============================================== CONTROLE DE VISIBILIDADE DOS CTAS
function initControleCtas() {
  const ctaPrimeiro = document.querySelector("[data-cta-primeiro]");
  const ctaSegundo = document.querySelector("[data-cta-segundo]");

  if (!ctaPrimeiro || !ctaSegundo) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const segundoVisivel = entry.isIntersecting;
        ctaPrimeiro.classList.toggle("cta-oculto", segundoVisivel);
        ctaPrimeiro.inert = segundoVisivel;
      });
    },
    { threshold: 0.1 },
  );

  observer.observe(ctaSegundo);
}

initControleCtas();

// ============================================== PARALLAX DA HERO
function initParallax() {
  const hero = document.querySelector(".hero");
  const elemento = document.querySelector("[data-parallax]");
  const reduzirMovimento = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const mediaMobile = window.matchMedia("(max-width: 850px)");

  if (!hero || !elemento || reduzirMovimento) return;

  let agendado = false;
  let invisivel = false;

  const atualizarPosicao = () => {
    const isMobile = mediaMobile.matches;
    const alturaHero = hero.offsetHeight || window.innerHeight;

    const config = isMobile
      ? {
          velocidade: 0.72,
          rampa: 200,
          distanciaFade: alturaHero * 1,
          delayScroll: 30,
          reducaoEscala: 0.2,
          blurMaximo: 2,
        }
      : {
          velocidade: 0.6,
          rampa: 300,
          distanciaFade: alturaHero * 1.35,
          delayScroll: 40,
          reducaoEscala: 0.2,
          blurMaximo: 0,
        };

    const scrollAtual = window.scrollY;
    const x = Math.max(scrollAtual - config.delayScroll, 0);

    const progressoVisual = Math.min(x / config.distanciaFade, 1);
    const opacidade = 1 - progressoVisual;

    if (opacidade === 0 && invisivel) {
      agendado = false;
      return;
    }

    const distanciaEfetiva =
      x < config.rampa ? (x * x) / (2 * config.rampa) : x - config.rampa / 2;

    const deslocamento = distanciaEfetiva * config.velocidade;
    const escala = 1 - progressoVisual * config.reducaoEscala;
    const blur = progressoVisual * config.blurMaximo;

    elemento.style.transform = `translate3d(0, ${deslocamento}px, 0) scale(${escala})`;
    elemento.style.opacity = opacidade;
    elemento.style.filter = `blur(${blur}px)`;

    invisivel = opacidade === 0;
    agendado = false;
  };

  atualizarPosicao();

  window.addEventListener(
    "resize",
    () => {
      invisivel = false;
      atualizarPosicao();
    },
    { passive: true },
  );

  window.addEventListener(
    "scroll",
    () => {
      if (!agendado) {
        window.requestAnimationFrame(atualizarPosicao);
        agendado = true;
      }
    },
    { passive: true },
  );
}

initParallax();

// ============================================== HEADER FIXO NO SCROLL
function initHeaderScroll() {
  const header = document.querySelector("header");

  if (!header) return;

  let estaRolado = false;

  const atualizarHeader = () => {
    const rolou = window.scrollY > 0;

    if (rolou !== estaRolado) {
      header.classList.toggle("scrolled", rolou);
      estaRolado = rolou;
    }
  };

  atualizarHeader();

  window.addEventListener("scroll", atualizarHeader, { passive: true });
}

initHeaderScroll();

// ============================================== MARCA NO HEADER APÓS O H1
function initMarcaHeader() {
  const header = document.querySelector("header");
  const tituloHero = document.querySelector(".hero__title");

  if (!header || !tituloHero) return;

  const marcaHeader = header.querySelector(".container > span");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const h1SaindoDaTela = !entry.isIntersecting;
        header.classList.toggle("mostrar-marca", h1SaindoDaTela);

        if (marcaHeader) {
          marcaHeader.setAttribute("aria-hidden", String(!h1SaindoDaTela));
        }
      });
    },
    {
      rootMargin: "-100px 0px 0px 0px",
      threshold: 0,
    },
  );

  observer.observe(tituloHero);
}

initMarcaHeader();
