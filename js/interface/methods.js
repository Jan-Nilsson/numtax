(function () {
  "use strict";

  const searchInput = document.getElementById("method-search");
  const methodsGrid = document.getElementById("methods-grid");
  const countElement = document.getElementById("methods-count");
  const emptyMessage = document.getElementById("methods-empty");
  const toggleButton = document.getElementById("methods-toggle-all");

  if (!searchInput || !methodsGrid || !countElement || !emptyMessage) {
    return;
  }

  const cards = Array.from(
    methodsGrid.querySelectorAll("[data-method-card]")
  );

  function visibleCards() {
    return cards.filter((card) => !card.hidden);
  }

  function updateToggle() {
    if (!toggleButton) return;

    const visible = visibleCards();
    const allOpen = visible.length > 0 && visible.every((card) => card.open);

    toggleButton.textContent = allOpen ? "Collapse all" : "Expand all";
    toggleButton.setAttribute("aria-pressed", String(allOpen));
    toggleButton.hidden = visible.length === 0;
  }

  function updateMethods() {
    const query = searchInput.value.trim().toLowerCase();
    let visibleCount = 0;

    cards.forEach((card) => {
      const searchableText = [
        card.textContent || "",
        card.dataset.search || ""
      ].join(" ").toLowerCase();

      const matches = searchableText.includes(query);

      card.hidden = !matches;

      if (matches) {
        visibleCount += 1;
      }
    });

    countElement.textContent =
      `Showing ${visibleCount} of ${cards.length} topics`;

    emptyMessage.hidden = visibleCount !== 0;
    updateToggle();
  }

  searchInput.addEventListener("input", updateMethods);

  if (toggleButton) {
    toggleButton.addEventListener("click", () => {
      const open = toggleButton.getAttribute("aria-pressed") !== "true";

      visibleCards().forEach((card) => {
        card.open = open;
      });

      updateToggle();
    });
  }

  cards.forEach((card) => {
    card.addEventListener("toggle", updateToggle);
  });

  /* A link such as #prime-factorization opens that topic and scrolls to it,
     including the links in the complexity table. */
  function openFromHash() {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;

    const target = document.getElementById(id);
    if (!target || !cards.includes(target)) return;

    if (target.hidden) {
      searchInput.value = "";
      updateMethods();
    }

    target.open = true;
    target.scrollIntoView();
  }

  window.addEventListener("hashchange", openFromHash);

  updateMethods();
  openFromHash();
})();
