# WebGPU-DOOM — live demo of the 23-PR stack (fork: trusktr/WebGPU-DOOM)

This branch is an auto-assembled static GitHub Pages site. **Do not edit by hand** — it is
regenerated from the top of the stacked-PR chain (`feat/pbr-render-packs`, Step 23/23) with the
same recipe as upstream's `.github/workflows/deploy.yml` (`npm ci && npm run build`, then the 4
HTML entry points + `style.css` + `stats.module.js` + `doom1.wad` + `dist/` + `texture/` + `.nojekyll`).

Play it: https://trusktr.github.io/WebGPU-DOOM/index-postprocess.html

| Entry point | Backend |
| --- | --- |
| [index-postprocess.html](https://trusktr.github.io/WebGPU-DOOM/index-postprocess.html) | WebGPU + post-process filters, per-object filters, 4 Render Packs |
| [index.html](https://trusktr.github.io/WebGPU-DOOM/) | WebGPU (plain) |
| [index-postprocess-webgl2.html](https://trusktr.github.io/WebGPU-DOOM/index-postprocess-webgl2.html) | WebGL2 + post-process |
| [index-webgl2.html](https://trusktr.github.io/WebGPU-DOOM/index-webgl2.html) | WebGL2 (plain) |

Source: https://github.com/greggman/WebGPU-DOOM (upstream) · PR stack top: https://github.com/greggman/WebGPU-DOOM/pull/24
