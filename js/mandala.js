// Home page: mandala drawn with loops

const colours = ["#1f6fd6", "#ffffff", "#c8202f", "#2e9e5b", "#f3c13a"];
const picture = $("mandala").getContext("2d");
const SIZE = 1000, MIDDLE = SIZE / 2;

// one petal: two curves that meet at a point
function petal(angle, start, length, width, colour) {
  picture.save();
  picture.translate(MIDDLE, MIDDLE);
  picture.rotate(angle);
  picture.beginPath();
  picture.moveTo(0, -start);
  picture.quadraticCurveTo(width, -start - length / 2, 0, -start - length);
  picture.quadraticCurveTo(-width, -start - length / 2, 0, -start);
  picture.fillStyle = colour;
  picture.fill();
  picture.lineWidth = 3;
  picture.strokeStyle = "#0b2a5b";
  picture.stroke();
  picture.restore();
}

function drawMandala() {
  const petals = Number($("petals").value);
  const rings = Number($("rings").value);
  const twist = Number($("twist").value) * Math.PI / 180;
  const step = 410 / (rings + 0.5);

  picture.fillStyle = "#faf8f3";
  picture.fillRect(0, 0, SIZE, SIZE);

  for (let ring = rings - 1; ring >= 0; ring--) {
    const start = 40 + ring * step;
    const width = Math.min(2 * Math.PI * (start + step * 0.75) / petals * 0.55, step * 0.75);
    for (let i = 0; i < petals; i++) {
      const angle = i * 2 * Math.PI / petals + ring * twist;
      petal(angle, start, step * 1.5, width, colours[ring % 5]);
    }
  }

  picture.beginPath();
  picture.arc(MIDDLE, MIDDLE, 30, 0, Math.PI * 2);
  picture.fillStyle = "#c9962b";
  picture.fill();
  picture.stroke();

  $("recipe").textContent =
    "petals = " + petals + "\nrings = " + rings + "\ntwist = " + $("twist").value + " degrees\n" +
    "so the loop draws " + petals * rings + " petals";
}

// show the number next to each slider, then draw again
$("mandalaControls").oninput = function (event) {
  const output = event.target.parentElement.querySelector("output");
  if (output) output.textContent = event.target.value;
  drawMandala();
};

// pick random numbers for every slider
$("randomMandala").onclick = function () {
  [["petals", 6, 24], ["rings", 2, 8], ["twist", 0, 40]].forEach(function (slider) {
    const value = slider[1] + Math.floor(Math.random() * (slider[2] - slider[1] + 1));
    $(slider[0]).value = value;
    $(slider[0]).parentElement.querySelector("output").textContent = value;
  });
  drawMandala();
};

// turn the canvas into a PNG file and download it
$("saveMandala").onclick = function () {
  $("mandala").toBlob(function (blob) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "my-mandala.png";
    link.click();
    URL.revokeObjectURL(link.href);
  });
};

drawMandala();
