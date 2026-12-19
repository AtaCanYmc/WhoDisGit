[← Back to Documentation Index](../../README.md) · [Design System](../DESIGN_SYSTEM.md)

# Documentation Diagrams

Editable HTML sources for the diagrams that appear in the top-level documentation. The exported SVG files are in [`assets/diagrams`](../../../assets/diagrams).

| Source (light) | Source (dark) | Exported SVG | Used in |
| :--- | :--- | :--- | :--- |
| [architecture-light.html](architecture-light.html) | [architecture-dark.html](architecture-dark.html) | `architecture-light.svg`, `architecture-dark.svg` | [README](../../../README.md) |
| [layers-light.html](layers-light.html) | [layers-dark.html](layers-dark.html) | `layers-light.svg`, `layers-dark.svg` | [Architecture](../../ARCHITECTURE.md) |
| [deployment-light.html](deployment-light.html) | [deployment-dark.html](deployment-dark.html) | `deployment-light.svg`, `deployment-dark.svg` | [Deployment](../../DEPLOYMENT.md) |

## Changing a diagram

Edit both theme files of the pair. They share geometry and differ only in palette values, so a coordinate change belongs in both. The style guide is the `whodisgit` profile of the diagram-design skill, derived from the tokens in [`src/index.css`](../../../src/index.css) and [Design System](../DESIGN_SYSTEM.md). It binds to this repository through the `.diagram-design` marker at the root.

From the diagram-design skill directory, check and export each edited file:

```bash
python3 scripts/self_check.py <html-file>
python3 scripts/verify_geometry.py <html-file>
python3 scripts/export_svg.py <html-file> /path/to/WhoDisGit/assets/diagrams/<name>.svg
```

The SVG files carry class-based CSS and a Google Fonts `@import`. GitHub serves them through an image proxy, which blocks the font request, so readers without Archivo or Geist Mono installed see the system fallback stack. The layout holds in both cases.
