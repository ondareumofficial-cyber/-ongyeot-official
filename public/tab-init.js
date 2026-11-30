(function () {
  try {
    var id = location.hash.replace(/^#/, "");
    if (id !== "home" && id !== "work" && id !== "skill" && id !== "meet") {
      id = "home";
    }
    document.documentElement.setAttribute("data-tab", id);
  } catch {
    document.documentElement.setAttribute("data-tab", "home");
  }
})();
