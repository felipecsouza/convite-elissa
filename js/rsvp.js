// ============================================== SISTEMA DE RSVP (GOOGLE SHEETS)
const API_URL =
  "https://script.google.com/macros/s/AKfycbyZ0MXf-oaiZ0Zg2w1qwZJzW7SdFMSbjPjtNiNAhR56eslo2Oingh_zSvVrRo3tVVZ4/exec";

const TIMEOUT_MS = 15000;

function initRSVP() {
  const tokenBruto = new URLSearchParams(window.location.search).get("c");
  const token = tokenBruto ? tokenBruto.trim().toLowerCase() : "";

  // Elementos do Preloader e Hero
  const preloader = document.querySelector("#preloader");
  const elSaudacao = document.querySelector("[data-rsvp-saudacao]");
  const elConviteTexto =
    document.querySelector("[data-rsvp-convite]") ||
    document.querySelector(".hero__convite");
  const textoOriginalHero = elConviteTexto ? elConviteTexto.textContent : "";

  // Botões e blocos duplicados (#quando e #footer)
  const listaBtnsAbrir = document.querySelectorAll("[data-abrir-rsvp]");
  const listaConfirmado = document.querySelectorAll("[data-rsvp-confirmado]");
  const listaResumo = document.querySelectorAll("[data-rsvp-resumo]");
  const listaBtnsAlterar = document.querySelectorAll("[data-rsvp-alterar]");

  // Elementos do Modal
  const modal = document.querySelector("#modal-rsvp");
  const formModal = document.querySelector("[data-rsvp-form]");
  const elCheckboxes = document.querySelector("[data-rsvp-checkboxes]");
  const elModalErro = document.querySelector("[data-rsvp-modal-erro]");
  const btnSalvarModal = document.querySelector("[data-rsvp-modal-salvar]");
  const btnFecharModal = document.querySelector("[data-rsvp-modal-fechar]");
  const btnCancelarConvite = document.querySelector(
    "[data-rsvp-modal-cancelar]",
  );

  function esconderPreloader(imediato = false) {
    if (!preloader) return;
    document.body.classList.remove("carregando");

    if (imediato) {
      preloader.classList.add("oculto");
      return;
    }

    preloader.classList.add("concluido");
    setTimeout(() => {
      preloader.classList.add("oculto");
    }, 300);
  }

  if (!listaBtnsAbrir.length || !modal) {
    esconderPreloader(true);
    return;
  }

  let convidadoAtual = null;
  let requisicaoEmAndamento = false;
  let confirmarCancelamento = false;

  function avisarNoHero(mensagem, rolarParaTopo = false) {
    if (elConviteTexto) {
      elConviteTexto.textContent = mensagem;
    }
    if (rolarParaTopo) {
      document.querySelector("#hero")?.scrollIntoView({ behavior: "smooth" });
    }
  }

  function resetarBotaoCancelar() {
    confirmarCancelamento = false;
    if (btnCancelarConvite) {
      btnCancelarConvite.textContent =
        "Não poderei comparecer (cancelar convite)";
    }
  }

  function restaurarBotoesPrincipais() {
    if (!convidadoAtual) return;
    const qtd = (convidadoAtual.acompanhantes || []).length;
    const textoBotao =
      qtd > 0
        ? `confirme sua presença (+${qtd} ${qtd === 1 ? "acompanhante" : "acompanhantes"})`
        : "confirme sua presença";

    listaBtnsAbrir.forEach((btn) => {
      btn.hidden = false;
      btn.disabled = false;
      btn.textContent = textoBotao;
    });
  }

  async function fetchComTimeout(url, opcoes = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const resposta = await fetch(url, {
        ...opcoes,
        signal: controller.signal,
      });
      if (!resposta.ok) {
        throw new Error(`HTTP ${resposta.status}`);
      }
      return await resposta.json();
    } finally {
      clearTimeout(timer);
    }
  }

  // Acesso sem ?c=token: esconde o CTA, exibe a orientação no Hero e libera a tela na hora
  if (!token) {
    listaBtnsAbrir.forEach((btn) => (btn.hidden = true));
    avisarNoHero(
      "Para confirmar sua presença, acesse o link exclusivo enviado no seu WhatsApp.",
    );
    esconderPreloader(true);
    return;
  }

  // 1. Busca os dados do convidado na planilha ao abrir o link
  async function carregarConvidado() {
    if (requisicaoEmAndamento) return;
    requisicaoEmAndamento = true;

    listaBtnsAbrir.forEach((btn) => (btn.hidden = true));

    try {
      const dados = await fetchComTimeout(
        `${API_URL}?token=${encodeURIComponent(token)}`,
      );

      if (!dados || !dados.ok || !dados.convidado) {
        listaBtnsAbrir.forEach((btn) => (btn.hidden = true));
        avisarNoHero(
          "Convite não localizado. Acesse clicando no link exclusivo enviado no WhatsApp.",
        );
        return;
      }

      convidadoAtual = dados.convidado;
      renderizarEstado();
    } catch (erro) {
      listaBtnsAbrir.forEach((btn) => {
        btn.hidden = false;
        btn.disabled = false;
        btn.textContent = "tentar novamente";
      });
      avisarNoHero(
        "Não foi possível carregar seu convite agora. Clique no botão abaixo para tentar novamente.",
      );
    } finally {
      requisicaoEmAndamento = false;
      esconderPreloader();
    }
  }

  // 2. Atualiza o Hero, #quando e #footer conforme o status
  function renderizarEstado() {
    if (!convidadoAtual) return;

    const { nome_principal, status, confirmados = [] } = convidadoAtual;
    const statusAtual = String(status || "Pendente")
      .trim()
      .toLowerCase();

    if (elSaudacao) {
      elSaudacao.textContent = `Olá, ${nome_principal}!`;
      elSaudacao.hidden = false;
    }

    if (statusAtual === "confirmado") {
      if (elConviteTexto && textoOriginalHero) {
        elConviteTexto.textContent = textoOriginalHero;
      }

      listaBtnsAbrir.forEach((btn) => (btn.hidden = true));
      listaConfirmado.forEach((box) => (box.hidden = false));

      const textoResumo =
        confirmados.length > 1
          ? `Presença confirmada (${confirmados.length}):\n${confirmados.join(", ")}`
          : `Presença confirmada:\n${confirmados[0] || nome_principal}`;

      listaResumo.forEach((el) => (el.textContent = textoResumo));
      return;
    }

    // Status Pendente ou Cancelado
    listaConfirmado.forEach((box) => (box.hidden = true));

    if (statusAtual === "cancelado") {
      avisarNoHero(
        "Sua presença está marcada como cancelada, mas você pode confirmar novamente abaixo.",
      );
    } else if (elConviteTexto && textoOriginalHero) {
      elConviteTexto.textContent = textoOriginalHero;
    }

    restaurarBotoesPrincipais();
  }

  // 3. Monta os checkboxes de forma segura (sem innerHTML) e abre o modal
  function abrirModal() {
    if (!convidadoAtual || !elCheckboxes) return;

    const {
      nome_principal,
      acompanhantes = [],
      status,
      confirmados = [],
    } = convidadoAtual;
    const statusAtual = String(status || "Pendente")
      .trim()
      .toLowerCase();
    const todos = [nome_principal, ...acompanhantes];

    if (elModalErro) elModalErro.hidden = true;
    resetarBotaoCancelar();
    elCheckboxes.innerHTML = "";

    const temListaConfirmados =
      statusAtual === "confirmado" && confirmados.length > 0;

    todos.forEach((pessoa) => {
      const marcado = temListaConfirmados ? confirmados.includes(pessoa) : true;

      const label = document.createElement("label");
      label.className = "rsvp-modal__item font-3-s";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.name = "pessoa";
      checkbox.value = pessoa;
      checkbox.checked = marcado;

      const span = document.createElement("span");
      span.textContent = pessoa;

      label.append(checkbox, span);
      elCheckboxes.appendChild(label);
    });

    if (!modal.open) {
      modal.showModal();
    }
  }

  // 4. Grava confirmação ou cancelamento na planilha
  async function enviarResposta(acao, listaConfirmados = []) {
    if (requisicaoEmAndamento) return;
    requisicaoEmAndamento = true;

    listaBtnsAbrir.forEach((btn) => {
      btn.disabled = true;
      btn.textContent = "salvando...";
    });
    if (btnSalvarModal) {
      btnSalvarModal.disabled = true;
      btnSalvarModal.textContent = "salvando...";
    }
    if (btnCancelarConvite) {
      btnCancelarConvite.disabled = true;
    }

    try {
      const dados = await fetchComTimeout(API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          token,
          acao,
          confirmados: listaConfirmados,
        }),
      });

      if (!dados || !dados.ok) {
        throw new Error(dados?.erro || "Falha ao salvar");
      }

      convidadoAtual.status = dados.status;
      convidadoAtual.confirmados = Array.isArray(dados.confirmados)
        ? dados.confirmados
        : [];
      convidadoAtual.total_confirmados = Number(dados.total_confirmados) || 0;

      if (modal.open) modal.close();
      renderizarEstado();
    } catch (erro) {
      if (modal.open && elModalErro) {
        renderizarEstado();
        elModalErro.textContent =
          "Erro de conexão ao salvar. Verifique sua internet e tente novamente.";
        elModalErro.hidden = false;
      } else {
        restaurarBotoesPrincipais();
        avisarNoHero(
          "Erro de conexão ao salvar sua resposta. Tente novamente.",
          true,
        );
      }
    } finally {
      requisicaoEmAndamento = false;
      if (btnSalvarModal) {
        btnSalvarModal.disabled = false;
        btnSalvarModal.textContent = "confirmar selecionados";
      }
      if (btnCancelarConvite) {
        btnCancelarConvite.disabled = false;
      }
      resetarBotaoCancelar();
    }
  }

  // Eventos nos botões principais (#quando e #footer)
  listaBtnsAbrir.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (requisicaoEmAndamento) return;

      if (!convidadoAtual) {
        carregarConvidado();
        return;
      }

      if ((convidadoAtual.acompanhantes || []).length === 0) {
        enviarResposta("confirmar", [convidadoAtual.nome_principal]);
      } else {
        abrirModal();
      }
    });
  });

  // Eventos nos botões "Alterar ou cancelar"
  listaBtnsAlterar.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!requisicaoEmAndamento && convidadoAtual) {
        abrirModal();
      }
    });
  });

  btnFecharModal?.addEventListener("click", () => {
    resetarBotaoCancelar();
    modal.close();
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      resetarBotaoCancelar();
      modal.close();
    }
  });

  modal.addEventListener("close", resetarBotaoCancelar);

  formModal?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (requisicaoEmAndamento || !elCheckboxes) return;

    const selecionados = Array.from(
      elCheckboxes.querySelectorAll('input[type="checkbox"]:checked'),
    ).map((input) => input.value);

    if (selecionados.length === 0) {
      if (elModalErro) {
        elModalErro.textContent =
          "Selecione pelo menos uma pessoa ou clique em cancelar convite.";
        elModalErro.hidden = false;
      }
      return;
    }

    enviarResposta("confirmar", selecionados);
  });

  btnCancelarConvite?.addEventListener("click", () => {
    if (requisicaoEmAndamento || !btnCancelarConvite) return;

    if (!confirmarCancelamento) {
      confirmarCancelamento = true;
      btnCancelarConvite.textContent =
        "Tem certeza? Clique novamente para cancelar";
      return;
    }

    enviarResposta("cancelar", []);
  });

  carregarConvidado();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initRSVP);
} else {
  initRSVP();
}
