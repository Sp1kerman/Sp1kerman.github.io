(() => {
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

    fetch(projectFile)
      .then(response => {
        if (!response.ok) throw new Error(`Could not load ${projectFile}`);
        return response.json();
      })
      .then(projects => {
        projectGrid.replaceChildren(...projects.map((project, index) => {
          const card = document.createElement("article");
          card.className = "project-card";

          const visual = document.createElement("div");
          visual.className = "project-visual";
          const firstImage = project.gallery && project.gallery.find(item => !item.pdf);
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
          top.innerHTML = `<span class="project-id">${project.id}</span><span class="status">${project.category}</span>`;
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
          details.textContent = language === "es" ? "Ver caso completo ↗" : "View case study ↗";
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

    dialog.querySelector("[data-dialog-category]").textContent = project.category;
    dialog.querySelector("[data-dialog-title]").textContent = project.title;
    dialog.querySelector("[data-dialog-description]").textContent = project.description;
    dialog.querySelector("[data-dialog-context]").textContent = project.context || "";
    dialog.querySelector("[data-dialog-problem]").textContent = project.problem || "";
    dialog.querySelector("[data-dialog-participation]").textContent = project.participation || "";
    dialog.querySelector("[data-dialog-result]").textContent = project.result || "";
    dialog.querySelector("[data-dialog-status]").textContent = project.status || "";
    dialog.querySelector("[data-dialog-limitations]").textContent = project.limitations || "";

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
    (project.gallery || []).forEach(item => {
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
        button.addEventListener("click", () => openLightbox(item));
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

    if (typeof dialog.showModal === "function") dialog.showModal();
  }

  function openLightbox(item) {
    const existing = document.querySelector("[data-lightbox]");
    if (existing) existing.remove();

    const lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.dataset.lightbox = "";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", item.alt);

    const close = document.createElement("button");
    close.type = "button";
    close.className = "lightbox-close";
    close.textContent = "×";
    close.setAttribute("aria-label", document.documentElement.lang === "es" ? "Cerrar imagen" : "Close image");

    const image = document.createElement("img");
    image.src = item.src;
    image.alt = item.alt;

    close.addEventListener("click", () => lightbox.remove());
    lightbox.addEventListener("click", event => {
      if (event.target === lightbox) lightbox.remove();
    });
    lightbox.append(close, image);
    document.body.appendChild(lightbox);
    close.focus();
  }

  const dialog = document.querySelector("[data-project-dialog]");
  const closeDialog = document.querySelector("[data-dialog-close]");
  if (dialog && closeDialog) {
    closeDialog.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
  }

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      const lightbox = document.querySelector("[data-lightbox]");
      if (lightbox) lightbox.remove();
    }
  });
})();
