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

// ============================================== CTA NO HEADER (HERO E FOOTER)
function initCtaHeader() {
  const header = document.querySelector("header");
  const ctaHero = document.querySelector(".hero__btn");
  const ctaFooter = document.querySelector("#footer .btn");
  const ctaHeader = header ? header.querySelector("[data-header-cta]") : null;

  if (!header || !ctaHero || !ctaHeader) return;

  let ctaDesabilitado = false;

  const atualizarEstadoCta = () => {
    const visivel = header.classList.contains("mostrar-cta");

    ctaHeader.classList.toggle("desabilitado", ctaDesabilitado);
    ctaHeader.setAttribute("aria-hidden", String(!visivel));
    ctaHeader.setAttribute("aria-disabled", String(ctaDesabilitado));
    ctaHeader.inert = !visivel;

    if (ctaDesabilitado) {
      ctaHeader.setAttribute("tabindex", "-1");
    } else {
      ctaHeader.removeAttribute("tabindex");
    }
  };

  ctaHeader.addEventListener("click", (event) => {
    if (ctaDesabilitado) {
      event.preventDefault();
    }
  });

  const observerHero = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const ctaSaindoDaTela = !entry.isIntersecting;
        header.classList.toggle("mostrar-cta", ctaSaindoDaTela);
        atualizarEstadoCta();
      });
    },
    {
      rootMargin: "-100px 0px 0px 0px",
      threshold: 0,
    },
  );

  observerHero.observe(ctaHero);

  if (ctaFooter) {
    const observerFooter = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ctaDesabilitado = entry.isIntersecting;
          atualizarEstadoCta();
        });
      },
      {
        threshold: 0.1,
      },
    );

    observerFooter.observe(ctaFooter);
  }
}

initCtaHeader();

// ============================================== SCROLL SUAVE NOS LINKS INTERNOS
function initScrollSuave() {
  const linksInternos = document.querySelectorAll('a[href^="#"]');
  const header = document.querySelector("header");
  const reduzirMovimento = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (!linksInternos.length) return;

  const duracao = 1400; // Tempo em milissegundos (aumente para deixar mais lento)
  let animacaoId = null;

  // Curva easeInOutCubic: começa devagar, ganha embalo e freia suave no destino
  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const cancelarAnimacao = () => {
    if (animacaoId) {
      window.cancelAnimationFrame(animacaoId);
      animacaoId = null;
    }
  };

  window.addEventListener("wheel", cancelarAnimacao, { passive: true });
  window.addEventListener("touchstart", cancelarAnimacao, { passive: true });

  linksInternos.forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (!href) return;

      const irParaTopo = href === "#" || href === "#top";
      const destino = irParaTopo ? null : document.querySelector(href);

      if (!irParaTopo && !destino) return;

      event.preventDefault();
      cancelarAnimacao();

      const alturaHeader = header ? header.offsetHeight : 0;
      const posicaoInicial = window.scrollY;
      const posicaoFinal = irParaTopo
        ? 0
        : destino.getBoundingClientRect().top + window.scrollY - alturaHeader;
      const distancia = posicaoFinal - posicaoInicial;

      if (reduzirMovimento) {
        window.scrollTo(0, posicaoFinal);
        return;
      }

      let inicio = null;

      const animarScroll = (tempoAtual) => {
        if (!inicio) inicio = tempoAtual;
        const tempoDecorrido = tempoAtual - inicio;
        const progresso = Math.min(tempoDecorrido / duracao, 1);
        const avanco = easeInOutCubic(progresso);

        window.scrollTo({
          top: posicaoInicial + distancia * avanco,
          behavior: "instant",
        });

        if (progresso < 1) {
          animacaoId = window.requestAnimationFrame(animarScroll);
        } else {
          animacaoId = null;
        }
      };

      animacaoId = window.requestAnimationFrame(animarScroll);
    });
  });
}

initScrollSuave();

// ============================================== LINHA SUPERIOR DE VESTIMENTA
function initLinhaVestimenta() {
  const secaoVestimenta = document.querySelector(".vestimenta__barra");

  if (!secaoVestimenta) return;

  const observerEntrada = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          secaoVestimenta.classList.add("animar");
        }
      });
    },
    {
      rootMargin: "0px 0px -100px 0px",
      threshold: 0,
    },
  );

  const observerReset = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) {
          secaoVestimenta.classList.remove("animar");
        }
      });
    },
    {
      threshold: 0,
    },
  );

  observerEntrada.observe(secaoVestimenta);
  observerReset.observe(secaoVestimenta);
}

initLinhaVestimenta();

// ============================================== ALTERNAR VESTIMENTA (ELAS / ELES)
function initVestimenta() {
  const botoes = document.querySelectorAll("[data-vestimenta-btn]");
  const textos = document.querySelectorAll("[data-vestimenta-texto]");
  const sourceMobile = document.querySelector("[data-vestimenta-source]");
  const imgDesktop = document.querySelector("[data-vestimenta-img]");

  if (!botoes.length || !textos.length || !sourceMobile || !imgDesktop) return;

  const dados = {
    elas: {
      mobile: "./img/fotos/elas-mobile.webp",
      desktop: "./img/fotos/elas-desktop.webp",
      alt: "Sugestão de traje esporte fino escuro feminino com máscara",
    },
    eles: {
      mobile: "./img/fotos/eles-mobile.webp",
      desktop: "./img/fotos/eles-desktop.webp",
      alt: "Sugestão de traje esporte fino escuro masculino com máscara",
    },
  };

  let generoAtivo = "elas";
  let trocaAtual = 0;

  botoes.forEach((botao) => {
    botao.addEventListener("click", () => {
      const genero = botao.dataset.vestimentaBtn;
      if (!dados[genero] || genero === generoAtivo) return;

      generoAtivo = genero;
      const idTroca = ++trocaAtual;

      botoes.forEach((btn) => {
        const ativo = btn.dataset.vestimentaBtn === genero;
        btn.classList.toggle("secundario", !ativo);
        btn.setAttribute("aria-pressed", String(ativo));
      });

      textos.forEach((texto) => {
        texto.hidden = texto.dataset.vestimentaTexto !== genero;
      });

      imgDesktop.classList.add("ocultando-foto");
      void imgDesktop.offsetWidth;

      sourceMobile.srcset = dados[genero].mobile;
      imgDesktop.src = dados[genero].desktop;
      imgDesktop.alt = dados[genero].alt;

      const mostrarNovaFoto = () => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (idTroca !== trocaAtual) return;
            imgDesktop.classList.remove("ocultando-foto");
          });
        });
      };

      if (typeof imgDesktop.decode === "function") {
        imgDesktop.decode().then(mostrarNovaFoto, mostrarNovaFoto);
      } else if (imgDesktop.complete) {
        mostrarNovaFoto();
      } else {
        imgDesktop.addEventListener("load", mostrarNovaFoto, { once: true });
        imgDesktop.addEventListener("error", mostrarNovaFoto, { once: true });
      }
    });
  });
}

initVestimenta();

// ============================================== CONTAGEM REGRESSIVA
function initContador() {
  const contador = document.querySelector("[data-countdown]");
  if (!contador) return;

  const unidades = {
    dias: {
      valor: contador.querySelector("[data-dias]"),
      texto: contador.querySelector("[data-dias-texto]"),
      singular: "dia",
      plural: "dias",
    },
    horas: {
      valor: contador.querySelector("[data-horas]"),
      texto: contador.querySelector("[data-horas-texto]"),
      singular: "hora",
      plural: "horas",
    },
    minutos: {
      valor: contador.querySelector("[data-minutos]"),
      texto: contador.querySelector("[data-minutos-texto]"),
      singular: "minuto",
      plural: "minutos",
    },
    segundos: {
      valor: contador.querySelector("[data-segundos]"),
      texto: contador.querySelector("[data-segundos-texto]"),
      singular: "segundo",
      plural: "segundos",
    },
  };

  const dataEvento = new Date(contador.dataset.countdown).getTime();
  if (Number.isNaN(dataEvento)) return;

  let intervalo;

  function renderizarUnidade({ valor, texto, singular, plural }, numero) {
    if (!valor) return;
    valor.textContent = String(numero).padStart(2, "0");

    if (texto) {
      const rotulo = numero === 1 ? singular : plural;
      if (texto.textContent !== rotulo) {
        texto.textContent = rotulo;
      }
    }
  }

  function atualizarContador() {
    const diferenca = dataEvento - Date.now();

    if (diferenca <= 0) {
      renderizarUnidade(unidades.dias, 0);
      renderizarUnidade(unidades.horas, 0);
      renderizarUnidade(unidades.minutos, 0);
      renderizarUnidade(unidades.segundos, 0);
      clearInterval(intervalo);
      return;
    }

    const segundo = 1000;
    const minuto = segundo * 60;
    const hora = minuto * 60;
    const dia = hora * 24;

    renderizarUnidade(unidades.dias, Math.floor(diferenca / dia));
    renderizarUnidade(unidades.horas, Math.floor((diferenca % dia) / hora));
    renderizarUnidade(
      unidades.minutos,
      Math.floor((diferenca % hora) / minuto),
    );
    renderizarUnidade(
      unidades.segundos,
      Math.floor((diferenca % minuto) / segundo),
    );
  }

  atualizarContador();
  intervalo = setInterval(atualizarContador, 1000);
}

initContador();
