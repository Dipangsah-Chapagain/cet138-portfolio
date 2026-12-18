// Shared by every page.

// A shorter way to write document.getElementById
function $(id) {
  return document.getElementById(id);
}

// fade-up as sections scroll into view
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  const watcher = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        watcher.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll(".panel, .toc li, .section, .pager").forEach(function (box) {
    box.classList.add("reveal");
    watcher.observe(box);
  });
}

// page curtain
// Clicking a link to another page slides five coloured strips over the screen.
// the next page lifts them again
const curtain = $("curtain");
const lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

try {
  if (sessionStorage.getItem("curtain") && !lessMotion) curtain.classList.add("leave");
  sessionStorage.removeItem("curtain");
} catch (error) { /* storage blocked: no curtain on arrival */ }

document.addEventListener("click", function (event) {
  const link = event.target.closest("a[href]");
  if (!link || lessMotion || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (!/^[\w-]+\.html(#.*)?$/.test(link.getAttribute("href"))) return;

  event.preventDefault();
  curtain.classList.remove("leave");
  curtain.classList.add("enter");
  try { sessionStorage.setItem("curtain", "1"); } catch (error) { /* ignore */ }
  setTimeout(function () { location.href = link.href; }, 650);
});

// coming back with the Back button can restore the page with the curtain still down
window.addEventListener("pageshow", function (event) {
  if (event.persisted) curtain.className = "curtain";
});

// view code pop-up
// the page keeps copies of its files in <template> tags, this puts them in the dialog
const files = document.querySelectorAll("template[data-file]");
const picker = $("codeFile");
const listing = $("codeListing");

files.forEach(function (file) {
  picker.add(new Option(file.dataset.file));
});

function showFile() {
  listing.textContent = files[picker.selectedIndex].content.textContent;
  listing.scrollTop = 0;
  $("codeCopy").textContent = "Copy code";
}

picker.onchange = showFile;
$("viewCode").onclick = function () { showFile(); $("codeDialog").showModal(); };
$("codeClose").onclick = function () { $("codeDialog").close(); };

$("codeCopy").onclick = async function () {
  try {
    await navigator.clipboard.writeText(listing.textContent);
    $("codeCopy").textContent = "Copied!";
  } catch (error) {
    getSelection().selectAllChildren(listing);
    $("codeCopy").textContent = "Press Ctrl+C";
  }
};
