(() => {
  const terms = document.querySelectorAll(".term-trigger");

  if (!terms.length) {
    return;
  }

  const tooltip = document.createElement("div");
  tooltip.className = "term-tooltip";
  tooltip.id = "term-tooltip";
  tooltip.role = "tooltip";
  tooltip.hidden = true;
  document.body.appendChild(tooltip);

  let activeTerm = null;
  let pinnedTerm = null;

  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

  const positionTooltip = (term) => {
    const gap = 10;
    const margin = 12;
    const termRect = term.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    const maxLeft = window.innerWidth - tooltipRect.width - margin;
    const left = clamp(
      termRect.left + termRect.width / 2 - tooltipRect.width / 2,
      margin,
      Math.max(margin, maxLeft)
    );
    let top = termRect.bottom + gap;

    if (top + tooltipRect.height > window.innerHeight - margin) {
      top = termRect.top - tooltipRect.height - gap;
    }

    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${Math.max(margin, top)}px`;
  };

  const showTooltip = (term) => {
    if (activeTerm && activeTerm !== term) {
      activeTerm.setAttribute("aria-expanded", "false");
    }

    activeTerm = term;
    tooltip.textContent = term.dataset.definition;
    tooltip.hidden = false;
    term.setAttribute("aria-expanded", "true");
    positionTooltip(term);
  };

  const hideTooltip = () => {
    if (activeTerm) {
      activeTerm.setAttribute("aria-expanded", "false");
    }

    activeTerm = null;
    pinnedTerm = null;
    tooltip.hidden = true;
  };

  terms.forEach((term) => {
    term.setAttribute("aria-describedby", tooltip.id);
    term.setAttribute("aria-expanded", "false");

    term.addEventListener("mouseenter", () => showTooltip(term));
    term.addEventListener("focus", () => showTooltip(term));
    term.addEventListener("mouseleave", () => {
      if (pinnedTerm !== term) {
        hideTooltip();
      }
    });
    term.addEventListener("blur", () => {
      if (pinnedTerm !== term) {
        hideTooltip();
      }
    });
    term.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();

      if (pinnedTerm === term && !tooltip.hidden) {
        hideTooltip();
        return;
      }

      pinnedTerm = term;
      showTooltip(term);
    });
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".term-trigger")) {
      hideTooltip();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      hideTooltip();
    }
  });

  window.addEventListener("resize", () => {
    if (activeTerm && !tooltip.hidden) {
      positionTooltip(activeTerm);
    }
  });

  window.addEventListener(
    "scroll",
    () => {
      if (activeTerm && !tooltip.hidden) {
        positionTooltip(activeTerm);
      }
    },
    { passive: true }
  );
})();
