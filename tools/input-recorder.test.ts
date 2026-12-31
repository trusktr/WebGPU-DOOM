// Automated unit tests for tick-accurate gameplay input recording, replay
// determinism (fresh map start & mid-game snapshots), desync detection,
// vanilla Doom 1.9 .lmp export/import, WAD mismatch/security validation, and
// recorder UI + mobile-sheet docking.
//
//   npm run test:recorder

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { Wad, inspectWad } from '../src/wad.js';
import { DEMOMARKER, parseDemoBytes, readDemo } from '../src/demo.js';
import { G_LoadLevel, type Level } from '../src/g_level.js';
import { P_Ticker, P_LevelTime } from '../src/p_ticker.js';
import { M_CheatKey, M_ResetCheatBuffer } from '../src/m_cheat.js';
import { M_SetRandom, randomIndices } from '../src/m_random.js';
import { P_InitSwitchList, P_RestoreButtons } from '../src/p_switch.js';
import { P_SetPendingWeapon } from '../src/p_user.js';
import { loadTextures } from '../src/textures.js';
import { MS_PER_TIC } from '../src/pause.js';
import { WP } from '../src/info.js';
import {
  InputRecorder,
  RECORDING_MAGIC,
  RECORDING_VERSION,
  buildRecordingWadMeta,
  captureSyncChecksum,
  checkVanillaLmpCompatibility,
  compareChecksums,
  exportRecordingToLmp,
  formatDebugSnapshot,
  importLmpToRecording,
  isRecordingFileName,
  makeRecordingFileName,
  parseRecordingJson,
  restoreStartState,
  serializeRecording,
  type InputRecording,
  type RecordingSettings,
  type RecordingWadMeta,
  type SyncChecksum,
} from '../src/input-recorder.js';

const WAD_PATH = './doom1.wad';
const buf = readFileSync(WAD_PATH);
const wad = new Wad(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer);
const wadInfo = inspectWad(wad);
const wadMeta = buildRecordingWadMeta(wad, wadInfo);
const wallTexNames = new Set(loadTextures(wad).keys());

const DEFAULT_SETTINGS: RecordingSettings = {
  autoAim: true,
  verticalLook: false,
  mouseMove: true,
  invertY: false,
  alwaysRun: false,
  crosshair: false,
  sensitivity: 10,
  renderPack: 'retro',
  filters: null,
  waterPbr: false,
  renderer: 'webgpu',
  screenSize: 7,
};

function setupFreshLevel(mapName: string, skill: number): Level {
  const level = G_LoadLevel(wad, mapName, skill);
  P_InitSwitchList(wallTexNames, level.map.sideDefs);
  return level;
}

/** Headless replay runner mirroring src/game.ts's executeOneReplayTic(). */
function runHeadlessReplay(
  recording: InputRecording,
  opts: {
    onBeforeTic?: (ticIndex: number, level: Level) => void;
    onAfterTic?: (ticIndex: number, level: Level) => void;
  } = {},
): { recorder: InputRecorder; level: Level; finalChecksum: SyncChecksum } {
  M_ResetCheatBuffer();
  const restored = restoreStartState(wad, recording.start);
  let level = restored.level;
  P_InitSwitchList(wallTexNames, level.map.sideDefs);
  if (restored.buttons && restored.buttons.length > 0) {
    P_RestoreButtons(restored.buttons);
  }
  level.player.pitch = recording.start.pitch;
  level.player.autoAim = recording.start.autoAim;

  const rec = new InputRecorder();
  rec.startReplay(recording, 'test.doomrec.json', null);

  let idx = 0;
  while (true) {
    const tic = rec.peekNextReplayTic();
    if (!tic) break;
    opts.onBeforeTic?.(idx, level);
    const [f, s, a, b, ex] = tic;
    if (ex?.ev) {
      for (const ev of ex.ev) {
        if (ev.t === 'cheat') {
          for (const ch of ev.text) {
            M_CheatKey(ch, level.player, { skill: () => level.skill });
          }
        }
      }
    }
    const p = level.player;
    if (ex?.aa !== undefined) p.autoAim = ex.aa;
    if (ex?.p !== undefined) p.pitch = ex.p;
    if (ex?.w !== undefined) P_SetPendingWeapon(p, ex.w);
    p.cmd.forwardMove = f;
    p.cmd.sideMove = s;
    p.cmd.angleTurn = a;
    p.cmd.buttons = b;
    P_Ticker([p]);
    rec.commitReplayTic(level);
    opts.onAfterTic?.(idx, level);
    idx++;
  }

  return {
    recorder: rec,
    level,
    finalChecksum: captureSyncChecksum(recording.tics.length, level),
  };
}

describe('Input Recording & Deterministic Replay', () => {
  it('fresh map start: record -> .doomrec.json -> wipe -> replay is bit-identical across 300 tics (including mouselook, autoAim toggle, fine turns, weapon switch & cheats)', () => {
    const demo1 = readDemo(wad, 'DEMO1');
    const level = setupFreshLevel(`E${demo1.episode}M${demo1.map}`, demo1.skill);
    const p = level.player;
    M_ResetCheatBuffer();

    const recorder = new InputRecorder();
    recorder.startRecording({
      kind: 'fresh',
      level,
      skill: demo1.skill,
      wadMeta,
      settings: { ...DEFAULT_SETTINGS, verticalLook: true, crosshair: true },
    });

    const totalTics = 300;
    for (let t = 0; t < totalTics; t++) {
      const c = demo1.cmds[t];
      // Add fine 16-bit non-multiple-of-256 mouse turning and vertical pitch motion.
      const fineTurn = (c.angleTurn + ((t % 11) - 5) * 17) | 0;
      p.cmd.forwardMove = c.forwardMove;
      p.cmd.sideMove = c.sideMove;
      p.cmd.angleTurn = fineTurn;
      p.cmd.buttons = c.buttons;

      // Apply vertical mouselook pitch sweeps and mid-session autoAim toggle.
      if (t >= 20 && t < 80) {
        p.pitch = Math.sin(t * 0.08) * 0.35;
      } else if (t === 80) {
        p.pitch = 0;
      }
      if (t === 40) p.autoAim = false;
      if (t === 140) p.autoAim = true;

      // Inject cheat ("idfa") mid-session at tic 100 and a direct touch weapon switch at tic 110.
      if (t === 100) {
        for (const ch of 'idfa') {
          recorder.recordEvent({ t: 'cheat', text: ch });
          M_CheatKey(ch, p, { skill: () => level.skill });
        }
      }
      let directWeapon: number | undefined;
      if (t === 110) {
        directWeapon = WP.wp_shotgun;
        P_SetPendingWeapon(p, directWeapon);
      }

      recorder.recordPreTic(p.cmd, {
        pitch: p.pitch,
        autoAim: p.autoAim,
        directWeapon,
      });
      P_Ticker([p]);
      recorder.recordPostTic(level);
    }

    const expectedFinal = captureSyncChecksum(totalTics, level);
    const recorded = recorder.stopRecording(level)!;
    assert.equal(recorded.start.kind, 'fresh');
    assert.equal(recorded.tics.length, totalTics);
    assert.ok(recorded.checksums.length >= 9, 'should capture periodic 35-tic checksums + final tic');
    assert.equal(recorded.checksums[recorded.checksums.length - 1].tic, totalTics);

    // Export to compact JSON string.
    const json = serializeRecording(recorded);

    // Completely wipe all playsim globals with a different map & Nightmare skill.
    const decoy = setupFreshLevel('E1M5', 4);
    for (let i = 0; i < 40; i++) P_Ticker([decoy.player]);

    // Parse & validate JSON, then replay from scratch.
    const parsed = parseRecordingJson(json, wad, wadMeta);
    assert.equal(parsed.ok, true);
    if (!parsed.ok) throw new Error(parsed.error);
    assert.equal(parsed.wadWarning, null);

    const replayed = runHeadlessReplay(parsed.recording);
    assert.equal(replayed.recorder.syncStatus, 'ok');
    assert.equal(replayed.recorder.desync, null);
    assert.equal(replayed.recorder.verifiedChecksums, parsed.recording.checksums.length);
    assert.equal(replayed.recorder.replayFinished, true);

    assert.deepEqual(compareChecksums(expectedFinal, replayed.finalChecksum), []);
    assert.equal(replayed.finalChecksum.x, expectedFinal.x);
    assert.equal(replayed.finalChecksum.y, expectedFinal.y);
    assert.equal(replayed.finalChecksum.z, expectedFinal.z);
    assert.equal(replayed.finalChecksum.angle, expectedFinal.angle);
    assert.equal(replayed.finalChecksum.pitch, expectedFinal.pitch);
    assert.equal(replayed.finalChecksum.prndindex, expectedFinal.prndindex);
    assert.equal(replayed.finalChecksum.health, expectedFinal.health);
    assert.deepEqual(replayed.finalChecksum.ammo, expectedFinal.ammo);
    assert.equal(replayed.finalChecksum.worldHash, expectedFinal.worldHash);
  });

  it('mid-game snapshot: start recording at tic 400 of DEMO1 -> export -> wipe -> replay tics 400..700 bit-identically', () => {
    const demo1 = readDemo(wad, 'DEMO1');
    const level = setupFreshLevel(`E${demo1.episode}M${demo1.map}`, demo1.skill);
    const p = level.player;

    // Advance 400 tics of real combat before hitting Record!
    for (let t = 0; t < 400; t++) {
      const c = demo1.cmds[t];
      p.cmd.forwardMove = c.forwardMove;
      p.cmd.sideMove = c.sideMove;
      p.cmd.angleTurn = c.angleTurn;
      p.cmd.buttons = c.buttons;
      P_Ticker([p]);
    }
    // Set non-zero pitch and custom autoAim right before starting mid-game recording.
    p.pitch = 0.21875;
    p.autoAim = false;

    const recorder = new InputRecorder();
    recorder.startRecording({
      kind: 'snapshot',
      level,
      skill: demo1.skill,
      wadMeta,
      settings: { ...DEFAULT_SETTINGS, verticalLook: true, autoAim: false },
    });

    // Record 300 tics (400..700) with ongoing combat + mouselook pitch changes.
    for (let t = 400; t < 700; t++) {
      const c = demo1.cmds[t];
      p.cmd.forwardMove = c.forwardMove;
      p.cmd.sideMove = c.sideMove;
      p.cmd.angleTurn = c.angleTurn;
      p.cmd.buttons = c.buttons;
      if (t === 450) p.pitch = -0.15;
      if (t === 550) p.autoAim = true;

      recorder.recordPreTic(p.cmd, { pitch: p.pitch, autoAim: p.autoAim });
      P_Ticker([p]);
      recorder.recordPostTic(level);
    }

    const expectedFinal = captureSyncChecksum(300, level);
    const recorded = recorder.stopRecording(level)!;
    assert.equal(recorded.start.kind, 'snapshot');
    assert.equal(recorded.start.levelTime, 400);
    assert.equal(recorded.start.pitch, 0.21875);
    assert.equal(recorded.start.autoAim, false);
    assert.ok(recorded.start.snapshot, 'snapshot recording must embed SaveGameData');

    const json = serializeRecording(recorded);

    // Wipe playsim completely with E1M3.
    const decoy = setupFreshLevel('E1M3', 3);
    for (let i = 0; i < 60; i++) P_Ticker([decoy.player]);

    const parsed = parseRecordingJson(json, wad, wadMeta);
    assert.equal(parsed.ok, true);
    if (!parsed.ok) throw new Error(parsed.error);

    const replayed = runHeadlessReplay(parsed.recording);
    assert.equal(replayed.recorder.syncStatus, 'ok');
    assert.equal(replayed.recorder.desync, null);
    assert.equal(replayed.recorder.verifiedChecksums, parsed.recording.checksums.length);
    assert.deepEqual(compareChecksums(expectedFinal, replayed.finalChecksum), []);
    assert.equal(replayed.finalChecksum.levelTime, 700);
    assert.equal(replayed.finalChecksum.pitch, expectedFinal.pitch);
    assert.equal(replayed.finalChecksum.prndindex, expectedFinal.prndindex);
    assert.equal(replayed.finalChecksum.worldHash, expectedFinal.worldHash);
  });

  it('desync detector catches intentionally perturbed position, pitch, and prndindex at the exact divergent tic', () => {
    const demo1 = readDemo(wad, 'DEMO1');
    const level = setupFreshLevel(`E${demo1.episode}M${demo1.map}`, demo1.skill);
    const p = level.player;
    const recorder = new InputRecorder();
    recorder.startRecording({
      kind: 'fresh',
      level,
      skill: demo1.skill,
      wadMeta,
      settings: DEFAULT_SETTINGS,
    });
    for (let t = 0; t < 140; t++) {
      const c = demo1.cmds[t];
      p.cmd.forwardMove = c.forwardMove;
      p.cmd.sideMove = c.sideMove;
      p.cmd.angleTurn = c.angleTurn;
      p.cmd.buttons = c.buttons;
      recorder.recordPreTic(p.cmd, { pitch: p.pitch, autoAim: p.autoAim });
      P_Ticker([p]);
      recorder.recordPostTic(level);
    }
    const recorded = recorder.stopRecording(level)!;

    // 1. Perturb player.mo.x by 1 fixed_t unit on tic 50 -> first caught at checksum tic 70!
    const xPerturbed = runHeadlessReplay(recorded, {
      onBeforeTic: (ticIndex, lvl) => {
        if (ticIndex === 50 && lvl.player.mo) {
          lvl.player.mo.x = (lvl.player.mo.x + 1) | 0;
        }
      },
    });
    assert.equal(xPerturbed.recorder.syncStatus, 'desync');
    assert.ok(xPerturbed.recorder.desync);
    assert.equal(xPerturbed.recorder.desync.tic, 70);
    assert.ok(xPerturbed.recorder.desync.fields.includes('x'));
    assert.equal(xPerturbed.recorder.verifiedChecksums, 1, 'tic 35 matched before tic 50 perturbation');

    // 2. Perturb prndIndex on tic 80 -> first caught at checksum tic 105!
    const rngPerturbed = runHeadlessReplay(recorded, {
      onBeforeTic: (ticIndex) => {
        if (ticIndex === 80) {
          const { rndIndex, prndIndex } = randomIndices();
          M_SetRandom(rndIndex, (prndIndex + 7) & 0xff);
        }
      },
    });
    assert.equal(rngPerturbed.recorder.syncStatus, 'desync');
    assert.equal(rngPerturbed.recorder.desync?.tic, 105);
    assert.ok(rngPerturbed.recorder.desync?.fields.includes('prndindex'));

    // 3. Perturb vertical pitch on tic 10 -> first caught at checksum tic 35!
    const pitchPerturbed = runHeadlessReplay(recorded, {
      onBeforeTic: (ticIndex, lvl) => {
        if (ticIndex === 10) lvl.player.pitch = 0.123;
      },
    });
    assert.equal(pitchPerturbed.recorder.syncStatus, 'desync');
    assert.equal(pitchPerturbed.recorder.desync?.tic, 35);
    assert.ok(pitchPerturbed.recorder.desync?.fields.includes('pitch'));
  });

  it('vanilla Doom 1.9 .lmp export produces a valid header + tic stream matching DEMO1 bit-for-bit, and rejects extended runs', () => {
    const demo1 = readDemo(wad, 'DEMO1');
    const level = setupFreshLevel(`E${demo1.episode}M${demo1.map}`, demo1.skill);
    const p = level.player;
    const recorder = new InputRecorder();
    recorder.startRecording({
      kind: 'fresh',
      level,
      skill: demo1.skill,
      wadMeta,
      settings: DEFAULT_SETTINGS,
    });
    const N = 200;
    for (let t = 0; t < N; t++) {
      const c = demo1.cmds[t];
      p.cmd.forwardMove = c.forwardMove;
      p.cmd.sideMove = c.sideMove;
      p.cmd.angleTurn = c.angleTurn;
      p.cmd.buttons = c.buttons;
      recorder.recordPreTic(p.cmd, { pitch: 0, autoAim: true });
      P_Ticker([p]);
      recorder.recordPostTic(level);
    }
    const expectedAt200 = captureSyncChecksum(N, level);
    const recorded = recorder.stopRecording(level)!;

    const compat = checkVanillaLmpCompatibility(recorded);
    assert.equal(compat.compatible, true);
    assert.deepEqual(compat.reasons, []);
    assert.equal(compat.quantizedAngles, false);

    const lmpBytes = exportRecordingToLmp(recorded);
    assert.equal(lmpBytes.length, 13 + N * 4 + 1);
    assert.equal(lmpBytes[0], 109, 'Doom 1.9 version byte');
    assert.equal(lmpBytes[1], demo1.skill);
    assert.equal(lmpBytes[2], demo1.episode);
    assert.equal(lmpBytes[3], demo1.map);
    assert.equal(lmpBytes[9], 1, 'player 0 in game');
    assert.equal(lmpBytes[lmpBytes.length - 1], DEMOMARKER);

    // Round-trip through parseDemoBytes + importLmpToRecording and replay!
    const parsedDemo = parseDemoBytes('EXPORT.LMP', lmpBytes);
    assert.equal(parsedDemo.cmds.length, N);
    const importedRec = importLmpToRecording('EXPORT.LMP', lmpBytes, wadMeta);
    assert.equal(importedRec.sourceFormat, 'lmp');
    const replayed = runHeadlessReplay(importedRec);
    assert.equal(replayed.recorder.syncStatus, 'na');
    assert.deepEqual(compareChecksums(expectedAt200, replayed.finalChecksum), []);

    // Extended runs (mouselook pitch or snapshot start) must report incompatible for vanilla .lmp.
    const pitchedRec: InputRecording = {
      ...recorded,
      tics: [[50, 0, 0, 0, { p: 0.25 }]],
    };
    const pitchCompat = checkVanillaLmpCompatibility(pitchedRec);
    assert.equal(pitchCompat.compatible, false);
    assert.ok(pitchCompat.reasons.some((r) => /pitch/i.test(r)));
    assert.throws(() => exportRecordingToLmp(pitchedRec));

    const snapRec: InputRecording = {
      ...recorded,
      start: { ...recorded.start, kind: 'snapshot' },
    };
    assert.equal(checkVanillaLmpCompatibility(snapRec).compatible, false);
  });

  it('detects WAD fingerprint mismatch with clear warning and rejects malformed/untrusted files safely', () => {
    const level = setupFreshLevel('E1M1', 2);
    const recorder = new InputRecorder();
    recorder.startRecording({
      kind: 'fresh',
      level,
      skill: 2,
      wadMeta,
      settings: DEFAULT_SETTINGS,
    });
    recorder.recordPreTic({ forwardMove: 25, sideMove: 0, angleTurn: 0, buttons: 0 }, { pitch: 0, autoAim: true });
    P_Ticker([level.player]);
    recorder.recordPostTic(level);
    const valid = recorder.stopRecording(level)!;
    const validJson = serializeRecording(valid);

    // Different WAD fingerprint emits a clear warning while still loading playable map!
    const otherWadMeta: RecordingWadMeta = {
      ...wadMeta,
      fileName: 'DOOM.WAD',
      title: 'The Ultimate DOOM (DOOM.WAD)',
      gameMode: 'retail',
      byteLength: 12_408_292,
      fingerprint: 'deadbeefcafebabe',
    };
    const mismatch = parseRecordingJson(validJson, wad, otherWadMeta);
    assert.equal(mismatch.ok, true);
    if (!mismatch.ok) throw new Error(mismatch.error);
    assert.ok(mismatch.wadWarning && mismatch.wadWarning.includes('WAD mismatch'));

    // Reject invalid JSON, wrong magic/version, path traversal map, unavailable map, disallowed console verb.
    assert.equal(parseRecordingJson('', wad, wadMeta).ok, false);
    assert.equal(parseRecordingJson('{not json', wad, wadMeta).ok, false);
    assert.equal(parseRecordingJson(JSON.stringify({ ...valid, magic: 'NOPE' }), wad, wadMeta).ok, false);
    assert.equal(parseRecordingJson(JSON.stringify({ ...valid, version: 99 }), wad, wadMeta).ok, false);
    assert.equal(
      parseRecordingJson(JSON.stringify({ ...valid, start: { ...valid.start, map: '../../etc/passwd' } }), wad, wadMeta).ok,
      false,
    );
    assert.equal(
      parseRecordingJson(JSON.stringify({ ...valid, start: { ...valid.start, map: 'E4M1' } }), wad, wadMeta).ok,
      false,
    );
    assert.equal(
      parseRecordingJson(
        JSON.stringify({ ...valid, tics: [[0, 0, 0, 0, { ev: [{ t: 'console', cmd: 'eval alert(1)' }] }]] }),
        wad,
        wadMeta,
      ).ok,
      false,
    );
    assert.equal(
      parseRecordingJson(
        JSON.stringify({ ...valid, start: { ...valid.start, kind: 'snapshot', snapshot: { magic: 'BAD' } } }),
        wad,
        wadMeta,
      ).ok,
      false,
    );
  });

  it('replay speed clock, pause/resume, takeOverPlay, filenames, and debug snapshot formatting work cleanly', () => {
    const level = setupFreshLevel('E1M1', 2);
    const rec = new InputRecorder();
    rec.startRecording({ kind: 'fresh', level, skill: 2, wadMeta, settings: DEFAULT_SETTINGS });
    for (let i = 0; i < 10; i++) {
      rec.recordPreTic({ forwardMove: 25, sideMove: 0, angleTurn: 0, buttons: 0 }, { pitch: 0, autoAim: true });
      P_Ticker([level.player]);
      rec.recordPostTic(level);
    }
    const finished = rec.stopRecording(level)!;
    assert.equal(finished.magic, RECORDING_MAGIC);
    assert.equal(finished.version, RECORDING_VERSION);
    assert.ok(isRecordingFileName(makeRecordingFileName(finished, 'doomrec.json')));
    assert.ok(isRecordingFileName(makeRecordingFileName(finished, 'lmp')));
    assert.equal(isRecordingFileName('DOOM.WAD'), false);

    rec.startReplay(finished, 'sample.doomrec.json');
    assert.equal(rec.mode, 'replaying');
    assert.equal(rec.replaySpeed, 1);
    assert.equal(rec.advanceReplayClock(MS_PER_TIC * 1.05), 1);

    rec.setReplaySpeed(0.25);
    assert.equal(rec.advanceReplayClock(MS_PER_TIC * 2), 0);
    assert.equal(rec.advanceReplayClock(MS_PER_TIC * 2.1), 1);

    rec.setReplaySpeed(4);
    assert.equal(rec.advanceReplayClock(MS_PER_TIC * 1.05), 4);

    rec.setReplayPaused(true);
    assert.equal(rec.advanceReplayClock(MS_PER_TIC * 5), 0);

    rec.takeOverPlay();
    assert.equal(rec.mode, 'idle');

    const dbg = formatDebugSnapshot({
      mode: 'replaying',
      tic: 70,
      totalTics: 140,
      map: 'E1M1',
      skill: 2,
      levelTime: 70,
      x: 1056 * 65536,
      y: -3616 * 65536,
      z: 0,
      angle: 0x40000000,
      pitch: 0.1,
      prndindex: 42,
      health: 100,
      armorPoints: 0,
      ammo: [50, 0, 0, 0],
      syncStatus: 'ok',
      verifiedChecksums: 2,
      totalChecksums: 4,
      desync: null,
      wadTitle: wadInfo.title,
      wadFingerprint: wadMeta.fingerprint,
      renderer: 'webgpu',
      renderPack: 'retro',
      waterPbr: false,
    });
    assert.ok(dbg.includes('Tic: 70 / 140'));
    assert.ok(dbg.includes('Yaw 90.0°'));
    assert.ok(dbg.includes('OK (2/4 checksums verified)'));
  });

  it('src/input-recorder-ui.ts avoids unsafe DOM sinks (innerHTML / alert / confirm)', () => {
    const uiSource = readFileSync('./src/input-recorder-ui.ts', 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/[^\n]*/g, '');
    assert.equal(/\binnerHTML\s*=/.test(uiSource), false, 'must never assign innerHTML');
    assert.equal(/\bouterHTML\s*=/.test(uiSource), false, 'must never assign outerHTML');
    assert.equal(/\binsertAdjacentHTML\s*\(/.test(uiSource), false, 'must never call insertAdjacentHTML');
    assert.equal(/\bdocument\.write\s*\(/.test(uiSource), false, 'must never call document.write');
    assert.equal(/\b(alert|confirm|prompt)\s*\(/.test(uiSource), false, 'must never call alert/confirm/prompt');
  });
});
