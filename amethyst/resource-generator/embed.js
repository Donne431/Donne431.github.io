/**
 * embed.js
 * ------------------------------------------------------------
 * "Живой" способ показать требуемые ресурсы: на странице схематики
 * достаточно добавить контейнер с data-атрибутом, указывающим на
 * .nbt файл, и подключить nbt-parser.js, block-catalog.js,
 * resource-calculator.js и этот файл. Всё остальное произойдёт
 * автоматически при загрузке страницы — обновлять список руками
 * при изменении схематики не нужно.
 *
 * Использование на странице схематики:
 *
 *   <div class="required-resources"
 *        data-schematic-src="../schematics/moya-shema.nbt">
 *     <h3>Требуемые ресурсы</h3>
 *     <p class="resource-loading">Считаю ресурсы…</p>
 *   </div>
 *
 *   <script src="../resource-generator/nbt-parser.js"></script>
 *   <script src="../resource-generator/block-catalog.js"></script>
 *   <script src="../resource-generator/resource-calculator.js"></script>
 *   <script src="../resource-generator/embed.js"></script>
 * ------------------------------------------------------------
 */
(function () {
  "use strict";

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function renderList(container, resources) {
    const list = document.createElement("ul");
    list.className = "resource-list";

    resources.forEach((r) => {
      const li = document.createElement("li");
      li.className = "resource-item";
      li.innerHTML =
        '<span class="resource-name">' + escapeHtml(r.name) + '</span>' +
        '<span class="resource-count">' + r.count + '</span>';
      list.appendChild(li);
    });

    // Убираем плейсхолдер загрузки/ошибки, если был
    const loading = container.querySelector(".resource-loading");
    if (loading) loading.remove();
    const existingList = container.querySelector(".resource-list");
    if (existingList) existingList.remove();

    container.appendChild(list);
  }

  function renderError(container, message) {
    const loading = container.querySelector(".resource-loading");
    const el = loading || document.createElement("p");
    el.className = "resource-error";
    el.textContent = "Не удалось посчитать ресурсы: " + message;
    if (!loading) container.appendChild(el);
  }

  async function processContainer(container) {
    const src = container.getAttribute("data-schematic-src");
    if (!src) return;

    try {
      const response = await fetch(src);
      if (!response.ok) {
        throw new Error("файл не найден (HTTP " + response.status + ")");
      }
      const buffer = await response.arrayBuffer();
      const schematic = await NbtParser.parseSchematicBuffer(buffer);
      const resources = ResourceCalculator.calculateResources(schematic);
      renderList(container, resources);
    } catch (err) {
      console.error("[resource-generator]", src, err);
      renderError(container, err.message);
    }
  }

  function init() {
    const containers = document.querySelectorAll("[data-schematic-src]");
    containers.forEach(processContainer);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
