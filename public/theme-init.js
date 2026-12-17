(function () {
  try {
    var saved = localStorage.getItem("workspace-theme");
    var theme =
      saved === "light" || saved === "dark"
        ? saved
        : window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    document.documentElement.setAttribute("data-theme", theme);
  } catch {
    // Ignore storage access errors in restricted browsing modes.
  }
})();
