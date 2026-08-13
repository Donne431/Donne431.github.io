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
    // --- ваниль: камень/земля ---
    "minecraft:stone": "Камень",
    "minecraft:cobblestone": "Булыжник",
    "minecraft:andesite": "Андезит",
    "minecraft:diorite": "Диорит",
    "minecraft:granite": "Гранит",
    "minecraft:dirt": "Земля",
    "minecraft:grass_block": "Блок травы",
    "minecraft:sand": "Песок",
    "minecraft:gravel": "Гравий",
    "minecraft:oak_log": "Дубовое бревно",
    "minecraft:oak_planks": "Дубовые доски",
    "minecraft:oak_slab": "Дубовая ступень",
    "minecraft:oak_stairs": "Дубовая лестница",
    "minecraft:oak_fence": "Дубовый забор",
    "minecraft:glass": "Стекло",
    "minecraft:glass_pane": "Стеклянная панель",
    "minecraft:iron_block": "Блок железа",
    "minecraft:iron_ingot": "Железный слиток",
    "minecraft:gold_block": "Блок золота",
    "minecraft:redstone_block": "Блок редстоуна",
    "minecraft:redstone_wire": "Редстоуновая пыль",
    "minecraft:lever": "Рычаг",
    "minecraft:torch": "Факел",
    "minecraft:chest": "Сундук",
    "minecraft:furnace": "Печь",
    "minecraft:crafting_table": "Верстак",
    "minecraft:ladder": "Лестница (лазающая)",
    "minecraft:scaffolding": "Леса",
    "minecraft:water": "Вода",
    "minecraft:lava": "Лава",
    "minecraft:copper_block": "Блок меди",
    "minecraft:copper_ingot": "Медный слиток",
    "minecraft:raw_copper_block": "Блок необработанной меди",
    "minecraft:andesite_stairs": "Андезитовая лестница",
    "minecraft:polished_andesite": "Полированный андезит",
    "minecraft:brick_wall": "Кирпичная стена",
    "minecraft:bricks": "Кирпичи",

    // --- Create: основные механизмы ---
    "create:cogwheel": "Шестерня",
    "create:large_cogwheel": "Большая шестерня",
    "create:shaft": "Вал",
    "create:gearbox": "Коробка передач",
    "create:gearshift": "Переключатель передач",
    "create:clutch": "Сцепление",
    "create:encased_shaft": "Вал в кожухе",
    "create:water_wheel": "Водяное колесо",
    "create:large_water_wheel": "Большое водяное колесо",
    "create:windmill_bearing": "Ветряная опора",
    "create:mechanical_bearing": "Механическая опора",
    "create:sail_frame": "Каркас паруса",
    "create:sail": "Парус",
    "create:hand_crank": "Ручная рукоятка",
    "create:water_wheel_structure": "Структура водяного колеса",
    "create:copper_valve_handle": "Медный клапан-рукоятка",
    "create:brass_valve_handle": "Латунный клапан-рукоятка",
    "create:rotation_speed_controller": "Контроллер скорости вращения",

    // --- Create: механическая тяга и обработка ---
    "create:mechanical_press": "Механический пресс",
    "create:mechanical_mixer": "Механический смеситель",
    "create:mechanical_saw": "Механическая пила",
    "create:mechanical_drill": "Механический бур",
    "create:mechanical_plough": "Механический плуг",
    "create:mechanical_pump": "Механический насос",
    "create:mechanical_crafter": "Механический крафтер",
    "create:crushing_wheel": "Дробильное колесо",
    "create:crushing_wheel_controller": "Контроллер дробильного колеса",
    "create:millstone": "Мельничный жёрнов",
    "create:basin": "Чаша (таз)",
    "create:depot": "Площадка (депо)",
    "create:weighted_ejector": "Взвешенный выбрасыватель",
    "create:chute": "Жёлоб",
    "create:smart_chute": "Умный жёлоб",
    "create:funnel": "Воронка",
    "create:belt": "Конвейерная лента",
    "create:andesite_belt_fastener": "Крепление ленты (андезит)",
    "create:andesite_bracket": "Андезитовый кронштейн",
    "create:brass_bracket": "Латунный кронштейн",
    "create:copper_bracket": "Медный кронштейн",
    "create:fluid_pipe": "Труба для жидкости",
    "create:fluid_valve": "Клапан для жидкости",
    "create:fluid_tank": "Резервуар для жидкости",
    "create:item_vault": "Хранилище предметов",
    "create:creative_crate": "Творческий ящик",
    "create:blaze_burner": "Пламегон",
    "create:steam_engine": "Паровой двигатель",
    "create:steam_whistle": "Паровой свисток",
    "create:whistle": "Свисток",
    "create:speedometer": "Спидометр",
    "create:stressometer": "Стрессометр (нагрузкомер)",
    "create:display_board": "Информационная доска",
    "create:display_link": "Дисплей-линк",
    "create:redstone_link": "Редстоун-линк",
    "create:nixie_tube": "Никси-лампа",
    "create:track": "Рельс (Create)",
    "create:track_signal": "Сигнал пути",
    "create:track_station": "Станция пути",
    "create:controller_rail": "Управляющий рельс",

    // --- Create: латунь/строительные блоки ---
    "create:brass_block": "Блок латуни",
    "create:brass_ingot": "Латунный слиток",
    "create:brass_sheet": "Латунный лист",
    "create:copper_sheet": "Медный лист",
    "create:iron_sheet": "Железный лист",
    "create:andesite_casing": "Андезитовый кожух",
    "create:brass_casing": "Латунный кожух",
    "create:copper_casing": "Медный кожух",
    "create:railway_casing": "Рельсовый кожух",
    "create:industrial_iron_block": "Индустриальный блок железа",
    "create:polished_rose_quartz": "Полированный розовый кварц",
    "create:rose_quartz_block": "Блок розового кварца",
    "create:rose_quartz_lamp": "Лампа из розового кварца",
    "create:zinc_block": "Блок цинка",
    "create:zinc_ingot": "Цинковый слиток",
    "create:experience_block": "Блок опыта",
    "create:refined_radiance_casing": "Кожух рафинированного сияния",
    "create:shadow_steel_casing": "Кожух теневой стали",

    // --- Create: сборка/обвес ---
    "create:contraption_controls": "Управление механизмом (контрапшн)",
    "create:piston": "Механический поршень (Create)",
    "create:piston_extension_pole": "Удлинитель поршня",
    "create:sticky_mechanical_piston": "Липкий механический поршень",
    "create:elevator_pulley": "Лебёдка лифта",
    "create:rope_pulley": "Верёвочная лебёдка",
    "create:gantry_shaft": "Портальный вал",
    "create:gantry_carriage": "Портальная каретка"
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
