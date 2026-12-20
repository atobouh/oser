// Apply the saved palette before the document paints. The site also works without storage.
const root = document.documentElement;
try {
  root.toggleAttribute(
    "data-light",
    localStorage.getItem("oser-directory-theme") === "light",
  );
} catch {}
document.addEventListener("DOMContentLoaded", () => {
  const button = document.getElementById("mode");
  function label() {
    button.textContent = root.hasAttribute("data-light")
      ? "Dark mode"
      : "Light mode";
  }
  label();
  button.hidden = false;
  button.onclick = () => {
    const light = root.toggleAttribute("data-light");
    label();
    try {
      localStorage.setItem("oser-directory-theme", light ? "light" : "dark");
    } catch {}
  };
});
