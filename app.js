// /app.js
const INDUSTRIES = [
  {
    id: "average",
    label: "Average (Generic)",
    params: {
      B2B: { appointmentRate: 0.10, costPerProspect: 18 },
      B2C: { appointmentRate: 0.14, costPerProspect: 9  },
    },
  },
  {
    id: "saas",
    label: "SaaS & Technology",
    params: {
      B2B: { appointmentRate: 0.08, costPerProspect: 28 },
      B2C: { appointmentRate: 0.12, costPerProspect: 12 },
    },
  },
  {
    id: "real_estate",
    label: "Real Estate",
    params: {
      B2B: { appointmentRate: 0.12, costPerProspect: 22 },
      B2C: { appointmentRate: 0.18, costPerProspect: 10 },
    },
  },
  {
    id: "legal",
    label: "Legal Services",
    params: {
      B2B: { appointmentRate: 0.09, costPerProspect: 35 },
      B2C: { appointmentRate: 0.13, costPerProspect: 18 },
    },
  },
  {
    id: "healthcare",
    label: "Healthcare",
    params: {
      B2B: { appointmentRate: 0.11, costPerProspect: 24 },
      B2C: { appointmentRate: 0.20, costPerProspect: 11 },
    },
  },
  {
    id: "home_services",
    label: "Home Services",
    params: {
      B2B: { appointmentRate: 0.10, costPerProspect: 16 },
      B2C: { appointmentRate: 0.17, costPerProspect: 8 },
    },
  },
  {
    id: "finance",
    label: "Financial Services",
    params: {
      B2B: { appointmentRate: 0.07, costPerProspect: 40 },
      B2C: { appointmentRate: 0.11, costPerProspect: 16 },
    },
  },
];

const $ = (sel) => document.querySelector(sel);

const els = {
  industry: $("#industry"),
  dealSize: $("#dealSize"),
  prospects: $("#prospects"),
  closeRate: $("#closeRate"),

  dealSizeValue: $("#dealSizeValue"),
  prospectsValue: $("#prospectsValue"),
  closeRateValue: $("#closeRateValue"),
  prospectsLabel: $("#prospectsLabel"),

  resultTitle: $("#resultTitle"),
  revenueYear: $("#revenueYear"),
  appointmentsYear: $("#appointmentsYear"),
  roiPercent: $("#roiPercent"),

  toggleBtns: document.querySelectorAll(".toggle__btn"),
};

let state = {
  mode: "B2B",
  industryId: "average",
};

const moneyFmt = new Intl.NumberFormat("en-US", { 
  style: "currency", 
  currency: "USD", 
  maximumFractionDigits: 0 
});
const numFmt = new Intl.NumberFormat("en-US", { 
  maximumFractionDigits: 0 
});

// For values like "10" "25" etc below sliders
const simpleFmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

function getIndustry() {
  return INDUSTRIES.find((i) => i.id === state.industryId) || INDUSTRIES[0];
}

function readInputs() {
  // Scaling values to make them coherent with the original business logic if needed
  // But let's check what the sliders have.
  // The user's sliders in my updated index.html are:
  // dealSize: 1..100 (let's treat this as x1000 like in React example)
  // prospects: 1..200
  // closeRate: 1..100
  
  return {
    avgDealSize: Number(els.dealSize.value) * 1000, 
    prospectsPerMonth: Number(els.prospects.value),
    closeRate: Number(els.closeRate.value) / 100,
  };
}

function calcOutputs() {
  const industry = getIndustry();
  const { appointmentRate, costPerProspect } = industry.params[state.mode];
  const { avgDealSize, prospectsPerMonth, closeRate } = readInputs();

  // Logic: 
  // Appointments / month = Prospects * Rate
  // Deals / month = Appointments * Close rate
  // Revenue / year = Deals * DealSize * 12
  
  const appointmentsMonth = prospectsPerMonth * appointmentRate;
  const dealsMonth = appointmentsMonth * closeRate;

  const revenueYear = dealsMonth * avgDealSize * 12;
  const costYear = prospectsPerMonth * costPerProspect * 12;

  // Approx appointments per month as per screenshot 
  const appointmentsMonthlyVal = Math.round(appointmentsMonth);

  const roi = costYear > 0 ? ((revenueYear - costYear) / costYear) * 100 : 0;

  return {
    revenueYear,
    appointmentsMonthlyVal,
    roiPercent: Math.round(roi),
  };
}

function render() {
  // value labels (simple numbers below sliders)
  els.dealSizeValue.textContent = simpleFmt.format(Number(els.dealSize.value));
  els.prospectsValue.textContent = simpleFmt.format(Number(els.prospects.value));
  els.closeRateValue.textContent = simpleFmt.format(Number(els.closeRate.value));

  // prospect label changes based on mode
  els.prospectsLabel.textContent = `Number of ${state.mode} prospects`;

  // title
  els.resultTitle.textContent =
    `${state.mode} lead generation that sees your business through`;

  // results
  const out = calcOutputs();
  
  // Animation effect for numbers
  animateValue(els.revenueYear, out.revenueYear, moneyFmt);
  animateValue(els.appointmentsYear, out.appointmentsMonthlyVal, numFmt);
  animatePercent(els.roiPercent, out.roiPercent);
}

function animateValue(el, target, formatter) {
  const current = parseFloat(el.getAttribute('data-value') || 0);
  const duration = 400;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3); // easeOutCubic
    const value = current + (target - current) * ease;
    
    el.textContent = formatter.format(value);
    
    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.setAttribute('data-value', target);
      el.textContent = formatter.format(target);
    }
  }
  requestAnimationFrame(update);
}

function animatePercent(el, target) {
  const current = parseFloat(el.getAttribute('data-value') || 0);
  const duration = 400;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(current + (target - current) * ease);
    
    el.textContent = `${value.toLocaleString()}%`;
    
    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.setAttribute('data-value', target);
      el.textContent = `${target.toLocaleString()}%`;
    }
  }
  requestAnimationFrame(update);
}

function setMode(mode) {
  state.mode = mode;

  els.toggleBtns.forEach((btn) => {
    const active = btn.dataset.mode === mode;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", active ? "true" : "false");
  });

  render();
}

function initIndustrySelect() {
  els.industry.innerHTML = INDUSTRIES.map(
    (i) => `<option value="${i.id}">${i.label}</option>`
  ).join("");

  els.industry.value = state.industryId;

  els.industry.addEventListener("change", (e) => {
    state.industryId = e.target.value;
    render();
  });
}

function initEvents() {
  els.toggleBtns.forEach((btn) => {
    btn.addEventListener("click", () => setMode(btn.dataset.mode));
  });

  [els.dealSize, els.prospects, els.closeRate].forEach((el) => {
    el.addEventListener("input", render);
  });
}

function boot() {
  initIndustrySelect();
  initEvents();
  render();
}

boot();
