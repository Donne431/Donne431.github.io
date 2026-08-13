/**
 * block-catalog.js
 * ------------------------------------------------------------
 * Словарь "id блока -> русское название" + функция запасного
 * форматирования для блоков, которых нет в словаре.
 *
 * Это отдельный, дополняемый файл: если попадается новый блок
 * Create/аддона, достаточно добавить строку в NAMES ниже —
 * остальной генератор трогать не нужно.
 * ------------------------------------------------------------
 */
(function (global) {
  "use strict";

  // Блоки, которые не считаем "ресурсом" (пустота/технические)
  const IGNORE = new Set([
    "minecraft:air",
    "minecraft:cave_air",
    "minecraft:void_air",
    "minecraft:structure_void",
    "minecraft:barrier"
  ]);

  // Основные ванильные + Create-блоки. Дополняйте по мере надобности.
  const NAMES = {
    // --- Vanilla (Minecraft) ---
    "minecraft:stone": "Камень",
    "minecraft:cobblestone": "Булыжник",
    "minecraft:andesite": "Андезит",
    "minecraft:diorite": "Диорит",
    "minecraft:granite": "Гранит",
    "minecraft:dirt": "Земля",
    "minecraft:grass_block": "Дёрн",
    "minecraft:sand": "Песок",
    "minecraft:gravel": "Гравий",
    "minecraft:oak_log": "Дубовое бревно",
    "minecraft:oak_planks": "Дубовые доски",
    "minecraft:glass": "Стекло",
    "minecraft:iron_block": "Блок железа",
    "minecraft:iron_ingot": "Железный слиток",
    "minecraft:gold_block": "Блок золота",
    "minecraft:redstone_block": "Блок редстоуна",
    "minecraft:lever": "Рычаг",
    "minecraft:torch": "Факел",
    "minecraft:chest": "Сундук",
    "minecraft:furnace": "Печь",
    "minecraft:crafting_table": "Верстак",
    "minecraft:water": "Вода",
    "minecraft:lava": "Лава",
    "minecraft:copper_block": "Блок меди",
    "minecraft:copper_ingot": "Медный слиток",
    "minecraft:raw_copper_block": "Блок необработанной меди",

    // --- Create ---
    "create:cogwheel": "Шестерня",
    "create:large_cogwheel": "Большая шестерня",
    "create:shaft": "Вал",
    "create:clutch": "Сцепление",
    "create:water_wheel": "Водяное колесо",
    "create:large_water_wheel": "Большое водяное колесо",
    "create:sail": "Парус",
    "create:crushing_wheel": "Дробильное колесо",
    "create:chute": "Жёлоб",
    "create:smart_chute": "Умный жёлоб",
    "create:speedometer": "Спидометр",
    "create:stressometer": "Стрессометр",
    "create:track": "Рельс (Create)",
    "create:brass_block": "Блок латуни",
    "create:brass_ingot": "Латунный слиток",
    "create:brass_sheet": "Латунный лист",
    "create:copper_sheet": "Медный лист",
    "create:iron_sheet": "Железный лист",
    "create:industrial_iron_block": "Индустриальный блок железа",
    "create:polished_rose_quartz": "Полированный розовый кварц",
    "create:experience_block": "Блок опыта",
    "create:piston": "Механический поршень (Create)",
    "create:piston_extension_pole": "Удлинитель поршня",
    "create:sticky_mechanical_piston": "Липкий механический поршень",
    "create:rope_pulley": "Верёвочная лебёдка",
  };

  // Красивое форматирование для блоков без явного перевода:
  // берём часть после ":", убираем "_", делаем первую букву заглавной,
  // добавляем пометку с исходным id для однозначности.
  function fallbackName(id) {
    const short = id.includes(":") ? id.split(":")[1] : id;
    const pretty = short
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    return pretty + " (нет перевода)";
  }

  function getDisplayName(id) {
    return NAMES[id] || fallbackName(id);
  }

  function isIgnored(id) {
    return IGNORE.has(id);
  }

  global.BlockCatalog = { NAMES, IGNORE, getDisplayName, isIgnored };
})(typeof window !== "undefined" ? window : globalThis);
