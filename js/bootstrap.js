// Chapter 4: Bootstrap
// Bootstrap runs the modal and the accordion. This file only fills the modal and shows the breakpoint.

// When a Details button opens the modal, copy that card's name, text and picture into it
$("siteModal").addEventListener("show.bs.modal", function (event) {
  const button = event.relatedTarget;
  $("siteModalTitle").textContent = button.dataset.title;
  $("siteModalText").textContent = button.dataset.text;
  $("siteModalImg").src = "assets/images/sites/" + button.dataset.img + ".svg";
  $("siteModalImg").alt = "Illustration of " + button.dataset.title;
});

// Which breakpoint is the window in?
function showBreakpoint() {
  const width = window.innerWidth;
  let name = "xs (under 576px)";
  if (width >= 1400) name = "xxl (1400px and up)";
  else if (width >= 1200) name = "xl (1200px and up)";
  else if (width >= 992) name = "lg (992px and up)";
  else if (width >= 768) name = "md (768px and up)";
  else if (width >= 576) name = "sm (576px and up)";

  $("widthNow").textContent = width;
  $("breakpoint").textContent = name;
}
window.addEventListener("resize", showBreakpoint);
showBreakpoint();
