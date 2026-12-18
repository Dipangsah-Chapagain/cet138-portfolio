// Chapter 1: Full stack
// the browser part is real, the "server" and "database" are pretend

// The "database": an array in memory (a real app would use MySQL)
const visits = [{ id: 1, name: "Sita Rai", site: "Boudhanath", guests: 2 }];

// The "server": looks at the request and sends back a status code and a body
function serverHandle(request) {
  if (request.method === "GET") {
    return { status: 200, body: visits };
  }

  // otherwise it is a POST: check the data first
  const name = request.body.name.trim();
  const guests = Number(request.body.guests);
  const errors = [];
  if (name.length < 2) errors.push("name must be at least 2 characters");
  if (!Number.isInteger(guests) || guests < 1 || guests > 8) errors.push("guests must be from 1 to 8");
  if (errors.length > 0) {
    return { status: 422, body: { errors: errors } };
  }

  const repeat = visits.some(function (v) { return v.name === name && v.site === request.body.site; });
  if (repeat) {
    return { status: 409, body: { error: name + " already asked to visit " + request.body.site } };
  }

  const visit = { id: visits.length + 1, name: name, site: request.body.site, guests: guests };
  visits.push(visit);
  return { status: 201, body: visit };
}

// the browser part
const reasons = { 200: "OK", 201: "Created", 409: "Conflict", 422: "Unprocessable Content" };

// redraw the table from the visits array
function showVisits() {
  $("visitsTable").replaceChildren();
  visits.forEach(function (visit) {
    const row = document.createElement("tr");
    [visit.id, visit.name, visit.site, visit.guests].forEach(function (value) {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    });
    $("visitsTable").append(row);
  });
}

// the trip animation
// A gold dot travels browser -> server -> database and back.
// A 422 is turned away by the server, so it never reaches the database.
let timers = [];

function animateTrip(status) {
  const nodes = document.querySelectorAll(".flow .node");
  const trip = status === 422 ? [0, 1, 0] : [0, 1, 2, 1, 0];
  const failed = status >= 400;

  timers.forEach(clearTimeout);
  timers = [];
  trip.forEach(function (index, step) {
    timers.push(setTimeout(function () {
      nodes.forEach(function (node) { node.classList.remove("on", "good", "bad"); });
      nodes[index].classList.add("on");
      if (step === trip.length - 1) nodes[index].classList.add(failed ? "bad" : "good");

      const dot = $("packet");
      dot.style.left = nodes[index].offsetLeft + nodes[index].offsetWidth / 2 + "px";
      dot.classList.toggle("go", step < trip.length - 1);
    }, step * 450));
  });
}

// send a request to the "server" and show what comes back
function send(request) {
  const response = serverHandle(request);
  animateTrip(response.status);
  $("response").className = response.status >= 400 ? "bad" : "good";
  $("response").textContent =
    "HTTP " + response.status + " " + reasons[response.status] + "\n\n" +
    JSON.stringify(response.body, null, 2);
  showVisits();
}

$("visitForm").onsubmit = function (event) {
  event.preventDefault();
  send({ method: "POST", body: { name: $("name").value, site: $("site").value, guests: $("guests").value } });
};

$("getBtn").onclick = function () {
  send({ method: "GET" });
};

showVisits();
