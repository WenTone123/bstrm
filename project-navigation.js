"use strict";

const contentNav = document.querySelector(".project-switcher");
const audioContent = document.querySelector("#audio-panel");
const timingContent = document.querySelector("#rtf-panel");
const dnsContent = document.querySelector("#dns-panel");
const supplementButtons = [...document.querySelectorAll("#supplement-controls button")];

function showProjectPanel() {
  const hash = window.location.hash.slice(1);
  const panel = hash === "rtf" ? "rtf"
    : hash === "dns-blind" || /^scale-[1-6]$/.test(hash) ? "dns-blind"
    : "audio";
  if (panel !== "audio" && !audioContent.hidden) {
    document.dispatchEvent(new Event("bstrm:hide-audio"));
  }
  audioContent.hidden = panel !== "audio";
  timingContent.hidden = panel !== "rtf";
  dnsContent.hidden = panel !== "dns-blind";
  contentNav.dataset.panel = panel;
  for (const button of supplementButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.panel === panel));
  }
  if (/^scale-[1-6]$/.test(hash)) {
    const scale = document.getElementById(hash);
    if (scale) scale.scrollIntoView();
  }
}

for (const button of supplementButtons) {
  button.addEventListener("click", () => {
    history.pushState(null, "", "#" + button.dataset.panel);
    showProjectPanel();
  });
}
document.querySelector("#groups").addEventListener("click", event => {
  if (event.target.closest("button") && contentNav.dataset.panel !== "audio") {
    history.pushState(null, "", "#audio-demos");
    showProjectPanel();
  }
});
window.addEventListener("popstate", showProjectPanel);
window.addEventListener("hashchange", showProjectPanel);
showProjectPanel();

const timingDeviceButtons = [...document.querySelectorAll("#rtf-device-controls button")];
const chooseTimingDevice = activeButton => {
  for (const button of timingDeviceButtons) {
    const selected = button === activeButton;
    button.setAttribute("aria-pressed", String(selected));
    document.getElementById(button.getAttribute("aria-controls")).hidden = !selected;
  }
};
for (const button of timingDeviceButtons) {
  button.addEventListener("click", () => chooseTimingDevice(button));
}
