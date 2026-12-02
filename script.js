document.addEventListener("DOMContentLoaded", () => {
  const html = document.documentElement;

  /* =========================================
     1. ACESSIBILIDADE (WIDGET FLUTUANTE)
  ========================================= */
  const a11yWidgetToggle = document.getElementById("a11yWidgetToggle");
  const a11yDrawer = document.getElementById("a11yDrawer");
  const a11yDrawerClose = document.getElementById("a11yDrawerClose");

  const quickThemeToggle = document.getElementById("quickThemeToggle");
  const toggleThemeBtn = document.getElementById("toggleThemeBtn");
  const toggleContrastBtn = document.getElementById("toggleContrastBtn");
  const toggleMotionBtn = document.getElementById("toggleMotionBtn");
  const fontIncrease = document.getElementById("fontIncrease");
  const fontDecrease = document.getElementById("fontDecrease");
  const fontReset = document.getElementById("fontReset");
  const a11yStatus = document.getElementById("a11yStatus");

  function setDrawerOpen(isOpen) {
    a11yDrawer.hidden = !isOpen;
    a11yWidgetToggle.setAttribute("aria-expanded", String(isOpen));
  }

  a11yWidgetToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    setDrawerOpen(a11yDrawer.hidden);
  });

  a11yDrawerClose.addEventListener("click", () => setDrawerOpen(false));

  document.addEventListener("click", (e) => {
    if (!a11yDrawer.hidden && !a11yDrawer.contains(e.target) && e.target !== a11yWidgetToggle) {
      setDrawerOpen(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !a11yDrawer.hidden) {
      setDrawerOpen(false);
      a11yWidgetToggle.focus();
    }
  });

  let fontScale = parseFloat(localStorage.getItem("velomove_fontScale")) || 1;
  const savedTheme = localStorage.getItem("velomove_theme") || "light";
  const savedContrast = localStorage.getItem("velomove_contrast") || "normal";
  const systemReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const savedMotion = localStorage.getItem("velomove_motion") || (systemReduced ? "reduced" : "normal");

  function applyPreferences() {
    const theme = localStorage.getItem("velomove_theme") || "light";
    const contrast = localStorage.getItem("velomove_contrast") || "normal";

    html.setAttribute("data-theme", theme);
    html.setAttribute("data-contrast", contrast);
    html.style.setProperty("--font-scale", fontScale.toFixed(2));

    const isDark = theme === "dark";
    quickThemeToggle.textContent = isDark ? "☀️" : "🌙";
    toggleThemeBtn.textContent = isDark ? "Ativar Modo Claro" : "Ativar Modo Escuro";
    toggleThemeBtn.setAttribute("aria-pressed", String(isDark));

    const isHigh = contrast === "high";
    toggleContrastBtn.textContent = isHigh ? "Desativar Alto Contraste" : "Ativar Alto Contraste";
    toggleContrastBtn.setAttribute("aria-pressed", String(isHigh));
  }

  function applyMotion(state) {
    html.setAttribute("data-motion", state);
    localStorage.setItem("velomove_motion", state);
    const isReduced = state === "reduced";
    toggleMotionBtn.setAttribute("aria-pressed", String(isReduced));
    toggleMotionBtn.textContent = isReduced ? "Reativar Animações" : "Reduzir Animações";
  }

  localStorage.setItem("velomove_theme", savedTheme);
  localStorage.setItem("velomove_contrast", savedContrast);
  applyPreferences();
  applyMotion(savedMotion);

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
     3. CARROSSEL INTERATIVO (RESPEITA WCAG)
  ========================================= */
  const slides = document.querySelectorAll(".carousel-slide");
  const dotsContainer = document.getElementById("carouselDots");
  let currentSlide = 0;
  let carouselTimer = null;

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

  function startAutoplay() {
    clearInterval(carouselTimer);
    carouselTimer = setInterval(() => showSlide(currentSlide + 1), 6500);
  }

  function stopAutoplay() {
    clearInterval(carouselTimer);
  }

  document.getElementById("prevSlide").addEventListener("click", () => showSlide(currentSlide - 1));
  document.getElementById("nextSlide").addEventListener("click", () => showSlide(currentSlide + 1));

  if (savedMotion !== "reduced") {
    startAutoplay();
  }

  toggleMotionBtn.addEventListener("click", () => {
    const next = html.getAttribute("data-motion") === "reduced" ? "normal" : "reduced";
    applyMotion(next);
    if (next === "reduced") {
      stopAutoplay();
      a11yStatus.textContent = "Animações reduzidas e carrossel pausado.";
    } else {
      startAutoplay();
      a11yStatus.textContent = "Animações reativadas.";
    }
  });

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
     4.1. ESQUECI MINHA SENHA
  ========================================= */
  const forgotPasswordBtn = document.getElementById("forgotPasswordBtn");
  const forgotForm = document.getElementById("forgotForm");
  const backToLoginBtn = document.getElementById("backToLoginBtn");

  if (forgotPasswordBtn && forgotForm && loginForm && backToLoginBtn && loginFeedback) {
    forgotPasswordBtn.addEventListener("click", () => {
      loginForm.hidden = true;
      forgotForm.hidden = false;
      loginFeedback.hidden = true;
      document.getElementById("recoveryEmail")?.focus();
    });

    backToLoginBtn.addEventListener("click", () => {
      forgotForm.hidden = true;
      loginForm.hidden = false;
      loginFeedback.hidden = true;
      document.getElementById("loginEmail")?.focus();
    });

    forgotForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const recEmail = document.getElementById("recoveryEmail")?.value.trim() || "";

      loginFeedback.hidden = false;
      if (!recEmail.includes("@")) {
        loginFeedback.textContent = "Informe um e-mail válido para recuperar sua senha.";
        return;
      }

      loginFeedback.textContent = `Enviamos um link de redefinição de senha para ${recEmail}. Verifique sua caixa de entrada.`;
      forgotForm.reset();
    });
  }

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

  /* =========================================
     6. ANIMAÇÃO AO ROLAR A PÁGINA (SCROLL REVEAL)
  ========================================= */
  const animatedBlocks = document.querySelectorAll(
    ".card, .step-card, .contact-card, .login-card, .section-title"
  );

  animatedBlocks.forEach((el) => el.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  animatedBlocks.forEach((el) => observer.observe(el));
});
