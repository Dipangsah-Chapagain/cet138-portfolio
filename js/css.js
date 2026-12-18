// Chapter 3: CSS
// each demo has a function that changes the example and prints the CSS under it

// show the number next to every slider
document.querySelectorAll('input[type="range"]').forEach(function (slider) {
  const output = slider.parentElement.querySelector("output");
  slider.addEventListener("input", function () { output.textContent = slider.value; });
});

// box model
// Each layer is its own element, so the sliders only change padding.
function updateBox() {
  const margin = $("margin").value;
  const padding = $("padding").value;
  const border = $("border").value;

  $("marginZone").style.padding = margin + "px";
  $("borderLayer").style.padding = border + "px";
  $("boxModel").style.padding = padding + "px";

  $("boxCss").textContent =
    ".box {\n  margin: " + margin + "px;\n  padding: " + padding + "px;\n  border: " + border + "px solid;\n}";
}

// turn the box: the angles live in CSS variables on the .tilt element
let angleX = 52, angleY = -30;

function turnBox() {
  const flat = !$("boxExplode").checked;
  $("boxStage").classList.toggle("exploded", !flat);
  $("boxTilt").style.setProperty("--rx", (flat ? 0 : angleX) + "deg");
  $("boxTilt").style.setProperty("--ry", (flat ? 0 : angleY) + "deg");
}

let dragging = false, lastX = 0, lastY = 0;
$("boxStage").onpointerdown = function (event) {
  if (!$("boxExplode").checked) return;
  dragging = true; lastX = event.clientX; lastY = event.clientY;
  $("boxStage").setPointerCapture(event.pointerId);
  $("boxTilt").style.transition = "none";
};
$("boxStage").onpointermove = function (event) {
  if (!dragging) return;
  angleY += (event.clientX - lastX) * 0.5;
  angleX = Math.max(-80, Math.min(80, angleX - (event.clientY - lastY) * 0.5));
  lastX = event.clientX; lastY = event.clientY;
  turnBox();
};
$("boxStage").onpointerup = function () { dragging = false; $("boxTilt").style.transition = ""; };
$("boxExplode").onchange = function () { angleX = 52; angleY = -30; turnBox(); };

// flexbox
function updateFlex() {
  const direction = $("direction").value;
  const justify = $("justify").value;
  const align = $("align").value;

  $("flexBox").style.flexDirection = direction;
  $("flexBox").style.justifyContent = justify;
  $("flexBox").style.alignItems = align;

  $("flexCss").textContent =
    ".flags {\n  display: flex;\n  flex-direction: " + direction + ";\n  justify-content: " + justify +
    ";\n  align-items: " + align + ";\n}";
}

// grid
function updateGrid() {
  const columns = $("gridCols").value;
  const span = $("gridSpan").checked;

  $("gridBox").style.gridTemplateColumns = "repeat(" + columns + ", 1fr)";
  $("gridBox").firstElementChild.style.gridColumn = span ? "span 2" : "";

  let css = ".grid {\n  display: grid;\n  grid-template-columns: repeat(" + columns + ", 1fr);\n}";
  if (span) css += "\n.grid :first-child {\n  grid-column: span 2;\n}";
  $("gridCss").textContent = css;
}

// run each function when a control in its demo changes, and once at the start
[["boxDemo", updateBox], ["flexDemo", updateFlex], ["gridDemo", updateGrid]].forEach(function (demo) {
  $(demo[0]).oninput = demo[1];
  demo[1]();
});
turnBox();

// the Reset buttons put every control back to the value it started with
document.querySelectorAll("[data-reset]").forEach(function (button) {
  button.onclick = function () {
    $(button.dataset.reset).querySelectorAll("input, select").forEach(function (control) {
      if (control.type === "checkbox") control.checked = control.defaultChecked;
      else if (control.tagName === "SELECT") control.selectedIndex = 0;
      else control.value = control.defaultValue;
      control.dispatchEvent(new Event("input", { bubbles: true }));
    });
    angleX = 52; angleY = -30;
    turnBox();
  };
});

// paint with CSS
// the rules are placed in a <style> tag above a fixed heading and div
function showCss() {
  $("cssOut").srcdoc = "<style>" + $("cssIn").value + "</style><h1>Namaste</h1><div></div>";
}
$("cssIn").oninput = showCss;
showCss();
