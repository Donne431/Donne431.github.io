/**
 * nbt-parser.js
 * ------------------------------------------------------------
 * Самостоятельный, независимый от других файлов сайта модуль.
 * Разжимает .nbt файл (gzip) и разбирает бинарный формат NBT,
 * который используют схематики Create (тот же формат, что и
 * ванильные structure block'и Minecraft).
 *
 * Публичный API:
 *   NbtParser.parseSchematicFile(file)       -> Promise<Schematic>
 *   NbtParser.parseSchematicBuffer(buffer)   -> Promise<Schematic>
 *
 * Schematic = {
 *   size: [x, y, z],
 *   palette: [{ name: "minecraft:stone", properties: {...} }, ...],
 *   blocks: [{ stateIndex: number, pos: [x,y,z] }, ...],
 *   dataVersion: number | null
 * }
 * ------------------------------------------------------------
 */
(function (global) {
  "use strict";

  // ---- Типы NBT-тегов -------------------------------------------------
  const TAG = {
    End: 0, Byte: 1, Short: 2, Int: 3, Long: 4, Float: 5, Double: 6,
    ByteArray: 7, String: 8, List: 9, Compound: 10, IntArray: 11, LongArray: 12
  };

  // ---- Разжатие gzip через встроенный API браузера ---------------------
  async function gunzip(arrayBuffer) {
    if (typeof DecompressionStream === "undefined") {
      throw new Error(
        "Этот браузер не поддерживает DecompressionStream. " +
        "Обновите браузер (Chrome/Edge/Firefox свежих версий)."
      );
    }
    const ds = new DecompressionStream("gzip");
    const stream = new Blob([arrayBuffer]).stream().pipeThrough(ds);
    const buf = await new Response(stream).arrayBuffer();
    return buf;
  }

  // ---- Читалка бинарных данных (big-endian, как того требует NBT) ------
  class Reader {
    constructor(buffer) {
      this.view = new DataView(buffer);
      this.offset = 0;
    }
    byte() { const v = this.view.getInt8(this.offset); this.offset += 1; return v; }
    ubyte() { const v = this.view.getUint8(this.offset); this.offset += 1; return v; }
    short() { const v = this.view.getInt16(this.offset); this.offset += 2; return v; }
    int() { const v = this.view.getInt32(this.offset); this.offset += 4; return v; }
    long() { const v = this.view.getBigInt64(this.offset); this.offset += 8; return v; }
    float() { const v = this.view.getFloat32(this.offset); this.offset += 4; return v; }
    double() { const v = this.view.getFloat64(this.offset); this.offset += 8; return v; }
    bytes(n) {
      const v = new Uint8Array(this.view.buffer, this.offset, n);
      this.offset += n;
      return v;
    }
    string() {
      const len = this.view.getUint16(this.offset); this.offset += 2;
      const bytes = this.bytes(len);
      return new TextDecoder("utf-8").decode(bytes);
    }
  }

  // ---- Разбор payload'а по типу тега ------------------------------------
  function readPayload(r, type) {
    switch (type) {
      case TAG.Byte: return r.byte();
      case TAG.Short: return r.short();
      case TAG.Int: return r.int();
      case TAG.Long: return r.long();
      case TAG.Float: return r.float();
      case TAG.Double: return r.double();
      case TAG.ByteArray: {
        const len = r.int();
        const arr = new Int8Array(len);
        for (let i = 0; i < len; i++) arr[i] = r.byte();
        return arr;
      }
      case TAG.String: return r.string();
      case TAG.List: {
        const itemType = r.ubyte();
        const len = r.int();
        const out = [];
        for (let i = 0; i < len; i++) out.push(readPayload(r, itemType));
        return out;
      }
      case TAG.Compound: {
        const out = {};
        while (true) {
          const type = r.ubyte();
          if (type === TAG.End) break;
          const name = r.string();
          out[name] = readPayload(r, type);
        }
        return out;
      }
      case TAG.IntArray: {
        const len = r.int();
        const arr = new Int32Array(len);
        for (let i = 0; i < len; i++) arr[i] = r.int();
        return arr;
      }
      case TAG.LongArray: {
        const len = r.int();
        const arr = [];
        for (let i = 0; i < len; i++) arr.push(r.long());
        return arr;
      }
      default:
        throw new Error("Неизвестный тип NBT-тега: " + type);
    }
  }

  function parseNbtBuffer(arrayBuffer) {
    const r = new Reader(arrayBuffer);
    const rootType = r.ubyte();
    if (rootType !== TAG.Compound) {
      throw new Error("Файл повреждён: корневой тег не Compound");
    }
    r.string(); // имя корневого тега (обычно пустое)
    return readPayload(r, TAG.Compound);
  }

  // ---- Преобразование сырого NBT в удобную структуру схематики --------
  function toSchematic(root) {
    const size = root.size ? Array.from(root.size) : [0, 0, 0];

    const palette = (root.palette || []).map((entry) => ({
      name: entry.Name || "minecraft:air",
      properties: entry.Properties || {}
    }));

    const blocks = (root.blocks || []).map((b) => ({
      stateIndex: b.state,
      pos: Array.from(b.pos || [0, 0, 0])
    }));

    return {
      size,
      palette,
      blocks,
      dataVersion: typeof root.DataVersion === "number" ? root.DataVersion : null
    };
  }

  async function parseSchematicBuffer(arrayBuffer) {
    const raw = await gunzip(arrayBuffer);
    const root = parseNbtBuffer(raw);
    return toSchematic(root);
  }

  async function parseSchematicFile(file) {
    const buf = await file.arrayBuffer();
    return parseSchematicBuffer(buf);
  }

  global.NbtParser = { parseSchematicFile, parseSchematicBuffer };
})(typeof window !== "undefined" ? window : globalThis);
