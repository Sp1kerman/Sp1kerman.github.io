(() => {
  let lightboxReturnFocus = null;
  let lightboxNavigation = null;
  const menuButton = document.querySelector("[data-menu-toggle]");
  const nav = document.querySelector("[data-nav]");

  if (!menuButton || !nav) return;

  menuButton.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen
      ? (document.documentElement.lang === "es" ? "Cerrar navegación" : "Close navigation")
      : (document.documentElement.lang === "es" ? "Abrir navegación" : "Open navigation"));
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", document.documentElement.lang === "es" ? "Abrir navegación" : "Open navigation");
    });
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      nav.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", document.documentElement.lang === "es" ? "Abrir navegación" : "Open navigation");
      menuButton.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 720 && nav.classList.contains("is-open")) {
      nav.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", document.documentElement.lang === "es" ? "Abrir navegación" : "Open navigation");
    }
  });

  const projectGrid = document.querySelector("[data-project-grid]");
  if (projectGrid) {
    const language = document.documentElement.lang === "en" ? "en" : "es";
    const projectFile = `../data/projects-${language}.json`;
    const filterButtons = [...document.querySelectorAll("[data-project-filter]")];
    let activeFilter = "all";

    fetch(projectFile, { cache: "no-cache" })
      .then(response => {
        if (!response.ok) throw new Error(`Could not load ${projectFile}`);
        return response.json();
      })
      .then(projects => {
        projectGrid.replaceChildren(...projects.map(project => {
          const card = document.createElement("article");
          card.className = "project-card";
          card.dataset.category = project.category;

          const visual = document.createElement("div");
          visual.className = "project-visual";
          const firstImage = project.coverImage || (project.gallery && project.gallery.find(item => !item.pdf));
          if (firstImage) {
            const image = document.createElement("img");
            image.src = firstImage.src;
            image.alt = firstImage.alt;
            visual.appendChild(image);
          } else {
            const symbol = document.createElement("span");
            symbol.className = "project-symbol";
            symbol.textContent = project.id.replace("DMS-", "");
            visual.appendChild(symbol);
          }

          const body = document.createElement("div");
          body.className = "project-body";
          const top = document.createElement("div");
          top.className = "project-top";
          top.innerHTML = `<span class="project-id">${project.id}</span><span class="status">${project.label || project.category}</span>`;
          const title = document.createElement("h3");
          title.textContent = project.title;
          const description = document.createElement("p");
          description.textContent = project.description;
          const tags = document.createElement("div");
          tags.className = "tags";
          project.stack.forEach(item => {
            const tag = document.createElement("span");
            tag.className = "tag";
            tag.textContent = item;
            tags.appendChild(tag);
          });
          const details = document.createElement("button");
          details.type = "button";
          details.className = "text-link project-details";
          details.textContent = project.buttonLabel || (language === "es" ? "Ver caso completo ↗" : "View case study ↗");
          details.dataset.projectId = project.id;
          body.append(top, title, description, tags, details);

          card.append(visual, body);
          return card;
        }));
        projectGrid.querySelectorAll("[data-project-id]").forEach(button => {
          button.addEventListener("click", () => {
            const project = projects.find(item => item.id === button.dataset.projectId);
            openProject(project, language);
          });
        });
        filterButtons.forEach(button => {
          button.addEventListener("click", () => {
            activeFilter = button.dataset.projectFilter;
            filterButtons.forEach(filterButton => {
              const isActive = filterButton === button;
              filterButton.classList.toggle("is-active", isActive);
              filterButton.setAttribute("aria-pressed", String(isActive));
            });
            projectGrid.querySelectorAll(".project-card").forEach(card => {
              card.hidden = activeFilter !== "all" && card.dataset.category !== activeFilter;
            });
          });
        });
      })
      .catch(error => {
        console.error(error);
        projectGrid.textContent = language === "es"
          ? "No fue posible cargar los proyectos en este momento."
          : "Projects could not be loaded at this time.";
      });
  }

  function openProject(project, language) {
    const dialog = document.querySelector("[data-project-dialog]");
    if (!dialog || !project) return;

    dialog.querySelector("[data-dialog-category]").textContent = project.label || project.category;
    dialog.querySelector("[data-dialog-title]").textContent = project.title;
    dialog.querySelector("[data-dialog-description]").textContent = project.description;
    dialog.querySelector("[data-dialog-context]").textContent = project.context || "";
    dialog.querySelector("[data-dialog-problem]").textContent = project.problem || "";
    dialog.querySelector("[data-dialog-participation]").textContent = project.participation || "";
    dialog.querySelector("[data-dialog-result]").textContent = project.result || "";
    dialog.querySelector("[data-dialog-status]").textContent = project.status || "";
    const limitations = dialog.querySelector("[data-dialog-limitations]");
    limitations.textContent = project.limitations || "";
    limitations.hidden = !project.limitations;

    const details = dialog.querySelector("[data-dialog-details]");
    const facts = dialog.querySelector(".project-facts");
    details.replaceChildren();
    if (project.details && project.details.length) {
      project.details.forEach(detail => {
        const section = document.createElement("section");
        section.className = "dialog-detail";
        const heading = document.createElement("h3");
        heading.textContent = detail.heading;
        const text = document.createElement("p");
        text.textContent = detail.text;
        section.append(heading, text);
        details.appendChild(section);
      });
      details.hidden = false;
      facts.hidden = true;
    } else {
      details.hidden = true;
      facts.hidden = false;
    }

    const tools = dialog.querySelector("[data-dialog-tools]");
    tools.replaceChildren();
    (project.stack || []).forEach(item => {
      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = item;
      tools.appendChild(tag);
    });

    const gallery = dialog.querySelector("[data-dialog-gallery]");
    gallery.replaceChildren();
    const galleryItems = project.gallery || [];
    const lightboxItems = galleryItems.filter(item =>
      !item.pdf && !item.download && !/\.(dxf|dwg|ncx|nc)$/i.test(item.src));
    galleryItems.forEach(item => {
      const restrictedSource = /\.(dxf|dwg|ncx|nc)$/i.test(item.src);
      if (restrictedSource || item.download && /\.(dxf|dwg|ncx|nc)$/i.test(item.src)) {
        const notice = document.createElement("p");
        notice.className = "gallery-pdf";
        notice.textContent = language === "es"
          ? "Archivo fuente reservado; no disponible para descarga"
          : "Source file restricted; download unavailable";
        const figure = document.createElement("figure");
        figure.className = "gallery-item";
        figure.appendChild(notice);
        const caption = document.createElement("figcaption");
        caption.textContent = item.caption || "";
        figure.appendChild(caption);
        gallery.appendChild(figure);
        return;
      }

      const figure = document.createElement("figure");
      figure.className = "gallery-item";

      if (item.pdf) {
        const link = document.createElement("a");
        link.href = item.src;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "gallery-pdf";
        link.textContent = language === "es" ? "Abrir plano en PDF ↗" : "Open drawing PDF ↗";
        figure.appendChild(link);
      } else if (item.download) {
        const link = document.createElement("a");
        link.href = item.src;
        link.download = "";
        link.className = "gallery-pdf";
        link.textContent = language === "es"
          ? `Descargar ${item.format || "archivo"} ↓`
          : `Download ${item.format || "file"} ↓`;
        figure.appendChild(link);
      } else {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "gallery-image";
        button.setAttribute("aria-label", item.alt);

        const image = document.createElement("img");
        image.src = item.src;
        image.alt = item.alt;
        image.loading = "lazy";
        button.appendChild(image);
        button.addEventListener("click", () => openLightbox(lightboxItems, lightboxItems.indexOf(item)));
        figure.appendChild(button);
      }

      const caption = document.createElement("figcaption");
      caption.textContent = item.caption || "";
      figure.appendChild(caption);
      gallery.appendChild(figure);
    });

    const link = dialog.querySelector("[data-dialog-link]");
    if (project.url) {
      link.href = project.url;
      link.hidden = false;
    } else {
      link.hidden = true;
    }

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  function openLightbox(items, startIndex) {
    const existing = document.querySelector("[data-lightbox]");
    if (existing) closeLightbox(existing);
    lightboxReturnFocus = document.activeElement;
    let currentIndex = startIndex;

    const lightbox = document.createElement("dialog");
    lightbox.className = "lightbox";
    lightbox.dataset.lightbox = "";

    const close = document.createElement("button");
    close.type = "button";
    close.className = "lightbox-close";
    close.textContent = "×";
    close.setAttribute("aria-label", document.documentElement.lang === "es" ? "Cerrar imagen" : "Close image");

    const previous = document.createElement("button");
    previous.type = "button";
    previous.className = "lightbox-nav lightbox-prev";
    previous.textContent = "‹";
    previous.setAttribute("aria-label", document.documentElement.lang === "es" ? "Imagen anterior" : "Previous image");

    const image = document.createElement("img");
    image.className = "lightbox-image";

    const next = document.createElement("button");
    next.type = "button";
    next.className = "lightbox-nav lightbox-next";
    next.textContent = "›";
    next.setAttribute("aria-label", document.documentElement.lang === "es" ? "Imagen siguiente" : "Next image");

    const caption = document.createElement("p");
    caption.className = "lightbox-caption";

    const counter = document.createElement("span");
    counter.className = "lightbox-counter";

    const renderImage = () => {
      const item = items[currentIndex];
      image.src = item.src;
      image.alt = item.alt;
      lightbox.setAttribute("aria-label", item.alt);
      caption.textContent = item.caption || "";
      counter.textContent = `${currentIndex + 1} / ${items.length}`;
      previous.hidden = items.length < 2;
      next.hidden = items.length < 2;
    };

    const navigate = direction => {
      currentIndex = (currentIndex + direction + items.length) % items.length;
      renderImage();
    };

    close.addEventListener("click", () => closeLightbox(lightbox));
    previous.addEventListener("click", () => navigate(-1));
    next.addEventListener("click", () => navigate(1));
    lightbox.addEventListener("click", event => {
      if (event.target === lightbox) closeLightbox(lightbox);
    });
    lightbox.append(close, previous, image, next, caption, counter);
    document.body.appendChild(lightbox);
    renderImage();
    lightboxNavigation = navigate;
    if (typeof lightbox.showModal === "function") lightbox.showModal();
    else lightbox.setAttribute("open", "");
    close.focus();
  }

  function closeLightbox(lightbox) {
    if (typeof lightbox.close === "function" && lightbox.open) lightbox.close();
    lightbox.remove();
    if (lightboxReturnFocus instanceof HTMLElement) lightboxReturnFocus.focus();
    lightboxReturnFocus = null;
    lightboxNavigation = null;
  }

  const dialog = document.querySelector("[data-project-dialog]");
  const closeDialog = document.querySelector("[data-dialog-close]");
  if (dialog && closeDialog) {
    closeDialog.addEventListener("click", () => {
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    });
    dialog.addEventListener("click", event => {
      if (event.target === dialog) {
        if (typeof dialog.close === "function") dialog.close();
        else dialog.removeAttribute("open");
      }
    });
  }

  document.addEventListener("keydown", event => {
    const lightbox = document.querySelector("[data-lightbox]");
    if (event.key === "Escape" && lightbox) {
      closeLightbox(lightbox);
    } else if (lightbox && lightboxNavigation && event.key === "ArrowLeft") {
      event.preventDefault();
      lightboxNavigation(-1);
    } else if (lightbox && lightboxNavigation && event.key === "ArrowRight") {
      event.preventDefault();
      lightboxNavigation(1);
    }
  });
})();
