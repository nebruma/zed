// Generates Zed extension.toml and themes/<id>.json (schema v0.2.0) from @nebruma/palette.
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { theme, flavorList, version, mix } from "@nebruma/palette";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Append an 8-bit alpha channel to #rrggbb. */
const alpha = (hex, a) => hex + Math.round(Math.min(1, Math.max(0, a)) * 255).toString(16).padStart(2, "0");

function buildExtensionToml() {
  return `id = "${theme.id}"
name = "${theme.name}"
version = "${version}"
schema_version = 1
authors = ["${theme.author}"]
description = "${theme.description}"
repository = "https://github.com/${theme.org}/zed"
`;
}

function buildStyle(f) {
  const c = f.colors;
  const x = f.syntax;
  const u = f.ui;
  const s = f.state;
  const a = f.ansi;
  const accent = u.accent;
  const transparent = alpha(c.base, 0);
  const tint = (hex, ratio) => mix(c.base, hex, ratio);
  const dim = (hex) => mix(hex, c.base, 0.25);

  const playerAccents = [c.nebula, c.comet, c.nova, c.mint, c.pink, c.ion, c.flare, c.lavender];
  const players = playerAccents.map((color) => ({
    cursor: color,
    background: color,
    selection: alpha(color, 0.24),
  }));

  const syn = (color, opts = {}) => {
    const entry = { color };
    if (opts.italic) entry.font_style = "italic";
    if (opts.bold) entry.font_weight = 700;
    return entry;
  };

  return {
    // Borders & surfaces
    border: u.border,
    "border.variant": c.surface1,
    "border.focused": accent,
    "border.selected": accent,
    "border.transparent": transparent,
    "border.disabled": c.surface1,
    "elevated_surface.background": c.surface0,
    "surface.background": c.mantle,
    background: c.crust,

    // Interactive elements
    "element.background": c.surface0,
    "element.hover": c.surface1,
    "element.active": c.surface2,
    "element.selected": c.sel,
    "element.disabled": c.surface0,
    "drop_target.background": alpha(accent, 0.2),
    "ghost_element.background": transparent,
    "ghost_element.hover": c.surface0,
    "ghost_element.active": c.surface1,
    "ghost_element.selected": c.sel,
    "ghost_element.disabled": transparent,

    // Typography & icons
    text: c.text,
    "text.muted": c.subtext,
    "text.placeholder": c.overlay1,
    "text.disabled": c.overlay0,
    "text.accent": accent,
    icon: c.text,
    "icon.muted": c.subtext,
    "icon.disabled": c.overlay0,
    "icon.placeholder": c.overlay1,
    "icon.accent": accent,

    // Chrome: bars, tabs, panels, panes, scrollbars
    "status_bar.background": c.crust,
    "title_bar.background": c.crust,
    "title_bar.inactive_background": c.crust,
    "toolbar.background": c.base,
    "tab_bar.background": c.mantle,
    "tab.inactive_background": c.mantle,
    "tab.active_background": c.base,
    "search.match_background": alpha(u.search, 0.32),
    "panel.background": c.mantle,
    "panel.focused_border": accent,
    "panel.indent_guide": u.indent,
    "panel.indent_guide_active": c.overlay0,
    "panel.indent_guide_hover": c.overlay1,
    "pane.focused_border": accent,
    "pane_group.border": c.surface1,
    "scrollbar.thumb.background": alpha(c.overlay0, 0.4),
    "scrollbar.thumb.hover_background": alpha(c.overlay1, 0.65),
    "scrollbar.thumb.border": transparent,
    "scrollbar.track.background": transparent,
    "scrollbar.track.border": c.surface0,

    // Editor
    "editor.foreground": c.text,
    "editor.background": c.base,
    "editor.gutter.background": c.base,
    "editor.subheader.background": c.mantle,
    "editor.active_line.background": u.cursorline,
    "editor.highlighted_line.background": c.surface1,
    "editor.line_number": u.line_nr,
    "editor.active_line_number": u.line_nr_active,
    "editor.hover_line_number": c.subtext,
    "editor.invisible": c.surface2,
    "editor.wrap_guide": c.surface1,
    "editor.active_wrap_guide": c.surface2,
    "editor.document_highlight.read_background": alpha(c.lavender, 0.18),
    "editor.document_highlight.write_background": alpha(c.nebula, 0.24),
    "editor.document_highlight.bracket_background": alpha(c.comet, 0.18),
    "editor.indent_guide": u.indent,
    "editor.indent_guide_active": c.overlay0,
    "link_text.hover": c.comet,

    // Terminal & ANSI 0-15
    "terminal.background": c.base,
    "terminal.foreground": c.text,
    "terminal.bright_foreground": c.bright,
    "terminal.dim_foreground": c.subtext,
    "terminal.ansi.black": a[0],
    "terminal.ansi.red": a[1],
    "terminal.ansi.green": a[2],
    "terminal.ansi.yellow": a[3],
    "terminal.ansi.blue": a[4],
    "terminal.ansi.magenta": a[5],
    "terminal.ansi.cyan": a[6],
    "terminal.ansi.white": a[7],
    "terminal.ansi.bright_black": a[8],
    "terminal.ansi.bright_red": a[9],
    "terminal.ansi.bright_green": a[10],
    "terminal.ansi.bright_yellow": a[11],
    "terminal.ansi.bright_blue": a[12],
    "terminal.ansi.bright_magenta": a[13],
    "terminal.ansi.bright_cyan": a[14],
    "terminal.ansi.bright_white": a[15],
    "terminal.ansi.dim_black": dim(a[0]),
    "terminal.ansi.dim_red": dim(a[1]),
    "terminal.ansi.dim_green": dim(a[2]),
    "terminal.ansi.dim_yellow": dim(a[3]),
    "terminal.ansi.dim_blue": dim(a[4]),
    "terminal.ansi.dim_magenta": dim(a[5]),
    "terminal.ansi.dim_cyan": dim(a[6]),
    "terminal.ansi.dim_white": dim(a[7]),

    // Semantic statuses & VCS
    conflict: c.flare,
    "conflict.background": tint(c.flare, 0.16),
    "conflict.border": c.flare,
    created: s.added,
    "created.background": tint(s.added, 0.14),
    "created.border": s.added,
    deleted: s.removed,
    "deleted.background": tint(s.removed, 0.15),
    "deleted.border": s.removed,
    error: s.error,
    "error.background": tint(s.error, 0.16),
    "error.border": s.error,
    hidden: c.overlay1,
    "hidden.background": c.surface0,
    "hidden.border": c.surface1,
    hint: s.hint,
    "hint.background": tint(s.hint, 0.14),
    "hint.border": s.hint,
    ignored: s.ignored,
    "ignored.background": c.surface0,
    "ignored.border": c.surface1,
    info: s.info,
    "info.background": tint(s.info, 0.14),
    "info.border": s.info,
    modified: s.changed,
    "modified.background": tint(s.changed, 0.14),
    "modified.border": s.changed,
    predictive: c.overlay1,
    "predictive.background": c.surface0,
    "predictive.border": c.surface1,
    renamed: c.sky,
    "renamed.background": tint(c.sky, 0.14),
    "renamed.border": c.sky,
    success: s.ok,
    "success.background": tint(s.ok, 0.14),
    "success.border": s.ok,
    unreachable: c.overlay1,
    "unreachable.background": c.surface0,
    "unreachable.border": c.surface1,
    warning: s.warn,
    "warning.background": tint(s.warn, 0.15),
    "warning.border": s.warn,
    "version_control.added": s.added,
    "version_control.modified": s.changed,
    "version_control.deleted": s.removed,
    "version_control.conflict_marker.ours": alpha(c.mint, 0.2),
    "version_control.conflict_marker.theirs": alpha(c.ion, 0.2),

    // Multiplayer cursors & selections
    players,

    // Syntax highlighting (comments, declaration keywords, parameters italic; functions upright/not bold)
    syntax: {
      attribute: syn(x.meta),
      boolean: syn(x.number),
      comment: syn(x.comment, { italic: true }),
      "comment.doc": syn(x.comment, { italic: true }),
      constant: syn(x.constant),
      constructor: syn(x.type),
      embedded: syn(x.escape),
      emphasis: syn(c.text, { italic: true }),
      "emphasis.strong": syn(c.bright, { bold: true }),
      enum: syn(x.type),
      function: syn(x.function),
      "function.builtin": syn(x.builtin),
      "function.method": syn(x.function),
      hint: syn(s.hint),
      keyword: syn(x.keyword, { italic: true }),
      "keyword.control": syn(x.control),
      "keyword.flow": syn(x.flow),
      "keyword.exception": syn(x.exception),
      label: syn(x.control),
      link_text: syn(c.lavender),
      link_uri: syn(x.link),
      number: syn(x.number),
      operator: syn(x.operator),
      predictive: syn(c.overlay1),
      preproc: syn(x.meta),
      primary: syn(c.text),
      property: syn(x.property),
      punctuation: syn(x.punct),
      "punctuation.bracket": syn(x.punct),
      "punctuation.delimiter": syn(x.punct),
      "punctuation.list_marker": syn(x.flow),
      "punctuation.special": syn(x.escape),
      string: syn(x.string),
      "string.escape": syn(x.escape),
      "string.regex": syn(x.escape),
      "string.special": syn(x.meta),
      "string.special.symbol": syn(x.constant),
      tag: syn(x.tag),
      "text.literal": syn(c.flare),
      title: syn(x.heading, { bold: true }),
      type: syn(x.type),
      variable: syn(x.variable),
      "variable.parameter": syn(x.param, { italic: true }),
      "variable.special": syn(x.builtin, { italic: true }),
      variant: syn(x.constant),
    },
  };
}

const themeFamily = {
  $schema: "https://zed.dev/schema/themes/v0.2.0.json",
  name: theme.name,
  author: theme.author,
  themes: flavorList.map((f) => ({
    name: `${theme.name} ${f.name}`,
    appearance: f.appearance,
    style: buildStyle(f),
  })),
};

mkdirSync(join(root, "themes"), { recursive: true });
writeFileSync(join(root, "extension.toml"), buildExtensionToml());
writeFileSync(join(root, "themes", `${theme.id}.json`), JSON.stringify(themeFamily, null, 2) + "\n");
console.log(
  `zed: wrote extension.toml + themes/${theme.id}.json (${flavorList.length} flavours, palette v${version})`,
);
