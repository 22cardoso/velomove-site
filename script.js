document.addEventListener("DOMContentLoaded", () => {
  const html = document.documentElement;

  /* =========================================
     1. ACESSIBILIDADE (TEMA, FONTE, CONTRASTE)
  ========================================= */
  const quickThemeToggle = document.getElementById("quickThemeToggle");
  const toggleThemeBtn = document.getElementById("toggleThemeBtn");
  const toggleContrastBtn = document.getElementById("toggleContrastBtn");
  const fontIncrease = document.getElementById("fontIncrease");
  const fontDecrease = document.getElementById("fontDecrease");
  const fontReset = document.getElementById("fontReset");
  const a11yStatus = document.getElementById("a11yStatus");

  let fontScale = parseFloat(localStorage.getItem("velomove_fontScale")) || 1;
  const savedTheme = localStorage.getItem("velomove_theme") || "light";
  const savedContrast = localStorage.getItem("velomove_contrast") || "normal";

  function applyPreferences() {
    html.setAttribute("data-theme", localStorage.getItem("velomove_theme") || "light");
    html.setAttribute("data-contrast", localStorage.getItem("velomove_contrast") || "normal");
    html.style.setProperty("--font-scale", fontScale.toFixed(2));
    quickThemeToggle.textContent = html.getAttribute("data-theme") === "dark" ? "☀️" : "🌙";
  }

  localStorage.setItem("velomove_theme", savedTheme);
  localStorage.setItem("velomove_contrast", savedContrast);
  applyPreferences();

  function switchTheme() {
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    localStorage.setItem("velomove_theme", next);
    applyPreferences();
    a11yStatus.textContent = `Tema alterado para Modo ${next === "dark" ? "Escuro" : "Claro"}.`;
  }

  quickThemeToggle.addEventListener("click", switchTheme);
  toggleThemeBtn.addEventListener("click", switchTheme);

  toggleContrastBtn.addEventListener("click", () => {
    const next = html.getAttribute("data-contrast") === "high" ? "normal" : "high";
    localStorage.setItem("velomove_contrast", next);
    applyPreferences();
    a11yStatus.textContent = next === "high" ? "Alto contraste ativado." : "Alto contraste desativado.";
  });

  fontIncrease.addEventListener("click", () => {
    if (fontScale < 1.35) {
      fontScale += 0.1;
      localStorage.setItem("velomove_fontScale", fontScale);
      applyPreferences();
      a11yStatus.textContent = `Tamanho da fonte ajustado para ${Math.round(fontScale * 100)}%.`;
    }
  });

  fontDecrease.addEventListener("click", () => {
    if (fontScale > 0.85) {
      fontScale -= 0.1;
      localStorage.setItem("velomove_fontScale", fontScale);
      applyPreferences();
      a11yStatus.textContent = `Tamanho da fonte ajustado para ${Math.round(fontScale * 100)}%.`;
    }
  });

  fontReset.addEventListener("click", () => {
    fontScale = 1;
    localStorage.setItem("velomove_fontScale", fontScale);
    applyPreferences();
    a11yStatus.textContent = "Tamanho da fonte restaurado para 100%.";
  });

  /* =========================================
     2. ABAS DE PESQUISA E SIMULADOR
  ========================================= */
  const searchTabs = document.querySelectorAll("[data-tab]");
  const extraFieldGroup = document.getElementById("extraFieldGroup");
  const searchSubmitBtn = document.getElementById("searchSubmitBtn");
  const searchForm = document.getElementById("searchForm");
  const searchResult = document.getElementById("searchResult");
  let activeService = "corrida";

  searchTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      searchTabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      activeService = tab.dataset.tab;

      extraFieldGroup.hidden = activeService !== "entrega";
      searchSubmitBtn.textContent =
        activeService === "entrega"
          ? "Calcular Envio VeloFlash"
          : activeService === "tarifa"
          ? "Estimar Tarifa Agora"
          : "Calcular e Buscar Motorista";
      searchResult.hidden = true;
    });
  });

  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const origem = document.getElementById("origem").value.trim();
    const destino = document.getElementById("destino").value.trim();

    if (!origem || !destino) {
      searchResult.hidden = false;
      searchResult.textContent = "Por favor, informe o local de partida e o destino.";
      return;
    }

    const basePrice = activeService === "entrega" ? 12.5 : 16.9;
    const distanceKm = Math.max(3, Math.min(25, Math.round((origem.length + destino.length) / 2)));
    const estimated = (basePrice + distanceKm * 1.85).toFixed(2).replace(".", ",");
    const eta = Math.max(3, Math.round(distanceKm / 3));

    searchResult.hidden = false;
    searchResult.innerHTML = `
      <strong>Rota estimada (${distanceKm} km):</strong><br/>
      De <em>${origem}</em> até <em>${destino}</em>.<br/>
      Valor aproximado: <strong>R$ ${estimated}</strong> • Chegada estimada em <strong>${eta} min</strong>.
    `;
  });

  /* =========================================
     3. CARROSSEL INTERATIVO
  ========================================= */
  const slides = document.querySelectorAll(".carousel-slide");
  const dotsContainer = document.getElementById("carouselDots");
  let currentSlide = 0;

  slides.forEach((_, idx) => {
    const dot = document.createElement("button");
    dot.className = `dot ${idx === 0 ? "active" : ""}`;
    dot.setAttribute("aria-label", `Ir para slide ${idx + 1}`);
    dot.addEventListener("click", () => showSlide(idx));
    dotsContainer.appendChild(dot);
  });

  const dots = document.querySelectorAll(".dot");

  function showSlide(index) {
    currentSlide = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("active", i === currentSlide));
    dots.forEach((d, i) => d.classList.toggle("active", i === currentSlide));
  }

  document.getElementById("prevSlide").addEventListener("click", () => showSlide(currentSlide - 1));
  document.getElementById("nextSlide").addEventListener("click", () => showSlide(currentSlide + 1));

  setInterval(() => showSlide(currentSlide + 1), 6500);

  /* =========================================
     4. LOGIN (PASSAGEIRO / MOTORISTA)
  ========================================= */
  const loginRoleBtns = document.querySelectorAll("[data-login-role]");
  const loginForm = document.getElementById("loginForm");
  const loginFeedback = document.getElementById("loginFeedback");
  const loginPassword = document.getElementById("loginPassword");
  const togglePassword = document.getElementById("togglePassword");
  let selectedRole = "Passageiro";

  loginRoleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      loginRoleBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedRole = btn.dataset.loginRole;
    });
  });

  togglePassword.addEventListener("click", () => {
    const isPassword = loginPassword.type === "password";
    loginPassword.type = isPassword ? "text" : "password";
    togglePassword.textContent = isPassword ? "Ocultar" : "Mostrar";
  });

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    const pwd = loginPassword.value;

    loginFeedback.hidden = false;
    if (!email.includes("@") || pwd.length < 6) {
      loginFeedback.textContent = "Verifique os dados: informe um e-mail válido e senha com no mínimo 6 caracteres.";
      return;
    }

    loginFeedback.textContent = `Login realizado com sucesso como ${selectedRole} (${email})!`;
    loginForm.reset();
  });

  /* =========================================
     5. FORMULÁRIO DE CONTATO
  ========================================= */
  const contactForm = document.getElementById("contactForm");
  const contactFeedback = document.getElementById("contactFeedback");

  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("contactName").value.trim();
    const email = document.getElementById("contactEmail").value.trim();
    const msg = document.getElementById("contactMessage").value.trim();

    contactFeedback.hidden = false;
    if (!name || !email.includes("@") || !msg) {
      contactFeedback.textContent = "Preencha corretamente seu nome, e-mail e mensagem.";
      return;
    }

    contactFeedback.textContent = `Obrigado, ${name}! Sua mensagem foi enviada e responderemos no e-mail ${email}.`;
    contactForm.reset();
  });
});