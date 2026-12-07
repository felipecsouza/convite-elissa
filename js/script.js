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
