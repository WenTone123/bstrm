"use strict";

const data = window.BSTRM_BLIND_DATA;
const jumps = document.querySelector("#scale-jump");
const results = document.querySelector("#scale-results");
const template = document.querySelector("#scale-template");
const columns = ["UTMOS", "NISQA", "OVRL", "SIG", "BAK", "P808"];
const decimal = value => value.toFixed(3);
const count = new Intl.NumberFormat("en");

function appendCell(row, tag, value, className) {
  const cell = document.createElement(tag);
  cell.textContent = value;
  if (tag === "th") cell.scope = "row";
  if (className) cell.className = className;
  row.append(cell);
}

function describe(rows) {
  const noisy = rows[0];
  const ranked = rows.slice(1).sort((a, b) => b.scores.OVRL - a.scores.OVRL);
  const [winner, runnerUp] = ranked;
  const gap = winner.scores.OVRL - runnerUp.scores.OVRL;
  const change = winner.scores.OVRL - noisy.scores.OVRL;
  const note = gap < 0.001
    ? winner.name + " and " + runnerUp.name + " finish within 0.001 OVRL points (" + decimal(winner.scores.OVRL) + " and " + decimal(runnerUp.scores.OVRL) + ")."
    : winner.name + " leads OVRL at " + decimal(winner.scores.OVRL) + ", " + decimal(change) + " points above the noisy input.";
  const extraMetric = ["NISQA", "UTMOS", "P808", "SIG", "BAK"].map(metric => ({
    metric,
    best: ranked.reduce((best, row) => row.scores[metric] > best.scores[metric] ? row : best),
  })).find(({best}) => best !== winner);
  if (extraMetric) {
    const metricLabel = extraMetric.metric === "P808" ? "DNSMOS P.808" : extraMetric.metric;
    return note + " " + extraMetric.best.name + " has the highest " + metricLabel + " among the enhanced outputs (" + decimal(extraMetric.best.scores[extraMetric.metric]) + ").";
  }
  return note + " " + winner.name + " also leads the other five metrics among the enhanced outputs.";
}

function makeScale(scale, index) {
  const id = "scale-" + (index + 1);
  const budgetLabel = scale.budget === 5 ? "5-10M" : scale.budget + "M";
  const jumpLabel = (index + 1) + ". " + budgetLabel;
  const label = jumpLabel + (scale.budget === 5 ? " Scale" : " scale");
  const jump = document.createElement("a");
  jump.href = "#" + id;
  jump.textContent = jumpLabel;
  jumps.append(jump);

  const section = template.content.firstElementChild.cloneNode(true);
  section.id = id;
  const title = section.querySelector("h2");
  title.id = id + "-heading";
  title.textContent = label;
  section.setAttribute("aria-labelledby", title.id);
  const controls = section.querySelector(".dataset-buttons");
  controls.setAttribute("aria-label", "Test set for " + label);
  const table = section.querySelector("table");
  table.id = id + "-table";
  const caption = table.querySelector("caption");
  const body = table.querySelector("tbody");
  const note = section.querySelector(".result-note");

  function show(dataset) {
    const title = dataset.label + " · " + count.format(dataset.count) + " recordings";
    caption.textContent = title;
    section.querySelector(".dns-scroll").setAttribute("aria-label", label + " · " + title);
    const rows = [
      {name: "Noisy input", scores: data.noisy[dataset.key]},
      ...scale.models.map(model => ({...model, scores: model.scores[dataset.key]})),
    ];
    const highest = Object.fromEntries(columns.map(metric => [
      metric, Math.max(...rows.map(row => row.scores[metric])).toFixed(3),
    ]));
    body.replaceChildren(...rows.map((model, rowIndex) => {
      const row = document.createElement("tr");
      if (rowIndex === 0) row.className = "noisy-row";
      appendCell(row, "th", model.name);
      appendCell(row, "td", model.macs === undefined ? "—" : (model.macs / 1e6).toFixed(1));
      appendCell(row, "td", model.params === undefined ? "—" : (model.params / 1e6).toFixed(3));
      for (const metric of columns) {
        const value = decimal(model.scores[metric]);
        appendCell(row, "td", value, value === highest[metric] ? "best-score" : "");
      }
      return row;
    }));
    note.textContent = describe(rows);
    for (const button of controls.children) {
      button.setAttribute("aria-pressed", String(button.dataset.dataset === dataset.key));
    }
  }

  for (const dataset of data.datasets) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = dataset.button;
    button.dataset.dataset = dataset.key;
    button.setAttribute("aria-controls", table.id);
    button.addEventListener("click", () => show(dataset));
    controls.append(button);
  }

  show(data.datasets[0]);
  results.append(section);
}

data.scales.forEach(makeScale);
