(() => {
  const M = window.MOCK;
  const page = document.body.dataset.page || "overview";
  const GROQ_PROXY_URL = "/api/llm";
  const state = {
    prompt: "Bangalore to Goa, 5 days, Rs 8000, solo. Keep it backpacker friendly but add aesthetic cafes near stops and one water activity.",
    trip: { ...M.trip },
    itinerary: JSON.parse(JSON.stringify(M.itinerary)),
    addedOns: new Set(),
  };
  loadState();

  const nav = [
    ["overview", "Overview", "layout-dashboard", "index.html"],
    ["planner", "Planner", "sparkles", "planner.html"],
    ["transport", "Transport", "route", "transport.html"],
    ["stays", "Stays", "bed", "stays.html"],
    ["cafes", "Cafes", "coffee", "cafes.html"],
    ["expenses", "Expenses", "wallet", "expenses.html"],
    ["checklist", "Checklist", "check-square", "checklist.html"],
    ["media", "Media", "image", "media.html"],
  ];

  const icons = {
    "layout-dashboard": '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    sparkles: '<path d="m12 3 1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3Z"/><path d="m5 14 .9 2.1L8 17l-2.1.9L5 20l-.9-2.1L2 17l2.1-.9L5 14Z"/><path d="m19 14 .7 1.7 1.8.8-1.8.8L19 19l-.7-1.7-1.8-.8 1.8-.8L19 14Z"/>',
    route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h3a4 4 0 0 0 0-8H9a4 4 0 0 1 0-8h7"/>',
    bed: '<path d="M3 7v12"/><path d="M21 12v7"/><path d="M3 12h18"/><path d="M7 12V7h7a4 4 0 0 1 4 4v1"/>',
    coffee: '<path d="M4 8h12v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8Z"/><path d="M16 9h2a3 3 0 0 1 0 6h-2"/><path d="M6 2v2"/><path d="M10 2v2"/><path d="M14 2v2"/>',
    wallet: '<path d="M20 7V6a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15v9a2 2 0 0 1-2 2H5a3 3 0 0 1-3-3V7"/><path d="M16 14h.01"/>',
    "check-square": '<path d="M9 11l2 2 4-4"/><rect x="3" y="3" width="18" height="18" rx="2"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 7h18s-3 0-3-7"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
    calendar: '<path d="M8 2v4M16 2v4M3 10h18"/><rect x="3" y="4" width="18" height="18" rx="2"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    wallet2: '<path d="M17 14h.01"/><path d="M3 7h15a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7Z"/><path d="M3 7a3 3 0 0 1 3-3h10"/>',
    cloud: '<path d="M17.5 19H8a5 5 0 1 1 1.4-9.8A7 7 0 0 1 22 13.5a3.5 3.5 0 0 1-4.5 5.5Z"/>',
    bus: '<path d="M6 17h12l1-5V6a3 3 0 0 0-3-3H8a3 3 0 0 0-3 3v6l1 5Z"/><path d="M7 17v2M17 17v2M5 10h14M8 6h8"/>',
    map: '<path d="M9 18 3 21V6l6-3 6 3 6-3v15l-6 3-6-3Z"/><path d="M9 3v15M15 6v15"/>',
    mountain: '<path d="m8 21 4-8 3 6 2-3 4 5H8Z"/><path d="M3 21 10 7l2 4"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8 12 3 7 8"/><path d="M12 3v12"/>',
    play: '<path d="m8 5 11 7-11 7V5Z"/>',
  };

  function icon(name) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.sparkles}</svg>`;
  }

  function toast(text) {
    const root = document.getElementById("toast-root");
    if (!root) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = text;
    root.appendChild(el);
    setTimeout(() => el.remove(), 2800);
  }

  function money(n) {
    return M.inr(n);
  }

  function persistState() {
    try {
      localStorage.setItem("travelbot_mock_state", JSON.stringify({
        prompt: state.prompt,
        trip: state.trip,
        itinerary: state.itinerary,
        addedOns: [...state.addedOns],
      }));
    } catch (_) {
      // Mockup keeps working without storage.
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem("travelbot_mock_state");
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved.prompt) state.prompt = saved.prompt;
      if (saved.trip) state.trip = { ...state.trip, ...saved.trip };
      if (Array.isArray(saved.itinerary) && saved.itinerary.length) state.itinerary = saved.itinerary;
      if (Array.isArray(saved.addedOns)) state.addedOns = new Set(saved.addedOns);
    } catch (_) {
      // Ignore bad local mock state.
    }
  }

  function parseBudget(text) {
    const match = String(text || "").replace(/,/g, "").match(/(?:rs|inr|budget|₹)\s*:?\.?\s*(\d{3,7})/i);
    return match ? Number(match[1]) : state.trip.budget;
  }

  function tripTitleFromPrompt(text) {
    const prompt = String(text || "");
    const match = prompt.match(/([A-Za-z ]+?)\s+(?:to|->)\s+([A-Za-z ]+?)(?:,|\.|\s+\d|\s+for|\s+under|\s+budget|$)/i);
    if (!match) return state.trip.title;
    const clean = (value) => value.trim().replace(/\s+/g, " ").replace(/\b\w/g, c => c.toUpperCase());
    return `${clean(match[1])} to ${clean(match[2])}`;
  }

  function routePartsFromPrompt(text) {
    const title = tripTitleFromPrompt(text);
    const parts = title.split(" to ");
    return {
      source: parts[0] || "Source",
      destination: parts[1] || "Destination",
      title,
    };
  }

  function currentRouteParts() {
    return routePartsFromPrompt(state.trip.title || state.prompt);
  }

  function suggestedActivities() {
    const route = currentRouteParts();
    const dest = route.destination || "Goa";
    const key = `${dest} ${state.prompt}`.toLowerCase();
    const item = (id, name, area, price, duration, difficulty, provider, type = "activity") => ({
      id, name, area, price, duration, difficulty, provider, type,
    });

    if (key.includes("manali") || key.includes("himachal") || key.includes("kasol")) {
      return [
        item("manali_paragliding", "Solang Valley paragliding", "Solang Valley", 2500, "2h", "Moderate", "Local adventure desk"),
        item("manali_trek", "Old Manali forest trek", "Old Manali", 900, "3h", "Easy", "Hostel partner"),
        item("manali_rafting", "Kullu river rafting", "Kullu", 1600, "3h", "Moderate", "Local operator"),
        item("manali_cafe", "Old Manali cafe crawl", "Old Manali", 700, "2h", "Easy", "AI cafe shortlist", "cafe"),
      ];
    }
    if (key.includes("rishikesh")) {
      return [
        item("rishi_rafting", "Ganga rafting", "Shivpuri", 1600, "3h", "Moderate", "Rafting desk"),
        item("rishi_bungee", "Bungee jumping", "Mohan Chatti", 3700, "2h", "Hard", "Jumpin Heights"),
        item("rishi_yoga", "Sunrise yoga session", "Tapovan", 500, "1h", "Easy", "Hostel partner"),
        item("rishi_cafe", "Ganga-view cafe stop", "Laxman Jhula", 800, "90m", "Easy", "AI cafe shortlist", "cafe"),
      ];
    }
    if (key.includes("jaipur")) {
      return [
        item("jaipur_fort", "Amber Fort guided walk", "Amer", 900, "2h", "Easy", "Local guide"),
        item("jaipur_print", "Block-printing workshop", "Sanganer", 1200, "3h", "Easy", "Craft studio"),
        item("jaipur_food", "Rooftop thali dinner", "C-Scheme", 1100, "90m", "Easy", "AI dining shortlist", "cafe"),
        item("jaipur_photo", "Patrika Gate photo walk", "Jawahar Circle", 350, "1h", "Easy", "Self-guided"),
      ];
    }
    if (key.includes("pondy") || key.includes("pondicherry") || key.includes("puducherry")) {
      return [
        item("pondy_scuba", "Scuba diving", "Temple Reef", 3500, "4h", "Moderate", "Dive center"),
        item("pondy_cycle", "French Quarter cycle ride", "White Town", 600, "2h", "Easy", "Cycle rental"),
        item("pondy_auro", "Auroville day pass", "Auroville", 500, "4h", "Easy", "Visitor centre"),
        item("pondy_cafe", "White Town cafe crawl", "White Town", 900, "2h", "Easy", "AI cafe shortlist", "cafe"),
      ];
    }
    return M.activities.map(activity => ({ ...activity, type: "activity" }));
  }

  function stopCategory(type) {
    return type === "transport" ? "Transport"
      : type === "stay" ? "Stays"
        : type === "cafe" ? "Food"
          : type === "activity" ? "Activities"
            : "Other";
  }

  function currentBudgetRows() {
    const targets = Object.fromEntries(M.budget.map(item => [item.label, item.target]));
    const colors = Object.fromEntries(M.budget.map(item => [item.label, item.color]));
    const values = { Transport: 0, Stays: 0, Food: 0, Activities: 0, Other: 0 };
    state.itinerary.forEach(day => {
      day.stops.forEach(stop => {
        values[stopCategory(stop.type)] += Number(stop.cost || stop.costAmount || 0);
      });
    });

    // Show accommodation as full trip cost when the planner lists a nightly stay.
    const stayStop = state.itinerary.flatMap(day => day.stops).find(stop => stop.type === "stay");
    if (stayStop) values.Stays = Number(stayStop.cost || 0) * 4;

    return Object.keys(values).map(label => ({
      label,
      value: values[label],
      target: targets[label] || 1000,
      color: colors[label] || "orange",
      over: values[label] > (targets[label] || 1000),
    }));
  }

  function totalCost() {
    return currentBudgetRows().reduce((sum, item) => sum + item.value, 0);
  }

  function budgetStatus() {
    const total = totalCost();
    const cap = state.trip.budget;
    return {
      total,
      cap,
      over: total > cap,
      delta: Math.abs(total - cap),
    };
  }

  function buildPlanFromPrompt(prompt) {
    state.prompt = prompt || state.prompt;
    const route = routePartsFromPrompt(state.prompt);
    state.trip.title = route.title;
    state.trip.route = `${route.source.slice(0, 3).toUpperCase()} -> ${route.destination.slice(0, 3).toUpperCase()}`;
    state.trip.budget = parseBudget(state.prompt);
    const text = state.prompt.toLowerCase();
    const next = JSON.parse(JSON.stringify(M.itinerary));
    const dest = route.destination;
    next.forEach((day) => {
      day.summary = day.summary.replace(/Goa|Vagator|Anjuna|Panjim|Palolem|Calangute|Fontainhas/gi, dest);
      day.stops.forEach((stop) => {
        stop.place = String(stop.place || "").replace(/Goa|Vagator|Anjuna|Panjim|Palolem|Calangute|Fontainhas|Old Goa/gi, dest);
        stop.title = String(stop.title || "").replace(/Goa|Vagator|Anjuna|Panjim|Palolem|Calangute|Fontainhas|Old Goa/gi, dest);
      });
    });
    next[0].stops[0].place = `${route.source} -> ${dest}`;

    if (text.includes("premium") || text.includes("luxury") || text.includes("5 star") || text.includes("villa")) {
      next[0].summary = "Fly in and check into a premium stay";
      next[0].stops[0] = { time: "06:25", type: "transport", title: "Direct morning flight", place: `${route.source} -> ${dest}`, cost: 2400, source: "MMT", note: "Fastest route" };
      next[0].stops[1] = { time: "10:30", type: "stay", title: `Premium stay in ${dest}`, place: dest, cost: 18500, source: "Booking.com", note: "Premium stay" };
      next[1].stops.push({ time: "21:30", type: "cafe", title: "Curated fine-dining dinner", place: dest, cost: 2200, source: "AI curated", optional: false });
    } else if (text.includes("train") || text.includes("cheapest") || text.includes("low cost") || text.includes("under")) {
      next[0].summary = "Cheapest rail route and budget hostel";
      next[0].stops[0] = { time: "18:30", type: "transport", title: "Sleeper train", place: `${route.source} -> ${dest}`, cost: 540, source: "IRCTC", note: "Cheapest intercity leg" };
      next[0].stops[1] = { time: "10:30", type: "stay", title: `Budget hostel in ${dest}`, place: dest, cost: 650, source: "Hosteller", note: "Lower nightly stay cost" };
      next[1].stops = next[1].stops.filter(stop => stop.title !== "Parasailing");
    } else if (text.includes("mid") || text.includes("comfort") || text.includes("hotel")) {
      next[0].summary = "Comfort route with hotel stay";
      next[0].stops[0] = { time: "21:30", type: "transport", title: "Comfort overnight bus", place: `${route.source} -> ${dest}`, cost: 1100, source: "RedBus", note: "Keeps travel cost efficient" };
      next[0].stops[1] = { time: "11:00", type: "stay", title: `Mid-range hotel in ${dest}`, place: dest, cost: 4200, source: "MMT", note: "Mid-range hotel comfort" };
    }

    if (text.includes("cafe") || text.includes("food") || text.includes("restaurant")) {
      if (!next[2].stops.some(stop => stop.title.includes("Gunpowder"))) {
        next[2].stops.push({ time: "20:30", type: "cafe", title: "Gunpowder dinner", place: "Assagao", cost: 900, source: "AI cafe shortlist", optional: true });
      }
    }

    if ((text.includes("water") || text.includes("adventure") || text.includes("activity")) && !next[1].stops.some(stop => stop.title === "Parasailing")) {
      next[1].stops.push({ time: "15:00", type: "activity", title: "Parasailing", place: "Calangute", cost: 1200, source: "Thrillophilia", optional: true });
    }

    if (text.includes("rain") || text.includes("weather")) {
      next[2].summary = "Rain-safe Old Goa and Panjim day";
      next[2].stops.push({ time: "16:30", type: "place", title: "Rain buffer at Fontainhas cafe", place: "Panjim", cost: 250, source: "AI weather buffer", optional: true });
    }

    state.itinerary = next;
    state.addedOns = new Set();
    persistState();
  }

  function applyGeneratedPlan(plan, prompt) {
    if (!plan || !Array.isArray(plan.days) || !plan.days.length) {
      throw new Error("Generated plan has no days");
    }
    state.prompt = prompt || state.prompt;
    state.trip.title = plan.title || tripTitleFromPrompt(state.prompt);
    state.trip.route = routePartsFromPrompt(state.trip.title).title.split(" to ").map(p => p.slice(0, 3).toUpperCase()).join(" -> ");
    state.trip.budget = Number(plan.budget || parseBudget(state.prompt) || state.trip.budget);
    state.itinerary = plan.days.map((day, index) => ({
      day: Number(day.day || index + 1),
      date: String(day.date || `Day ${index + 1}`),
      summary: String(day.summary || "AI generated day"),
      weather: String(day.weather || "Weather-aware plan"),
      stops: (day.stops || []).map(stop => ({
        time: String(stop.time || "10:00"),
        type: ["transport", "stay", "cafe", "activity", "place"].includes(stop.type) ? stop.type : "place",
        title: String(stop.title || "AI generated stop"),
        place: String(stop.place || ""),
        cost: Number(stop.cost || 0),
        source: String(stop.source || "LLM generated"),
        optional: Boolean(stop.optional),
      })),
    })).filter(day => day.stops.length);
    state.addedOns = new Set();
    persistState();
  }

  function addOptionalAddon(activity) {
    if (state.addedOns.has(activity.name) || state.itinerary.some(day => day.stops.some(stop => stop.title === activity.name))) {
      state.addedOns.add(activity.name);
      toast(`${activity.name} already in day plan`);
      planner();
      return;
    }
    const targetDay = state.itinerary[1] || state.itinerary[0];
    targetDay.stops.push({
      time: activity.name.includes("Dolphin") ? "14:30" : "16:30",
      type: activity.type || "activity",
      title: activity.name,
      place: activity.area,
      cost: activity.price,
      source: activity.provider,
      optional: true,
    });
    state.addedOns.add(activity.name);
    persistState();
    planner();
    toast(`${activity.name} added to Day ${targetDay.day}; budget recalculated`);
  }

  function avatarStack(limit = 5) {
    return `<div class="avatar-stack">${M.members.slice(0, limit).map(m => `<span class="avatar ${m.color}">${m.avatar}</span>`).join("")}</div>`;
  }

  function bookingDrawer() {
    const options = [
      { icon: "bus", tone: "transport", title: "VRL Volvo sleeper bus", meta: "Bangalore -> Goa - RedBus deep-link", price: 1100 },
      { icon: "bed", tone: "stay", title: "Zostel Goa dorm bed", meta: "4 nights - Vagator - Zostel deep-link", price: 3000 },
      { icon: "coffee", tone: "cafe", title: "Cafe shortlist", meta: "6 near-stop cafes saved to itinerary", price: 0 },
      { icon: "mountain", tone: "activity", title: "Parasailing slot", meta: "Optional Day 2 activity - Thrillophilia link", price: 1200 },
    ];
    const total = options.reduce((sum, item) => sum + item.price, 0);
    return `
      <div class="drawer-backdrop" id="bookingBackdrop"></div>
      <aside class="booking-drawer" id="bookingDrawer" aria-hidden="true" aria-label="Booking drawer">
        <div class="drawer-head">
          <div>
            <h2>Booking checkout preview</h2>
            <p>Dummy drawer showing how transport, stay, activities, and partner links would be staged before payment.</p>
          </div>
          <button class="icon-btn" data-close-booking aria-label="Close booking drawer">x</button>
        </div>
        <div class="drawer-body">
          ${options.map(item => `
            <div class="booking-option">
              <div class="type-dot ${item.tone}">${icon(item.icon)}</div>
              <div><strong>${item.title}</strong><span>${item.meta}</span></div>
              <div class="price">${item.price ? money(item.price) : "Saved"}</div>
            </div>
          `).join("")}
          <div class="drawer-total">
            <div><span>Ready-to-book subtotal</span><strong>${money(total)}</strong></div>
            <span class="badge-soft orange">Dummy data</span>
          </div>
          <button class="primary-btn" data-toast="Partner checkout simulated">${icon("share")} Continue to partner checkout</button>
          <button class="text-btn" data-toast="BNPL eligibility simulated">${icon("wallet2")} Check travel now, pay later</button>
        </div>
      </aside>
    `;
  }

  function openBookingDrawer() {
    const backdrop = document.getElementById("bookingBackdrop");
    const drawer = document.getElementById("bookingDrawer");
    if (!backdrop || !drawer) return;
    backdrop.classList.add("open");
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
  }

  function closeBookingDrawer() {
    const backdrop = document.getElementById("bookingBackdrop");
    const drawer = document.getElementById("bookingDrawer");
    if (!backdrop || !drawer) return;
    backdrop.classList.remove("open");
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
  }

  function tripContext() {
    const dayLines = state.itinerary.map(day => `Day ${day.day}: ${day.summary}; ${day.stops.length} stops; ${day.weather}`).join("\n");
    const budgetLines = currentBudgetRows().map(item => `${item.label} ${money(item.value)}/${money(item.target)}`).join("; ");
    const transportLines = M.transport.slice(0, 4).map(t => `${t.mode} ${t.operator} ${money(t.price)} ${t.score}`).join("; ");
    const cafeLines = M.cafes.slice(0, 4).map(c => `${c.name} ${c.area} ${c.vibe.slice(0, 2).join("/")}`).join("; ");
    return [
      `Trip: ${state.trip.title}, ${state.trip.subtitle}, ${state.trip.startDate} to ${state.trip.endDate}, budget ${money(state.trip.budget)}.`,
      `Weather: ${state.trip.weather}.`,
      `Budget: ${budgetLines}.`,
      `Transport candidates: ${transportLines}.`,
      `Cafe candidates: ${cafeLines}.`,
      `Itinerary:\n${dayLines}`,
    ].join("\n");
  }

  function llmCard(id, seedText = "Ask why the AI picked this route, request cheaper swaps, or ask for a weather-aware packing change.") {
    return `
      <div class="llm-card">
        <div class="llm-head">
          <strong>${icon("sparkles")} AI trace</strong>
          <span class="llm-status">Groq</span>
        </div>
        <div class="llm-output" id="${id}Output">${seedText}</div>
        <div class="llm-tools">
          <button class="text-btn" data-llm-preset="${id}" data-prompt="Explain what role the LLM plays in this TravelAIBot screen. Mention what is deterministic UI data vs generated reasoning.">${icon("sparkles")} Explain role</button>
          <button class="text-btn" data-llm-preset="${id}" data-prompt="Suggest three budget improvements for this Bangalore to Goa plan without adding live data.">${icon("wallet2")} Budget swaps</button>
          <button class="text-btn" data-llm-preset="${id}" data-prompt="Create a weather-aware packing note for this Goa itinerary. Keep it concise.">${icon("cloud")} Packing note</button>
        </div>
      </div>
    `;
  }

  async function callGroq(prompt) {
    const res = await fetch(GROQ_PROXY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, context: tripContext() }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || data.error || `Groq HTTP ${res.status}`);
    return {
      provider: data.provider || "Groq",
      model: data.model || "configured Groq model",
      prompt,
      content: String(data.content || "").trim(),
    };
  }

  async function callGroqPlan(prompt) {
    const res = await fetch("/api/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, context: tripContext() }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || data.error || `Plan HTTP ${res.status}`);
    return data;
  }

  async function generateAndApplyPlan(prompt, outputId, trigger) {
    const output = document.getElementById(outputId);
    const previousLabel = trigger?.innerHTML;
    if (trigger) {
      trigger.disabled = true;
      trigger.innerHTML = `${icon("sparkles")} Generating`;
    }
    if (output) {
      output.textContent = "Generating structured itinerary JSON from LLM...";
      output.classList.add("loading");
    }

    try {
      const data = await callGroqPlan(prompt);
      applyGeneratedPlan(data.plan, prompt);
      const status = budgetStatus();
      const summary = [
        `Provider used: ${data.provider} (${data.model})`,
        `Applied generated JSON to day plan: ${state.itinerary.length} days, ${state.itinerary.reduce((sum, day) => sum + day.stops.length, 0)} stops.`,
        `Trip budget: ${money(status.cap)}. Current visible plan cost: ${money(status.total)}.`,
        status.over ? `Budget warning: over cap by ${money(status.delta)}.` : `Budget status: under cap by ${money(status.delta)}.`,
        data.plan.rationale ? `Rationale: ${data.plan.rationale}` : "",
      ].filter(Boolean).join("\n");

      if (page === "overview") {
        overview();
        document.getElementById(outputId).textContent = summary;
      } else if (page === "planner") {
        planner();
        document.getElementById(outputId).textContent = summary;
      }
      toast(status.over ? `AI plan applied; over by ${money(status.delta)}` : "AI plan applied to generated day plan");
    } catch (err) {
      buildPlanFromPrompt(prompt);
      const status = budgetStatus();
      const fallbackText = [
        "LLM JSON plan failed; applied deterministic fallback so UI still updates.",
        `Error: ${err.message}`,
        `Current visible plan cost: ${money(status.total)} / ${money(status.cap)}.`,
      ].join("\n");
      if (page === "overview") {
        overview();
        document.getElementById(outputId).textContent = fallbackText;
      } else if (page === "planner") {
        planner();
        document.getElementById(outputId).textContent = fallbackText;
      }
      toast("Fallback plan applied");
    } finally {
      const latestOutput = document.getElementById(outputId);
      latestOutput?.classList.remove("loading");
      if (trigger) {
        trigger.disabled = false;
        trigger.innerHTML = previousLabel;
      }
    }
  }

  async function runLlm(prompt, outputId, trigger) {
    const output = document.getElementById(outputId);
    if (!output) return;
    const previousLabel = trigger?.innerHTML;
    if (trigger) {
      trigger.disabled = true;
      trigger.innerHTML = `${icon("sparkles")} Thinking`;
    }
    output.textContent = "";
    output.classList.add("loading");

    try {
      const result = await callGroq(prompt);

      if (!result.content) {
        throw new Error(`${result.provider} returned empty text`);
      }

      output.textContent = [
        `User input captured: "${prompt.slice(0, 140)}${prompt.length > 140 ? "..." : ""}"`,
        `Provider used: ${result.provider} (${result.model})`,
        "",
        result.content,
        "",
        "In the real app, this text would become itinerary rationale, budget tips, packing notes, or editable plan changes. Booking prices and cards stay structured data.",
      ].join("\n");
    } catch (err) {
      output.textContent = [
        "LLM request failed.",
        "",
        `Groq proxy: ${GROQ_PROXY_URL}`,
        `Error: ${err.message}`,
        "",
        "Add GROQ_API_KEY to the server environment, then restart the local server or redeploy Netlify.",
      ].join("\n");
    } finally {
      output.classList.remove("loading");
      if (trigger) {
        trigger.disabled = false;
        trigger.innerHTML = previousLabel;
      }
    }
  }

  function bindLlm() {
    document.querySelectorAll("[data-llm-run]").forEach(btn => {
      btn.addEventListener("click", () => {
        const input = document.getElementById(btn.dataset.llmInput);
        const prompt = input?.value?.trim() || btn.dataset.prompt || "Explain this trip plan.";
        runLlm(prompt, `${btn.dataset.llmRun}Output`, btn);
      });
    });
    document.querySelectorAll("[data-llm-preset]").forEach(btn => {
      btn.addEventListener("click", () => runLlm(btn.dataset.prompt, `${btn.dataset.llmPreset}Output`, btn));
    });
    document.querySelectorAll("[data-generate-plan]").forEach(btn => {
      btn.addEventListener("click", () => {
        const input = document.getElementById(btn.dataset.planInput);
        let prompt = input?.value?.trim() || state.prompt;
        if (btn.dataset.dayFocus) {
          prompt += ` Regenerate Day ${btn.dataset.dayFocus} with better timing, costs, and rationale while keeping the trip coherent.`;
        }
        generateAndApplyPlan(prompt, `${btn.dataset.generatePlan}Output`, btn);
      });
    });
    document.querySelectorAll("[data-apply-plan]").forEach(btn => {
      btn.addEventListener("click", () => {
        const input = document.getElementById(btn.dataset.applyInput);
        buildPlanFromPrompt(input?.value?.trim() || state.prompt);
        const msg = budgetStatus().over
          ? `Day plan updated; budget is over by ${money(budgetStatus().delta)}`
          : "Day plan and budget updated";
        if (page === "overview") overview();
        else if (page === "planner") planner();
        toast(msg);
      });
    });
    document.querySelectorAll("[data-add-addon]").forEach(btn => {
      btn.addEventListener("click", () => {
        const activity = suggestedActivities().find(item => item.id === btn.dataset.addAddon);
        if (activity) addOptionalAddon(activity);
      });
    });
  }

  function shell() {
    document.body.innerHTML = `
      <div class="app-shell">
        <aside class="sidebar" id="sidebar">
          <div class="brand-row">
            <div class="brand-mark">TB</div>
            <div class="brand-copy"><strong>TravelAIBot</strong><span>India-first trip OS</span></div>
          </div>
          <nav class="side-section">
            <div class="side-label">Plan</div>
            ${nav.map(([id, label, ic, href]) => `<a class="side-link ${page === id ? "active" : ""}" href="${href}">${icon(ic)}<span>${label}</span></a>`).join("")}
          </nav>
          <div class="sidebar-card">
            <div class="mini-title">Current trip</div>
            <p>${state.trip.title}<br>${state.trip.startDate} - ${state.trip.endDate}</p>
            <a class="primary-btn" href="planner.html">${icon("sparkles")} Refine plan</a>
          </div>
        </aside>
        <main class="main-shell">
          <header class="topbar">
            <button class="mobile-menu" id="menuBtn" aria-label="Open navigation">${icon("menu")}</button>
            <label class="searchbox">
              ${icon("search")}
              <input value="Bangalore to Goa, 5 days, Rs 8000, solo" aria-label="Trip search" />
            </label>
            <div class="top-actions">
              ${avatarStack(4)}
              <button class="icon-btn" data-toast="No new alerts">${icon("bell")}</button>
              <button class="text-btn optional-mobile" data-toast="Share link copied">${icon("share")} Share</button>
              <button class="primary-btn" data-open-booking>${icon("plus")} Book</button>
            </div>
          </header>
          <section class="content" id="app"></section>
        </main>
      </div>
      ${bookingDrawer()}
      <div id="toast-root"></div>
    `;
    document.getElementById("menuBtn")?.addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));
    document.addEventListener("click", (e) => {
      const toastTarget = e.target.closest("[data-toast]");
      if (toastTarget) toast(toastTarget.dataset.toast);
      if (e.target.closest("[data-open-booking]")) openBookingDrawer();
      if (e.target.closest("[data-close-booking]") || e.target.id === "bookingBackdrop") closeBookingDrawer();
      if (window.innerWidth < 821 && e.target.closest(".side-link")) document.getElementById("sidebar").classList.remove("open");
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeBookingDrawer();
    });
  }

  function pageHead(title, text, actions = "") {
    return `
      <div class="page-head">
        <div>
          <p class="kicker">${state.trip.status}</p>
          <h1>${title}</h1>
          <p>${text}</p>
        </div>
        <div class="top-actions">${actions}</div>
      </div>
    `;
  }

  function stat(label, value, note) {
    return `<div class="panel stat-card"><span>${label}</span><strong>${value}</strong><p>${note}</p></div>`;
  }

  function budgetPanel() {
    const rows = currentBudgetRows();
    const status = budgetStatus();
    return `
      <div class="panel">
        <div class="panel-head"><div><h2>Budget control</h2><p>${status.over ? `Over trip cap by ${money(status.delta)}` : `Under trip cap by ${money(status.delta)}`}</p></div><span class="badge-soft ${status.over ? "rose" : "orange"}">${money(status.cap)} cap</span></div>
        <div class="panel pad">
          ${rows.map(b => `
            <div class="budget-row ${b.over ? "over" : ""}">
              <div class="budget-line"><strong>${b.label}</strong><span>${money(b.value)} / ${money(b.target)}</span></div>
              <div class="bar"><span class="${b.over ? "rose" : b.color}" style="width:${Math.min(100, Math.round((b.value / b.target) * 100))}%"></span></div>
              ${b.over ? `<div class="budget-warning">Over category target by ${money(b.value - b.target)}</div>` : ""}
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  function timeline(days = state.itinerary, llmId = "plannerLlm") {
    return `
      <div class="timeline">
        ${days.map(d => `
          <article class="day-block">
            <div class="day-head">
              <div><strong>Day ${d.day}: ${d.summary}</strong><span>${d.date} - ${d.weather}</span></div>
              <button class="ghost-btn" data-generate-plan="${llmId}" data-plan-input="${page === "overview" ? "overviewPrompt" : "plannerPrompt"}" data-day-focus="${d.day}">${icon("sparkles")} Regen</button>
            </div>
            <div class="stop-list">
              ${d.stops.map(stop => `
                <div class="stop-row">
                  <div class="stop-time">${stop.time}</div>
                  <div class="type-dot ${stop.type}">${icon(stop.type === "transport" ? "bus" : stop.type === "stay" ? "bed" : stop.type === "cafe" ? "coffee" : stop.type === "activity" ? "mountain" : "map")}</div>
                  <div class="stop-main"><strong>${stop.title}</strong><span>${stop.place} - ${stop.source}${stop.optional ? " - optional" : ""}</span></div>
                  <div class="price">${stop.cost ? money(stop.cost) : "Free"}</div>
                </div>
              `).join("")}
            </div>
          </article>
        `).join("")}
      </div>
    `;
  }

  function insights() {
    return `
      <div class="grid">
        <div class="insight">${icon("cloud")}<div><strong>Weather packing alert</strong><p>Rain likely on Day 3. Add light rain jacket, dry bag, spare socks, and sunscreen for 33C beach days.</p></div></div>
        <div class="insight">${icon("wallet2")}<div><strong>Saving tip</strong><p>Train SL saves Rs 560 vs sleeper bus, but adds 4 hours. Best value remains VRL sleeper for this route.</p></div></div>
        <div class="insight">${icon("coffee")}<div><strong>At-your-stop cafe</strong><p>Cafe Tato and Joseph Bar are already near the Panjim walk. Add both without changing commute path.</p></div></div>
      </div>
    `;
  }

  function overview() {
    app.innerHTML = `
      ${pageHead("Travel planning workspace", "A full dummy prototype of the real TravelAIBot product: AI itinerary, booking deep-links, stays, cafes, group expenses, packing, and media in one app shell.", `<a class="primary-btn" href="planner.html">${icon("sparkles")} Open planner</a>`)}
      <div class="grid dashboard-grid">
        <div class="grid">
          <section class="panel ask-panel">
            <div class="ask-title">${icon("sparkles")} Ask TravelAIBot anything</div>
            <div class="ask-input">
              <textarea id="overviewPrompt" aria-label="Travel prompt">${state.prompt}</textarea>
              <button class="primary-btn" data-generate-plan="overviewLlm" data-plan-input="overviewPrompt">${icon("sparkles")} Plan trip</button>
            </div>
            <div class="quick-controls">
              <button class="text-btn" data-apply-plan data-apply-input="overviewPrompt">${icon("check")} Apply deterministic fallback</button>
              <span class="mini-tag">Plan trip uses LLM JSON</span>
            </div>
            <div class="quick-controls">
              <span class="mini-tag">5 days</span>
              <span class="mini-tag">Backpacker</span>
              <span class="mini-tag">Solo</span>
              <span class="mini-tag">Budget: ${money(state.trip.budget)}</span>
              <span class="mini-tag">Saved 2 min ago</span>
            </div>
            <div class="mini-route">
              <span class="hero-chip">${icon("calendar")} ${state.trip.startDate}<br>${state.trip.endDate}</span>
              <span class="hero-chip">${icon("wallet2")} ${money(state.trip.budget)} cap</span>
              <span class="hero-chip">${icon("users")} Solo now<br>group-ready</span>
              <span class="hero-chip">${icon("cloud")} ${state.trip.weather}</span>
            </div>
            ${llmCard("overviewLlm", "Click Plan trip to stream Groq output here. This visualizes where LLM reasoning sits on top of deterministic trip data.")}
          </section>
          <div class="grid four">
            ${stat("Plan score", state.trip.health + "%", budgetStatus().over ? "Needs budget review" : "Good budget fit")}
            ${stat("Trip cost", money(totalCost()), budgetStatus().over ? `Over by ${money(budgetStatus().delta)}` : "Within trip cap")}
            ${stat("Booking links", "24", "Transport, stays, cafes")}
            ${stat("Group tools", "5", "Expenses, media, checklist")}
          </div>
          <section class="panel">
            <div class="panel-head"><div><h2>Today in the generated plan</h2><p>Day-by-day itinerary preview</p></div><a class="text-btn" href="planner.html">View all</a></div>
            ${timeline(state.itinerary.slice(0, 2), "overviewLlm")}
          </section>
        </div>
        <aside class="grid">
          ${budgetPanel()}
          <section class="panel pad">
            <h2 class="panel-title">AI companion</h2>
            <div class="chat" style="margin-top:14px">
              ${M.messages.map(m => `<div class="bubble ${m.from === "user" ? "user" : ""}">${m.text}</div>`).join("")}
            </div>
          </section>
          ${insights()}
        </aside>
      </div>
    `;
    bindLlm();
  }

  function planner() {
    app.innerHTML = `
      ${pageHead("AI itinerary planner", "Simulated core workflow: parse prompt, tune budget tier, toggle optional stops, and inspect the generated day plan.", `<button class="text-btn" data-toast="Draft saved">${icon("check")} Save draft</button><button class="primary-btn" data-generate-plan="plannerLlm" data-plan-input="plannerPrompt">${icon("sparkles")} Regenerate</button>`)}
      <div class="grid planner-grid">
        <section class="grid">
          <div class="panel pad prompt-box">
            <h2 class="panel-title">Trip prompt</h2>
            <textarea id="plannerPrompt">${state.prompt}</textarea>
            <div class="segmented" data-group="tier">
              ${["Backpacker", "Mid-range", "Premium"].map((t, i) => `<button class="${i === 0 ? "active" : ""}">${t}</button>`).join("")}
            </div>
            <div class="top-actions">
              <button class="primary-btn" data-generate-plan="plannerLlm" data-plan-input="plannerPrompt">${icon("sparkles")} Generate AI plan + update</button>
              <button class="text-btn" data-llm-run="plannerLlm" data-llm-input="plannerPrompt">${icon("sparkles")} Explain only</button>
              <button class="text-btn" data-apply-plan data-apply-input="plannerPrompt">${icon("check")} Apply deterministic fallback</button>
            </div>
            ${llmCard("plannerLlm", "Use this panel to see Groq parse intent, explain tradeoffs, and propose itinerary edits before UI state changes.")}
          </div>
          <section class="panel">
            <div class="panel-head"><div><h2>Generated day plan</h2><p>Drag handles and regen buttons are simulated</p></div><span class="badge-soft teal">Structured JSON ready</span></div>
            ${timeline(state.itinerary, "plannerLlm")}
          </section>
        </section>
        <aside class="grid">
          ${budgetPanel()}
          <section class="panel pad">
            <h2 class="panel-title">Optional add-ons</h2>
            <p style="margin:6px 0 0;color:var(--muted);font-size:13px">Suggestions for ${currentRouteParts().destination}. Adding one inserts it into Day 2 and recalculates budget.</p>
            <div class="list" style="margin-top:14px">
              ${suggestedActivities().slice(0, 4).map(a => `<div class="result-row"><div><div class="result-title"><strong>${a.name}</strong><span class="mini-tag">${a.difficulty}</span>${state.addedOns.has(a.name) ? '<span class="badge-soft teal">Added</span>' : ""}</div><div class="result-meta"><span>${a.area}</span><span>${a.duration}</span><span>${money(a.price)}</span></div></div><button class="text-btn" data-add-addon="${a.id}" ${state.addedOns.has(a.name) ? "disabled" : ""}>${icon("plus")} ${state.addedOns.has(a.name) ? "Added" : "Add"}</button></div>`).join("")}
            </div>
          </section>
          ${insights()}
        </aside>
      </div>
    `;
    bindSegments();
    bindLlm();
  }

  function transportPage() {
    app.innerHTML = `
      ${pageHead("Transport and local commute", "Compare intercity bus, train, flight and carpool options, then inspect at-destination commute choices with dummy fare data.", `<button class="primary-btn" data-toast="Best route pinned">${icon("check")} Pin best route</button>`)}
      <section class="panel pad">
        <div class="segmented" id="modeFilter">
          ${["All", "Bus", "Train", "Flight", "Carpool"].map((m, i) => `<button class="${i === 0 ? "active" : ""}" data-mode="${m}">${m}</button>`).join("")}
        </div>
      </section>
      <section class="panel pad" style="margin-top:16px">
        ${llmCard("transportLlm", "Ask AI to explain the best transport tradeoff. Example: cheapest vs fastest vs backpacker comfort.")}
      </section>
      <div class="grid two" style="margin-top:16px">
        <section class="panel">
          <div class="panel-head"><div><h2>Intercity options</h2><p>Prices as of 10:30 PM dummy cache</p></div><span class="badge-soft orange">${state.trip.route}</span></div>
          <div class="panel pad"><div class="list" id="transportList"></div></div>
        </section>
        <section class="panel">
          <div class="panel-head"><div><h2>Local commute in Goa</h2><p>Fare estimator preview</p></div><span class="badge-soft teal">Public estimates</span></div>
          <div class="panel pad">
            <div class="grid two">
              ${M.localCommute.map(c => `<div class="panel pad"><div class="result-title"><strong>${c.mode}</strong><span class="mini-tag">${c.provider}</span></div><div class="result-meta"><span>${c.fare}</span><span>${c.eta}</span></div><p style="color:var(--muted);font-size:13px;line-height:1.45">${c.best}</p><button class="text-btn" data-toast="${c.mode} selected">${icon("plus")} Use</button></div>`).join("")}
            </div>
          </div>
        </section>
      </div>
    `;
    renderTransport("All");
    bindLlm();
    document.getElementById("modeFilter").addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      [...e.currentTarget.children].forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderTransport(btn.dataset.mode);
    });
  }

  function renderTransport(mode) {
    const rows = M.transport.filter(t => mode === "All" || t.mode === mode);
    document.getElementById("transportList").innerHTML = rows.map(t => `
      <div class="result-row">
        <div>
          <div class="result-title"><strong>${t.operator}</strong><span class="mini-tag">${t.mode}</span><span class="badge-soft orange">${t.score}</span></div>
          <div class="result-meta"><span>${t.title}</span><span>${t.dep} -> ${t.arr}</span><span>${t.duration}</span><span>${t.source}</span></div>
        </div>
        <div style="text-align:right"><div class="price">${money(t.price)}</div><button class="text-btn" data-toast="${t.operator} deep-link opened" style="margin-top:8px">${icon("share")} Book</button></div>
      </div>
    `).join("");
  }

  function staysPage() {
    app.innerHTML = `
      ${pageHead("Stays by budget tier", "Five-tier stay discovery from budget hostels to villas, with rating, area, price and booking deep-link simulation.", `<button class="primary-btn" data-toast="Stay filters saved">${icon("check")} Save filters</button>`)}
      <section class="panel pad">
        <div class="segmented" id="stayFilter">${["All", "Hostel", "Hostel+", "3-star", "5-star", "Villa", "Budget"].map((m, i) => `<button class="${i === 0 ? "active" : ""}" data-tier="${m}">${m}</button>`).join("")}</div>
      </section>
      <section class="panel pad" style="margin-top:16px">
        ${llmCard("staysLlm", "Ask AI to choose a stay tier based on budget, group size, comfort, and commute tradeoffs.")}
      </section>
      <section class="grid three" id="stayList" style="margin-top:16px"></section>
    `;
    renderStays("All");
    bindLlm();
    document.getElementById("stayFilter").addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      [...e.currentTarget.children].forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderStays(btn.dataset.tier);
    });
  }

  function renderStays(tier) {
    const rows = M.stays.filter(s => tier === "All" || s.tier === tier);
    document.getElementById("stayList").innerHTML = rows.map(s => `
      <article class="panel photo-card">
        <div class="photo-block ${s.photo}"></div>
        <div class="photo-card-body">
          <div class="result-title"><h3>${s.name}</h3>${s.best ? '<span class="badge-soft orange">Best for budget</span>' : ""}</div>
          <p>${s.area} - ${s.tier} - ${money(s.price)}/night - ${s.rating} rating</p>
          <div class="tag-row">${s.tags.map(t => `<span class="mini-tag">${t}</span>`).join("")}</div>
          <button class="primary-btn" data-toast="${s.name} booking link opened" style="margin-top:14px">${icon("share")} Book stay</button>
        </div>
      </article>
    `).join("");
  }

  function cafesPage() {
    app.innerHTML = `
      ${pageHead("Aesthetic cafes and restaurants", "Instagram-vibe discovery tied to itinerary stops, with tags, must-try dishes and add-to-plan controls.", `<button class="primary-btn" data-toast="Cafe shortlist shared">${icon("share")} Share shortlist</button>`)}
      <section class="panel pad">
        <div class="segmented" id="vibeFilter">${["All", "veg", "cosy", "beach", "heritage", "coffee"].map((v, i) => `<button class="${i === 0 ? "active" : ""}" data-vibe="${v}">${v}</button>`).join("")}</div>
      </section>
      <section class="panel pad" style="margin-top:16px">
        ${llmCard("cafesLlm", "Ask AI to shortlist cafes near planned stops without stretching commute time.")}
      </section>
      <section class="grid three" id="cafeList" style="margin-top:16px"></section>
    `;
    renderCafes("All");
    bindLlm();
    document.getElementById("vibeFilter").addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      [...e.currentTarget.children].forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderCafes(btn.dataset.vibe);
    });
  }

  function renderCafes(vibe) {
    const rows = M.cafes.filter(c => vibe === "All" || c.vibe.includes(vibe));
    document.getElementById("cafeList").innerHTML = rows.map(c => `
      <article class="panel photo-card">
        <div class="photo-block ${c.photo}"></div>
        <div class="photo-card-body">
          <div class="result-title"><h3>${c.name}</h3><span class="badge-soft teal">${c.near}</span></div>
          <p>${c.area} - ${c.ig} - ${money(c.priceForTwo)} for two - ${c.rating} rating. Must try: ${c.mustTry}.</p>
          <div class="tag-row">${c.vibe.map(t => `<span class="mini-tag">${t}</span>`).join("")}</div>
          <button class="primary-btn" data-toast="${c.name} added to itinerary" style="margin-top:14px">${icon("plus")} Add to itinerary</button>
        </div>
      </article>
    `).join("") || `<div class="empty">No cafe matches this vibe.</div>`;
  }

  function expensesPage() {
    const total = M.expenses.reduce((a, e) => a + e.amount, 0);
    app.innerHTML = `
      ${pageHead("Group expenses", "Splitwise-style dummy ledger for group trips with paid-by, category, balances and UPI settlement CTAs.", `<button class="primary-btn" data-toast="Expense form opened">${icon("plus")} Add expense</button>`)}
      <div class="grid dashboard-grid">
        <section class="panel">
          <div class="panel-head"><div><h2>Expense ledger</h2><p>5 members - total ${money(total)}</p></div>${avatarStack()}</div>
          <div class="panel pad"><div class="list">
            ${M.expenses.map(e => `<div class="result-row"><div><div class="result-title"><strong>${e.desc}</strong><span class="mini-tag">${e.category}</span></div><div class="result-meta"><span>Paid by ${e.paidBy}</span><span>${e.split}</span></div></div><strong class="price">${money(e.amount)}</strong></div>`).join("")}
          </div></div>
        </section>
        <aside class="grid">
          <div class="panel pad">${stat("Total trip spend", money(total), "Dummy Manali group trip")}</div>
          <section class="panel">
            <div class="panel-head"><div><h2>Who owes whom</h2><p>UPI settlement preview</p></div></div>
            <div class="panel pad"><div class="list">
              ${M.balances.map(b => `<div class="result-row"><div><strong>${b.from} owes ${b.to}</strong><div class="result-meta"><span>upi://pay simulated</span></div></div><button class="text-btn" data-toast="UPI payment opened">${money(b.amount)}</button></div>`).join("")}
            </div></div>
          </section>
        </aside>
      </div>
    `;
  }

  function checklistPage() {
    app.innerHTML = `
      ${pageHead("Weather-aware checklist", "Packing and travel tasks update from trip context, weather forecast and planned activities.", `<button class="primary-btn" data-toast="Checklist shared">${icon("share")} Share checklist</button>`)}
      <section class="panel pad" style="margin-bottom:16px">
        ${llmCard("checklistLlm", "Ask AI to revise packing tasks from weather, activity, and transport constraints.")}
      </section>
      <div class="grid two">
        ${Object.entries(M.checklists).map(([group, items]) => `
          <section class="panel">
            <div class="panel-head"><div><h2>${group}</h2><p>${items.filter(i => i.done).length}/${items.length} complete</p></div>${group === "Weather" ? '<span class="badge-soft rose">Action needed</span>' : ""}</div>
            <div class="panel pad checklist-section">
              ${items.map(item => `
                <div class="check-item" data-check>
                  <button class="checkbox ${item.done ? "done" : ""}" aria-label="Toggle">${item.done ? icon("check") : ""}</button>
                  <div class="check-copy"><strong>${item.label}</strong>${item.note ? `<span>${item.note}</span>` : ""}</div>
                  ${item.alert ? '<span class="badge-soft rose">Alert</span>' : ""}
                </div>
              `).join("")}
            </div>
          </section>
        `).join("")}
      </div>
    `;
    bindLlm();
    document.querySelectorAll("[data-check] .checkbox").forEach(btn => {
      btn.addEventListener("click", () => {
        btn.classList.toggle("done");
        btn.innerHTML = btn.classList.contains("done") ? icon("check") : "";
        toast(btn.classList.contains("done") ? "Packed" : "Marked pending");
      });
    });
  }

  function mediaPage() {
    app.innerHTML = `
      ${pageHead("Lossless group media", "Post-trip album simulation for original-quality photos and videos, organized by day with storage usage.", `<button class="primary-btn" data-toast="Upload queue opened">${icon("upload")} Upload originals</button>`)}
      <div class="grid four" style="margin-bottom:16px">
        ${stat("Original files", "146", "No compression")}
        ${stat("Storage used", "38.4 GB", "100 GB trip cap")}
        ${stat("Contributors", "5", "Shared group album")}
        ${stat("Offline thumbs", "92%", "Ready for weak network")}
      </div>
      <section class="grid media-grid">
        ${M.media.map(m => `
          <article class="media-tile ${m.photo}">
            <div class="media-info">
              <strong>${m.title}</strong>
              <span>Day ${m.day} - ${m.type} - ${m.size}</span>
            </div>
          </article>
        `).join("")}
      </section>
    `;
  }

  function bindSegments() {
    document.querySelectorAll(".segmented[data-group]").forEach(group => {
      group.addEventListener("click", (e) => {
        const btn = e.target.closest("button");
        if (!btn) return;
        [...group.children].forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        toast(`${btn.textContent} tier selected`);
      });
    });
  }

  const routes = { overview, planner, transport: transportPage, stays: staysPage, cafes: cafesPage, expenses: expensesPage, checklist: checklistPage, media: mediaPage };
  shell();
  const app = document.getElementById("app");
  (routes[page] || overview)();
})();
