(function () {
  const path = window.location.pathname.replace(/\\/g, "/");
  const segments = path.split("/").filter(Boolean);
  const docsIdx = segments.indexOf("docs");
  const depth = docsIdx >= 0 ? segments.length - docsIdx - 1 : 0;
  const prefix = depth > 0 ? "../".repeat(depth) : "";

  const links = [
    { section: "Home", items: [{ href: prefix + "index.html", label: "Overview", match: "index.html" }] },
    {
      section: "Requirements",
      items: [{ href: prefix + "requirements/hrd.html", label: "High-Level Requirements", match: "hrd.html" }],
    },
    {
      section: "Architecture",
      items: [
        { href: prefix + "architecture/overview.html", label: "Overview", match: "architecture/overview" },
        { href: prefix + "architecture/data-providers.html", label: "Data Providers", match: "data-providers" },
        { href: prefix + "architecture/node-fallback.html", label: "Node Fallback", match: "node-fallback" },
      ],
    },
    {
      section: "Development",
      items: [
        { href: prefix + "dev-environment.html", label: "Dev Environment", match: "dev-environment" },
      ],
    },
    {
      section: "Config & API",
      items: [
        { href: prefix + "config/reference.html", label: "Config Reference", match: "config/reference" },
        { href: prefix + "api/openapi.yaml", label: "OpenAPI (YAML)", match: "openapi" },
      ],
    },
    {
      section: "Use Cases",
      items: [{ href: prefix + "use-cases/index.html", label: "All Scenarios", match: "use-cases" }],
    },
    {
      section: "Best Practices",
      items: [{ href: prefix + "best-practices/index.html", label: "Index", match: "best-practices" }],
    },
    {
      section: "UX",
      items: [
        { href: prefix + "ux/demos/index.html", label: "UI Demos", match: "ux/demos" },
        { href: prefix + "ux/demos/demo-scenarios.html", label: "Demo Scenarios", match: "demo-scenarios" },
        { href: prefix + "ux/keyboard-shortcuts.html", label: "Keyboard Shortcuts", match: "keyboard-shortcuts" },
      ],
    },
  ];

  const current = path.slice(path.lastIndexOf("/") + 1) || "index.html";

  let html = '<h1>scroll-mama</h1><p class="tagline">5-table SQL comparator</p><nav>';
  for (const group of links) {
    html += '<div class="section">' + group.section + "</div>";
    for (const item of group.items) {
      const active =
        current === item.match ||
        path.includes(item.match) ||
        (item.match === "index.html" && (current === "" || current === "index.html"));
      html +=
        '<a href="' +
        item.href +
        '"' +
        (active ? ' class="active"' : "") +
        ">" +
        item.label +
        "</a>";
    }
  }
  html += "</nav>";

  const el = document.getElementById("sidebar-nav");
  if (el) el.innerHTML = html;
})();
