/* =========================================================
   Lead Predictor — calculator logic
   Shared script (loaded by every page)

   Funnel (worked backwards from the revenue goal):
     customers = revenue / average order value
     leads     = customers / lead response rate
     prospects = leads / prospect response rate
   The totals are spread evenly over the campaign months,
   and the chart shows the running total for each month.
   ========================================================= */

(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const el = {
    start: $("startDate"),
    end: $("endDate"),
    revenue: $("revenue"),
    orderValue: $("orderValue"),
    leadRate: $("leadRate"),
    prospectRate: $("prospectRate"),
    leadRateOut: $("leadRateOut"),
    prospectRateOut: $("prospectRateOut"),
    error: $("error"),
    rows: $("chartRows"),
    axis: $("chartAxis"),
    chart: $("chart"),
    tooltip: $("tooltip"),
    outCustomers: $("outCustomers"),
    outLeads: $("outLeads"),
    outProspects: $("outProspects"),
    outMonths: $("outMonths"),
    outPerMonth: $("outPerMonth"),
  };

  // Stop if this page does not contain the calculator.
  if (!el.rows) return;

  const MAX_MONTHS = 24;
  const fmt = new Intl.NumberFormat("en-US");

  /* ---------- helpers ---------- */

  function toISODate(d) {
    const tz = d.getTimezoneOffset() * 60000;
    return new Date(d - tz).toISOString().slice(0, 10);
  }

  // Number of (started) months between two dates, e.g. 8 May → 4 Nov = 6.
  function monthsBetween(start, end) {
    const days = (end - start) / 86400000;
    return Math.max(1, Math.ceil(days / 30.44));
  }

  // A "nice" axis maximum (1, 2, 2.5, 5 × 10^n) and step.
  function niceScale(max, ticks = 6) {
    if (max <= 0) return { max: 10, step: 2 };
    const rough = max / ticks;
    const pow = Math.pow(10, Math.floor(Math.log10(rough)));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= rough);
    return { max: Math.ceil(max / step) * step, step: Math.max(1, step) };
  }

  function showError(msg) {
    el.error.textContent = msg;
    el.error.hidden = !msg;
  }

  function setStat(node, value) {
    const text = fmt.format(value);
    if (node.textContent !== text) {
      node.textContent = text;
      const brick = node.closest(".stat");
      if (brick) {
        brick.classList.remove("pop");
        void brick.offsetWidth; // restart the animation
        brick.classList.add("pop");
      }
    }
  }

  function updateSliderLook(range, out) {
    const v = parseFloat(range.value);
    const pct = ((v - range.min) / (range.max - range.min)) * 100;
    range.style.setProperty("--fill", pct + "%");
    out.textContent = v.toFixed(2) + "%";
  }

  /* ---------- calculation ---------- */

  function calculate() {
    const start = new Date(el.start.value);
    const end = new Date(el.end.value);
    const revenue = parseFloat(el.revenue.value);
    const orderValue = parseFloat(el.orderValue.value);
    const leadRate = parseFloat(el.leadRate.value) / 100;
    const prospectRate = parseFloat(el.prospectRate.value) / 100;

    if (isNaN(start) || isNaN(end)) return { error: "Pick a start and an end date." };
    if (end <= start) return { error: "The campaign must end after it starts." };
    if (!(revenue >= 0)) return { error: "Total revenue must be 0 or more." };
    if (!(orderValue > 0)) return { error: "Average order value must be above 0." };

    const months = monthsBetween(start, end);
    if (months > MAX_MONTHS) return { error: `Keep the campaign within ${MAX_MONTHS} months.` };

    const customers = Math.ceil(revenue / orderValue);
    const leads = Math.ceil(customers / leadRate);
    const prospects = Math.ceil(leads / prospectRate);

    const perMonth = [];
    for (let m = 1; m <= months; m++) {
      const share = m / months;
      perMonth.push({
        month: m,
        prospects: Math.round(prospects * share),
        leads: Math.round(leads * share),
        customers: Math.round(customers * share),
      });
    }

    return { months, customers, leads, prospects, perMonth };
  }

  /* ---------- rendering ---------- */

  function renderChart(data) {
    const scale = niceScale(data.prospects);
    const pct = (v) => (v / scale.max) * 100 + "%";

    // Reuse rows where possible so widths animate smoothly.
    while (el.rows.children.length > data.perMonth.length) el.rows.lastChild.remove();
    data.perMonth.forEach((d, i) => {
      let row = el.rows.children[i];
      const isNew = !row;
      if (isNew) {
        row = document.createElement("div");
        row.className = "row";
        row.innerHTML =
          '<span class="row-label"></span>' +
          '<div class="track">' +
          '<div class="bar bar--prospects"></div>' +
          '<div class="bar bar--leads"></div>' +
          '<div class="bar bar--customers"></div>' +
          "</div>";
        el.rows.appendChild(row);
        // start from 0 so the new brick "slides in"
        requestAnimationFrame(() =>
          requestAnimationFrame(() => applyWidths(row, row._d, pct))
        );
      }
      row._d = d;
      row.querySelector(".row-label").textContent = d.month;
      row.setAttribute(
        "aria-label",
        `Month ${d.month}: ${d.prospects} prospects, ${d.leads} leads, ${d.customers} customers`
      );
      if (!isNew) applyWidths(row, d, pct);
    });

    el.axis.innerHTML = "";
    for (let v = 0; v <= scale.max + 1e-9; v += scale.step) {
      const t = document.createElement("span");
      t.className = "tick";
      t.style.left = pct(v);
      t.textContent = fmt.format(Math.round(v));
      el.axis.appendChild(t);
    }
  }

  function applyWidths(row, d, pct) {
    if (!d) return;
    row.querySelector(".bar--prospects").style.width = pct(d.prospects);
    row.querySelector(".bar--leads").style.width = pct(d.leads);
    row.querySelector(".bar--customers").style.width = pct(d.customers);
  }

  function clearChart() {
    el.rows.innerHTML = "";
    el.axis.innerHTML = "";
  }

  function update() {
    updateSliderLook(el.leadRate, el.leadRateOut);
    updateSliderLook(el.prospectRate, el.prospectRateOut);

    const r = calculate();
    if (r.error) {
      showError(r.error);
      clearChart();
      [el.outCustomers, el.outLeads, el.outProspects, el.outMonths, el.outPerMonth]
        .forEach((n) => (n.textContent = "–"));
      return;
    }
    showError("");

    setStat(el.outCustomers, r.customers);
    setStat(el.outLeads, r.leads);
    setStat(el.outProspects, r.prospects);
    el.outMonths.textContent = r.months;
    el.outPerMonth.textContent = fmt.format(Math.ceil(r.prospects / r.months));

    renderChart(r);
  }

  /* ---------- tooltip ---------- */

  el.rows.addEventListener("mousemove", (e) => {
    const row = e.target.closest(".row");
    if (!row || !row._d) return hideTip();
    const d = row._d;
    el.tooltip.innerHTML =
      `<strong>Month #${d.month}</strong>` +
      `<span class="dot" style="background:var(--blue)"></span>Prospects: ${fmt.format(d.prospects)}<br>` +
      `<span class="dot" style="background:var(--yellow)"></span>Leads: ${fmt.format(d.leads)}<br>` +
      `<span class="dot" style="background:var(--red)"></span>Customers: ${fmt.format(d.customers)}`;
    el.tooltip.hidden = false;

    const plate = el.tooltip.offsetParent.getBoundingClientRect();
    let x = e.clientX - plate.left + 16;
    const y = e.clientY - plate.top + 16;
    const maxX = plate.width - el.tooltip.offsetWidth - 8;
    if (x > maxX) x = e.clientX - plate.left - el.tooltip.offsetWidth - 16;
    el.tooltip.style.left = x + "px";
    el.tooltip.style.top = y + "px";
  });
  el.rows.addEventListener("mouseleave", hideTip);

  function hideTip() {
    el.tooltip.hidden = true;
  }

  /* ---------- init ---------- */

  const today = new Date();
  const sixMonths = new Date(today);
  sixMonths.setMonth(sixMonths.getMonth() + 6);
  sixMonths.setDate(sixMonths.getDate() - 4);
  el.start.value = toISODate(today);
  el.end.value = toISODate(sixMonths);

  [el.start, el.end, el.revenue, el.orderValue, el.leadRate, el.prospectRate].forEach((input) =>
    input.addEventListener("input", update)
  );

  update();
})();
