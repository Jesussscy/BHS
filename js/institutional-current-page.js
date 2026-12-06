(() => {
  const currentUrl = new URL(window.location.href);
  const currentPath = currentUrl.pathname.replace(/\/$/, "") || "/";
  const currentHash = currentUrl.hash;

  const main = document.querySelector(".institutional-page main");
  const title = main?.querySelector("h1");
  const section = currentPath.split("/").filter(Boolean)[0];
  const sectionPages = {
    academica: { label: "Académica", href: "../index.html#niveles" },
    admisiones: { label: "Admisiones", href: "../admisiones.html" },
    nosotros: { label: "Nosotros", href: "../index.html#nosotros" },
  };
  const sectionPage = sectionPages[section];

  if (main && title && sectionPage) {
    const breadcrumb = document.createElement("nav");
    breadcrumb.className = "breadcrumbs";
    breadcrumb.setAttribute("aria-label", "Ruta de navegación");
    const list = document.createElement("ol");
    const items = [
      { label: "Inicio", href: "../index.html" },
      sectionPage,
      { label: title.textContent.trim(), current: true },
    ];

    for (const item of items) {
      const entry = document.createElement("li");
      const label = document.createElement(item.current ? "span" : "a");
      label.textContent = item.label;
      if (item.href) label.href = item.href;
      if (item.current) label.setAttribute("aria-current", "page");
      entry.append(label);
      list.append(entry);
    }

    breadcrumb.append(list);
    main.prepend(breadcrumb);
  }

  document.querySelectorAll(".institutional-page main nav a[href]").forEach((link) => {
    const linkUrl = new URL(link.href, currentUrl);
    const linkPath = linkUrl.pathname.replace(/\/$/, "") || "/";

    if (linkPath === currentPath && linkUrl.hash === currentHash) {
      link.setAttribute("aria-current", currentHash ? "location" : "page");
    }
  });
})();
