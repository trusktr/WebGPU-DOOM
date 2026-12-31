// Web UI for tick-accurate gameplay input recording & replay debugging on the
// full post-process pages (index.html, index-postprocess-webgl2.html), plus
// automatic docking inside the mobile web config sheet (mobile-config-ui.ts).
//
// Security & UX:
//   - Zero innerHTML / outerHTML / alert() / confirm(): built strictly with
//     document.createElement() and textContent.
//   - Stops pointer/mouse/key propagation on every interactive control and
//     exits pointer lock on open so clicking UI controls never leaks shots or
//     movement into gameplay.

import { FRACUNIT } from './m_fixed.js';
import {
  REPLAY_SPEEDS,
  formatAngleDeg,
  formatDebugSnapshot,
  formatPitchDeg,
  type LiveDebugSnapshot,
  type ReplaySpeed,
  type VanillaLmpCompatibility,
} from './input-recorder.js';
import { TICRATE } from './pause.js';

export interface RecorderUIState {
  snapshot: LiveDebugSnapshot;
  inPlay: boolean;
  hasRecording: boolean;
  loadedName: string;
  recordingKind: 'fresh' | 'snapshot' | null;
  replayPaused: boolean;
  replayFinished: boolean;
  replaySpeed: ReplaySpeed;
  matchVisuals: boolean;
  lmpCompat: VanillaLmpCompatibility | null;
}

export interface RecorderLoadResult {
  ok: boolean;
  message: string;
  kind: 'success' | 'warn' | 'error';
}

export interface RecorderUIController {
  getState(): RecorderUIState;
  startRecordingHere(): void;
  startRecordingFresh(): void;
  armRecording(): void;
  cancelArmed(): void;
  stopRecording(): void;
  exportJson(): void;
  exportLmp(): void;
  loadFile(file: File, applyVisuals: boolean): Promise<RecorderLoadResult>;
  replayLoaded(applyVisuals: boolean): Promise<RecorderLoadResult>;
  setMatchVisuals(on: boolean): void;
  toggleReplayPause(): void;
  stepOneTic(): void;
  setReplaySpeed(speed: ReplaySpeed): void;
  restartReplay(): void;
  takeOverPlay(): void;
  onActivityChange?(): void;
}

export interface RecorderUIEnv {
  document?: Document;
  window?: Window;
}

export interface RecorderUIHandle {
  readonly button: HTMLButtonElement;
  readonly panel: HTMLElement;
  readonly fileInput: HTMLInputElement;
  readonly indicator: HTMLElement;
  readonly replayBar: HTMLElement;
  open(): void;
  close(returnFocus?: boolean): void;
  isOpen(): boolean;
  setStatus(message: string, kind?: 'info' | 'warn' | 'error' | 'success'): void;
  handleExternalFile(file: File): Promise<void>;
  sync(): void;
  destroy(): void;
}

const PANEL_KEY_GUARD = new Set([
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
  'Home', 'End', 'PageUp', 'PageDown', 'Space', 'Enter', 'NumpadEnter', 'Tab',
]);

function padTic(n: number): string {
  return String(Math.max(0, n | 0)).padStart(4, '0');
}

function formatDuration(tics: number): string {
  return `${(tics / TICRATE).toFixed(1)}s`;
}

function copyTextToClipboard(text: string, doc: Document): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text, doc));
  }
  return Promise.resolve(fallbackCopy(text, doc));
}

function fallbackCopy(text: string, doc: Document): boolean {
  try {
    const ta = doc.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    doc.body.appendChild(ta);
    ta.select();
    const ok = typeof doc.execCommand === 'function' ? doc.execCommand('copy') : false;
    doc.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function wireRecorderUI(
  canvas: HTMLCanvasElement,
  controller: RecorderUIController,
  env?: RecorderUIEnv,
): RecorderUIHandle {
  const doc = env?.document ?? document;
  const win = env?.window ?? window;

  // Clean up any stale elements from hot re-wiring.
  for (const id of ['rec-panel', 'rec-indicator', 'rec-replay-bar']) {
    const stale = doc.querySelector(`#${id}`);
    if (stale?.parentNode) stale.parentNode.removeChild(stale);
  }

  let button = doc.querySelector<HTMLButtonElement>('#rec-btn');
  let createdButton = false;
  if (!button) {
    button = doc.createElement('button');
    button.type = 'button';
    button.id = 'rec-btn';
    button.className = 'c-rec';

    const toolbar = doc.querySelector('#toolbar');
    if (toolbar) {
      const wadBtn = toolbar.querySelector('#wad-btn');
      const controlsBtn = toolbar.querySelector('#controls-btn');
      const anchor = wadBtn ?? controlsBtn;
      if (anchor) toolbar.insertBefore(button, anchor);
      else toolbar.appendChild(button);
    } else {
      button.classList.add('rec-floating');
      doc.body.appendChild(button);
    }
    createdButton = true;
  }

  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', 'rec-panel');

  const btnDot = doc.createElement('span');
  btnDot.className = 'rec-dot';
  btnDot.hidden = true;
  const btnLabel = doc.createElement('span');
  btnLabel.id = 'rec-btn-label';
  btnLabel.textContent = 'Rec';
  const btnCaret = doc.createElement('span');
  btnCaret.className = 'ctrl-caret';
  btnCaret.setAttribute('aria-hidden', 'true');
  btnCaret.textContent = '▾';
  button.replaceChildren(btnDot, btnLabel, doc.createTextNode(' '), btnCaret);

  // ---- Popover panel (#rec-panel) -----------------------------------------
  const panel = doc.createElement('div');
  panel.id = 'rec-panel';
  panel.className = 'ctrl-panel rec-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Gameplay input recording and replay');
  panel.hidden = true;

  const header = doc.createElement('div');
  header.className = 'ctrl-header';

  const titleEl = doc.createElement('span');
  titleEl.className = 'ctrl-title';
  titleEl.textContent = 'Record & Replay';

  const headerActions = doc.createElement('div');
  headerActions.className = 'ctrl-header-actions';

  const closeBtn = doc.createElement('button');
  closeBtn.type = 'button';
  closeBtn.id = 'rec-close-btn';
  closeBtn.className = 'ctrl-btn ctrl-close';
  closeBtn.setAttribute('aria-label', 'Close recorder panel');
  closeBtn.textContent = '×';

  headerActions.appendChild(closeBtn);
  header.appendChild(titleEl);
  header.appendChild(headerActions);
  panel.appendChild(header);

  // Section 1: Record & Export
  const recSection = doc.createElement('div');
  recSection.className = 'ctrl-section';

  const recHeading = doc.createElement('div');
  recHeading.className = 'ctrl-section-title';
  recHeading.textContent = 'Input Recording (35 Hz)';
  recSection.appendChild(recHeading);

  const recActions = doc.createElement('div');
  recActions.className = 'rec-btn-row';

  const toggleRecBtn = doc.createElement('button');
  toggleRecBtn.type = 'button';
  toggleRecBtn.id = 'rec-toggle-btn';
  toggleRecBtn.className = 'rec-action-btn rec-action-primary';
  toggleRecBtn.textContent = '● Record';

  const freshRecBtn = doc.createElement('button');
  freshRecBtn.type = 'button';
  freshRecBtn.id = 'rec-fresh-btn';
  freshRecBtn.className = 'rec-action-btn';
  freshRecBtn.textContent = '↺ Fresh Map';
  freshRecBtn.title = 'Restart map at tic 0 and record a clean vanilla-compatible run';

  recActions.appendChild(toggleRecBtn);
  recActions.appendChild(freshRecBtn);
  recSection.appendChild(recActions);

  const recLiveMeta = doc.createElement('div');
  recLiveMeta.id = 'rec-live-meta';
  recLiveMeta.className = 'rec-live-meta';
  recLiveMeta.textContent = 'Idle — record from mid-level snapshot or fresh map start.';
  recSection.appendChild(recLiveMeta);

  const exportRow = doc.createElement('div');
  exportRow.className = 'rec-btn-row';

  const exportJsonBtn = doc.createElement('button');
  exportJsonBtn.type = 'button';
  exportJsonBtn.id = 'rec-export-json-btn';
  exportJsonBtn.className = 'rec-action-btn';
  exportJsonBtn.textContent = '⬇ Export .doomrec.json';
  exportJsonBtn.disabled = true;

  const exportLmpBtn = doc.createElement('button');
  exportLmpBtn.type = 'button';
  exportLmpBtn.id = 'rec-export-lmp-btn';
  exportLmpBtn.className = 'rec-action-btn';
  exportLmpBtn.textContent = '⬇ Export .lmp';
  exportLmpBtn.disabled = true;

  exportRow.appendChild(exportJsonBtn);
  exportRow.appendChild(exportLmpBtn);
  recSection.appendChild(exportRow);
  panel.appendChild(recSection);

  // Section 2: Load & Replay
  const replaySection = doc.createElement('div');
  replaySection.className = 'ctrl-section';

  const replayHeading = doc.createElement('div');
  replayHeading.className = 'ctrl-section-title';
  replayHeading.textContent = 'Load & Replay';
  replaySection.appendChild(replayHeading);

  const fileInput = doc.createElement('input');
  fileInput.type = 'file';
  fileInput.id = 'rec-file-input';
  fileInput.accept = '.doomrec.json,.doomrec,.json,.lmp,.LMP';
  fileInput.hidden = true;

  const dropZone = doc.createElement('div');
  dropZone.id = 'rec-dropzone';
  dropZone.className = 'wad-dropzone rec-dropzone';

  const loadBtnRow = doc.createElement('div');
  loadBtnRow.className = 'rec-btn-row';

  const loadBtn = doc.createElement('button');
  loadBtn.type = 'button';
  loadBtn.id = 'rec-load-btn';
  loadBtn.className = 'wad-primary-btn';
  loadBtn.textContent = 'Load .doomrec.json / .lmp…';

  const replayLoadedBtn = doc.createElement('button');
  replayLoadedBtn.type = 'button';
  replayLoadedBtn.id = 'rec-replay-loaded-btn';
  replayLoadedBtn.className = 'rec-action-btn rec-action-replay';
  replayLoadedBtn.textContent = '▶ Replay';
  replayLoadedBtn.hidden = true;

  loadBtnRow.appendChild(loadBtn);
  loadBtnRow.appendChild(replayLoadedBtn);

  const dropHint = doc.createElement('div');
  dropHint.className = 'wad-drop-hint';
  dropHint.textContent = 'Or drag & drop a .doomrec.json or .lmp anywhere on the viewport';

  dropZone.appendChild(loadBtnRow);
  dropZone.appendChild(dropHint);
  dropZone.appendChild(fileInput);
  replaySection.appendChild(dropZone);

  // Match visual settings toggle
  const matchRow = doc.createElement('label');
  matchRow.htmlFor = 'rec-match-visuals';
  matchRow.className = 'ctrl-row rec-match-row';
  const matchText = doc.createElement('span');
  matchText.className = 'ctrl-row-text';
  const matchTitle = doc.createElement('span');
  matchTitle.className = 'ctrl-row-title';
  matchTitle.textContent = 'Match Visual Settings';
  const matchHint = doc.createElement('span');
  matchHint.className = 'ctrl-row-hint';
  matchHint.textContent = 'Restore recorded Render Pack, filters & Water PBR on replay';
  matchText.appendChild(matchTitle);
  matchText.appendChild(matchHint);
  const matchInput = doc.createElement('input');
  matchInput.type = 'checkbox';
  matchInput.id = 'rec-match-visuals';
  matchInput.className = 'ctrl-switch';
  matchInput.checked = true;
  matchRow.appendChild(matchText);
  matchRow.appendChild(matchInput);
  replaySection.appendChild(matchRow);

  const statusEl = doc.createElement('div');
  statusEl.id = 'rec-status';
  statusEl.className = 'wad-status rec-status';
  statusEl.setAttribute('aria-live', 'polite');
  statusEl.hidden = true;
  replaySection.appendChild(statusEl);
  panel.appendChild(replaySection);

  // Section 3: Live State & Sync Debug Readout
  const debugSection = doc.createElement('div');
  debugSection.className = 'ctrl-section';

  const debugHeadRow = doc.createElement('div');
  debugHeadRow.className = 'rec-debug-head';
  const debugHeading = doc.createElement('div');
  debugHeading.className = 'ctrl-section-title';
  debugHeading.textContent = 'State & Sync Debug';

  const syncBadge = doc.createElement('span');
  syncBadge.id = 'rec-dbg-sync';
  syncBadge.className = 'rec-sync-badge';
  syncBadge.textContent = 'IDLE';

  debugHeadRow.appendChild(debugHeading);
  debugHeadRow.appendChild(syncBadge);
  debugSection.appendChild(debugHeadRow);

  const debugGrid = doc.createElement('div');
  debugGrid.id = 'rec-debug-grid';
  debugGrid.className = 'rec-debug-grid';

  const makeDebugRow = (label: string, id: string): HTMLSpanElement => {
    const row = doc.createElement('div');
    row.className = 'rec-dbg-row';
    const k = doc.createElement('span');
    k.className = 'rec-dbg-k';
    k.textContent = label;
    const v = doc.createElement('span');
    v.id = id;
    v.className = 'rec-dbg-v';
    row.appendChild(k);
    row.appendChild(v);
    debugGrid.appendChild(row);
    return v;
  };

  const dbgTic = makeDebugRow('Tic', 'rec-dbg-tic');
  const dbgMap = makeDebugRow('Map', 'rec-dbg-map');
  const dbgPos = makeDebugRow('Pos', 'rec-dbg-pos');
  const dbgView = makeDebugRow('View', 'rec-dbg-view');
  const dbgRng = makeDebugRow('State', 'rec-dbg-rng');

  debugSection.appendChild(debugGrid);

  const copyDebugBtn = doc.createElement('button');
  copyDebugBtn.type = 'button';
  copyDebugBtn.id = 'rec-copy-debug-btn';
  copyDebugBtn.className = 'rec-action-btn rec-copy-btn';
  copyDebugBtn.textContent = 'Copy State / Debug Info';
  debugSection.appendChild(copyDebugBtn);
  panel.appendChild(debugSection);
  doc.body.appendChild(panel);

  // ---- Floating Recording Indicator (#rec-indicator) inside #stage --------
  const stage = doc.querySelector('#stage') ?? doc.body;

  const indicator = doc.createElement('div');
  indicator.id = 'rec-indicator';
  indicator.className = 'rec-indicator';
  indicator.setAttribute('role', 'status');
  indicator.setAttribute('aria-live', 'off');
  indicator.hidden = true;

  const indDot = doc.createElement('span');
  indDot.className = 'rec-dot rec-dot-pulse';
  const indText = doc.createElement('span');
  indText.id = 'rec-indicator-text';
  indText.textContent = 'REC T:0000';
  const indStopBtn = doc.createElement('button');
  indStopBtn.type = 'button';
  indStopBtn.id = 'rec-indicator-stop';
  indStopBtn.className = 'rec-ind-btn';
  indStopBtn.textContent = '■ Stop';

  indicator.appendChild(indDot);
  indicator.appendChild(indText);
  indicator.appendChild(indStopBtn);
  stage.appendChild(indicator);

  // ---- Floating Replay Control Bar (#rec-replay-bar) inside #stage --------
  const replayBar = doc.createElement('div');
  replayBar.id = 'rec-replay-bar';
  replayBar.className = 'rec-replay-bar';
  replayBar.setAttribute('role', 'region');
  replayBar.setAttribute('aria-label', 'Replay debug controls');
  replayBar.hidden = true;

  const barControls = doc.createElement('div');
  barControls.className = 'rec-bar-controls';

  const barPlayPauseBtn = doc.createElement('button');
  barPlayPauseBtn.type = 'button';
  barPlayPauseBtn.id = 'rec-bar-playpause';
  barPlayPauseBtn.className = 'rec-bar-btn rec-bar-btn-primary';
  barPlayPauseBtn.textContent = '⏸ Pause';

  const barStepBtn = doc.createElement('button');
  barStepBtn.type = 'button';
  barStepBtn.id = 'rec-bar-step';
  barStepBtn.className = 'rec-bar-btn';
  barStepBtn.textContent = '+1 Tic';
  barStepBtn.title = 'Pause and step forward exactly 1 game tic (.)';

  const barSpeedSel = doc.createElement('select');
  barSpeedSel.id = 'rec-bar-speed';
  barSpeedSel.className = 'rec-bar-select';
  barSpeedSel.setAttribute('aria-label', 'Replay speed');
  for (const sp of REPLAY_SPEEDS) {
    const opt = doc.createElement('option');
    opt.value = String(sp);
    opt.textContent = `${sp}×`;
    if (sp === 1) opt.selected = true;
    barSpeedSel.appendChild(opt);
  }

  const barRestartBtn = doc.createElement('button');
  barRestartBtn.type = 'button';
  barRestartBtn.id = 'rec-bar-restart';
  barRestartBtn.className = 'rec-bar-btn';
  barRestartBtn.textContent = '↺ Restart';

  const barTakeOverBtn = doc.createElement('button');
  barTakeOverBtn.type = 'button';
  barTakeOverBtn.id = 'rec-bar-takeover';
  barTakeOverBtn.className = 'rec-bar-btn rec-bar-btn-takeover';
  barTakeOverBtn.textContent = 'Take Over Play';

  const barCopyBtn = doc.createElement('button');
  barCopyBtn.type = 'button';
  barCopyBtn.id = 'rec-bar-copy';
  barCopyBtn.className = 'rec-bar-btn';
  barCopyBtn.textContent = 'Copy Info';

  barControls.appendChild(barPlayPauseBtn);
  barControls.appendChild(barStepBtn);
  barControls.appendChild(barSpeedSel);
  barControls.appendChild(barRestartBtn);
  barControls.appendChild(barTakeOverBtn);
  barControls.appendChild(barCopyBtn);

  const barReadout = doc.createElement('div');
  barReadout.className = 'rec-bar-readout';

  const barTicEl = doc.createElement('span');
  barTicEl.id = 'rec-bar-tic';
  barTicEl.className = 'rec-bar-metric';

  const barMapEl = doc.createElement('span');
  barMapEl.id = 'rec-bar-map';
  barMapEl.className = 'rec-bar-metric';

  const barPosEl = doc.createElement('span');
  barPosEl.id = 'rec-bar-pos';
  barPosEl.className = 'rec-bar-metric';

  const barViewEl = doc.createElement('span');
  barViewEl.id = 'rec-bar-view';
  barViewEl.className = 'rec-bar-metric';

  const barSyncEl = doc.createElement('span');
  barSyncEl.id = 'rec-bar-sync';
  barSyncEl.className = 'rec-sync-badge';

  barReadout.appendChild(barTicEl);
  barReadout.appendChild(barMapEl);
  barReadout.appendChild(barPosEl);
  barReadout.appendChild(barViewEl);
  barReadout.appendChild(barSyncEl);

  const barWarnEl = doc.createElement('div');
  barWarnEl.id = 'rec-bar-warn';
  barWarnEl.className = 'rec-bar-warn';
  barWarnEl.hidden = true;

  replayBar.appendChild(barControls);
  replayBar.appendChild(barReadout);
  replayBar.appendChild(barWarnEl);
  stage.appendChild(replayBar);

  // ---- Helpers ------------------------------------------------------------
  const isDockedInMobileSheet = (): boolean =>
    typeof panel.closest === 'function' && Boolean(panel.closest('.mcfg-sheet'));

  const focusCanvas = (): void => {
    if (isDockedInMobileSheet()) return;
    try { canvas.focus({ preventScroll: true }); } catch { canvas.focus(); }
  };

  const positionPanel = (): void => {
    if (panel.hidden || isDockedInMobileSheet()) return;
    const vw = Math.max(240, win.innerWidth || 960);
    const vh = Math.max(180, win.innerHeight || 600);
    const rect = button!.getBoundingClientRect?.() ?? {
      left: vw - 300, right: vw - 220, top: 6, bottom: 34, width: 80, height: 28,
    };
    const hasRect = rect.width > 0 || rect.height > 0 || rect.bottom > 0;
    const top = Math.max(8, Math.round((hasRect ? rect.bottom : 36) + 6));
    const maxHeight = Math.max(120, Math.round(vh - top - 8));
    panel.style.top = `${top}px`;
    panel.style.maxHeight = `${maxHeight}px`;

    const measuredW = panel.getBoundingClientRect?.().width || 0;
    const panelWidth = measuredW > 0 ? measuredW : Math.min(360, vw - 16);
    const btnCenter = hasRect ? (rect.left + rect.right) / 2 : vw - 260;
    let left = btnCenter > vw / 2
      ? (hasRect ? rect.right : vw - 12) - panelWidth
      : (hasRect ? rect.left : 12);
    const maxLeft = Math.max(8, vw - panelWidth - 8);
    left = Math.max(8, Math.min(maxLeft, Math.round(left)));
    panel.style.left = `${left}px`;
  };

  const setStatus = (message: string, kind: 'info' | 'warn' | 'error' | 'success' = 'info'): void => {
    if (!message) {
      statusEl.textContent = '';
      statusEl.hidden = true;
      delete statusEl.dataset.kind;
      return;
    }
    statusEl.textContent = message;
    statusEl.dataset.kind = kind;
    statusEl.hidden = false;
  };

  const applySyncBadge = (el: HTMLElement, s: LiveDebugSnapshot): void => {
    if (s.mode === 'recording') {
      el.textContent = 'RECORDING';
      el.dataset.sync = 'rec';
    } else if (s.mode === 'armed') {
      el.textContent = 'ARMED';
      el.dataset.sync = 'warn';
    } else if (s.syncStatus === 'ok') {
      el.textContent = `SYNC OK (${s.verifiedChecksums}/${s.totalChecksums})`;
      el.dataset.sync = 'ok';
    } else if (s.syncStatus === 'desync' && s.desync) {
      el.textContent = `DESYNC @ tic ${s.desync.tic} (${s.desync.fields.slice(0, 3).join(', ')})`;
      el.dataset.sync = 'desync';
    } else if (s.syncStatus === 'pending') {
      el.textContent = `SYNC … (0/${s.totalChecksums})`;
      el.dataset.sync = 'pending';
    } else if (s.syncStatus === 'na') {
      el.textContent = 'N/A (.lmp)';
      el.dataset.sync = 'na';
    } else {
      el.textContent = 'IDLE';
      el.dataset.sync = 'idle';
    }
  };

  let lastActivityKey = '';
  const sync = (): void => {
    const st = controller.getState();
    const s = st.snapshot;

    // Toolbar button state (kept compact so #toolbar never overflows at 1280px;
    // full tic counters appear on the floating #rec-indicator and #rec-replay-bar).
    button!.dataset.state = s.mode;
    if (s.mode === 'recording') {
      btnDot.hidden = false;
      btnDot.className = 'rec-dot rec-dot-pulse';
      btnLabel.textContent = 'REC';
      button!.dataset.sync = 'rec';
    } else if (s.mode === 'armed') {
      btnDot.hidden = false;
      btnDot.className = 'rec-dot rec-dot-armed';
      btnLabel.textContent = 'Armed';
      button!.dataset.sync = 'warn';
    } else if (s.mode === 'replaying') {
      btnDot.hidden = true;
      btnLabel.textContent = '▶ Replay';
      button!.dataset.sync = s.syncStatus;
    } else {
      btnDot.hidden = true;
      btnLabel.textContent = 'Rec';
      delete button!.dataset.sync;
    }

    // Floating recording indicator
    if (s.mode === 'recording') {
      indicator.hidden = false;
      indicator.dataset.state = 'recording';
      indDot.className = 'rec-dot rec-dot-pulse';
      indText.textContent = `REC T:${padTic(s.tic)}`;
      indStopBtn.textContent = '■ Stop';
    } else if (s.mode === 'armed') {
      indicator.hidden = false;
      indicator.dataset.state = 'armed';
      indDot.className = 'rec-dot rec-dot-armed';
      indText.textContent = 'REC ARMED — Start New Game';
      indStopBtn.textContent = 'Cancel';
    } else {
      indicator.hidden = true;
    }

    // Floating replay control bar
    const isReplaying = s.mode === 'replaying';
    replayBar.hidden = !isReplaying;
    if (isReplaying) {
      if (st.replayFinished) {
        barPlayPauseBtn.textContent = '■ Done';
        barPlayPauseBtn.disabled = true;
      } else {
        barPlayPauseBtn.disabled = false;
        barPlayPauseBtn.textContent = st.replayPaused ? '▶ Play' : '⏸ Pause';
      }
      barStepBtn.disabled = st.replayFinished;
      if (barSpeedSel.value !== String(st.replaySpeed)) {
        barSpeedSel.value = String(st.replaySpeed);
      }
      barTicEl.textContent = `Tic: ${s.tic} / ${s.totalTics}`;
      barMapEl.textContent = s.map;
      barPosEl.textContent = `Pos: (${(s.x / FRACUNIT).toFixed(0)}, ${(s.y / FRACUNIT).toFixed(0)}, ${(s.z / FRACUNIT).toFixed(0)})`;
      barViewEl.textContent = `Yaw ${formatAngleDeg(s.angle)} · Pitch ${formatPitchDeg(s.pitch)}`;
      applySyncBadge(barSyncEl, s);

      const warnParts: string[] = [];
      if (s.wadWarning) warnParts.push(s.wadWarning);
      if (s.recordedRenderer && s.recordedRenderer !== s.renderer) {
        warnParts.push(`Recorded on ${s.recordedRenderer.toUpperCase()} (viewing on ${s.renderer.toUpperCase()})`);
      }
      if (warnParts.length > 0) {
        barWarnEl.textContent = warnParts.join(' · ');
        barWarnEl.hidden = false;
      } else {
        barWarnEl.textContent = '';
        barWarnEl.hidden = true;
      }
    }

    // Popover panel (only update heavy text if open or state changed)
    if (s.mode === 'recording') {
      toggleRecBtn.textContent = '■ Stop Recording';
      toggleRecBtn.classList.add('is-recording');
      freshRecBtn.disabled = true;
      recLiveMeta.textContent = `Recording ${s.map} (${st.recordingKind === 'snapshot' ? 'mid-game snapshot' : 'fresh start'}) · Tic ${s.tic} (${formatDuration(s.tic)})`;
    } else if (s.mode === 'armed') {
      toggleRecBtn.textContent = '■ Cancel Armed';
      toggleRecBtn.classList.remove('is-recording');
      freshRecBtn.disabled = false;
      freshRecBtn.textContent = '● Start Fresh E1M1';
      recLiveMeta.textContent = 'Armed — pick New Game in DOOM menu, or click Start Fresh.';
    } else {
      toggleRecBtn.classList.remove('is-recording');
      toggleRecBtn.textContent = st.inPlay ? '● Record Here' : '● Arm for New Game';
      freshRecBtn.disabled = false;
      freshRecBtn.textContent = st.inPlay ? '↺ Fresh Map' : '● Record Fresh';
      if (st.hasRecording) {
        recLiveMeta.textContent = `Ready: ${st.loadedName || 'Recording'} (${s.totalTics} tics · ${formatDuration(s.totalTics)})`;
      } else {
        recLiveMeta.textContent = 'Idle — record from mid-level snapshot or fresh map start.';
      }
    }

    const canExport = st.hasRecording && s.mode !== 'recording';
    exportJsonBtn.disabled = !canExport;
    if (canExport && st.lmpCompat) {
      exportLmpBtn.disabled = !st.lmpCompat.compatible;
      if (st.lmpCompat.compatible) {
        exportLmpBtn.title = st.lmpCompat.quantizedAngles
          ? 'Export vanilla Doom 1.9 .lmp (note: fine mouse turns round to 8-bit .lmp resolution)'
          : 'Export vanilla Doom 1.9 .lmp (playable in Chocolate Doom 3.1.1)';
      } else {
        exportLmpBtn.title = `Vanilla .lmp unavailable: ${st.lmpCompat.reasons.join('; ')}`;
      }
    } else {
      exportLmpBtn.disabled = true;
      exportLmpBtn.title = 'Record or load a fresh-start run to export vanilla .lmp';
    }

    replayLoadedBtn.hidden = !st.hasRecording || s.mode === 'recording' || s.mode === 'replaying';
    matchInput.checked = st.matchVisuals;

    // Debug readout in popover
    if (!panel.hidden) {
      if (s.mode === 'replaying') {
        dbgTic.textContent = `${s.tic} / ${s.totalTics} (L:${s.levelTime})`;
      } else if (s.mode === 'recording') {
        dbgTic.textContent = `${s.tic} (L:${s.levelTime})`;
      } else {
        dbgTic.textContent = s.totalTics > 0 ? `L:${s.levelTime} (last rec: ${s.totalTics})` : `L:${s.levelTime}`;
      }
      dbgMap.textContent = `${s.map} (Skill ${s.skill})`;
      dbgPos.textContent = `${(s.x / FRACUNIT).toFixed(1)}, ${(s.y / FRACUNIT).toFixed(1)}, ${(s.z / FRACUNIT).toFixed(1)}`;
      dbgView.textContent = `Yaw ${formatAngleDeg(s.angle)} · Pitch ${formatPitchDeg(s.pitch)}`;
      dbgRng.textContent = `prnd ${s.prndindex} · HP ${s.health} · Ammo ${s.ammo[0]}/${s.ammo[1]}/${s.ammo[2]}/${s.ammo[3]}`;
      applySyncBadge(syncBadge, s);
    }

    const activityKey = `${s.mode}:${s.syncStatus}`;
    if (activityKey !== lastActivityKey) {
      lastActivityKey = activityKey;
      controller.onActivityChange?.();
    }
  };

  const isOpen = (): boolean => !panel.hidden;

  const open = (): void => {
    if (doc.pointerLockElement && typeof doc.exitPointerLock === 'function') {
      try { doc.exitPointerLock(); } catch { /* ignore */ }
    }
    panel.hidden = false;
    button!.setAttribute('aria-expanded', 'true');
    button!.classList.add('is-open');
    sync();
    positionPanel();
  };

  const close = (returnFocus = false): void => {
    if (!panel.hidden) panel.hidden = true;
    button!.setAttribute('aria-expanded', 'false');
    button!.classList.remove('is-open');
    const active = doc.activeElement as HTMLElement | null;
    if (active && (panel.contains(active) || active === button)) {
      active.blur?.();
    }
    if (returnFocus) focusCanvas();
  };

  let busy = false;
  const handleExternalFile = async (file: File): Promise<void> => {
    if (busy) return;
    busy = true;
    loadBtn.disabled = true;
    setStatus(`Loading ${file.name}…`, 'info');
    try {
      const res = await controller.loadFile(file, matchInput.checked);
      setStatus(res.message, res.kind);
      if (!res.ok && panel.hidden) open();
      if (res.ok && !isDockedInMobileSheet()) close(false);
    } catch (err) {
      if (panel.hidden) open();
      setStatus(err instanceof Error ? err.message : 'Failed to load recording.', 'error');
    } finally {
      busy = false;
      loadBtn.disabled = false;
      sync();
    }
  };

  let copyResetTimer: ReturnType<typeof setTimeout> | null = null;
  const triggerCopy = (btn: HTMLButtonElement, origLabel: string): void => {
    const text = formatDebugSnapshot(controller.getState().snapshot);
    void copyTextToClipboard(text, doc).then((ok) => {
      btn.textContent = ok ? 'Copied!' : 'Copy failed';
      if (copyResetTimer) clearTimeout(copyResetTimer);
      copyResetTimer = setTimeout(() => {
        btn.textContent = origLabel;
      }, 1500);
    });
  };

  // ---- Event wiring -------------------------------------------------------
  const stopEvent = (e: Event): void => e.stopPropagation();

  const onButtonClick = (e: MouseEvent): void => {
    e.stopPropagation();
    if (panel.hidden) open();
    else close(e.detail > 0);
    if (e.detail > 0) {
      button!.blur();
      focusCanvas();
    }
  };

  const onCloseClick = (e: MouseEvent): void => {
    e.stopPropagation();
    close(true);
  };

  const onToggleRecClick = (e: MouseEvent): void => {
    e.stopPropagation();
    const st = controller.getState();
    const mode = st.snapshot.mode;
    if (mode === 'recording') {
      controller.stopRecording();
      setStatus('Recording stopped — ready to export or replay.', 'success');
    } else if (mode === 'armed') {
      controller.cancelArmed();
      setStatus('Armed recording cancelled.', 'info');
    } else if (st.inPlay) {
      controller.startRecordingHere();
      setStatus('', 'info');
      if (!isDockedInMobileSheet()) close(true);
    } else {
      controller.armRecording();
      setStatus('Recording armed — pick New Game in DOOM to start at tic 0.', 'info');
      if (!isDockedInMobileSheet()) close(true);
    }
    sync();
  };

  const onFreshRecClick = (e: MouseEvent): void => {
    e.stopPropagation();
    controller.startRecordingFresh();
    setStatus('', 'info');
    if (!isDockedInMobileSheet()) close(true);
    sync();
  };

  const onExportJsonClick = (e: MouseEvent): void => {
    e.stopPropagation();
    controller.exportJson();
    setStatus('Exported .doomrec.json recording.', 'success');
    sync();
  };

  const onExportLmpClick = (e: MouseEvent): void => {
    e.stopPropagation();
    controller.exportLmp();
    setStatus('Exported vanilla Doom 1.9 .lmp demo.', 'success');
    sync();
  };

  const onLoadBtnClick = (e: MouseEvent): void => {
    e.stopPropagation();
    fileInput.value = '';
    fileInput.click();
  };

  const onFileChange = (): void => {
    const file = fileInput.files?.[0];
    if (file) void handleExternalFile(file);
  };

  const onReplayLoadedClick = (e: MouseEvent): void => {
    e.stopPropagation();
    void controller.replayLoaded(matchInput.checked).then((res) => {
      setStatus(res.message, res.kind);
      if (res.ok && !isDockedInMobileSheet()) close(false);
      sync();
    });
  };

  const onMatchChange = (): void => {
    controller.setMatchVisuals(matchInput.checked);
    sync();
  };

  const onIndStopClick = (e: MouseEvent): void => {
    e.stopPropagation();
    const mode = controller.getState().snapshot.mode;
    if (mode === 'recording') {
      controller.stopRecording();
      setStatus('Recording stopped — ready to export or replay.', 'success');
      if (!isDockedInMobileSheet()) open();
    } else if (mode === 'armed') {
      controller.cancelArmed();
    }
    sync();
  };

  const onBarPlayPause = (e: MouseEvent): void => {
    e.stopPropagation();
    controller.toggleReplayPause();
    barPlayPauseBtn.blur();
    sync();
  };

  const onBarStep = (e: MouseEvent): void => {
    e.stopPropagation();
    controller.stepOneTic();
    barStepBtn.blur();
    sync();
  };

  const onBarSpeedChange = (): void => {
    const val = Number(barSpeedSel.value) as ReplaySpeed;
    controller.setReplaySpeed(val);
    barSpeedSel.blur();
    sync();
  };

  const onBarRestart = (e: MouseEvent): void => {
    e.stopPropagation();
    controller.restartReplay();
    barRestartBtn.blur();
    sync();
  };

  const onBarTakeOver = (e: MouseEvent): void => {
    e.stopPropagation();
    controller.takeOverPlay();
    barTakeOverBtn.blur();
    focusCanvas();
    sync();
  };

  const onBarCopy = (e: MouseEvent): void => {
    e.stopPropagation();
    triggerCopy(barCopyBtn, 'Copy Info');
    barCopyBtn.blur();
  };

  const onPanelCopy = (e: MouseEvent): void => {
    e.stopPropagation();
    triggerCopy(copyDebugBtn, 'Copy State / Debug Info');
  };

  // Direct drop onto the recorder panel dropzone
  const onDropZoneDragOver = (e: DragEvent): void => {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.add('is-dragover');
  };
  const onDropZoneDragLeave = (e: DragEvent): void => {
    e.stopPropagation();
    dropZone.classList.remove('is-dragover');
  };
  const onDropZoneDrop = (e: DragEvent): void => {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.remove('is-dragover');
    const file = e.dataTransfer?.files?.[0];
    if (file) void handleExternalFile(file);
  };

  const onPanelKeyDown = (e: KeyboardEvent): void => {
    if (PANEL_KEY_GUARD.has(e.code)) e.stopPropagation();
  };

  const onDocPointerDown = (e: Event): void => {
    if (panel.hidden || isDockedInMobileSheet()) return;
    const target = e.target as Node | null;
    if (target && (panel.contains(target) || button!.contains(target))) return;
    close(false);
  };

  const onDocPointerLockChange = (): void => {
    if (doc.pointerLockElement === canvas && !panel.hidden && !isDockedInMobileSheet()) {
      close(false);
    }
  };

  const onWinKeyDownCapture = (e: KeyboardEvent): void => {
    if (panel.hidden || isDockedInMobileSheet()) return;
    if (e.code === 'Escape') {
      close(true);
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  };

  const onWinResize = (): void => {
    if (!panel.hidden) positionPanel();
  };

  for (const ev of ['mousedown', 'pointerdown'] as const) {
    button.addEventListener(ev, stopEvent);
    panel.addEventListener(ev, stopEvent);
    indicator.addEventListener(ev, stopEvent);
    replayBar.addEventListener(ev, stopEvent);
  }
  panel.addEventListener('click', stopEvent);
  indicator.addEventListener('click', stopEvent);
  replayBar.addEventListener('click', stopEvent);
  panel.addEventListener('keydown', onPanelKeyDown);
  button.addEventListener('keydown', onPanelKeyDown);
  replayBar.addEventListener('keydown', onPanelKeyDown);

  button.addEventListener('click', onButtonClick);
  closeBtn.addEventListener('click', onCloseClick);
  toggleRecBtn.addEventListener('click', onToggleRecClick);
  freshRecBtn.addEventListener('click', onFreshRecClick);
  exportJsonBtn.addEventListener('click', onExportJsonClick);
  exportLmpBtn.addEventListener('click', onExportLmpClick);
  loadBtn.addEventListener('click', onLoadBtnClick);
  fileInput.addEventListener('change', onFileChange);
  replayLoadedBtn.addEventListener('click', onReplayLoadedClick);
  matchInput.addEventListener('change', onMatchChange);
  copyDebugBtn.addEventListener('click', onPanelCopy);
  indStopBtn.addEventListener('click', onIndStopClick);
  barPlayPauseBtn.addEventListener('click', onBarPlayPause);
  barStepBtn.addEventListener('click', onBarStep);
  barSpeedSel.addEventListener('change', onBarSpeedChange);
  barRestartBtn.addEventListener('click', onBarRestart);
  barTakeOverBtn.addEventListener('click', onBarTakeOver);
  barCopyBtn.addEventListener('click', onBarCopy);
  dropZone.addEventListener('dragover', onDropZoneDragOver);
  dropZone.addEventListener('dragleave', onDropZoneDragLeave);
  dropZone.addEventListener('drop', onDropZoneDrop);

  doc.addEventListener('pointerdown', onDocPointerDown);
  doc.addEventListener('pointerlockchange', onDocPointerLockChange);
  win.addEventListener('keydown', onWinKeyDownCapture, true);
  win.addEventListener('resize', onWinResize);

  sync();

  const destroy = (): void => {
    if (copyResetTimer) clearTimeout(copyResetTimer);
    close(false);
    for (const ev of ['mousedown', 'pointerdown'] as const) {
      button!.removeEventListener(ev, stopEvent);
      panel.removeEventListener(ev, stopEvent);
      indicator.removeEventListener(ev, stopEvent);
      replayBar.removeEventListener(ev, stopEvent);
    }
    panel.removeEventListener('click', stopEvent);
    indicator.removeEventListener('click', stopEvent);
    replayBar.removeEventListener('click', stopEvent);
    panel.removeEventListener('keydown', onPanelKeyDown);
    button!.removeEventListener('keydown', onPanelKeyDown);
    replayBar.removeEventListener('keydown', onPanelKeyDown);
    button!.removeEventListener('click', onButtonClick);
    closeBtn.removeEventListener('click', onCloseClick);
    toggleRecBtn.removeEventListener('click', onToggleRecClick);
    freshRecBtn.removeEventListener('click', onFreshRecClick);
    exportJsonBtn.removeEventListener('click', onExportJsonClick);
    exportLmpBtn.removeEventListener('click', onExportLmpClick);
    loadBtn.removeEventListener('click', onLoadBtnClick);
    fileInput.removeEventListener('change', onFileChange);
    replayLoadedBtn.removeEventListener('click', onReplayLoadedClick);
    matchInput.removeEventListener('change', onMatchChange);
    copyDebugBtn.removeEventListener('click', onPanelCopy);
    indStopBtn.removeEventListener('click', onIndStopClick);
    barPlayPauseBtn.removeEventListener('click', onBarPlayPause);
    barStepBtn.removeEventListener('click', onBarStep);
    barSpeedSel.removeEventListener('change', onBarSpeedChange);
    barRestartBtn.removeEventListener('click', onBarRestart);
    barTakeOverBtn.removeEventListener('click', onBarTakeOver);
    barCopyBtn.removeEventListener('click', onBarCopy);
    dropZone.removeEventListener('dragover', onDropZoneDragOver);
    dropZone.removeEventListener('dragleave', onDropZoneDragLeave);
    dropZone.removeEventListener('drop', onDropZoneDrop);
    doc.removeEventListener('pointerdown', onDocPointerDown);
    doc.removeEventListener('pointerlockchange', onDocPointerLockChange);
    win.removeEventListener('keydown', onWinKeyDownCapture, true);
    win.removeEventListener('resize', onWinResize);
    if (panel.parentNode) panel.parentNode.removeChild(panel);
    if (indicator.parentNode) indicator.parentNode.removeChild(indicator);
    if (replayBar.parentNode) replayBar.parentNode.removeChild(replayBar);
    if (createdButton && button!.parentNode) button!.parentNode.removeChild(button!);
  };

  return {
    button,
    panel,
    fileInput,
    indicator,
    replayBar,
    open,
    close,
    isOpen,
    setStatus,
    handleExternalFile,
    sync,
    destroy,
  };
}
