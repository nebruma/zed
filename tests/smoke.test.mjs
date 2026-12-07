import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { flavorList, theme, version } from "@nebruma/palette";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const hexRe = /^#[0-9a-f]{6}([0-9a-f]{2})?$/i;

test("extension.toml has required metadata", () => {
  const toml = readFileSync(join(root, "extension.toml"), "utf8");
  assert.doesNotMatch(toml, /\b(undefined|null|NaN)\b/);
  assert.match(toml, new RegExp(`id = "${theme.id}"`));
  assert.match(toml, new RegExp(`name = "${theme.name}"`));
  assert.match(toml, new RegExp(`version = "${version}"`));
  assert.match(toml, /schema_version = 1/);
});

test("themes/nebruma.json conforms to Zed theme family v0.2.0 and Nebruma style defaults", () => {
  const raw = readFileSync(join(root, "themes", `${theme.id}.json`), "utf8");
  assert.doesNotMatch(raw, /\b(undefined|null|NaN)\b/);

  const family = JSON.parse(raw);
  assert.equal(family.$schema, "https://zed.dev/schema/themes/v0.2.0.json");
  assert.equal(family.name, theme.name);
  assert.equal(family.themes.length, flavorList.length);

  for (const f of flavorList) {
    const entry = family.themes.find((t) => t.name === `${theme.name} ${f.name}`);
    assert.ok(entry, `missing ${theme.name} ${f.name}`);
    assert.equal(entry.appearance, f.appearance);

    const st = entry.style;
    for (const [k, v] of Object.entries(st)) {
      if (k === "players" || k === "syntax") continue;
      assert.equal(typeof v, "string", `style.${k} must be a string`);
      assert.match(v, hexRe, `style.${k} invalid hex: ${v}`);
    }

    const ansiKeys = [
      "black", "red", "green", "yellow", "blue", "magenta", "cyan", "white",
      "bright_black", "bright_red", "bright_green", "bright_yellow",
      "bright_blue", "bright_magenta", "bright_cyan", "bright_white",
    ];
    ansiKeys.forEach((name, i) => {
      assert.equal(st[`terminal.ansi.${name}`], f.ansi[i], `terminal.ansi.${name} mismatch`);
    });

    assert.equal(st.players.length, 8);
    const cursors = new Set(st.players.map((p) => p.cursor));
    assert.equal(cursors.size, 8, "all 8 players must have distinct cursor accents");
    for (const p of st.players) {
      assert.match(p.cursor, hexRe);
      assert.match(p.background, hexRe);
      assert.match(p.selection, hexRe);
    }

    for (const [k, v] of Object.entries(st.syntax)) {
      assert.match(v.color, hexRe, `syntax.${k} invalid hex: ${v.color}`);
    }

    // Nebruma style defaults
    assert.equal(st.syntax.comment.font_style, "italic");
    assert.equal(st.syntax.keyword.font_style, "italic");
    assert.equal(st.syntax["keyword.control"].font_style, undefined);
    assert.equal(st.syntax["variable.parameter"].font_style, "italic");
    assert.equal(st.syntax.function.font_weight, undefined);
  }
});
