// Chapter 5: JavaScript

// fundamentals
// variables, an array of objects, a loop and a condition
function fundamentals() {
  const valley = "Kathmandu Valley";        // const: cannot be reassigned
  const sites = [
    { name: "Kathmandu Durbar Square", type: "Durbar Square" },
    { name: "Patan Durbar Square", type: "Durbar Square" },
    { name: "Bhaktapur Durbar Square", type: "Durbar Square" },
    { name: "Swayambhunath", type: "Stupa" },
    { name: "Boudhanath", type: "Stupa" },
    { name: "Pashupatinath", type: "Temple" },
    { name: "Changu Narayan", type: "Temple" }
  ];

  let stupas = 0;                           // let: can change
  for (let i = 0; i < sites.length; i++) {  // a loop
    if (sites[i].type === "Stupa") stupas++;
  }

  const lines = [];
  lines.push(valley + " has " + sites.length + " heritage sites");
  lines.push("Stupas: " + stupas);
  lines.push("First site: " + sites[0].name);
  lines.push('"7" == 7 is ' + ("7" == 7) + ', "7" === 7 is ' + ("7" === 7));
  if (stupas > 1) lines.push("More than one stupa, so I say stupas");   // a condition
  return lines;
}

$("fundCode").textContent = fundamentals.toString();   // show the real source
$("fundRun").onclick = function () {
  $("fundOut").textContent = fundamentals().join("\n");
};

// trip budget calculator
// Rs amounts written the Nepali way: 1,25,000
function rs(amount) {
  return "Rs " + Math.round(amount).toLocaleString("en-IN");
}

// the five prayer-flag colours, one for each part of the budget
const flagColours = ["#1f6fd6", "#c8202f", "#2e9e5b", "#f3c13a", "#ffffff"];

function number(id) {
  return Number($(id).value);
}

// make the total count up to its new value instead of jumping
let shownTotal = 0;
function countTo(goal) {
  const start = shownTotal, begin = performance.now();
  shownTotal = goal;
  function step(now) {
    const done = Math.min((now - begin) / 400, 1);
    $("total").textContent = rs(start + (goal - start) * done);
    if (done < 1 && shownTotal === goal) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// the coloured bar: five slices made once, then only their widths change
flagColours.forEach(function (colour) {
  const slice = document.createElement("span");
  slice.style.background = colour;
  $("meter").append(slice);
});

function budget() {
  const days = number("days");
  const people = number("people");
  $("bufferOut").textContent = number("buffer") + "%";

  // check the input before doing any sums
  const fields = ["days", "people", "hotel", "food", "transport", "tickets"].map($);
  fields.forEach(function (field) { field.classList.toggle("bad", !field.validity.valid); });
  if (days < 1 || people < 1 || fields.some(function (field) { return !field.validity.valid; })) {
    $("budgetError").textContent = "Use 1-30 whole days, 1-20 whole people, and prices in multiples of Rs 100.";
    $("budgetResult").hidden = true;
    return;
  }
  $("budgetError").textContent = "";
  $("budgetResult").hidden = false;

  const nights = days - 1;
  const rooms = Math.ceil(people / 2);
  const parts = [
    { name: "Hotel (" + rooms + (rooms === 1 ? " room, " : " rooms, ") + nights + (nights === 1 ? " night)" : " nights)"), cost: rooms * nights * number("hotel") },
    { name: "Food", cost: people * days * number("food") },
    { name: "Local transport", cost: days * number("transport") },
    { name: "Tickets and guide", cost: people * number("tickets") }
  ];

  let subtotal = 0;
  parts.forEach(function (part) { subtotal += part.cost; });
  parts.push({ name: "Spare money (" + number("buffer") + "%)", cost: subtotal * number("buffer") / 100 });
  const total = subtotal + parts[4].cost;

  // one table row and one slice of the bar for each part
  $("budgetRows").replaceChildren();
  parts.forEach(function (part, i) {
    const percent = total === 0 ? 0 : part.cost / total * 100;
    $("budgetRows").insertAdjacentHTML("beforeend",
      '<tr><td><i style="background:' + flagColours[i] + '"></i>' + part.name + "</td><td>" + rs(part.cost) + "</td><td>" + Math.round(percent) + "%</td></tr>");
    $("meter").children[i].style.width = percent + "%";
  });

  countTo(total);
  $("split").textContent = rs(total / people) + " each, " + rs(total / days) + " a day";
}

// any change in the form recalculates straight away
$("budgetForm").oninput = budget;
$("budgetForm").onsubmit = function (event) { event.preventDefault(); };
$("budgetForm").onreset = function () { setTimeout(budget, 0); };
budget();

// quick calculator with a tape
function calculate(a, b, operator) {
  if (operator === "+") return a + b;
  if (operator === "-") return a - b;
  if (operator === "×") return a * b;
  if (b === 0) throw new Error("Cannot divide by zero");
  return a / b;
}

let current = "0";
let first = null;
let operator = null;
let startNew = false;
const tape = [];

// 1000000 -> 10,00,000 (keeps a typed decimal point)
function pretty(text) {
  const parts = text.split(".");
  return Number(parts[0]).toLocaleString("en-IN") + (parts.length > 1 ? "." + parts[1] : "");
}

function show(text, sum) {
  $("calcScreen").textContent = text;
  $("calcScreen").style.fontSize = text.length > 11 ? "18px" : "";
  $("calcSum").textContent = sum || "\u00a0";
}

function pressEquals() {
  if (operator === null) return;
  const sum = pretty(first) + " " + operator + " " + pretty(current);
  try {
    const result = calculate(Number(first), Number(current), operator);
    current = String(Number(result.toFixed(10)));
    show(pretty(current), sum + " =");
    tape.unshift(sum + " = " + pretty(current));
    showTape();
  } catch (error) {
    current = "0";
    show(error.message, sum + " =");
  }
  operator = null;
  startNew = true;
}

function showTape() {
  $("tape").replaceChildren();
  tape.slice(0, 6).forEach(function (line) {
    const item = document.createElement("li");
    item.textContent = line;
    $("tape").append(item);
  });
  $("tapeEmpty").hidden = tape.length > 0;
}

// every key, from the mouse or the keyboard, comes through here
function press(key) {
  if ("0123456789.".includes(key)) {
    if (startNew) { current = "0"; startNew = false; }
    if (key === "." && current.includes(".")) return;
    if (current.replace(/[-.]/g, "").length >= 12) return;
    current = current === "0" && key !== "." ? key : current + key;
    show(pretty(current), operator ? pretty(first) + " " + operator : "");
  } else if (key === "C") {
    current = "0"; first = null; operator = null; startNew = false;
    show(current);
  } else if (key === "⌫") {
    if (startNew) return;
    current = current.slice(0, -1);
    if (current === "" || current === "-") current = "0";
    show(pretty(current), operator ? pretty(first) + " " + operator : "");
  } else if (key === "=") {
    pressEquals();
  } else {
    if (operator !== null && !startNew) pressEquals();
    first = current;
    operator = key;
    startNew = true;
    show(pretty(current), pretty(first) + " " + operator);
  }
}

// one listener for the whole keypad (event delegation)
$("calcKeys").onclick = function (event) {
  if (event.target.dataset.key !== undefined) press(event.target.dataset.key);
};

// keyboard: works once you have clicked the calculator
const keyboard = { "*": "×", "/": "÷", "Enter": "=", "Backspace": "⌫", "Escape": "C" };
$("calc").onkeydown = function (event) {
  const key = keyboard[event.key] || event.key;
  if ("0123456789.+-×÷=C⌫".includes(key) && key.length === 1) {
    event.preventDefault();
    press(key);
  }
};

$("tapeClear").onclick = function () { tape.length = 0; showTape(); };
showTape();

// visit checklist
let tasks = [
  { text: "Carry a light scarf", done: false },
  { text: "Take small rupee notes", done: false },
  { text: "Check opening hours", done: false }
];

try {
  tasks = JSON.parse(localStorage.getItem("cet138-checklist")) || tasks;
} catch (error) {
  // storage can be blocked, so keep the starter list
}

function save() {
  try { localStorage.setItem("cet138-checklist", JSON.stringify(tasks)); } catch (error) { /* not saved */ }
}

function showTasks() {
  $("taskList").replaceChildren();

  tasks.forEach(function (task) {
    const row = document.createElement("div");
    row.className = task.done ? "task done" : "task";

    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = task.done;
    box.setAttribute("aria-label", "Done: " + task.text);
    box.onchange = function () { task.done = box.checked; save(); showTasks(); };

    const label = document.createElement("span");
    label.textContent = task.text;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Delete";
    remove.onclick = function () {
      tasks = tasks.filter(function (t) { return t !== task; });
      save();
      showTasks();
    };

    row.append(box, label, remove);
    $("taskList").append(row);
  });

  // everything ticked: a little celebration
  const allDone = tasks.length > 0 && tasks.every(function (task) { return task.done; });
  $("taskDone").hidden = !allDone;
}

$("taskForm").onsubmit = function (event) {
  event.preventDefault();
  const text = $("taskInput").value.trim();
  if (text === "") {
    $("taskError").textContent = "Please type something first.";
    return;
  }
  $("taskError").textContent = "";
  tasks.push({ text: text, done: false });
  $("taskInput").value = "";
  save();
  showTasks();
};

showTasks();
