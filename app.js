(() => {
  "use strict";

  const DAILY_ROUTES = [
    {
      id: "bus-204",
      title: "Bus Azul 204 + Corredor Peatonal",
      category: "Transporte público",
      time: "18 min",
      fare: "S/ 2.50",
      schedule: "05:30 a 23:00 (pasa cada 6 min)",
      svgPath: "M 149 392 L 289 392 L 289 115",
      corner: { x: 289, y: 392 },
      instructions: [
        "Salga por Av. El Sol y camine dos cuadras recto hasta la esquina del paradero principal.",
        "Suba al Bus Azul 204 en esa esquina y avance cuatro paraderos hacia el norte.",
        "Baje en la esquina de Av. Los Cedros, cruce por las líneas peatonales y llegará a Estación Norte."
      ]
    },
    {
      id: "vecinal-b",
      title: "Transporte Vecinal Línea B",
      category: "Servicio vecinal",
      time: "24 min",
      fare: "S/ 1.50",
      schedule: "06:00 a 21:30 (pasa cada 10 min)",
      svgPath: "M 149 392 L 149 228 L 289 228 L 289 115",
      corner: { x: 149, y: 228 },
      instructions: [
        "Vaya a la esquina de Plaza Central donde espera la movilidad vecinal Línea B.",
        "Avance por el Corredor Peatonal Central hasta la esquina de Av. Los Cedros.",
        "Doble a la izquierda y baje frente a la puerta principal de Estación Norte."
      ]
    }
  ];

  const SPORT_ROUTES = {
    bici: [
      {
        title: "Circuito Ciclovía del Lago",
        distance: "8.4 km",
        time: "28 min",
        calories: "310 kcal",
        safety: "Alta (iluminada y con serenazgo)",
        bikelane: "Sí, 100% ciclovía separada",
        svgPath: "M 149 392 L 149 228 L 289 228 L 289 115",
        instructions: [
          "Inicie en la ciclovía de Av. El Sol pedaleando hacia el norte.",
          "Gire a la derecha en la esquina del Corredor Central siguiendo la franja azul.",
          "Doble a la izquierda en Av. Los Cedros hasta llegar al Parque del Lago."
        ]
      },
      {
        title: "Tramo Urbano Express",
        distance: "5.2 km",
        time: "19 min",
        calories: "195 kcal",
        safety: "Media (tráfico moderado)",
        bikelane: "Parcial (70% ciclovía)",
        svgPath: "M 149 392 L 289 392 L 289 115",
        instructions: [
          "Avance por Av. El Sol hasta la esquina con Av. Los Cedros.",
          "Gire a la izquierda y manténgase en el carril derecho hasta Estación Norte."
        ]
      }
    ],
    caminata: [
      {
        title: "Corredor Peatonal Saludable",
        distance: "3.6 km",
        time: "42 min",
        calories: "180 kcal",
        safety: "Alta (zona sin autos)",
        bikelane: "Corredor peatonal junto a ciclovía",
        svgPath: "M 149 392 L 149 228 L 289 228",
        instructions: [
          "Camine por la vereda ancha desde Plaza Central hacia el norte.",
          "En la esquina del Corredor Central gire a la derecha y siga hasta el parque."
        ]
      }
    ]
  };

  const state = {
    currentRoute: DAILY_ROUTES[0],
    activity: "bici",
    stepIdx: 0,
    speaking: false
  };

  const dom = {
    btnIlluminate: document.getElementById("btn-illuminate"),
    btnHamburger: document.getElementById("btn-hamburger"),
    mainMenu: document.getElementById("main-menu"),
    menuOptions: document.querySelectorAll(".menu-option"),
    citizenView: document.getElementById("citizen-view"),
    cyclistView: document.getElementById("cyclist-view"),
    btnExitCyclist: document.getElementById("btn-exit-cyclist"),
    citizenForm: document.getElementById("citizen-form"),
    inputOrigin: document.getElementById("input-origin"),
    inputDest: document.getElementById("input-dest"),
    btnSwap: document.getElementById("btn-swap-places"),
    citizenError: document.getElementById("citizen-error"),
    liveStatus: document.getElementById("live-status"),
    routeLine: document.getElementById("selected-route-line"),
    pinCorner: document.getElementById("pin-corner"),
    bottomSheet: document.getElementById("bottom-sheet"),
    btnSheetToggle: document.getElementById("btn-sheet-toggle"),
    sheetLabel: document.getElementById("sheet-label"),
    dailyList: document.getElementById("daily-routes-list"),
    btnStartVoice: document.getElementById("btn-start-voice"),
    voicePanel: document.getElementById("voice-panel"),
    voiceCounter: document.getElementById("voice-counter"),
    voiceStepText: document.getElementById("voice-step-text"),
    btnVoicePrev: document.getElementById("btn-voice-prev"),
    btnVoicePause: document.getElementById("btn-voice-pause"),
    btnVoiceNext: document.getElementById("btn-voice-next"),
    btnVoiceStop: document.getElementById("btn-voice-stop"),
    sportZone: document.getElementById("sport-zone"),
    segBtns: document.querySelectorAll(".seg-btn"),
    sportCards: document.getElementById("sport-cards")
  };

  function toggleBottomSheet(expand) {
    dom.bottomSheet.classList.toggle("is-collapsed", !expand);
    dom.btnSheetToggle.setAttribute("aria-expanded", String(expand));
    dom.sheetLabel.textContent = expand ? "Plegar información" : "Ver rutas disponibles";
  }

  function applyRouteToMap(route) {
    state.currentRoute = route;
    dom.routeLine.setAttribute("d", route.svgPath);
    if (route.corner) {
      dom.pinCorner.setAttribute("cx", route.corner.x);
      dom.pinCorner.setAttribute("cy", route.corner.y);
    }
  }

  function renderDailyRoutes() {
    dom.dailyList.innerHTML = "";
    DAILY_ROUTES.forEach((route) => {
      const card = document.createElement("article");
      card.className = `route-item ${state.currentRoute.id === route.id ? "is-selected" : ""}`;
      card.tabIndex = 0;
      card.innerHTML = `
        <h3>${route.title}</h3>
        <div class="route-specs">
          <span class="tag-type">${route.category}</span>
          <span><strong>Tiempo:</strong> ${route.time}</span>
          <span><strong>Tarifa:</strong> ${route.fare}</span>
          <span><strong>Horario:</strong> ${route.schedule}</span>
        </div>
      `;
      const selectHandler = () => {
        applyRouteToMap(route);
        renderDailyRoutes();
      };
      card.addEventListener("click", selectHandler);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectHandler(); }
      });
      dom.dailyList.appendChild(card);
    });
  }

  function renderSportRoutes() {
    const query = dom.sportZone.value.trim().toLowerCase();
    const filtered = SPORT_ROUTES[state.activity].filter((r) =>
      r.title.toLowerCase().includes(query) || r.bikelane.toLowerCase().includes(query)
    );

    dom.sportCards.innerHTML = filtered.length ? "" : "<p>No hay rutas deportivas con ese filtro.</p>";
    filtered.forEach((route) => {
      const card = document.createElement("article");
      card.className = "route-item";
      card.innerHTML = `
        <h3>${route.title}</h3>
        <div class="route-specs">
          <span><strong>Distancia:</strong> ${route.distance}</span>
          <span><strong>Tiempo:</strong> ${route.time}</span>
          <span><strong>Calorías:</strong> ${route.calories}</span>
          <span><strong>Seguridad:</strong> ${route.safety}</span>
          <span><strong>Ciclovía:</strong> ${route.bikelane}</span>
        </div>
        <div class="button-row" style="margin-top:0.65rem">
          <button type="button" class="btn-accent-yellow btn-sport-guide">🔊 Guiar ruta</button>
        </div>
      `;
      card.querySelector(".btn-sport-guide").addEventListener("click", () => {
        applyRouteToMap(route);
        dom.liveStatus.textContent = `Ruta deportiva: ${route.title}`;
        launchVoiceGuide();
      });
      dom.sportCards.appendChild(card);
    });
  }

  function speak(text) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-ES";
    utterance.rate = 0.94;
    window.speechSynthesis.speak(utterance);
    state.speaking = true;
    dom.btnVoicePause.textContent = "⏸ Pausar";
  }

  function renderVoiceStep() {
    const steps = state.currentRoute.instructions;
    dom.voiceCounter.textContent = `Paso ${state.stepIdx + 1} de ${steps.length}`;
    dom.voiceStepText.textContent = steps[state.stepIdx];
    dom.btnVoicePrev.disabled = state.stepIdx === 0;
    dom.btnVoiceNext.disabled = state.stepIdx === steps.length - 1;
    speak(steps[state.stepIdx]);
  }

  function launchVoiceGuide() {
    toggleBottomSheet(false); // Pliega el elemento inferior automáticamente
    state.stepIdx = 0;
    dom.voicePanel.hidden = false;
    renderVoiceStep();
  }

  function stopVoiceGuide() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    state.speaking = false;
    dom.voicePanel.hidden = true;
  }

  function switchMode(mode) {
    const isCyclist = mode === "cyclist";
    dom.citizenView.hidden = isCyclist;
    dom.bottomSheet.hidden = isCyclist;
    dom.cyclistView.hidden = !isCyclist;
    dom.mainMenu.hidden = true;
    dom.btnHamburger.setAttribute("aria-expanded", "false");
    dom.menuOptions.forEach((opt) => opt.classList.toggle("active", opt.dataset.mode === mode));
    dom.liveStatus.textContent = isCyclist
      ? "Modo Ciclistas: rutas deportivas"
      : `Ruta activa: ${dom.inputOrigin.value} → ${dom.inputDest.value}`;
    if (isCyclist) renderSportRoutes();
  }

  // Interacciones
  dom.btnIlluminate.addEventListener("click", () => {
    const active = document.body.classList.toggle("screen-illuminated");
    dom.btnIlluminate.setAttribute("aria-pressed", String(active));
  });

  dom.btnHamburger.addEventListener("click", () => {
    const willOpen = dom.mainMenu.hidden;
    dom.mainMenu.hidden = !willOpen;
    dom.btnHamburger.setAttribute("aria-expanded", String(willOpen));
  });

  dom.menuOptions.forEach((opt) =>
    opt.addEventListener("click", () => switchMode(opt.dataset.mode))
  );
  dom.btnExitCyclist.addEventListener("click", () => switchMode("citizen"));

  dom.btnSwap.addEventListener("click", () => {
    [dom.inputOrigin.value, dom.inputDest.value] = [dom.inputDest.value, dom.inputOrigin.value];
  });

  dom.citizenForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const origin = dom.inputOrigin.value.trim();
    const dest = dom.inputDest.value.trim();
    if (!origin || !dest || origin.toLowerCase() === dest.toLowerCase()) {
      dom.citizenError.textContent = "Ingrese un punto de salida y un destino diferentes.";
      dom.citizenError.hidden = false;
      return;
    }
    dom.citizenError.hidden = true;
    dom.liveStatus.textContent = `Ruta activa: ${origin} → ${dest}`;
    toggleBottomSheet(true);
    renderDailyRoutes();
  });

  dom.btnSheetToggle.addEventListener("click", () => {
    toggleBottomSheet(dom.bottomSheet.classList.contains("is-collapsed"));
  });

  dom.btnStartVoice.addEventListener("click", launchVoiceGuide);
  dom.btnVoiceStop.addEventListener("click", stopVoiceGuide);

  dom.btnVoicePrev.addEventListener("click", () => {
    if (state.stepIdx > 0) { state.stepIdx--; renderVoiceStep(); }
  });
  dom.btnVoiceNext.addEventListener("click", () => {
    if (state.stepIdx < state.currentRoute.instructions.length - 1) { state.stepIdx++; renderVoiceStep(); }
  });
  dom.btnVoicePause.addEventListener("click", () => {
    if (!("speechSynthesis" in window)) return;
    if (state.speaking) {
      window.speechSynthesis.cancel();
      state.speaking = false;
      dom.btnVoicePause.textContent = "▶ Escuchar";
    } else {
      speak(state.currentRoute.instructions[state.stepIdx]);
    }
  });

  dom.segBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activity = btn.dataset.activity;
      dom.segBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      renderSportRoutes();
    });
  });

  dom.sportZone.addEventListener("input", renderSportRoutes);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      dom.mainMenu.hidden = true;
      dom.btnHamburger.setAttribute("aria-expanded", "false");
      stopVoiceGuide();
    }
  });

  renderDailyRoutes();
})();