import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  computePaletteRow,
  computeViewportLayout,
  computeStatusBarSidePanels,
  computePspriteRenderParams,
  clipHudQuad,
  computeSkyTexelY,
  CRT_PIXEL_ASPECT,
  STBAR_Y,
  VIRT_W,
  VIRT_H,
} from '../src/view.js';
import { buildStatusBar } from '../src/st_stuff.js';
import {
  STBAR_SIDE_NAME,
  STBAR_SIDE_WIDTH,
  STBAR_SIDE_HEIGHT,
  decodeStbarSideIndices,
  createStbarSidePatch,
} from '../src/stbar_side.js';
import { perspective, perspectiveGL, perspectiveTan, perspectiveTanGL } from '../src/mat4.js';
import { skyTextureName, buildLevelGeometry, mapYToWorldZ } from '../src/level.js';
import { Wad } from '../src/wad.js';
import { loadMap, type DoomMap } from '../src/map.js';
import { loadTextures } from '../src/textures.js';
import { S, states } from '../src/info.js';
import { FRACUNIT } from '../src/m_fixed.js';

function transformClip(m: Float32Array, x: number, y: number, z: number): [number, number, number, number] {
  const cx = m[0] * x + m[4] * y + m[8] * z + m[12];
  const cy = m[1] * x + m[5] * y + m[9] * z + m[13];
  const cz = m[2] * x + m[6] * y + m[10] * z + m[14];
  const cw = m[3] * x + m[7] * y + m[11] * z + m[15];
  return [cx, cy, cz, cw];
}

test('computePaletteRow matches vanilla ST_doPaletteStuff pain/bonus/berserk/radsuit', () => {
  const mk = (damageCount = 0, bonusCount = 0, powers = [0, 0, 0, 0, 0, 0]) =>
    computePaletteRow({ damageCount, bonusCount, powers });

  // Normal state
  assert.equal(mk(), 0);

  // Pain rows: STARTREDPALS = 1 -> rows 2..8 (row 1 unused in vanilla)
  assert.equal(mk(1), 2);
  assert.equal(mk(8), 2);
  assert.equal(mk(9), 3);
  assert.equal(mk(16), 3);
  assert.equal(mk(56), 8);
  assert.equal(mk(100), 8);

  // Bonus pickup rows: STARTBONUSPALS = 9 -> rows 10..12 (row 9 unused in vanilla)
  assert.equal(mk(0, 1), 10);
  assert.equal(mk(0, 6), 10);
  assert.equal(mk(0, 9), 11);
  assert.equal(mk(0, 17), 12);
  assert.equal(mk(0, 50), 12);

  // Berserk red tint & ~22s fade: bzc = 12 - (powers[1] >> 6)
  assert.equal(mk(0, 0, [0, 1, 0, 0, 0, 0]), 3);     // bzc = 12 -> (19>>3)+1 = 3
  assert.equal(mk(0, 0, [0, 64, 0, 0, 0, 0]), 3);    // bzc = 11 -> 3
  assert.equal(mk(0, 0, [0, 256, 0, 0, 0, 0]), 2);   // bzc = 8  -> 2
  assert.equal(mk(0, 0, [0, 704, 0, 0, 0, 0]), 2);   // bzc = 1  -> 2
  assert.equal(mk(0, 0, [0, 768, 0, 0, 0, 0]), 0);   // bzc = 0  -> faded out (~21.9s)
  assert.equal(mk(0, 0, [0, 2000, 0, 0, 0, 0]), 0);  // stays faded out
  // Higher pain overrides Berserk
  assert.equal(mk(40, 0, [0, 1, 0, 0, 0, 0]), 6);    // cnt = 40 -> (47>>3)+1 = 6

  // Radsuit green (row 13) + 128-tic expiry flicker
  assert.equal(mk(0, 0, [0, 0, 0, 2100, 0, 0]), 13);
  assert.equal(mk(0, 0, [0, 0, 0, 129, 0, 0]), 13);
  assert.equal(mk(0, 0, [0, 0, 0, 128, 0, 0]), 0);   // bit 3 = 0 -> blink off
  assert.equal(mk(0, 0, [0, 0, 0, 120, 0, 0]), 13);  // bit 3 = 1 -> blink on
  assert.equal(mk(0, 0, [0, 0, 0, 16, 0, 0]), 0);
  assert.equal(mk(0, 0, [0, 0, 0, 8, 0, 0]), 13);
  assert.equal(mk(0, 0, [0, 0, 0, 7, 0, 0]), 0);
  assert.equal(mk(0, 0, [0, 0, 0, 0, 0, 0]), 0);

  // Precedence: pain/berserk > bonus > radsuit
  assert.equal(mk(10, 6, [0, 0, 0, 500, 0, 0]), 3);
  assert.equal(mk(0, 6, [0, 0, 0, 500, 0, 0]), 10);
});

test('WebGPU [0,1] vs WebGL2 [-1,1] perspective clip-Z and 1.2x CRT aspect', () => {
  const near = 8;
  const far = 20000;
  const gpuP = perspective(Math.PI / 2, 4 / 3, near, far);
  const glP = perspectiveGL(Math.PI / 2, 4 / 3, near, far);

  // Near plane maps to 0 in WebGPU and -1 in WebGL2
  const [, , gzNear, gwNear] = transformClip(gpuP, 0, 0, -near);
  const [, , lzNear, lwNear] = transformClip(glP, 0, 0, -near);
  assert.ok(Math.abs(gzNear / gwNear - 0) < 1e-6);
  assert.ok(Math.abs(lzNear / lwNear - (-1)) < 1e-6);

  // Far plane maps to 1 in both
  const [, , gzFar, gwFar] = transformClip(gpuP, 0, 0, -far);
  const [, , lzFar, lwFar] = transformClip(glP, 0, 0, -far);
  assert.ok(Math.abs(gzFar / gwFar - 1) < 1e-6);
  assert.ok(Math.abs(lzFar / lwFar - 1) < 1e-6);

  // Depth d=4 (closer than near=8) must be clipped (< -1) in WebGL2, not accepted at -1
  const [, , lz4, lw4] = transformClip(glP, 0, 0, -4);
  assert.ok(lz4 / lw4 < -1.0, `expected d=4 to clip in WebGL2, got ${lz4 / lw4}`);

  // 1.2x CRT pixel aspect ratio: 64x64 world square projects 1.2x taller in screen pixels than wide
  for (const [w, h] of [[800, 600], [1280, 720], [600, 800]] as const) {
    for (const statusBar of [true, false]) {
      const lay = computeViewportLayout(w, h, statusBar);
      for (const p of [
        perspectiveTan(lay.tanHalfX, lay.tanHalfY, near, far),
        perspectiveTanGL(lay.tanHalfX, lay.tanHalfY, near, far),
      ]) {
        const [cx, cy, , cw] = transformClip(p, 64, 64, -256);
        const pxW = (cx / cw) * (lay.vpW * 0.5);
        const pxH = (cy / cw) * (lay.vpH * 0.5);
        assert.ok(Math.abs(pxH / pxW - CRT_PIXEL_ASPECT) < 1e-5,
          `${w}x${h} sb=${statusBar}: expected ratio 1.2, got ${pxH / pxW}`);
      }
    }
  }
});

test('computeViewportLayout frames 0..168 viewport and centered 4:3 HUD without stretch', () => {
  // 4:3 with status bar
  const lay43 = computeViewportLayout(800, 600, true);
  assert.equal(lay43.vpX, 0);
  assert.equal(lay43.vpY, 0);
  assert.equal(lay43.vpW, 800);
  assert.equal(lay43.vpH, 504); // 600 * 168/200
  assert.ok(Math.abs(lay43.tanHalfY - 0.525) < 1e-6);
  assert.ok(Math.abs(lay43.tanHalfX - 1.0) < 1e-6); // exact 90 deg HFOV
  assert.ok(Math.abs(lay43.hudScaleX - 1.0) < 1e-6);
  assert.ok(Math.abs(lay43.hudScaleY - 1.0) < 1e-6);

  // 16:9 widescreen with status bar: Hor+ 3D + centered 4:3 HUD (960/1280 = 0.75)
  const lay169 = computeViewportLayout(1280, 720, true);
  assert.equal(lay169.vpW, 1280);
  assert.equal(lay169.vpH, Math.round(720 * 168 / 200));
  assert.ok(Math.abs(lay169.hudScaleX - 0.75) < 1e-6);
  assert.ok(Math.abs(lay169.hudScaleY - 1.0) < 1e-6);
  assert.ok(Math.abs(lay169.tanHalfY - 0.525) < 1e-6);
  assert.ok(lay169.tanHalfX > 1.32 && lay169.tanHalfX < 1.34);

  // Fullscreen (statusBarVisible = false)
  const layFull = computeViewportLayout(800, 600, false);
  assert.equal(layFull.vpH, 600);
  assert.ok(Math.abs(layFull.tanHalfY - 0.625) < 1e-6);
  assert.ok(Math.abs(layFull.tanHalfX - 1.0) < 1e-6);

  // Narrow portrait window stays within canvas bounds and keeps 90 deg HFOV
  const layPort = computeViewportLayout(600, 800, true);
  assert.ok(layPort.vpY >= 0 && layPort.vpY + layPort.vpH <= 800);
  assert.ok(Math.abs(layPort.hudScaleX - 1.0) < 1e-6);
  assert.ok(Math.abs(layPort.hudScaleY - 450 / 800) < 1e-6);
  assert.ok(Math.abs(layPort.tanHalfX - 1.0) < 1e-3);
});

test('computePspriteRenderParams & clipHudQuad enforce -16 offset, STBAR clip, lighting, invuln & fuzz', () => {
  const mkPlayer = (lightLevel: number, extraLight = 0, invis = 0) => ({
    extraLight,
    powers: [0, 0, invis, 0, 0, 0],
    mo: { sector: { lightLevel } },
  });

  // Status bar visible: -16 offset, clipBottom = 168
  const pspReady = { state: S.S_PISTOL, sx: FRACUNIT, sy: 32 * FRACUNIT };
  const prBar = computePspriteRenderParams(mkPlayer(144), pspReady, true, -1);
  assert.equal(prBar.y, 16); // 32 - 16
  assert.equal(prBar.clipBottom, STBAR_Y);
  assert.equal(prBar.cmapRow, 1); // E1M1 start (light=144 -> lightNum=9 -> (15-9)*4 - 23 = 1)
  assert.equal(prBar.fuzz, false);

  // Verify PISGA0 (h=62, topOffset=-106) and PUNGA0 (h=42, topOffset=-126) clip cleanly at y=168
  const pistolClip = clipHudQuad(1 - (-126), prBar.y - (-106), 57, 62, prBar.clipBottom);
  assert.ok(pistolClip);
  assert.equal(pistolClip.y, 122);
  assert.equal(pistolClip.h, 46); // 122..168 cleanly above STBAR
  assert.ok(Math.abs(pistolClip.vMax - 46 / 62) < 1e-6);

  // PUNGA0 even at max running bob (sy = 32 + 16 = 48) stays visible above STBAR!
  const pspBob = { state: S.S_PUNCH, sx: FRACUNIT, sy: 48 * FRACUNIT };
  const prBob = computePspriteRenderParams(mkPlayer(144), pspBob, true, -1);
  const fistClip = clipHudQuad(1 - (-151), prBob.y - (-126), 113, 42, prBob.clipBottom);
  assert.ok(fistClip);
  assert.equal(fistClip.y, 158);
  assert.equal(fistClip.h, 10); // 158..168 visible instead of buried behind STBAR!

  // Status bar hidden: offset = 0, clipBottom = 200
  const prFull = computePspriteRenderParams(mkPlayer(144), pspReady, false, -1);
  assert.equal(prFull.y, 32);
  assert.equal(prFull.clipBottom, VIRT_H);

  // Sector shading + extraLight
  assert.equal(computePspriteRenderParams(mkPlayer(255), pspReady, true, -1).cmapRow, 0);
  assert.equal(computePspriteRenderParams(mkPlayer(112), pspReady, true, -1).cmapRow, 9);
  assert.equal(computePspriteRenderParams(mkPlayer(96), pspReady, true, -1).cmapRow, 13);
  assert.equal(computePspriteRenderParams(mkPlayer(0), pspReady, true, -1).cmapRow, 31);
  assert.equal(computePspriteRenderParams(mkPlayer(112, 2), pspReady, true, -1).cmapRow, 1);

  // Fullbright muzzle flash -> row 0 even in pitch black sector
  assert.equal(states[S.S_PISTOLFLASH].fullbright, true);
  const pspFlash = { state: S.S_PISTOLFLASH, sx: FRACUNIT, sy: 32 * FRACUNIT };
  assert.equal(computePspriteRenderParams(mkPlayer(0), pspFlash, true, -1).cmapRow, 0);

  // fixedMap overrides both sector light and fullbright (Invuln = 32, Light-Amp = 1)
  assert.equal(computePspriteRenderParams(mkPlayer(255), pspReady, true, 32).cmapRow, 32);
  assert.equal(computePspriteRenderParams(mkPlayer(0), pspFlash, true, 32).cmapRow, 32);
  assert.equal(computePspriteRenderParams(mkPlayer(0), pspReady, true, 1).cmapRow, 1);

  // Partial Invisibility fuzz + 128-tic expiry flicker warning
  assert.equal(computePspriteRenderParams(mkPlayer(144, 0, 500), pspReady, true, -1).fuzz, true);
  assert.equal(computePspriteRenderParams(mkPlayer(144, 0, 129), pspReady, true, -1).fuzz, true);
  assert.equal(computePspriteRenderParams(mkPlayer(144, 0, 128), pspReady, true, -1).fuzz, false);
  assert.equal(computePspriteRenderParams(mkPlayer(144, 0, 120), pspReady, true, -1).fuzz, true);
  assert.equal(computePspriteRenderParams(mkPlayer(144, 0, 8), pspReady, true, -1).fuzz, true);
  assert.equal(computePspriteRenderParams(mkPlayer(144, 0, 7), pspReady, true, -1).fuzz, false);
  assert.equal(computePspriteRenderParams(mkPlayer(144, 0, 0), pspReady, true, -1).fuzz, false);
});

test('sky vertical row mapping, texel.y clamping, Doom II sky names & E1M1 sky occlusion polygons', () => {
  // Flat linear mapping: horizon -> row 100, fullscreen top -> row 0, status-bar top -> row 16
  assert.equal(computeSkyTexelY(0, 0.525, 0, 128), 100);
  assert.equal(computeSkyTexelY(0, 0.625, 0, 128), 100);
  assert.equal(computeSkyTexelY(1, 0.625, 0, 128), 0);
  assert.equal(computeSkyTexelY(1, 0.525, 0, 128), 16);
  // v = 1.0 / below horizon MUST clamp to size.y - 1 (127), never 128!
  assert.equal(computeSkyTexelY(-1, 0.625, 0, 128), 127);
  assert.equal(computeSkyTexelY(-1, 0.525, 0, 128), 127);
  assert.equal(computeSkyTexelY(-0.5, 0.625, -0.5, 128), 127);
  // Upward freecam pitch clamps at 0
  assert.equal(computeSkyTexelY(1, 0.625, 0.8, 128), 0);

  // Doom 1 & Doom II sky texture selection
  assert.equal(skyTextureName('E1M1'), 'SKY1');
  assert.equal(skyTextureName('E2M8'), 'SKY2');
  assert.equal(skyTextureName('E3M9'), 'SKY3');
  assert.equal(skyTextureName('E4M1'), 'SKY4');
  assert.equal(skyTextureName('MAP01'), 'SKY1');
  assert.equal(skyTextureName('MAP11'), 'SKY1');
  assert.equal(skyTextureName('MAP12'), 'SKY2');
  assert.equal(skyTextureName('MAP20'), 'SKY2');
  assert.equal(skyTextureName('MAP21'), 'SKY3');
  assert.equal(skyTextureName('MAP32'), 'SKY3');

  // Real doom1.wad E1M1..E1M9 sky geometry invariants:
  //   - ZERO horizontal F_SKY1 ceiling slabs at low sector heights (which would
  //     clip taller adjacent outdoor buildings like E1M1 courtyard Sector 22
  //     and E1M7 Computer Station Sector 98).
  //   - Vertical front-facing CCW sky curtains on EVERY 1-sided sky wall,
  //     sky-to-indoor boundary, and closed sky-to-sky line (e.g. E1M8 Baron
  //     walls), rising cleanly above the tallest sector ceiling in the map.
  //   - ZERO sky quads on open sky-to-sky portals (e.g. E1M1 L250..L254,
  //     E1M7 L838..L841/L922/L953).
  const wadBytes = fs.readFileSync('doom1.wad');
  const wad = new Wad(wadBytes.buffer.slice(wadBytes.byteOffset, wadBytes.byteOffset + wadBytes.byteLength));
  const wallTex = loadTextures(wad);

  // Vanilla r_data.c negative-originY parity: SKY1 (patch oy=-8 in doom1.wad)
  // must cover all 128 rows without shifting upward or leaving a black bottom band.
  const sky1 = wallTex.get('SKY1')!;
  assert.equal(sky1.masked, false, 'SKY1 must have full 128-row opaque coverage (oy=-8 ignored per r_data.c)');
  let bottomOpaque = 0;
  for (let x = 0; x < sky1.width; x++) {
    if (sky1.data[((sky1.height - 1) * sky1.width + x) * 2 + 1] === 255) bottomOpaque++;
  }
  assert.equal(bottomOpaque, sky1.width, 'SKY1 bottom row must be 100% covered');

  for (let m = 1; m <= 9; m++) {
    const mapName = `E1M${m}`;
    const map = loadMap(wad, mapName);
    const geo = buildLevelGeometry(wad, map, wallTex, false);
    assert.ok(geo.skyCount > 0, `${mapName} must emit vertical sky occlusion curtains`);
    assert.equal(geo.skyCount % 3, 0);
    const maxCeil = Math.max(...map.sectors.map((s) => s.ceilingHeight));

    // Count expected vertical sky curtain quads across all segs in the map.
    let expectedCurtainQuads = 0;
    for (const seg of map.segs) {
      const ld = map.lineDefs[seg.lineDef];
      const front = map.sideDefs[ld.sideNum[seg.side]];
      const frontSec = map.sectors[front.sector];
      if (frontSec.ceilingPic !== 'F_SKY1') continue;
      const a = map.vertexes[seg.v1], b = map.vertexes[seg.v2];
      if (Math.hypot(b.x - a.x, b.y - a.y) === 0) continue;
      const backSideNum = ld.sideNum[seg.side ^ 1];
      const backSec = backSideNum >= 0 ? map.sectors[map.sideDefs[backSideNum].sector] : undefined;
      if (!backSec) {
        expectedCurtainQuads++;
      } else if (backSec.ceilingPic !== 'F_SKY1') {
        expectedCurtainQuads++;
      } else if (backSec.ceilingHeight <= frontSec.floorHeight || backSec.floorHeight >= frontSec.ceilingHeight) {
        expectedCurtainQuads++;
      }
    }

    // Every sky triangle in doom1.wad (which has 0 sky floors) must be a vertical
    // curtain triangle extending strictly above maxCeil, with ZERO horizontal ceilings.
    let vertTris = 0;
    for (let i = 0; i < geo.skyCount; i += 3) {
      const o = i * 3;
      const ay = geo.skyVertices[o + 1];
      const by = geo.skyVertices[o + 4];
      const cy = geo.skyVertices[o + 7];
      assert.ok(!(ay === by && by === cy), `${mapName} must not emit horizontal sky ceiling slabs`);
      const triTop = Math.max(ay, by, cy);
      assert.ok(triTop > maxCeil, `${mapName} vertical sky curtain top (${triTop}) must exceed maxCeil (${maxCeil})`);
      vertTris++;
    }
    assert.equal(
      vertTris,
      expectedCurtainQuads * 2,
      `${mapName} must emit curtains exclusively on 1-sided, sky-to-indoor, and closed sky-to-sky segs`,
    );
  }
});

test('buildLevelGeometry sky curtains handle all 4 boundary classes + F_SKY1 floors cleanly', () => {
  const wadBytes = fs.readFileSync('doom1.wad');
  const wad = new Wad(wadBytes.buffer.slice(wadBytes.byteOffset, wadBytes.byteOffset + wadBytes.byteLength));
  const wallTex = loadTextures(wad);

  // Minimal 2-sector map (sector 0 on west x=[-64..0], sector 1 on east x=[0..64])
  // with a shared two-sided portal at x=0 and one-sided perimeter walls around both.
  function makeTwoSectorSkyMap(opts: {
    s0Floor: number; s0Ceil: number; s0FloorPic?: string; s0CeilPic: string;
    s1Floor: number; s1Ceil: number; s1FloorPic?: string; s1CeilPic: string;
  }): DoomMap {
    // Vertices: 0=(-64,-64), 1=(0,-64), 2=(0,64), 3=(-64,64), 4=(64,-64), 5=(64,64)
    const vertexes = [
      { x: -64, y: -64 }, { x: 0, y: -64 }, { x: 0, y: 64 },
      { x: -64, y: 64 }, { x: 64, y: -64 }, { x: 64, y: 64 },
    ];
    const sectors = [
      {
        floorHeight: opts.s0Floor, ceilingHeight: opts.s0Ceil,
        floorPic: opts.s0FloorPic ?? 'FLOOR7_1', ceilingPic: opts.s0CeilPic,
        lightLevel: 255, special: 0, tag: 0, lines: [0, 1, 2, 3],
      },
      {
        floorHeight: opts.s1Floor, ceilingHeight: opts.s1Ceil,
        floorPic: opts.s1FloorPic ?? 'FLOOR7_1', ceilingPic: opts.s1CeilPic,
        lightLevel: 255, special: 0, tag: 0, lines: [3, 4, 5, 6],
      },
    ];
    const side = (sector: number) => ({
      textureOffset: 0, rowOffset: 0, topTexture: 'BROWN1', bottomTexture: 'BROWN1', midTexture: 'BROWN1', sector,
    });
    const sideDefs = [
      side(0), side(0), side(0), // 0,1,2: s0 outer 1-sided
      side(0), side(1),          // 3,4: portal s0<->s1 at x=0
      side(1), side(1), side(1), // 5,6,7: s1 outer 1-sided
    ];
    // Right-hand side of v1->v2 is front side (interior of sector).
    const lineDefs = [
      { v1: 0, v2: 3, flags: 1, special: 0, tag: 0, sideNum: [0, -1] as [number, number] },
      { v1: 3, v2: 2, flags: 1, special: 0, tag: 0, sideNum: [1, -1] as [number, number] },
      { v1: 1, v2: 0, flags: 1, special: 0, tag: 0, sideNum: [2, -1] as [number, number] },
      { v1: 2, v2: 1, flags: 4, special: 0, tag: 0, sideNum: [3, 4] as [number, number] }, // portal x=0
      { v1: 4, v2: 1, flags: 1, special: 0, tag: 0, sideNum: [5, -1] as [number, number] },
      { v1: 5, v2: 4, flags: 1, special: 0, tag: 0, sideNum: [6, -1] as [number, number] },
      { v1: 2, v2: 5, flags: 1, special: 0, tag: 0, sideNum: [7, -1] as [number, number] },
    ];
    const segs = [
      { v1: 0, v2: 3, angle: 0, lineDef: 0, side: 0, offset: 0 },
      { v1: 3, v2: 2, angle: 0, lineDef: 1, side: 0, offset: 0 },
      { v1: 1, v2: 0, angle: 0, lineDef: 2, side: 0, offset: 0 },
      { v1: 2, v2: 1, angle: 0, lineDef: 3, side: 0, offset: 0 }, // s0 -> s1
      { v1: 1, v2: 2, angle: 0, lineDef: 3, side: 1, offset: 0 }, // s1 -> s0
      { v1: 4, v2: 1, angle: 0, lineDef: 4, side: 0, offset: 0 },
      { v1: 5, v2: 4, angle: 0, lineDef: 5, side: 0, offset: 0 },
      { v1: 2, v2: 5, angle: 0, lineDef: 6, side: 0, offset: 0 },
    ];
    const subSectors = [
      { numSegs: 4, firstSeg: 0 },
      { numSegs: 4, firstSeg: 4 },
    ];
    // Partition along x=0 heading south (0,64)->(0,-64): right side (front) is x<=0 (s0), left side is x>=0 (s1).
    const nodes = [{
      x: 0, y: 64, dx: 0, dy: -128,
      bbox: [[64, -64, -64, 0], [64, -64, 0, 64]] as [[number, number, number, number], [number, number, number, number]],
      children: [0x8000 | 0, 0x8000 | 1] as [number, number],
    }];
    return {
      name: 'E1M1',
      vertexes, sectors, sideDefs, lineDefs, segs, subSectors, nodes,
      things: [],
      blockMap: { originX: -64, originY: -64, width: 1, height: 1, data: new Int16Array([0, 0, 1, 1, 5, 0, -1]) },
    };
  }

  const skyTrisAtX0 = (geo: ReturnType<typeof buildLevelGeometry>) => {
    const out: Array<{ minY: number; maxY: number; nx: number }> = [];
    for (let i = 0; i < geo.skyCount; i += 3) {
      const o = i * 3;
      const ax = geo.skyVertices[o], ay = geo.skyVertices[o + 1], az = geo.skyVertices[o + 2];
      const bx = geo.skyVertices[o + 3], by = geo.skyVertices[o + 4], bz = geo.skyVertices[o + 5];
      const cx = geo.skyVertices[o + 6], cy = geo.skyVertices[o + 7], cz = geo.skyVertices[o + 8];
      if (ax === 0 && bx === 0 && cx === 0) {
        const e1y = by - ay, e1z = bz - az;
        const e2y = cy - ay, e2z = cz - az;
        const nx = e1y * e2z - e1z * e2y;
        out.push({ minY: Math.min(ay, by, cy), maxY: Math.max(ay, by, cy), nx });
      }
    }
    return out;
  };

  // Case 1 + Case 4: Open sky-to-sky portal (s0 ceil=24 <-> s1 ceil=64, like E1M1 Sector 20 <-> 22)
  // -> ZERO sky triangles at x=0, ZERO horizontal ceiling triangles, 6 outer 1-sided sky curtains (12 tris)!
  {
    const m = makeTwoSectorSkyMap({
      s0Floor: -56, s0Ceil: 24, s0CeilPic: 'F_SKY1',
      s1Floor: -56, s1Ceil: 64, s1CeilPic: 'F_SKY1',
    });
    const geo = buildLevelGeometry(wad, m, wallTex, false);
    assert.equal(skyTrisAtX0(geo).length, 0, 'open sky-to-sky portal must emit 0 sky triangles');
    assert.equal(geo.skyCount / 3, 12, '6 one-sided outdoor perimeter walls must emit 12 curtain triangles');
  }

  // Case 2: Outdoor-to-indoor boundary (both s0.ceil < s1.ceil and s0.ceil > s1.ceil)
  // -> vertical sky curtain at x=0 facing into s0 (nx < 0) from s0.ceil up to skyCeilTop!
  for (const [s0Ceil, s1Ceil] of [[24, 176], [216, 136]] as const) {
    const m = makeTwoSectorSkyMap({
      s0Floor: 0, s0Ceil, s0CeilPic: 'F_SKY1',
      s1Floor: 0, s1Ceil, s1CeilPic: 'CEIL5_2',
    });
    const geo = buildLevelGeometry(wad, m, wallTex, false);
    const portal = skyTrisAtX0(geo);
    assert.equal(portal.length, 2, `sky(${s0Ceil})->indoor(${s1Ceil}) must emit 1 vertical sky curtain quad`);
    for (const t of portal) {
      assert.equal(t.minY, s0Ceil);
      assert.ok(t.maxY > Math.max(s0Ceil, s1Ceil));
      assert.ok(t.nx < 0, 'curtain must face into front sky sector s0 (x < 0)');
    }
  }

  // Case 3a: Closed sky-to-sky horizon wall (back.ceil <= front.floor, Doom II / Freedoom trick)
  {
    const m = makeTwoSectorSkyMap({
      s0Floor: 96, s0Ceil: 160, s0CeilPic: 'F_SKY1',
      s1Floor: -152, s1Ceil: -128, s1CeilPic: 'F_SKY1',
    });
    const geo = buildLevelGeometry(wad, m, wallTex, false);
    const s0Facing = skyTrisAtX0(geo).filter((t) => t.nx < 0);
    assert.equal(s0Facing.length, 2, 'closed lowered-sky horizon must emit curtain facing s0');
    assert.equal(s0Facing[0].minY, 96, 'horizon curtain starts at front.floorHeight');
  }

  // Case 3b: Closed sky-to-sky raised wall (back.floor >= front.ceil, E1M8 Baron wall)
  {
    const m = makeTwoSectorSkyMap({
      s0Floor: 8, s0Ceil: 208, s0CeilPic: 'F_SKY1',
      s1Floor: 208, s1Ceil: 208, s1CeilPic: 'F_SKY1',
    });
    const geo = buildLevelGeometry(wad, m, wallTex, false);
    const s0Facing = skyTrisAtX0(geo).filter((t) => t.nx < 0);
    assert.equal(s0Facing.length, 2, 'closed raised sky wall (E1M8 Baron wall) must emit curtain facing s0');
    assert.equal(s0Facing[0].minY, 208, 'raised wall curtain starts cleanly at back.floorHeight');
  }

  // F_SKY1 floor (rare Doom II/PWAD sky pit) still emits upward-facing horizontal sky floor triangles
  {
    const m = makeTwoSectorSkyMap({
      s0Floor: -32, s0Ceil: 128, s0FloorPic: 'F_SKY1', s0CeilPic: 'CEIL5_2',
      s1Floor: 0, s1Ceil: 128, s1CeilPic: 'CEIL5_2',
    });
    const geo = buildLevelGeometry(wad, m, wallTex, false);
    let floorTris = 0;
    for (let i = 0; i < geo.skyCount; i += 3) {
      const o = i * 3;
      const ax = geo.skyVertices[o], ay = geo.skyVertices[o + 1], az = geo.skyVertices[o + 2];
      const bx = geo.skyVertices[o + 3], by = geo.skyVertices[o + 4], bz = geo.skyVertices[o + 5];
      const cx = geo.skyVertices[o + 6], cy = geo.skyVertices[o + 7], cz = geo.skyVertices[o + 8];
      if (ay === -32 && by === -32 && cy === -32) {
        const ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
        assert.ok(ny > 0, `expected F_SKY1 floor upward normal Y > 0, got ${ny}`);
        floorTris++;
      }
    }
    assert.ok(floorTris >= 2, 'F_SKY1 floor sector must emit upward-facing horizontal sky floor triangles');
    void mapYToWorldZ;
  }
});

test('computeStatusBarSidePanels covers [0, stbarLeft] and [stbarRight, width] with zero gaps across widescreen aspect ratios', () => {
  // 4:3 and narrow/portrait viewports emit zero side panels
  for (const [w, h] of [[800, 600], [1024, 768], [600, 800]] as const) {
    const lay = computeViewportLayout(w, h, true);
    assert.deepEqual(
      computeStatusBarSidePanels(lay.hudScaleX, true, STBAR_SIDE_WIDTH, STBAR_SIDE_HEIGHT),
      [],
      `${w}x${h} should emit 0 side panels`,
    );
  }

  // Hidden status bar suppresses all side panels even on widescreen
  const layWide = computeViewportLayout(1920, 1080, false);
  assert.deepEqual(
    computeStatusBarSidePanels(layWide.hudScaleX, false, STBAR_SIDE_WIDTH, STBAR_SIDE_HEIGHT),
    [],
  );

  // Widescreen & ultrawide & odd widths: 16:10, 16:9, 21:9, 32:9, odd/fractional
  for (const [w, h] of [
    [1440, 900],
    [1280, 720],
    [1920, 1080],
    [1680, 720],
    [2560, 1080],
    [3840, 1080],
    [801, 600],
    [1281, 721],
    [1366, 768],
  ] as const) {
    const lay = computeViewportLayout(w, h, true);
    const panels = computeStatusBarSidePanels(lay.hudScaleX, true, STBAR_SIDE_WIDTH, STBAR_SIDE_HEIGHT);
    const left = panels.filter((p) => p.side === 'left').sort((a, b) => a.x - b.x);
    const right = panels.filter((p) => p.side === 'right').sort((a, b) => a.x - b.x);
    assert.ok(left.length > 0 && right.length > 0, `${w}x${h} must emit left and right panels`);
    assert.equal(left.length, right.length);

    // Every panel sits flush on STBAR row (y = 168, h = 32)
    for (const p of panels) {
      assert.equal(p.y, STBAR_Y);
      assert.equal(p.w, STBAR_SIDE_WIDTH);
      assert.equal(p.h, STBAR_SIDE_HEIGHT);
    }

    // Left tiles connect contiguously and anchor flush at x = 0 (STBAR left edge)
    assert.equal(left[left.length - 1].x + left[left.length - 1].w, 0);
    for (let i = 1; i < left.length; i++) {
      assert.equal(left[i - 1].x + left[i - 1].w, left[i].x);
    }

    // Right tiles connect contiguously and anchor flush at x = 320 (STBAR right edge)
    assert.equal(right[0].x, VIRT_W);
    for (let i = 1; i < right.length; i++) {
      assert.equal(right[i - 1].x + right[i - 1].w, right[i].x);
    }

    // Outermost edges reach at or beyond NDC x = -1 and x = +1
    const toNdcX = (px: number) => (px / VIRT_W * 2 - 1) * lay.hudScaleX;
    assert.ok(toNdcX(left[0].x) <= -1.0, `${w}x${h}: left outer ndcX=${toNdcX(left[0].x)}`);
    assert.ok(toNdcX(right[right.length - 1].x + right[right.length - 1].w) >= 1.0,
      `${w}x${h}: right outer ndcX=${toNdcX(right[right.length - 1].x + right[right.length - 1].w)}`);
  }
});

test('buildStatusBar emits STBAR_SIDE quads inheriting paletteRow and SID_HUD only when wider than 4:3', () => {
  const mockPlayer = {
    readyWeapon: 1,
    ammo: [50, 0, 0, 0],
    maxAmmo: [200, 50, 50, 300],
    health: 100,
    armorPoints: 0,
    weaponOwned: [true, true, false, false, false, false, false, false, false],
    cards: [false, false, false, false, false, false],
    powers: [0, 0, 0, 0, 0, 0],
  } as Parameters<typeof buildStatusBar>[0];

  const quads43 = buildStatusBar(mockPlayer, 1);
  assert.equal(quads43.filter((q) => q.name === STBAR_SIDE_NAME).length, 0);
  assert.equal(quads43[0].name, 'STBAR');

  const lay169 = computeViewportLayout(1280, 720, true);
  const quads169 = buildStatusBar(mockPlayer, lay169.hudScaleX);
  const sideQuads = quads169.filter((q) => q.name === STBAR_SIDE_NAME);
  assert.equal(sideQuads.length, 2);
  const stbarIdx = quads169.findIndex((q) => q.name === 'STBAR');
  assert.ok(stbarIdx >= 2, 'side panels are emitted before STBAR');
  for (const sq of sideQuads) {
    assert.equal(sq.y, STBAR_Y);
    assert.equal(sq.cmapRow, undefined); // uses direct PLAYPAL paletteRow just like STBAR
    assert.equal(sq.fuzz, undefined);
    assert.equal(sq.sid, undefined);     // defaults to SID_HUD just like STBAR
  }
});

test('STBAR_SIDE 128x32 asset has valid PLAYPAL pure-grey indices, bevels, and seamless horizontal wrap', () => {
  assert.equal(STBAR_SIDE_WIDTH, 128);
  assert.equal(STBAR_SIDE_HEIGHT, 32);
  const indices = decodeStbarSideIndices();
  assert.equal(indices.length, STBAR_SIDE_WIDTH * STBAR_SIDE_HEIGHT);

  const patch = createStbarSidePatch();
  assert.equal(patch.width, 128);
  assert.equal(patch.height, 32);
  assert.equal(patch.leftOffset, 0);
  assert.equal(patch.topOffset, 0);
  assert.equal(patch.data.length, 128 * 32 * 2);
  for (let i = 0; i < indices.length; i++) {
    assert.equal(patch.data[i * 2], indices[i]);
    assert.equal(patch.data[i * 2 + 1], 255); // 100% opaque
  }

  // Verify against real doom1.wad PLAYPAL: pure greyscale ramp, bright top bevel, dark bottom bevel, seamless wrap
  const wadBytes = fs.readFileSync('doom1.wad');
  const wad = new Wad(wadBytes.buffer.slice(wadBytes.byteOffset, wadBytes.byteOffset + wadBytes.byteLength));
  const playpal = wad.lump('PLAYPAL');
  const lum = (p: number) => 0.299 * playpal[p * 3] + 0.587 * playpal[p * 3 + 1] + 0.114 * playpal[p * 3 + 2];

  const unique = new Set<number>();
  for (let i = 0; i < indices.length; i++) {
    const p = indices[i];
    unique.add(p);
    assert.equal(playpal[p * 3], playpal[p * 3 + 1], `palette index ${p} must be pure grey`);
    assert.equal(playpal[p * 3 + 1], playpal[p * 3 + 2], `palette index ${p} must be pure grey`);
  }
  assert.ok(unique.size >= 10, `expected rich stone palette variation, got ${unique.size} indices`);

  const rowMean = (y: number) => {
    let s = 0;
    for (let x = 0; x < STBAR_SIDE_WIDTH; x++) s += lum(indices[y * STBAR_SIDE_WIDTH + x]);
    return s / STBAR_SIDE_WIDTH;
  };
  const topMean = rowMean(0);
  const midMean = rowMean(15);
  const botMean = rowMean(31);
  assert.ok(topMean > midMean + 15, `expected bright top bevel (top=${topMean}, mid=${midMean})`);
  assert.ok(botMean < midMean - 20, `expected dark bottom bevel (bot=${botMean}, mid=${midMean})`);

  let wrapDeltaSum = 0;
  for (let y = 0; y < STBAR_SIDE_HEIGHT; y++) {
    const lLeft = lum(indices[y * STBAR_SIDE_WIDTH]);
    const lRight = lum(indices[y * STBAR_SIDE_WIDTH + STBAR_SIDE_WIDTH - 1]);
    wrapDeltaSum += Math.abs(lRight - lLeft);
  }
  const meanWrapDelta = wrapDeltaSum / STBAR_SIDE_HEIGHT;
  assert.ok(meanWrapDelta <= 14, `expected seamless wrap delta <= 14, got ${meanWrapDelta.toFixed(2)}`);
});
