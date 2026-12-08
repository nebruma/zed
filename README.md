<p align="center">
  <img src="https://raw.githubusercontent.com/nebruma/.github/main/assets/logo.svg" width="96" alt="Nebruma logo" />
</p>

# Nebruma for Zed

A dark, vibrant space colour scheme for [Zed](https://zed.dev), generated from [`@nebruma/palette`](https://github.com/nebruma/palette). Covers the full editor UI, syntax highlighting, 16 terminal ANSI colours and 8 multiplayer cursor accents.

| Flavour | Appearance | Theme family |
| --- | --- | --- |
| **Nebruma Dark** | dark | [`themes/nebruma.json`](themes/nebruma.json) |
| **Nebruma Light** | light | [`themes/nebruma.json`](themes/nebruma.json) |

## Install

### From Zed Extensions

Open **Extensions** (`Cmd+Shift+X`), search for **Nebruma**, click **Install**, then switch theme with **Theme Selector: Toggle** (`Cmd+K Cmd+T`).

### Manual install

Clone this repository and copy `themes/nebruma.json` into Zed's user themes folder:

```sh
git clone https://github.com/nebruma/zed nebruma-zed
mkdir -p ~/.config/zed/themes
cp nebruma-zed/themes/nebruma.json ~/.config/zed/themes/nebruma.json
```

Then configure `~/.config/zed/settings.json`:

```json
{
  "theme": {
    "mode": "system",
    "dark": "Nebruma Dark",
    "light": "Nebruma Light"
  }
}
```

## Develop

```sh
npm install
npm run build   # regenerate extension.toml and themes/nebruma.json
npm test        # validate schema fields, colours, ANSI palette and style defaults
```

## Licence

MIT
