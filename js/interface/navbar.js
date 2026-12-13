
(function () {
  "use strict";

  const container = document.getElementById("navbar-container");

  if (!container) return;

  const links = [
    { href: "index.html", label: "Classify" },
    { href: "views.html", label: "Visualizations" },
    { href: "sets.html", label: "Sets" },
    { href: "proofs.html", label: "Proofs" },
    { href: "categories.html", label: "Categories" }
  ];

  const pathParts = window.location.pathname
    .split("/")
    .filter(Boolean);

  // The pages of single proofs and sets (proofs/<id>/, sets/<id>/) belong to
  // the section of their folder; "/proofs" is the same page as "/proofs.html".
  const sections = { proofs: "proofs.html", sets: "sets.html" };

  let currentPage = (
    pathParts[pathParts.length - 1] || "index.html"
  ).toLowerCase();

  if (!currentPage.includes(".")) currentPage += ".html";

  if (pathParts.length > 1 && sections[pathParts[0].toLowerCase()]) {
    currentPage = sections[pathParts[0].toLowerCase()];
  }

  const linksHTML = links.map(({ href, label }) => {
    const current = href.toLowerCase() === currentPage;

    return `
      <a
        class="site-nav__link"
        href="${href}"
        ${current ? 'aria-current="page"' : ""}
      >${label}</a>
    `;
  }).join("");

  container.innerHTML = `
    <header class="site-nav">
      <div class="site-nav__inner">

        <a
          class="site-nav__brand"
          href="index.html"
          aria-label="Numtax home"
        >NUMTAX</a>

        <nav
          id="site-primary-nav"
          class="site-nav__links"
          aria-label="Main navigation"
        >
          ${linksHTML}
        </nav>

        <button
          class="site-nav__menu-toggle"
          type="button"
          aria-label="Open navigation menu"
          aria-expanded="false"
          aria-controls="site-primary-nav"
        >
          <span class="site-nav__menu-icon" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>

        <button
          class="site-nav__search"
          type="button"
          aria-label="Search Numtax"
          title="Search (Ctrl+K)"
          data-search-open
        >
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
            <circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" stroke-width="1.5"/>
            <path d="M10.4 10.4 14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </button>

        <button
          id="theme-toggle"
          class="theme-toggle site-nav__theme-toggle"
          type="button"
          data-theme-toggle
          aria-label="Toggle colour theme"
          title="Toggle colour theme"
        >
          <span aria-hidden="true">◐</span>
        </button>

      </div>
    </header>
  `;

  // "Skip to main content": the first stop for keyboard users. It is built
  // here so that every page gets it; the page's <main> becomes the target.
  const main = document.querySelector("main");

  if (main) {
    if (!main.id) main.id = "main-content";
    main.setAttribute("tabindex", "-1");

    const skipLink = document.createElement("a");
    skipLink.className = "skip-link";
    skipLink.href = `#${main.id}`;
    skipLink.textContent = "Skip to main content";

    // Move focus without adding a #hash to the address: several pages use
    // the hash to open an entry.
    skipLink.addEventListener("click", (event) => {
      event.preventDefault();
      main.focus();
    });

    container.insertAdjacentElement("beforebegin", skipLink);
  }

  const menuButton = container.querySelector(
    ".site-nav__menu-toggle"
  );

  const navigation = container.querySelector(
    "#site-primary-nav"
  );

  const menuIcon = container.querySelector(
    ".site-nav__menu-icon"
  );

  function setMenuOpen(open) {
    navigation.classList.toggle("is-open", open);
    menuIcon.classList.toggle("is-open", open);

    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );
  }

  menuButton.addEventListener("click", () => {
    const isOpen =
      menuButton.getAttribute("aria-expanded") === "true";

    setMenuOpen(!isOpen);
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  document.addEventListener("click", (event) => {
    const isOpen =
      menuButton.getAttribute("aria-expanded") === "true";

    if (isOpen && !container.contains(event.target)) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    const isOpen =
      menuButton.getAttribute("aria-expanded") === "true";

    if (event.key === "Escape" && isOpen) {
      setMenuOpen(false);
      menuButton.focus();
    }
  });

  // Site-wide search: the code is loaded the first time it is opened.
  const searchButton = container.querySelector("[data-search-open]");

  function openSearch(from) {
    import(new URL("js/interface/search.js", document.baseURI).href)
      .then((module) => module.openSearch(from))
      .catch((error) => console.error("Numtax: the search could not be loaded.", error));
  }

  searchButton.addEventListener("click", () => openSearch(searchButton));

  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openSearch(document.activeElement);
    }
  });

  const desktopMedia = window.matchMedia("(min-width: 821px)");

  function handleBreakpointChange(event) {
    if (event.matches) {
      setMenuOpen(false);
    }
  }

  if (desktopMedia.addEventListener) {
    desktopMedia.addEventListener("change", handleBreakpointChange);
  } else {
    desktopMedia.addListener(handleBreakpointChange);
  }
})();
