# WebGPU-DOOM — live demo with Christmas Render Packs (fork: trusktr/WebGPU-DOOM)

This branch is an auto-assembled static GitHub Pages site. **Do not edit by hand** — it is
regenerated from `feat/christmas-render-packs` (PR #25, rebased on `upstream/main`) with the
same recipe as upstream's `.github/workflows/deploy.yml` (`npm ci && npm run build`, then the 4
HTML entry points + `style.css` + `stats.module.js` + `doom1.wad` + `dist/` + `texture/` + `.nojekyll`).

Play it:
- **Christmas Upscaled PBR (with greeting):** https://trusktr.github.io/WebGPU-DOOM/index-postprocess.html?pack=christmas-upscaled-pbr&greeting=Happy+Holidays!
- **Christmas Upscaled PBR (custom greeting):** https://trusktr.github.io/WebGPU-DOOM/index-postprocess.html?pack=christmas-upscaled-pbr&greeting=Merry+Christmas!
- **Christmas Retro PBR:** https://trusktr.github.io/WebGPU-DOOM/index-postprocess.html?pack=christmas-retro-pbr
- **Default (all 6 Render Packs selectable):** https://trusktr.github.io/WebGPU-DOOM/index-postprocess.html

| Entry point | Backend |
| --- | --- |
| [index-postprocess.html](https://trusktr.github.io/WebGPU-DOOM/index-postprocess.html) | WebGPU + post-process filters, per-object filters, 6 Render Packs (incl. Christmas Retro/Upscaled PBR) |
| [index.html](https://trusktr.github.io/WebGPU-DOOM/) | WebGPU (plain) |
| [index-postprocess-webgl2.html](https://trusktr.github.io/WebGPU-DOOM/index-postprocess-webgl2.html) | WebGL2 + post-process |
| [index-webgl2.html](https://trusktr.github.io/WebGPU-DOOM/index-webgl2.html) | WebGL2 (plain) |

Source: https://github.com/greggman/WebGPU-DOOM (upstream) · Christmas Render Packs PR: https://github.com/greggman/WebGPU-DOOM/pull/25
