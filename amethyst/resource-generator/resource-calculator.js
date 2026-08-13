/**
 * resource-calculator.js
 * ------------------------------------------------------------
 * Принимает распарсенную схематику (см. nbt-parser.js) и считает,
 * сколько блоков каждого типа в ней используется.
 * Зависит от block-catalog.js (для русских названий).
 * ------------------------------------------------------------
 */
(function (global) {
  "use strict";

  /**
   * @param {object} schematic - объект из NbtParser.parseSchematicFile
   * @returns {{ id:string, name:string, count:number }[]} отсортировано по убыванию количества
   */
  function calculateResources(schematic) {
    const counts = new Map(); // id -> count

    for (const block of schematic.blocks) {
      const paletteEntry = schematic.palette[block.stateIndex];
      if (!paletteEntry) continue;
      const id = paletteEntry.name;

      if (global.BlockCatalog.isIgnored(id)) continue;

      counts.set(id, (counts.get(id) || 0) + 1);
    }

    const result = Array.from(counts.entries()).map(([id, count]) => ({
      id,
      name: global.BlockCatalog.getDisplayName(id),
      count
    }));

    result.sort((a, b) => b.count - a.count);
    return result;
  }

  /** Итоговая сводка: размер, всего блоков-ресурсов, кол-во типов */
  function summarize(schematic, resources) {
    const totalBlocks = resources.reduce((s, r) => s + r.count, 0);
    return {
      size: schematic.size,
      totalBlocks,
      uniqueTypes: resources.length
    };
  }

  global.ResourceCalculator = { calculateResources, summarize };
})(typeof window !== "undefined" ? window : globalThis);
