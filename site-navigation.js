(() => {
  const navigation = document.querySelector(".primary-nav");
  if (!navigation || navigation.dataset.dropdownReady === "true") return;
  document.body.classList.add("has-portfolio-nav");

  const sections = {
    Services: [
      ["Architectural Design", "architecture.html"],
      ["Interior Design", "interior-design.html"],
      ["Construction", "construction.html"],
      ["Landscaping", "landscaping.html"],
      ["3D Modeling", "3d-modeling.html"]
    ],
    Expertises: [
      ["Groom and Bride Room", "groom-and-bride.html"],
      ["Modular Kitchen Design", "modular-kitchen.html"],
      ["Turnkey Projects", "turnkey.html"],
      ["Custom Furniture", "custom-furniture.html"]
    ],
    "Our Works": [
      ["Residential", "residential.html"],
      ["Commercial", "commercial.html"]
    ],
    Company: [
      ["Home Experience", "home-experience.html"],
      ["Sofa Studio", "sofa-studio.html"]
    ]
  };
  const currentPath = decodeURIComponent(new URL(window.location.href).pathname).toLowerCase();
  const portfolioLink = document.createElement("a");
  portfolioLink.href = "portfolio.html";
  portfolioLink.textContent = "Portfolio";
  if (/(?:^|\/)portfolio(?:\.html|\/)?$/.test(currentPath)) {
    portfolioLink.classList.add("is-current");
    portfolioLink.setAttribute("aria-current", "page");
  }
  const worksLink = [...navigation.children].find(
    (element) => element.tagName === "A" && element.textContent.trim() === "Our Works"
  );
  if (worksLink) worksLink.after(portfolioLink);

  const blogLink = document.createElement("a");
  blogLink.href = "blog.html";
  blogLink.textContent = "Blog";
  if (/(?:^|\/)blog(?:\.html|\/)?$/.test(currentPath)) {
    blogLink.classList.add("is-current");
    blogLink.setAttribute("aria-current", "page");
  }
  portfolioLink.after(blogLink);

  const dropdowns = [];
  let suppressFocusOpen = false;

  const isMobileNavigation = () =>
    window.matchMedia("(max-width: 760px)").matches ||
    (document.body.classList.contains("sofa-studio-page") &&
      window.matchMedia("(max-width: 900px)").matches);

  const targetPath = (href) =>
    decodeURIComponent(new URL(href, window.location.href).pathname).toLowerCase();

  const closeDropdown = (dropdown, closedByClick = false) => {
    dropdown.classList.remove("is-open");
    dropdown.dataset.openedByClick = "false";
    dropdown.dataset.closedByClick = String(closedByClick);
    dropdown.querySelector(".nav-dropdown-toggle").setAttribute("aria-expanded", "false");
    dropdown.querySelector(".nav-dropdown-toggle span").textContent = "+";
    dropdown.querySelector(".nav-dropdown-menu").setAttribute("aria-hidden", "true");
    dropdown.querySelector(".nav-dropdown-menu").inert = true;
  };

  const closeDropdowns = (except) => {
    dropdowns.forEach((dropdown) => {
      if (dropdown !== except) closeDropdown(dropdown);
    });
  };

  const openDropdown = (dropdown, pin = false) => {
    closeDropdowns(dropdown);
    dropdown.classList.add("is-open");
    dropdown.dataset.openedByClick = String(pin);
    dropdown.querySelector(".nav-dropdown-toggle").setAttribute("aria-expanded", "true");
    dropdown.querySelector(".nav-dropdown-toggle span").textContent = "−";
    dropdown.querySelector(".nav-dropdown-menu").setAttribute("aria-hidden", "false");
    dropdown.querySelector(".nav-dropdown-menu").inert = false;
  };

  [...navigation.children].forEach((originalLink) => {
    if (originalLink.tagName !== "A") return;

    const label = originalLink.textContent.trim();
    const destinations = sections[label];
    if (!destinations) return;

    const dropdown = document.createElement("div");
    dropdown.className = "nav-dropdown";
    dropdown.dataset.label = label.toLowerCase();
    dropdown.dataset.openedByClick = "false";
    dropdown.dataset.closedByClick = "false";

    const toggle = document.createElement("button");
    toggle.className = "nav-dropdown-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-haspopup", "true");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", `nav-dropdown-${label.toLowerCase().replace(/\s+/g, "-")}`);
    toggle.innerHTML = `${label}<span class="nav-dropdown-indicator" aria-hidden="true">+</span>`;

    const menu = document.createElement("ul");
    menu.className = "nav-dropdown-menu";
    menu.id = toggle.getAttribute("aria-controls");
    menu.setAttribute("aria-label", `${label} links`);
    menu.setAttribute("aria-hidden", "true");
    menu.inert = true;

    const overviewItem = document.createElement("li");
    overviewItem.className = "nav-dropdown-overview";
    const overviewLink = document.createElement("a");
    overviewLink.href = originalLink.getAttribute("href");
    overviewLink.textContent = "Overview";
    if (targetPath(overviewLink.href) === currentPath) {
      overviewLink.setAttribute("aria-current", "page");
    }
    overviewItem.append(overviewLink);
    menu.append(overviewItem);

    let activeSubpage = false;
    destinations.forEach(([destinationLabel, href]) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = href;
      link.textContent = destinationLabel;
      if (targetPath(href) === currentPath) {
        link.setAttribute("aria-current", "page");
        activeSubpage = true;
      }
      item.append(link);
      menu.append(item);
    });

    const categoryIsCurrent = originalLink.classList.contains("is-current");
    if (categoryIsCurrent || activeSubpage) {
      dropdown.classList.add("is-current");
      toggle.classList.add("is-current");
      toggle.setAttribute("aria-current", originalLink.getAttribute("aria-current") || "location");
    }

    dropdown.append(toggle, menu);
    originalLink.replaceWith(dropdown);
    dropdowns.push(dropdown);

    toggle.addEventListener("click", () => {
      if (isMobileNavigation()) {
        if (dropdown.classList.contains("is-open")) closeDropdown(dropdown);
        else openDropdown(dropdown);
        return;
      }

      if (dropdown.classList.contains("is-open") && dropdown.dataset.openedByClick === "true") {
        closeDropdown(dropdown, true);
      } else {
        openDropdown(dropdown, true);
      }
    });

    dropdown.addEventListener("pointerenter", () => {
      if (!isMobileNavigation() && dropdown.dataset.closedByClick !== "true") {
        openDropdown(dropdown);
      }
    });

    dropdown.addEventListener("pointerleave", () => {
      if (!isMobileNavigation()) closeDropdown(dropdown);
    });

    dropdown.addEventListener("focusin", () => {
      if (!suppressFocusOpen && !isMobileNavigation()) openDropdown(dropdown);
    });

    dropdown.addEventListener("focusout", (event) => {
      if (!isMobileNavigation() && !dropdown.contains(event.relatedTarget)) {
        closeDropdown(dropdown);
      }
    });
  });

  navigation.addEventListener("click", (event) => {
    if (!event.target.closest(".nav-dropdown")) closeDropdowns();
    if (event.target.closest(".nav-dropdown-menu a")) closeDropdowns();
  });

  document.addEventListener("click", (event) => {
    if (navigation.contains(event.target)) return;
    closeDropdowns();

    const menuToggle = document.querySelector(".menu-toggle");
    if (
      isMobileNavigation() &&
      navigation.classList.contains("is-open") &&
      menuToggle &&
      !menuToggle.contains(event.target)
    ) {
      navigation.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const activeDropdown = dropdowns.find((dropdown) => dropdown.contains(document.activeElement));
    closeDropdowns();
    if (activeDropdown) {
      suppressFocusOpen = true;
      activeDropdown.querySelector(".nav-dropdown-toggle").focus();
      window.setTimeout(() => {
        suppressFocusOpen = false;
      }, 0);
    } else if (isMobileNavigation()) {
      const menuToggle = document.querySelector(".menu-toggle");
      navigation.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
      menuToggle.focus();
    }
  });

  navigation.dataset.dropdownReady = "true";
})();

(() => {
  const searchForm = document.querySelector("#site-search");
  const searchInput = document.querySelector("#site-search-input");
  const searchToggle = document.querySelector(".search-toggle");
  if (!searchForm || !searchInput || !searchToggle) return;

  const desktopSearch = window.matchMedia("(min-width: 1101px)");
  let results = null;
  const attachResults = () => {
    if (results) return;
    results = document.createElement("div");
    results.className = "site-search-results";
    results.id = "site-search-results";
    results.setAttribute("role", "listbox");
    results.setAttribute("aria-label", "Website search results");
    results.hidden = true;
    searchForm.append(results);
    searchInput.setAttribute("aria-autocomplete", "list");
    searchInput.setAttribute("aria-controls", results.id);
    searchInput.setAttribute("aria-expanded", "false");
  };

  const indexUrl = new URL("search-index.js", document.currentScript.src).href;
  let entries = null;
  let indexLoading = false;
  let indexFailed = false;
  let activeIndex = -1;
  let resultLinks = [];

  const normalize = (value) => value.toLocaleLowerCase().trim();

  const slugify = (value) => value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "section";

  const headingText = (heading) => {
    const copy = heading.cloneNode(true);
    copy.querySelectorAll("br").forEach((lineBreak) => lineBreak.replaceWith(" "));
    return copy.textContent.trim();
  };

  const assignHeadingIds = () => {
    const usedIds = new Set(
      [...document.querySelectorAll("[id]")].map((element) => element.id),
    );

    document.querySelectorAll("h1, h2, h3, h4, h5, h6").forEach((heading) => {
      const text = headingText(heading);
      if (!text || heading.id || heading.closest("section[id]")) return;

      const base = slugify(text);
      let candidate = base;
      let suffix = 2;
      while (usedIds.has(candidate)) {
        candidate = `${base}-${suffix}`;
        suffix += 1;
      }
      heading.id = candidate;
      usedIds.add(candidate);
    });
  };

  const hideResults = () => {
    if (!results) return;
    results.hidden = true;
    searchInput.setAttribute("aria-expanded", "false");
    searchInput.removeAttribute("aria-activedescendant");
    activeIndex = -1;
    resultLinks = [];
  };

  const detachResults = () => {
    hideResults();
    if (!results) return;
    results.remove();
    results = null;
    searchInput.removeAttribute("aria-autocomplete");
    searchInput.removeAttribute("aria-controls");
    searchInput.removeAttribute("aria-expanded");
  };

  const showMessage = (message) => {
    results.replaceChildren();
    const status = document.createElement("p");
    status.className = "site-search-results__message";
    status.setAttribute("role", "status");
    status.textContent = message;
    results.append(status);
    results.hidden = false;
    searchInput.setAttribute("aria-expanded", "true");
    searchInput.removeAttribute("aria-activedescendant");
    activeIndex = -1;
    resultLinks = [];
  };

  const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const appendHighlightedText = (container, text, terms) => {
    const expression = new RegExp(`(${terms.map(escapeRegExp).join("|")})`, "gi");
    text.split(expression).forEach((part) => {
      if (terms.some((term) => normalize(part) === term)) {
        const mark = document.createElement("mark");
        mark.textContent = part;
        container.append(mark);
      } else {
        container.append(document.createTextNode(part));
      }
    });
  };

  const resultHref = (entry) => {
    // Search index paths are rooted at the website root. Keep them absolute so
    // suggestions work from both root pages and nested routes such as /blog/.
    const page = `/${encodeURI(entry.path).replace(/^\/+/, "")}`;
    return entry.targetId ? `${page}#${encodeURIComponent(entry.targetId)}` : page;
  };

  const scoreEntry = (entry, query) => {
    const text = normalize(entry.text);
    const pageName = normalize(entry.pageName);
    const aliases = (entry.aliases || []).map(normalize);
    let score = entry.kind === "page" ? 5 : 15;
    if (text === query) score -= 10;
    else if (text.startsWith(query)) score -= 5;
    if (pageName === query) score -= 20;
    else if (pageName.startsWith(query)) score -= 10;
    else if (pageName.includes(query)) score -= 8;
    if (aliases.some((alias) => alias === query)) score -= 15;
    else if (aliases.some((alias) => alias.startsWith(query))) score -= 8;
    return score;
  };

  const setActiveResult = (nextIndex) => {
    if (!resultLinks.length) return;
    activeIndex = (nextIndex + resultLinks.length) % resultLinks.length;
    resultLinks.forEach((link, index) => {
      link.setAttribute("aria-selected", String(index === activeIndex));
    });
    const activeLink = resultLinks[activeIndex];
    searchInput.setAttribute("aria-activedescendant", activeLink.id);
    activeLink.scrollIntoView({ block: "nearest" });
  };

  const renderResults = (query) => {
    const terms = normalize(query).split(/\s+/).filter(Boolean);
    const matches = entries
      .filter((entry) => {
        const fields = [entry.text, entry.pageName, entry.pageTitle, ...(entry.aliases || [])].map(normalize);
        return terms.every((term) => fields.some((field) => field.includes(term)));
      })
      .sort((left, right) => scoreEntry(left, normalize(query)) - scoreEntry(right, normalize(query)));

    if (!matches.length) {
      showMessage(`No results found for "${query}".`);
      return;
    }

    results.replaceChildren();
    resultLinks = matches.map((entry, index) => {
      const link = document.createElement("a");
      link.className = "site-search-result";
      link.id = `${results.id}-option-${index}`;
      link.href = resultHref(entry);
      link.setAttribute("role", "option");
      link.setAttribute("aria-selected", "false");

      const title = document.createElement("span");
      title.className = "site-search-result__title";
      appendHighlightedText(title, entry.text, terms);

      const meta = document.createElement("span");
      meta.className = "site-search-result__meta";
      const categories = (entry.aliases || [])
        .filter((alias) => normalize(alias) !== normalize(entry.pageName));
      const metaText = entry.kind === "page"
        ? `${entry.pageName} page${categories.length ? ` · ${categories.join(" · ")}` : ""}`
        : [entry.pageName, ...categories].join(" · ");
      appendHighlightedText(meta, metaText, terms);

      link.append(title, meta);
      results.append(link);
      return link;
    });

    results.hidden = false;
    searchInput.setAttribute("aria-expanded", "true");
    searchInput.removeAttribute("aria-activedescendant");
    activeIndex = -1;
  };

  const updateResults = () => {
    if (!desktopSearch.matches || !results || searchForm.hidden) {
      hideResults();
      return;
    }

    const query = searchInput.value.trim();
    if (!query) {
      hideResults();
      return;
    }

    if (indexFailed) {
      showMessage("Search is temporarily unavailable.");
      return;
    }

    if (!entries) {
      showMessage("Loading search results…");
      loadIndex();
      return;
    }

    renderResults(query);
  };

  function loadIndex() {
    if (entries || indexLoading || indexFailed) return;
    indexLoading = true;

    const script = document.createElement("script");
    script.src = indexUrl;
    script.addEventListener("load", () => {
      indexLoading = false;
      if (!Array.isArray(window.DArcSearchIndex)) {
        indexFailed = true;
        console.error("The website search index did not expose a valid entry list.");
        updateResults();
        return;
      }
      entries = window.DArcSearchIndex;
      updateResults();
    }, { once: true });
    script.addEventListener("error", () => {
      indexLoading = false;
      indexFailed = true;
      console.error(`Unable to load the website search index at ${indexUrl}.`);
      updateResults();
    }, { once: true });
    document.head.append(script);
  }

  const scrollToFragment = () => {
    if (!window.location.hash) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ block: "start" });
  };

  if (desktopSearch.matches) {
    attachResults();
    assignHeadingIds();
    loadIndex();
    if (document.readyState === "complete") scrollToFragment();
    else window.addEventListener("load", scrollToFragment, { once: true });
  }

  searchInput.addEventListener("input", () => {
    searchInput.setCustomValidity("");
    updateResults();
  });

  searchInput.addEventListener("keydown", (event) => {
    if (!desktopSearch.matches) return;

    if (event.key === "ArrowDown") {
      if (results.hidden) updateResults();
      if (resultLinks.length) {
        event.preventDefault();
        setActiveResult(activeIndex + 1);
      }
    } else if (event.key === "ArrowUp") {
      if (resultLinks.length) {
        event.preventDefault();
        setActiveResult(activeIndex < 0 ? resultLinks.length - 1 : activeIndex - 1);
      }
    } else if (event.key === "Enter" && resultLinks.length) {
      event.preventDefault();
      window.location.assign(resultLinks[activeIndex < 0 ? 0 : activeIndex].href);
    } else if (event.key === "Escape" && !results.hidden) {
      event.preventDefault();
      hideResults();
    }
  });

  searchForm.addEventListener("submit", (event) => {
    if (!desktopSearch.matches) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    updateResults();
    if (resultLinks.length) {
      window.location.assign(resultLinks[activeIndex < 0 ? 0 : activeIndex].href);
    }
  }, true);

  searchToggle.addEventListener("click", () => {
    if (searchForm.hidden) hideResults();
  });

  document.addEventListener("pointerdown", (event) => {
    if (searchForm.contains(event.target) || searchToggle.contains(event.target)) return;
    hideResults();
  });

  const syncSearchMode = () => {
    if (!desktopSearch.matches) {
      detachResults();
      return;
    }
    if (!results) {
      attachResults();
      assignHeadingIds();
      loadIndex();
    }
    if (searchInput.value.trim()) updateResults();
  };

  window.addEventListener("resize", syncSearchMode);
  desktopSearch.addEventListener("change", syncSearchMode);
})();
