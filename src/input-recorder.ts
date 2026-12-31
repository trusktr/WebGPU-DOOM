// Deterministic, tick-accurate gameplay input recording & replay engine.
//
// Captures every 35 Hz playsim TicCmd plus non-vanilla extended inputs (vertical
// mouselook pitch, mid-session auto-aim toggles, touch weapon selections,
// cheats, console commands, automap toggles, respawns, and level transitions)
// alongside periodic full-state sync checksums.
//
// Supports BOTH:
//   - Fresh map start recordings (clean map + skill + prndindex=0; exportable
//     to lossless `.doomrec.json` AND vanilla Doom 1.9 `.lmp` when no extended
//     features were used), and
//   - Mid-game snapshot recordings (complete deterministic `SaveGameData` +
//     exact blockmap/sector linked-list order + pitch/autoAim/onGround), so a
//     developer can hit Record right before reproducing a bug without restarting
//     the level.
//
// Backend- and DOM-independent so the browser loop and Node unit tests share
// one source of truth.

import { DEMOMARKER, parseDemoBytes, type TicCmd } from './demo.js';
import type { FilterConfig } from './filter-config.js';
import { G_LoadLevel, type Level, type LevelOptions } from './g_level.js';
import { FRACUNIT } from './m_fixed.js';
import { randomIndices } from './m_random.js';
import { P_RestoreBlockLinkOrder, P_SnapshotBlockLinkOrder } from './p_blockmap.js';
import type { PMobj } from './p_local.js';
import {
  P_DeserializeGame,
  P_GetLiveMobjIdMap,
  P_SerializeGame,
  P_ValidateSaveData,
  type SaveGameData,
} from './p_saveg.js';
import { P_RestoreButtons, type SavedButton } from './p_switch.js';
import { allThinkers } from './p_tick.js';
import { P_LevelTime } from './p_ticker.js';
import { isOnGround, P_SetOnGround } from './p_user.js';
import { MS_PER_TIC, TICRATE } from './pause.js';
import type { GameMode, Wad, WadInfo } from './wad.js';

export const RECORDING_MAGIC = 'WEBGPU_DOOM_REC';
export const RECORDING_VERSION = 1;
/** Capture a state sync checksum every 35 tics (1 second) + always on final tic. */
export const CHECKSUM_INTERVAL_TICS = TICRATE;
/** Upload/parse safety cap (64 MB) to prevent browser memory DoS on untrusted files. */
export const MAX_RECORDING_BYTES = 64 * 1024 * 1024;
/** Maximum accepted tic count (~8 hours at 35 Hz). */
export const MAX_RECORDING_TICS = 1_000_000;
/** Allowed replay speed multipliers. */
export const REPLAY_SPEEDS = [0.25, 0.5, 1, 2, 4] as const;
export type ReplaySpeed = (typeof REPLAY_SPEEDS)[number];

/** Allowed console command verbs when replaying recorded console events. */
export const ALLOWED_REPLAY_CONSOLE_VERBS: ReadonlySet<string> = new Set([
  'god',
  'noclip',
  'warp',
  'map',
  'give',
  'kill',
  'skill',
]);

export interface RecordingWadMeta {
  fileName: string;
  title: string;
  gameMode: GameMode;
  byteLength: number;
  /** 16-char hex 64-bit content fingerprint from `wad.contentFingerprint()`. */
  fingerprint: string;
  pwadNames: string[];
}

export interface RecordingSettings {
  autoAim: boolean;
  verticalLook: boolean;
  mouseMove: boolean;
  invertY: boolean;
  alwaysRun: boolean;
  crosshair: boolean;
  sensitivity: number;
  renderPack: string;
  filters: FilterConfig | null;
  waterPbr: boolean;
  renderer: 'webgpu' | 'webgl2';
  screenSize: number;
}

export interface RecordingStartState {
  kind: 'fresh' | 'snapshot';
  map: string;
  skill: number;
  fastMonsters: boolean;
  respawnMonsters: boolean;
  noMonsters: boolean;
  levelTime: number;
  rndIndex: number;
  prndIndex: number;
  pitch: number;
  autoAim: boolean;
  onGround: boolean;
  automapActive: boolean;
  /** Present iff kind === 'snapshot'. */
  snapshot?: SaveGameData;
  /** Exact head-to-tail mobj ID order for blockmap cells with >= 2 mobjs. */
  blockLinkOrders?: Array<[number, number[]]>;
  /** Exact head-to-tail mobj ID order for sectors with >= 2 mobjs. */
  sectorThingOrders?: Array<[number, number[]]>;
}

export type TicEvent =
  | { t: 'cheat'; text: string }
  | { t: 'console'; cmd: string }
  | { t: 'automap'; active: boolean }
  | { t: 'respawn' }
  | { t: 'nextLevel'; map: string; secret: boolean };

export interface RecordedTicExtras {
  /** Exact post-buildTicCmd player pitch (radians) when modified on this tic. */
  p?: number;
  /** Player autoAim setting when toggled on this tic. */
  aa?: boolean;
  /** Direct weapon switch via `P_SetPendingWeapon` (touch cycling). */
  w?: number;
  /** Non-TicCmd gameplay events executed on this tic. */
  ev?: TicEvent[];
}

/**
 * Compact per-tic entry: `[forwardMove, sideMove, angleTurn, buttons]` plus an
 * optional 5th element carrying non-vanilla extras only when needed.
 */
export type RecordedTic =
  | [forwardMove: number, sideMove: number, angleTurn: number, buttons: number]
  | [forwardMove: number, sideMove: number, angleTurn: number, buttons: number, extras: RecordedTicExtras];

export interface SyncChecksum {
  /** 1-based count of tics executed in this recording (after tic index `tic - 1`). */
  tic: number;
  map: string;
  levelTime: number;
  /** Raw fixed_t player coordinates. */
  x: number;
  y: number;
  z: number;
  /** Unsigned 32-bit BAM angle. */
  angle: number;
  /** Exact vertical mouselook pitch in radians. */
  pitch: number;
  /** Gameplay RNG index (0..255). */
  prndindex: number;
  /** Menu/non-gameplay RNG index (0..255). */
  rndindex: number;
  health: number;
  ammo: [number, number, number, number];
  armorPoints: number;
  /** 32-bit order-independent hash of all live mobjs & sector heights/lights. */
  worldHash: number;
}

export interface InputRecording {
  magic: typeof RECORDING_MAGIC;
  version: typeof RECORDING_VERSION;
  /** ISO 8601 UTC timestamp when recording began. */
  createdAt: string;
  /** 'doomrec' for native recordings, 'lmp' when imported from a vanilla .lmp file. */
  sourceFormat?: 'doomrec' | 'lmp';
  wad: RecordingWadMeta;
  settings: RecordingSettings;
  start: RecordingStartState;
  tics: RecordedTic[];
  checksums: SyncChecksum[];
}

export interface DesyncInfo {
  tic: number;
  fields: string[];
  expected: SyncChecksum;
  actual: SyncChecksum;
}

export type RecorderMode = 'idle' | 'armed' | 'recording' | 'replaying';
export type SyncStatus = 'none' | 'pending' | 'ok' | 'desync' | 'na';

export interface VanillaLmpCompatibility {
  compatible: boolean;
  reasons: string[];
  /** True when any angleTurn is not a multiple of 256 (will be 8-bit rounded for .lmp). */
  quantizedAngles: boolean;
}

export interface ParseRecordingResult {
  ok: true;
  recording: InputRecording;
  wadWarning: string | null;
}

export interface ParseRecordingError {
  ok: false;
  error: string;
}

// --- WAD metadata helpers ---------------------------------------------------

export function buildRecordingWadMeta(wad: Pick<Wad, 'contentFingerprint'>, wadInfo: WadInfo): RecordingWadMeta {
  return {
    fileName: wadInfo.fileName,
    title: wadInfo.title,
    gameMode: wadInfo.gameMode,
    byteLength: wadInfo.byteLength,
    fingerprint: wad.contentFingerprint(),
    pwadNames: [...wadInfo.pwadNames],
  };
}

export function checkWadCompatibility(
  recWad: RecordingWadMeta,
  currentWad: RecordingWadMeta,
): string | null {
  if (recWad.fingerprint && currentWad.fingerprint && recWad.fingerprint === currentWad.fingerprint) {
    return null;
  }
  if (!recWad.fingerprint) {
    // Imported .lmp without a fingerprint header.
    return null;
  }
  const recHash = recWad.fingerprint.slice(0, 8);
  const curHash = currentWad.fingerprint.slice(0, 8);
  return (
    `WAD mismatch: recorded on ${recWad.title} (${recWad.byteLength} B, #${recHash}), `
    + `current WAD is ${currentWad.title} (${currentWad.byteLength} B, #${curHash}) — replay may desync.`
  );
}

// --- Sector thingList order snapshot/restore --------------------------------

export function snapshotSectorThingOrders(
  level: Level,
  mobjIdOf: ReadonlyMap<PMobj, number>,
): Array<[number, number[]]> {
  const out: Array<[number, number[]]> = [];
  for (let i = 0; i < level.sim.sectors.length; i++) {
    let m = level.sim.sectors[i].thingList;
    if (!m || !m.snext) continue;
    const ids: number[] = [];
    while (m) {
      const id = mobjIdOf.get(m);
      if (id !== undefined) ids.push(id);
      m = m.snext;
    }
    if (ids.length >= 2) out.push([i, ids]);
  }
  return out;
}

export function restoreSectorThingOrders(
  level: Level,
  orders: ReadonlyArray<readonly [number, readonly number[]]>,
  mobjById: ReadonlyMap<number, PMobj>,
): void {
  for (const [secIdx, ids] of orders) {
    if (!Number.isInteger(secIdx) || secIdx < 0 || secIdx >= level.sim.sectors.length) continue;
    const sec = level.sim.sectors[secIdx];
    const existing = new Set<PMobj>();
    for (let m = sec.thingList; m; m = m.snext) existing.add(m);
    if (existing.size < 2) continue;
    const ordered: PMobj[] = [];
    const seen = new Set<PMobj>();
    for (const id of ids) {
      const mo = mobjById.get(id);
      if (mo && existing.has(mo) && !seen.has(mo)) {
        seen.add(mo);
        ordered.push(mo);
      }
    }
    for (const mo of existing) {
      if (!seen.has(mo)) ordered.push(mo);
    }
    sec.thingList = ordered[0] ?? null;
    for (let i = 0; i < ordered.length; i++) {
      ordered[i].sprev = i > 0 ? ordered[i - 1] : null;
      ordered[i].snext = i + 1 < ordered.length ? ordered[i + 1] : null;
    }
  }
}

// --- Deterministic world hash & sync checksum -------------------------------

function normalizeZero(n: number): number {
  return n === 0 ? 0 : n;
}

/**
 * Pure read-only 32-bit hash of every live mobj's coordinates/momentum/state/HP
 * and every sector's floor/ceiling/light level (mirrors tools/demotrace.ts's CK
 * invariant without drawing from P_Random or mutating playsim globals).
 */
export function captureWorldHash(level: Level): number {
  let sx = 0, sy = 0, sz = 0;
  let smx = 0, smy = 0, smz = 0;
  let sst = 0, shp = 0, smc = 0, smd = 0, count = 0;
  for (const th of allThinkers()) {
    if (th.removed || !th.mobj) continue;
    const m = th.mobj;
    sx = (sx + m.x) | 0;
    sy = (sy + m.y) | 0;
    sz = (sz + m.z) | 0;
    smx = (smx + m.momx) | 0;
    smy = (smy + m.momy) | 0;
    smz = (smz + m.momz) | 0;
    sst = (sst + m.state) | 0;
    shp = (shp + m.health) | 0;
    smc = (smc + m.moveCount) | 0;
    smd = (smd + m.moveDir) | 0;
    count++;
  }
  let sf = 0, sc = 0, sl = 0;
  for (const sec of level.sim.sectors) {
    sf = (sf + sec.floorHeight) | 0;
    sc = (sc + sec.ceilingHeight) | 0;
    sl = (sl + sec.lightLevel) | 0;
  }
  let h = 0x811c9dc5 | 0;
  const mix = (v: number): void => {
    h = Math.imul(h ^ (v | 0), 0x01000193);
  };
  mix(sx); mix(sy); mix(sz);
  mix(smx); mix(smy); mix(smz);
  mix(sst); mix(shp); mix(smc); mix(smd); mix(count);
  mix(sf); mix(sc); mix(sl);
  return h >>> 0;
}

/** Capture a complete per-tic state checksum (pure read, zero RNG draws). */
export function captureSyncChecksum(tic: number, level: Level): SyncChecksum {
  const p = level.player;
  const mo = p.mo!;
  const { rndIndex, prndIndex } = randomIndices();
  return {
    tic,
    map: level.map.name,
    levelTime: P_LevelTime(),
    x: mo.x | 0,
    y: mo.y | 0,
    z: mo.z | 0,
    angle: mo.angle >>> 0,
    pitch: normalizeZero(p.pitch),
    prndindex: prndIndex,
    rndindex: rndIndex,
    health: p.health | 0,
    ammo: [p.ammo[0] | 0, p.ammo[1] | 0, p.ammo[2] | 0, p.ammo[3] | 0],
    armorPoints: p.armorPoints | 0,
    worldHash: captureWorldHash(level),
  };
}

/** Compare two sync checksums and return every divergent field name (empty = exact match). */
export function compareChecksums(expected: SyncChecksum, actual: SyncChecksum): string[] {
  const diffs: string[] = [];
  if (expected.map !== actual.map) diffs.push('map');
  if (expected.levelTime !== actual.levelTime) diffs.push('levelTime');
  if (expected.x !== actual.x) diffs.push('x');
  if (expected.y !== actual.y) diffs.push('y');
  if (expected.z !== actual.z) diffs.push('z');
  if ((expected.angle >>> 0) !== (actual.angle >>> 0)) diffs.push('angle');
  if (normalizeZero(expected.pitch) !== normalizeZero(actual.pitch)) diffs.push('pitch');
  if (expected.prndindex !== actual.prndindex) diffs.push('prndindex');
  if (expected.health !== actual.health) diffs.push('health');
  if (
    expected.ammo[0] !== actual.ammo[0]
    || expected.ammo[1] !== actual.ammo[1]
    || expected.ammo[2] !== actual.ammo[2]
    || expected.ammo[3] !== actual.ammo[3]
  ) {
    diffs.push('ammo');
  }
  if (expected.armorPoints !== actual.armorPoints) diffs.push('armorPoints');
  if ((expected.worldHash >>> 0) !== (actual.worldHash >>> 0)) diffs.push('worldHash');
  return diffs;
}

// --- Snapshot capture & level restore helpers -------------------------------

export interface CaptureStartOptions {
  kind: 'fresh' | 'snapshot';
  level: Level;
  skill: number;
  noMonsters?: boolean;
  automapActive?: boolean;
}

/** Capture the exact initial state needed to faithfully restart this recording. */
export function captureStartState(opts: CaptureStartOptions): RecordingStartState {
  const { kind, level, skill } = opts;
  const p = level.player;
  const { rndIndex, prndIndex } = randomIndices();

  if (kind === 'fresh') {
    return {
      kind: 'fresh',
      map: level.map.name,
      skill,
      fastMonsters: level.fastMonsters,
      respawnMonsters: level.respawnMonsters,
      noMonsters: Boolean(opts.noMonsters),
      levelTime: 0,
      rndIndex: 0,
      prndIndex: 0,
      pitch: normalizeZero(p.pitch),
      autoAim: p.autoAim,
      onGround: isOnGround(),
      automapActive: Boolean(opts.automapActive),
    };
  }

  const snapshot = P_SerializeGame(level, skill, 'REC START');
  const { byMobj } = P_GetLiveMobjIdMap();
  const blockLinkOrders = P_SnapshotBlockLinkOrder(byMobj);
  const sectorThingOrders = snapshotSectorThingOrders(level, byMobj);

  return {
    kind: 'snapshot',
    map: level.map.name,
    skill,
    fastMonsters: level.fastMonsters,
    respawnMonsters: level.respawnMonsters,
    noMonsters: Boolean(opts.noMonsters),
    levelTime: P_LevelTime(),
    rndIndex,
    prndIndex,
    pitch: normalizeZero(p.pitch),
    autoAim: p.autoAim,
    onGround: isOnGround(),
    automapActive: Boolean(opts.automapActive),
    snapshot,
    blockLinkOrders: blockLinkOrders.length > 0 ? blockLinkOrders : undefined,
    sectorThingOrders: sectorThingOrders.length > 0 ? sectorThingOrders : undefined,
  };
}

export interface RestoredRecordingLevel {
  level: Level;
  skill: number;
  buttons?: SavedButton[];
}

/**
 * Restore the exact initial playsim state from `recording.start`.
 * Callers in the browser should pass `buttons` to `installLevel(level, buttons)`
 * and then re-apply `level.player.pitch = start.pitch` and
 * `level.player.autoAim = start.autoAim` after `swap()`.
 */
export function restoreStartState(wad: Wad, start: RecordingStartState): RestoredRecordingLevel {
  const levelOpts: LevelOptions = {
    fastMonsters: start.fastMonsters,
    respawnMonsters: start.respawnMonsters,
    noMonsters: start.noMonsters,
  };

  if (start.kind === 'fresh') {
    const level = G_LoadLevel(wad, start.map, start.skill, undefined, levelOpts);
    level.player.pitch = normalizeZero(start.pitch);
    level.player.autoAim = start.autoAim;
    P_SetOnGround(start.onGround);
    return { level, skill: start.skill };
  }

  if (!start.snapshot) {
    throw new Error('Snapshot recording is missing serialized state');
  }
  const restored = P_DeserializeGame(wad, start.snapshot, levelOpts);
  const { byId } = P_GetLiveMobjIdMap();
  if (start.blockLinkOrders && start.blockLinkOrders.length > 0) {
    P_RestoreBlockLinkOrder(start.blockLinkOrders, byId);
  }
  if (start.sectorThingOrders && start.sectorThingOrders.length > 0) {
    restoreSectorThingOrders(restored.level, start.sectorThingOrders, byId);
  }
  if (restored.buttons.length > 0) {
    P_RestoreButtons(restored.buttons);
  }
  restored.level.player.pitch = normalizeZero(start.pitch);
  restored.level.player.autoAim = start.autoAim;
  P_SetOnGround(start.onGround);
  return {
    level: restored.level,
    skill: restored.skill,
    buttons: restored.buttons,
  };
}

// --- Serialization & strict validation (.doomrec.json) ----------------------

export function serializeRecording(recording: InputRecording): string {
  return JSON.stringify(recording);
}

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);
const isFiniteNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isBool = (v: unknown): v is boolean => typeof v === 'boolean';
const isStr = (v: unknown): v is string => typeof v === 'string';
const VALID_MAP_RE = /^E[1-9]M[1-9]$/;

function validateOrders(raw: unknown): Array<[number, number[]]> | undefined | null {
  if (raw === undefined) return undefined;
  if (!Array.isArray(raw)) return null;
  const out: Array<[number, number[]]> = [];
  for (const entry of raw) {
    if (!Array.isArray(entry) || entry.length !== 2) return null;
    const [idx, ids] = entry;
    if (!isInt(idx) || idx < 0 || !Array.isArray(ids) || !ids.every((n) => isInt(n) && n >= 0)) {
      return null;
    }
    out.push([idx, ids]);
  }
  return out;
}

function validateTicEvent(raw: unknown): TicEvent | null {
  if (!isObj(raw) || !isStr(raw.t)) return null;
  switch (raw.t) {
    case 'cheat':
      if (!isStr(raw.text) || raw.text.length === 0 || raw.text.length > 64 || !/^[a-z0-9]+$/i.test(raw.text)) {
        return null;
      }
      return { t: 'cheat', text: raw.text.toLowerCase() };
    case 'console': {
      if (!isStr(raw.cmd) || raw.cmd.length === 0 || raw.cmd.length > 128) return null;
      const trimmed = raw.cmd.trim();
      const verb = trimmed.split(/\s+/)[0]?.toLowerCase() ?? '';
      if (!ALLOWED_REPLAY_CONSOLE_VERBS.has(verb)) return null;
      return { t: 'console', cmd: trimmed };
    }
    case 'automap':
      if (!isBool(raw.active)) return null;
      return { t: 'automap', active: raw.active };
    case 'respawn':
      return { t: 'respawn' };
    case 'nextLevel':
      if (!isStr(raw.map) || !VALID_MAP_RE.test(raw.map) || !isBool(raw.secret)) return null;
      return { t: 'nextLevel', map: raw.map, secret: raw.secret };
    default:
      return null;
  }
}

function validateTic(raw: unknown): RecordedTic | null {
  if (!Array.isArray(raw) || (raw.length !== 4 && raw.length !== 5)) return null;
  const [f, s, a, b, ex] = raw;
  if (!isInt(f) || f < -128 || f > 127) return null;
  if (!isInt(s) || s < -128 || s > 127) return null;
  if (!isInt(a) || a < -32768 || a > 65535) return null;
  const normA = (a << 16) >> 16;
  if (!isInt(b) || b < 0 || b > 255) return null;
  if (raw.length === 4 || ex === undefined) {
    return [f, s, normA, b];
  }
  if (!isObj(ex)) return null;
  const extras: RecordedTicExtras = {};
  if (ex.p !== undefined) {
    if (!isFiniteNum(ex.p) || Math.abs(ex.p) > Math.PI) return null;
    extras.p = normalizeZero(ex.p);
  }
  if (ex.aa !== undefined) {
    if (!isBool(ex.aa)) return null;
    extras.aa = ex.aa;
  }
  if (ex.w !== undefined) {
    if (!isInt(ex.w) || ex.w < 0 || ex.w >= 9) return null;
    extras.w = ex.w;
  }
  if (ex.ev !== undefined) {
    if (!Array.isArray(ex.ev) || ex.ev.length > 32) return null;
    const evs: TicEvent[] = [];
    for (const item of ex.ev) {
      const parsed = validateTicEvent(item);
      if (!parsed) return null;
      evs.push(parsed);
    }
    if (evs.length > 0) extras.ev = evs;
  }
  return Object.keys(extras).length > 0 ? [f, s, normA, b, extras] : [f, s, normA, b];
}

function validateChecksum(raw: unknown): SyncChecksum | null {
  if (!isObj(raw)) return null;
  if (!isInt(raw.tic) || raw.tic < 1) return null;
  if (!isStr(raw.map) || !VALID_MAP_RE.test(raw.map)) return null;
  if (!isInt(raw.levelTime) || raw.levelTime < 0) return null;
  if (!isInt(raw.x) || !isInt(raw.y) || !isInt(raw.z)) return null;
  if (!isFiniteNum(raw.angle) || !Number.isInteger(raw.angle)) return null;
  if (!isFiniteNum(raw.pitch)) return null;
  if (!isInt(raw.prndindex) || raw.prndindex < 0 || raw.prndindex > 255) return null;
  const rndindex = raw.rndindex === undefined ? 0 : raw.rndindex;
  if (!isInt(rndindex) || rndindex < 0 || rndindex > 255) return null;
  if (!isInt(raw.health)) return null;
  if (!Array.isArray(raw.ammo) || raw.ammo.length !== 4 || !raw.ammo.every(isInt)) return null;
  const armorPoints = raw.armorPoints === undefined ? 0 : raw.armorPoints;
  if (!isInt(armorPoints)) return null;
  const worldHash = raw.worldHash === undefined ? 0 : raw.worldHash;
  if (!isFiniteNum(worldHash) || !Number.isInteger(worldHash)) return null;
  return {
    tic: raw.tic,
    map: raw.map,
    levelTime: raw.levelTime,
    x: raw.x,
    y: raw.y,
    z: raw.z,
    angle: raw.angle >>> 0,
    pitch: normalizeZero(raw.pitch),
    prndindex: raw.prndindex,
    rndindex,
    health: raw.health,
    ammo: [raw.ammo[0], raw.ammo[1], raw.ammo[2], raw.ammo[3]],
    armorPoints,
    worldHash: worldHash >>> 0,
  };
}

/**
 * Strictly parse and validate an untrusted `.doomrec.json` string against
 * bounds, schema, and the currently loaded WAD.
 */
export function parseRecordingJson(
  text: string,
  wad: Wad,
  currentWadMeta?: RecordingWadMeta,
): ParseRecordingResult | ParseRecordingError {
  if (typeof text !== 'string' || text.length === 0) {
    return { ok: false, error: 'Recording file is empty.' };
  }
  if (text.length > MAX_RECORDING_BYTES) {
    return { ok: false, error: 'Recording file exceeds 64 MB size limit.' };
  }

  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Invalid JSON in recording file.' };
  }

  if (!isObj(raw)) return { ok: false, error: 'Recording root must be a JSON object.' };
  if (raw.magic !== RECORDING_MAGIC) {
    return { ok: false, error: `Unsupported recording format (expected ${RECORDING_MAGIC}).` };
  }
  if (raw.version !== RECORDING_VERSION) {
    return { ok: false, error: `Unsupported recording version ${String(raw.version)} (expected ${RECORDING_VERSION}).` };
  }

  // WAD metadata
  if (!isObj(raw.wad)) return { ok: false, error: 'Recording is missing WAD metadata.' };
  const wadMeta: RecordingWadMeta = {
    fileName: isStr(raw.wad.fileName) ? raw.wad.fileName.slice(0, 128) : 'doom1.wad',
    title: isStr(raw.wad.title) ? raw.wad.title.slice(0, 200) : 'DOOM WAD',
    gameMode: (raw.wad.gameMode === 'shareware' || raw.wad.gameMode === 'registered'
      || raw.wad.gameMode === 'retail' || raw.wad.gameMode === 'commercial')
      ? raw.wad.gameMode
      : 'shareware',
    byteLength: isInt(raw.wad.byteLength) && raw.wad.byteLength >= 0 ? raw.wad.byteLength : 0,
    fingerprint: isStr(raw.wad.fingerprint) && /^[0-9a-f]{16}$/i.test(raw.wad.fingerprint)
      ? raw.wad.fingerprint.toLowerCase()
      : '',
    pwadNames: Array.isArray(raw.wad.pwadNames)
      ? raw.wad.pwadNames.filter(isStr).slice(0, 32)
      : [],
  };

  // Start state
  if (!isObj(raw.start)) return { ok: false, error: 'Recording is missing start state.' };
  const kind = raw.start.kind;
  if (kind !== 'fresh' && kind !== 'snapshot') {
    return { ok: false, error: 'Recording start.kind must be "fresh" or "snapshot".' };
  }
  if (!isStr(raw.start.map) || !VALID_MAP_RE.test(raw.start.map)) {
    return { ok: false, error: `Invalid map name "${String(raw.start.map)}".` };
  }
  if (wad.checkNumForName(raw.start.map) < 0) {
    return {
      ok: false,
      error: `Map ${raw.start.map} is not in the currently loaded WAD (recording used ${wadMeta.title}).`,
    };
  }
  if (!isInt(raw.start.skill) || raw.start.skill < 0 || raw.start.skill > 4) {
    return { ok: false, error: `Invalid skill level (${String(raw.start.skill)}).` };
  }

  let validatedSnapshot: SaveGameData | undefined;
  if (kind === 'snapshot') {
    const validated = P_ValidateSaveData(raw.start.snapshot, wad);
    if (!validated) {
      return {
        ok: false,
        error: `Recording snapshot is invalid or incompatible with the loaded WAD (${wadMeta.title}).`,
      };
    }
    validatedSnapshot = validated;
  }

  const blockLinkOrders = validateOrders(raw.start.blockLinkOrders);
  if (blockLinkOrders === null) return { ok: false, error: 'Invalid blockLinkOrders in recording.' };
  const sectorThingOrders = validateOrders(raw.start.sectorThingOrders);
  if (sectorThingOrders === null) return { ok: false, error: 'Invalid sectorThingOrders in recording.' };

  const start: RecordingStartState = {
    kind,
    map: raw.start.map,
    skill: raw.start.skill,
    fastMonsters: Boolean(raw.start.fastMonsters),
    respawnMonsters: Boolean(raw.start.respawnMonsters),
    noMonsters: Boolean(raw.start.noMonsters),
    levelTime: isInt(raw.start.levelTime) && raw.start.levelTime >= 0 ? raw.start.levelTime : 0,
    rndIndex: isInt(raw.start.rndIndex) ? (raw.start.rndIndex & 0xff) : 0,
    prndIndex: isInt(raw.start.prndIndex) ? (raw.start.prndIndex & 0xff) : 0,
    pitch: isFiniteNum(raw.start.pitch) ? normalizeZero(raw.start.pitch) : 0,
    autoAim: isBool(raw.start.autoAim) ? raw.start.autoAim : true,
    onGround: isBool(raw.start.onGround) ? raw.start.onGround : true,
    automapActive: Boolean(raw.start.automapActive),
    snapshot: validatedSnapshot,
    blockLinkOrders,
    sectorThingOrders,
  };

  // Settings (tolerant defaults for forward/backward compatibility)
  const rawSet = isObj(raw.settings) ? raw.settings : {};
  const settings: RecordingSettings = {
    autoAim: isBool(rawSet.autoAim) ? rawSet.autoAim : start.autoAim,
    verticalLook: Boolean(rawSet.verticalLook),
    mouseMove: isBool(rawSet.mouseMove) ? rawSet.mouseMove : true,
    invertY: Boolean(rawSet.invertY),
    alwaysRun: Boolean(rawSet.alwaysRun),
    crosshair: Boolean(rawSet.crosshair),
    sensitivity: isInt(rawSet.sensitivity) ? Math.max(0, Math.min(20, rawSet.sensitivity)) : 10,
    renderPack: isStr(rawSet.renderPack) ? rawSet.renderPack.slice(0, 64) : 'retro',
    filters: isObj(rawSet.filters) ? (rawSet.filters as unknown as FilterConfig) : null,
    waterPbr: Boolean(rawSet.waterPbr),
    renderer: rawSet.renderer === 'webgl2' ? 'webgl2' : 'webgpu',
    screenSize: isInt(rawSet.screenSize) ? Math.max(3, Math.min(9, rawSet.screenSize)) : 7,
  };

  // Tics
  if (!Array.isArray(raw.tics)) return { ok: false, error: 'Recording is missing tics array.' };
  if (raw.tics.length > MAX_RECORDING_TICS) {
    return { ok: false, error: `Recording exceeds maximum tic count (${MAX_RECORDING_TICS}).` };
  }
  const tics: RecordedTic[] = [];
  for (let i = 0; i < raw.tics.length; i++) {
    const parsed = validateTic(raw.tics[i]);
    if (!parsed) return { ok: false, error: `Malformed tic entry at index ${i}.` };
    tics.push(parsed);
  }

  // Checksums
  if (!Array.isArray(raw.checksums)) return { ok: false, error: 'Recording is missing checksums array.' };
  const checksums: SyncChecksum[] = [];
  for (let i = 0; i < raw.checksums.length; i++) {
    const parsed = validateChecksum(raw.checksums[i]);
    if (!parsed) return { ok: false, error: `Malformed checksum entry at index ${i}.` };
    checksums.push(parsed);
  }

  const recording: InputRecording = {
    magic: RECORDING_MAGIC,
    version: RECORDING_VERSION,
    createdAt: isStr(raw.createdAt) ? raw.createdAt.slice(0, 64) : new Date().toISOString(),
    sourceFormat: raw.sourceFormat === 'lmp' ? 'lmp' : 'doomrec',
    wad: wadMeta,
    settings,
    start,
    tics,
    checksums,
  };

  const wadWarning = currentWadMeta ? checkWadCompatibility(wadMeta, currentWadMeta) : null;
  return { ok: true, recording, wadWarning };
}

// --- Vanilla Doom 1.9 .lmp export & import ----------------------------------

const EP_MAP_RE = /^E([1-4])M([1-9])$/;

/**
 * Determine whether `recording` can be exported cleanly to a vanilla Doom 1.9
 * `.lmp` demo lump (for Chocolate Doom 3.1.1 / `tools/visual-regression/`).
 */
export function checkVanillaLmpCompatibility(recording: InputRecording): VanillaLmpCompatibility {
  const reasons: string[] = [];
  if (recording.start.kind !== 'fresh') {
    reasons.push('Started mid-game from snapshot (vanilla .lmp requires fresh map start)');
  }
  if (!EP_MAP_RE.test(recording.start.map)) {
    reasons.push(`Map ${recording.start.map} is not E1M1..E4M9`);
  }
  if (!recording.start.autoAim) {
    reasons.push('Auto-aim disabled');
  }
  if (recording.start.pitch !== 0) {
    reasons.push('Non-zero vertical mouselook pitch');
  }
  let hasPitch = false;
  let hasAutoAimOff = false;
  let hasExtendedEvents = false;
  let quantizedAngles = false;
  for (const tic of recording.tics) {
    const angleTurn = tic[2];
    if ((angleTurn & 0xff) !== 0) quantizedAngles = true;
    const ex = tic[4];
    if (!ex) continue;
    if (ex.p !== undefined && ex.p !== 0) hasPitch = true;
    if (ex.aa === false) hasAutoAimOff = true;
    if (ex.w !== undefined || (ex.ev && ex.ev.length > 0)) hasExtendedEvents = true;
  }
  if (hasPitch && !reasons.includes('Non-zero vertical mouselook pitch')) {
    reasons.push('Uses vertical mouselook pitch');
  }
  if (hasAutoAimOff && !reasons.includes('Auto-aim disabled')) {
    reasons.push('Toggles auto-aim off mid-recording');
  }
  if (hasExtendedEvents) {
    reasons.push('Uses non-vanilla events (cheats, console, weapon cycle, or respawn)');
  }
  return {
    compatible: reasons.length === 0,
    reasons,
    quantizedAngles,
  };
}

/**
 * Encode a fresh-start recording into a valid Doom 1.9 `.lmp` binary stream
 * (13-byte header + 4 bytes/tic + 0x80 DEMOMARKER). Matches linuxdoom-1.10's
 * `G_RecordDemo` / `G_WriteDemoTiccmd` so Chocolate Doom 3.1.1 plays it cleanly.
 */
export function exportRecordingToLmp(recording: InputRecording): Uint8Array {
  const compat = checkVanillaLmpCompatibility(recording);
  if (!compat.compatible) {
    throw new Error(`Cannot export to vanilla .lmp: ${compat.reasons.join('; ')}`);
  }
  const m = EP_MAP_RE.exec(recording.start.map)!;
  const episode = Number(m[1]);
  const map = Number(m[2]);

  const out = new Uint8Array(13 + recording.tics.length * 4 + 1);
  out[0] = 109; // Doom 1.9 demo version (accepted by Chocolate Doom & WebGPU-DOOM)
  out[1] = recording.start.skill & 0xff;
  out[2] = episode & 0xff;
  out[3] = map & 0xff;
  out[4] = 0; // deathmatch = false
  out[5] = recording.start.respawnMonsters ? 1 : 0;
  out[6] = recording.start.fastMonsters ? 1 : 0;
  out[7] = recording.start.noMonsters ? 1 : 0;
  out[8] = 0; // consolePlayer = 0
  out[9] = 1; // player 0 in game
  out[10] = 0;
  out[11] = 0;
  out[12] = 0;

  let p = 13;
  for (const tic of recording.tics) {
    const f = Math.max(-128, Math.min(127, tic[0] | 0));
    const s = Math.max(-128, Math.min(127, tic[1] | 0));
    const a = tic[2] | 0;
    const b = tic[3] & 0xff;
    out[p++] = f & 0xff;
    out[p++] = s & 0xff;
    // Vanilla g_game.c G_WriteDemoTiccmd: `(cmd->angleturn + 128) >> 8`.
    out[p++] = ((a + 128) >> 8) & 0xff;
    out[p++] = b;
  }
  out[p] = DEMOMARKER;
  return out;
}

/**
 * Import a vanilla Doom 1.4–1.9 `.lmp` file into an `InputRecording` so it can
 * be replayed, paused, stepped tic-by-tic, or taken over in WebGPU-DOOM.
 */
export function importLmpToRecording(
  name: string,
  bytes: Uint8Array,
  currentWadMeta?: RecordingWadMeta,
): InputRecording {
  const demo = parseDemoBytes(name, bytes);
  const mapName = `E${demo.episode}M${demo.map}`;
  const tics: RecordedTic[] = demo.cmds.map((c) => [
    c.forwardMove,
    c.sideMove,
    (c.angleTurn << 16) >> 16,
    c.buttons,
  ]);
  return {
    magic: RECORDING_MAGIC,
    version: RECORDING_VERSION,
    createdAt: new Date().toISOString(),
    sourceFormat: 'lmp',
    wad: currentWadMeta ?? {
      fileName: 'doom1.wad',
      title: 'Vanilla .lmp Demo',
      gameMode: 'shareware',
      byteLength: 0,
      fingerprint: '',
      pwadNames: [],
    },
    settings: {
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
    },
    start: {
      kind: 'fresh',
      map: mapName,
      skill: demo.skill,
      fastMonsters: demo.fastParm,
      respawnMonsters: demo.respawnParm,
      noMonsters: demo.noMonsters,
      levelTime: 0,
      rndIndex: 0,
      prndIndex: 0,
      pitch: 0,
      autoAim: true,
      onGround: true,
      automapActive: false,
    },
    tics,
    checksums: [],
  };
}

// --- Filename & debug-info formatting helpers -------------------------------

/** Sanitize a download basename (alphanumeric, `-`, `_`, `.` only). */
export function makeRecordingFileName(recording: InputRecording, ext: 'doomrec.json' | 'lmp'): string {
  const mapPart = recording.start.map.toLowerCase().replace(/[^a-z0-9]/g, '');
  const stamp = recording.createdAt
    .replace(/[:.]/g, '-')
    .replace(/[^0-9A-Za-z-]/g, '')
    .slice(0, 19);
  const kindTag = recording.start.kind === 'snapshot' ? 'mid' : 'start';
  return `doom-${mapPart || 'e1m1'}-${kindTag}-${stamp || 'rec'}.${ext}`;
}

export function isRecordingFileName(fileName: string): boolean {
  return /\.(doomrec\.json|doomrec|json|lmp)$/i.test(fileName.trim());
}

export interface LiveDebugSnapshot {
  mode: RecorderMode;
  tic: number;
  totalTics: number;
  map: string;
  skill: number;
  levelTime: number;
  x: number;
  y: number;
  z: number;
  angle: number;
  pitch: number;
  prndindex: number;
  health: number;
  armorPoints: number;
  ammo: readonly number[];
  syncStatus: SyncStatus;
  verifiedChecksums: number;
  totalChecksums: number;
  desync: DesyncInfo | null;
  wadTitle: string;
  wadFingerprint: string;
  renderer: 'webgpu' | 'webgl2';
  renderPack: string;
  waterPbr: boolean;
  recordedRenderer?: 'webgpu' | 'webgl2';
  wadWarning?: string | null;
}

export function formatAngleDeg(bam: number): string {
  const deg = (((bam >>> 0) / 4294967296) * 360) % 360;
  return `${deg.toFixed(1)}°`;
}

export function formatPitchDeg(pitchRad: number): string {
  const deg = (pitchRad * 180) / Math.PI;
  const sign = deg > 0.05 ? '+' : '';
  return `${sign}${deg.toFixed(1)}°`;
}

/** Format a rich, copy-pasteable bug-report debug snapshot. */
export function formatDebugSnapshot(s: LiveDebugSnapshot): string {
  const xUnits = (s.x / FRACUNIT).toFixed(2);
  const yUnits = (s.y / FRACUNIT).toFixed(2);
  const zUnits = (s.z / FRACUNIT).toFixed(2);
  let syncLine = 'N/A';
  if (s.syncStatus === 'ok') syncLine = `OK (${s.verifiedChecksums}/${s.totalChecksums} checksums verified)`;
  else if (s.syncStatus === 'desync' && s.desync) {
    syncLine = `DESYNC @ tic ${s.desync.tic} (${s.desync.fields.join(', ')})`;
  } else if (s.syncStatus === 'pending') {
    syncLine = `Pending (${s.verifiedChecksums}/${s.totalChecksums})`;
  } else if (s.mode === 'recording') {
    syncLine = 'Recording';
  }
  const lines = [
    `WebGPU-DOOM State Snapshot`,
    `Mode: ${s.mode} | Tic: ${s.tic}${s.totalTics > 0 ? ` / ${s.totalTics}` : ''} | LevelTime: ${s.levelTime}`,
    `Map: ${s.map} | Skill: ${s.skill}`,
    `Pos: (${xUnits}, ${yUnits}, ${zUnits}) [fixed: ${s.x}, ${s.y}, ${s.z}]`,
    `View: Yaw ${formatAngleDeg(s.angle)} [bam: ${s.angle >>> 0}] | Pitch ${formatPitchDeg(s.pitch)} [rad: ${s.pitch}]`,
    `Player: HP ${s.health} | Armor ${s.armorPoints} | Ammo [${s.ammo.join(', ')}] | prndindex ${s.prndindex}`,
    `Sync: ${syncLine}`,
    `Environment: renderer=${s.renderer}${s.recordedRenderer && s.recordedRenderer !== s.renderer ? ` (recorded: ${s.recordedRenderer})` : ''} | pack=${s.renderPack} | waterPbr=${s.waterPbr}`,
    `WAD: ${s.wadTitle} (#${s.wadFingerprint.slice(0, 8)})`,
  ];
  if (s.wadWarning) lines.push(`Warning: ${s.wadWarning}`);
  return lines.join('\n');
}

// --- Stateful InputRecorder & Replayer controller ---------------------------

export class InputRecorder {
  private _mode: RecorderMode = 'idle';
  private _recording: InputRecording | null = null;
  private _loadedName = '';
  private _wadWarning: string | null = null;

  // Recording runtime tracking
  private pendingEvents: TicEvent[] = [];
  private lastAutoAim = true;
  private lastRecordedPitch = 0;
  private checksumInterval = CHECKSUM_INTERVAL_TICS;

  // Replay runtime tracking
  private _replayTic = 0;
  private _replayPaused = false;
  private _replayFinished = false;
  private _replaySpeed: ReplaySpeed = 1;
  private _replayAccumMs = 0;
  private _syncStatus: SyncStatus = 'none';
  private _verifiedChecksums = 0;
  private _desync: DesyncInfo | null = null;
  private checksumByTic = new Map<number, SyncChecksum>();

  get mode(): RecorderMode { return this._mode; }
  get recording(): InputRecording | null { return this._recording; }
  get loadedName(): string { return this._loadedName; }
  get wadWarning(): string | null { return this._wadWarning; }
  get replayTic(): number { return this._replayTic; }
  get totalTics(): number { return this._recording?.tics.length ?? 0; }
  get replayPaused(): boolean { return this._replayPaused; }
  get replayFinished(): boolean { return this._replayFinished; }
  get replaySpeed(): ReplaySpeed { return this._replaySpeed; }
  get syncStatus(): SyncStatus { return this._syncStatus; }
  get verifiedChecksums(): number { return this._verifiedChecksums; }
  get totalChecksums(): number { return this._recording?.checksums.length ?? 0; }
  get desync(): DesyncInfo | null { return this._desync; }

  setChecksumInterval(tics: number): void {
    this.checksumInterval = Math.max(1, tics | 0);
  }

  /** Arm recording so the next New Game / Load Game starts recording automatically at tic 0. */
  arm(): void {
    this._mode = 'armed';
    this.pendingEvents = [];
  }

  cancelArm(): void {
    if (this._mode === 'armed') this._mode = 'idle';
  }

  /** Begin recording from the current playsim state (`fresh` at tic 0 or `snapshot` mid-game). */
  startRecording(opts: {
    kind: 'fresh' | 'snapshot';
    level: Level;
    skill: number;
    wadMeta: RecordingWadMeta;
    settings: RecordingSettings;
    noMonsters?: boolean;
    automapActive?: boolean;
  }): InputRecording {
    const start = captureStartState({
      kind: opts.kind,
      level: opts.level,
      skill: opts.skill,
      noMonsters: opts.noMonsters,
      automapActive: opts.automapActive,
    });
    const rec: InputRecording = {
      magic: RECORDING_MAGIC,
      version: RECORDING_VERSION,
      createdAt: new Date().toISOString(),
      sourceFormat: 'doomrec',
      wad: { ...opts.wadMeta, pwadNames: [...opts.wadMeta.pwadNames] },
      settings: {
        ...opts.settings,
        filters: opts.settings.filters
          ? { screen: opts.settings.filters.screen, objects: { ...opts.settings.filters.objects } }
          : null,
      },
      start,
      tics: [],
      checksums: [],
    };
    this._recording = rec;
    this._loadedName = '';
    this._wadWarning = null;
    this._mode = 'recording';
    this.pendingEvents = [];
    this.lastAutoAim = opts.level.player.autoAim;
    this.lastRecordedPitch = normalizeZero(opts.level.player.pitch);
    this.resetReplayCounters();
    return rec;
  }

  /** Queue a non-TicCmd event (cheat char, console cmd, automap toggle, respawn, nextLevel) for the next tic. */
  recordEvent(ev: TicEvent): void {
    if (this._mode !== 'recording') return;
    // Merge adjacent single-char cheat events so typing "iddqd" stays compact.
    if (ev.t === 'cheat' && this.pendingEvents.length > 0) {
      const last = this.pendingEvents[this.pendingEvents.length - 1];
      if (last.t === 'cheat' && last.text.length + ev.text.length <= 64) {
        last.text += ev.text;
        return;
      }
    }
    this.pendingEvents.push(ev);
  }

  /**
   * Capture the current tic's exact inputs BEFORE `P_Ticker` runs, then call
   * `recordPostTic(level)` immediately AFTER `P_Ticker` finishes!
   */
  recordPreTic(
    cmd: Readonly<TicCmd>,
    opts: {
      pitch: number;
      autoAim: boolean;
      directWeapon?: number;
    },
  ): void {
    if (this._mode !== 'recording' || !this._recording) return;
    const extras: RecordedTicExtras = {};
    const normPitch = normalizeZero(opts.pitch);
    if (normPitch !== this.lastRecordedPitch) {
      extras.p = normPitch;
      this.lastRecordedPitch = normPitch;
    }
    if (opts.autoAim !== this.lastAutoAim) {
      extras.aa = opts.autoAim;
      this.lastAutoAim = opts.autoAim;
    }
    if (opts.directWeapon !== undefined) {
      extras.w = opts.directWeapon;
    }
    if (this.pendingEvents.length > 0) {
      extras.ev = this.pendingEvents;
      this.pendingEvents = [];
    }
    const f = cmd.forwardMove | 0;
    const s = cmd.sideMove | 0;
    const a = (cmd.angleTurn << 16) >> 16;
    const b = cmd.buttons & 0xff;
    if (Object.keys(extras).length > 0) {
      this._recording.tics.push([f, s, a, b, extras]);
    } else {
      this._recording.tics.push([f, s, a, b]);
    }
  }

  /** Record periodic state sync checksum immediately AFTER `P_Ticker` finishes. */
  recordPostTic(level: Level): void {
    if (this._mode !== 'recording' || !this._recording) return;
    // Sync pitch after P_Ticker so P_DeathThink's deterministic pitch decay is
    // not redundantly re-recorded on subsequent dead tics.
    this.lastRecordedPitch = normalizeZero(level.player.pitch);
    const ticNum = this._recording.tics.length;
    if (ticNum > 0 && ticNum % this.checksumInterval === 0) {
      this._recording.checksums.push(captureSyncChecksum(ticNum, level));
    }
  }

  /**
   * Stop recording and capture the final-tic checksum (if not already captured).
   * Keeps the finished recording in `this.recording` ready for export or replay.
   */
  stopRecording(level?: Level): InputRecording | null {
    if (this._mode !== 'recording' || !this._recording) return this._recording;
    const rec = this._recording;
    if (level && rec.tics.length > 0) {
      const lastTic = rec.tics.length;
      const prev = rec.checksums[rec.checksums.length - 1];
      if (!prev || prev.tic !== lastTic) {
        rec.checksums.push(captureSyncChecksum(lastTic, level));
      }
    }
    this.pendingEvents = [];
    this._mode = 'idle';
    this._loadedName = makeRecordingFileName(rec, 'doomrec.json');
    return rec;
  }

  /** Load an already-validated `InputRecording` and enter replay mode at tic 0. */
  startReplay(recording: InputRecording, name = '', wadWarning: string | null = null): void {
    this._recording = recording;
    this._loadedName = name || makeRecordingFileName(recording, recording.sourceFormat === 'lmp' ? 'lmp' : 'doomrec.json');
    this._wadWarning = wadWarning;
    this._mode = 'replaying';
    this.resetReplayCounters();
    this.checksumByTic.clear();
    for (const ck of recording.checksums) {
      this.checksumByTic.set(ck.tic, ck);
    }
    this._syncStatus = recording.checksums.length > 0 ? 'pending' : 'na';
    this._replayPaused = recording.tics.length === 0;
    this._replayFinished = recording.tics.length === 0;
  }

  /** Restart the loaded recording back to tic 0 (caller must also call `restoreStartState`). */
  resetReplayCursor(startPaused = false): boolean {
    if (!this._recording) return false;
    this._mode = 'replaying';
    this.resetReplayCounters();
    this.checksumByTic.clear();
    for (const ck of this._recording.checksums) {
      this.checksumByTic.set(ck.tic, ck);
    }
    this._syncStatus = this._recording.checksums.length > 0 ? 'pending' : 'na';
    this._replayPaused = startPaused || this._recording.tics.length === 0;
    this._replayFinished = this._recording.tics.length === 0;
    return true;
  }

  setReplayPaused(paused: boolean): void {
    if (this._mode !== 'replaying') return;
    if (!paused && this._replayFinished) return;
    this._replayPaused = paused;
    this._replayAccumMs = 0;
  }

  toggleReplayPause(): boolean {
    if (this._mode !== 'replaying') return false;
    if (this._replayFinished) return true;
    this._replayPaused = !this._replayPaused;
    this._replayAccumMs = 0;
    return this._replayPaused;
  }

  setReplaySpeed(speed: ReplaySpeed): void {
    if (REPLAY_SPEEDS.includes(speed)) {
      this._replaySpeed = speed;
    }
  }

  /** Advance wall-clock accumulator during active replay and return how many tics to step this frame. */
  advanceReplayClock(dtMs: number): number {
    if (this._mode !== 'replaying' || this._replayPaused || this._replayFinished || !this._recording) {
      this._replayAccumMs = 0;
      return 0;
    }
    const clampedDt = Math.max(0, Math.min(dtMs, 250));
    this._replayAccumMs += clampedDt * this._replaySpeed;
    const maxStep = Math.max(4, Math.ceil(this._replaySpeed * 4));
    let steps = 0;
    while (this._replayAccumMs >= MS_PER_TIC && steps < maxStep) {
      this._replayAccumMs -= MS_PER_TIC;
      steps++;
    }
    if (steps >= maxStep && this._replayAccumMs > MS_PER_TIC) {
      this._replayAccumMs = 0;
    }
    return steps;
  }

  /** Peek the next tic to execute in replay mode (or null if finished). */
  peekNextReplayTic(): RecordedTic | null {
    if (this._mode !== 'replaying' || !this._recording) return null;
    if (this._replayTic >= this._recording.tics.length) {
      this._replayFinished = true;
      this._replayPaused = true;
      return null;
    }
    return this._recording.tics[this._replayTic];
  }

  /** Peek whether the tic AFTER the current one starts with a `nextLevel` transition event. */
  peekUpcomingNextLevel(): { map: string; secret: boolean } | null {
    if (this._mode !== 'replaying' || !this._recording) return null;
    const next = this._recording.tics[this._replayTic];
    const evs = next?.[4]?.ev;
    if (!evs) return null;
    for (const ev of evs) {
      if (ev.t === 'nextLevel') return { map: ev.map, secret: ev.secret };
    }
    return null;
  }

  /**
   * Mark the current replay tic executed and verify any checksum recorded at
   * this tic. Returns the `DesyncInfo` if this tic newly desynced, else null.
   */
  commitReplayTic(level: Level): DesyncInfo | null {
    if (this._mode !== 'replaying' || !this._recording) return null;
    this._replayTic++;
    const ticNum = this._replayTic;

    let newDesync: DesyncInfo | null = null;
    const expected = this.checksumByTic.get(ticNum);
    if (expected) {
      const actual = captureSyncChecksum(ticNum, level);
      const fields = compareChecksums(expected, actual);
      if (fields.length === 0) {
        this._verifiedChecksums++;
        if (this._syncStatus !== 'desync') this._syncStatus = 'ok';
      } else {
        this._syncStatus = 'desync';
        if (!this._desync) {
          this._desync = { tic: ticNum, fields, expected, actual };
          newDesync = this._desync;
        }
      }
    }

    if (this._replayTic >= this._recording.tics.length) {
      this._replayFinished = true;
      this._replayPaused = true;
      this._replayAccumMs = 0;
    }
    return newDesync;
  }

  /** Exit replay and hand live control to the player at the exact current playsim state. */
  takeOverPlay(): void {
    if (this._mode === 'replaying') {
      this._mode = 'idle';
      this._replayPaused = false;
      this._replayAccumMs = 0;
    }
  }

  private resetReplayCounters(): void {
    this._replayTic = 0;
    this._replayPaused = false;
    this._replayFinished = false;
    this._replayAccumMs = 0;
    this._syncStatus = 'none';
    this._verifiedChecksums = 0;
    this._desync = null;
  }
}
