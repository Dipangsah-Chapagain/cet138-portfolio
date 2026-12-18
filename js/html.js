// Chapter 2: HTML

// "Show HTML tags" button
// every element gets a data-tag with its name, the CSS shows it when the button is on
const sample = $("sample");

sample.querySelectorAll("article, h3, figure, figcaption, ol, details, table, caption").forEach(function (element) {
  element.dataset.tag = "<" + element.localName + ">";
});

$("tagsBtn").onclick = function () {
  const on = sample.classList.toggle("show-tags");
  $("tagsBtn").textContent = on ? "Hide HTML tags" : "Show HTML tags";
};

// plan a visit form
const form = $("plan");
const fields = form.querySelectorAll("input, select");

// pick a friendly message for the rule that failed
function messageFor(field) {
  if (field.validity.valueMissing) return "This field is required.";
  if (field.validity.typeMismatch) return "Enter a valid email, like name@example.com.";
  if (field.validity.tooShort) return "Use at least " + field.minLength + " characters.";
  return field.validationMessage;
}

// check one field and show or clear its message
function check(field) {
  const ok = field.checkValidity();
  field.classList.toggle("bad", !ok);
  field.classList.toggle("good", ok && field.type !== "checkbox");
  field.parentElement.querySelector(".error").textContent = ok ? "" : messageFor(field);
  return ok;
}

// check a field when the person leaves it, and again as they fix it
fields.forEach(function (field) {
  field.addEventListener("blur", function () { if (field.value !== "") check(field); });
  field.addEventListener("input", function () { if (field.classList.contains("bad")) check(field); });
});

form.onsubmit = function (event) {
  event.preventDefault();
  let allValid = true;
  fields.forEach(function (field) {
    if (!check(field)) allValid = false;
  });

  const result = $("planResult");
  if (allValid) {
    result.textContent = "Thank you " + $("fullName").value.trim() + ". We will email " + $("mail").value.trim() +
      " about your visit to " + $("planSite").value + ".";
  } else {
    result.textContent = "Not sent: please fix the highlighted fields.";
  }
};

form.onreset = function () {
  fields.forEach(function (field) { field.classList.remove("bad", "good"); });
  form.querySelectorAll(".error").forEach(function (e) { e.textContent = ""; });
  $("planResult").textContent = "Send the form to see the result.";
};

// write your own HTML
// the text in the box becomes the page inside the iframe
function showHtml() {
  $("htmlOut").srcdoc = $("htmlIn").value;
}
$("htmlIn").oninput = showHtml;
showHtml();
