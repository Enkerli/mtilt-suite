/**
 * Main Application
 * Wires together all components and manages app state
 */

import '@enkerli/ui/tokens.css';
import '@enkerli/ui/fonts.css';
import '@enkerli/ui/components.css';
import { initTheme } from '@enkerli/ui/theme';
import { broadcastFingering } from './control.js';
import { createLibraryBrowser } from '@enkerli/ui/library-browser';
import { createSlider } from '@enkerli/ui/slider';
import { singleKeyShortcutAllowed } from '@enkerli/ui/keyboard';
import { toast } from '@enkerli/ui/toast';
import { createPads } from './ui/pads.js';
import { dressPage } from './ui/look.js';
import { NOTE_NAMES } from './ui/notes.js';
import { midiManager } from './core/midi.js';
import { FingeringPattern, ergoAnalyzer } from './core/fingering.js';
import { getPitchClasses, getSpelledNoteNames, parseCustomPitchClasses } from './core/music.js';
import { getRowCol, getPadIndex, setGridMode } from './core/grid.js';
import { savePattern, loadPattern, deletePattern, getPatternNames, saveSettings, loadSettings } from './utils/storage.js';
import { debugLog } from './utils/debug.js';
import { findChordFingerings } from './analysis/chord-matcher.js';
import { rankFingerings } from './analysis/fingering-scorer.js';
import { synthesizeFingerings } from './analysis/fingering-synthesizer.js';
import { getChordPitchClasses, getChordName } from './core/chord-dictionary.js';

const $ = (id) => document.getElementById(id);
/** An element with its class and its text, for the lists the app writes. */
function el(tag, className = '', text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== '') node.textContent = text;
  return node;
}
function button(words, onClick, className = 'es-btn es-small') {
  const b = el('button', className, words);
  b.type = 'button';
  b.addEventListener('click', onClick);
  return b;
}
const namesOf = (pcs) => [...new Set(pcs)].sort((a, b) => a - b).map((pc) => NOTE_NAMES[pc]).join(' ');

/**
 * Main App class
 */
class ExquisFingerings {
  constructor() {
    initTheme();

    // The grid starts in intervals mode, before anything counts pads.
    setGridMode('intervals');

    // State
    this.settings = loadSettings();
    this.currentPattern = new FingeringPattern();
    this.currentFinger = 1;
    this.currentHand = 'right';
    this.fingeringMode = false;
    this.litInstead = null; // a suggestion's own notes, lit in place of the key and set until either changes

    // Handprint capture state
    this.handprintMode = false;
    this.handprintCaptureState = null;  // 'waiting_basenote' | 'capturing_fingers' | 'rating'
    this.handprintCaptures = [];  // Current capture in progress (5 fingers)
    this.handprintCaptureHand = 'right';  // Selected hand for capture
    this.handprintSessionBaseMidi = null;  // Basenote for current session
    this.handprintSessionID = null;  // Session ID to link related handprints
    this.handprintSessionCount = 0;  // Count of handprints in current session
    this.savedHandprints = this.settings.handprints || [];  // All saved handprints

    // Suggestion synthesis state
    this.currentSuggestions = [];  // Array of synthesized suggestions
    this.currentSuggestionIndex = 0;  // Current suggestion being displayed
    this.currentSuggestionRating = 3;  // User rating for current suggestion

    // Chord capture state
    this.chordCaptureActive = false;  // Whether chord capture is active
    this.chordCaptureHand = 'right';  // Selected hand for chord capture
    this.chordCaptureSequence = [];  // Captured pad sequence (finger 1-5)
    this.chordCapturePitchClasses = [];  // Target chord pitch classes
    this.chordCaptureRoot = 0;  // Root pitch class
    this.chordCaptureQuality = 'dom7';  // Chord quality
    this.savedChordFingerings = this.settings.chordFingerings || [];  // Saved chord fingerings

    if (!this.settings.layout) this.settings.layout = 'hex';

    this.pads = createPads($('pads'), { onPad: (pad) => this.pressPad(pad) });
    this.initUI();
    this.loadStoredSettings();
    this.updatePatternMetadata();
    this.updateHandprintList();
    this.updateChordFingeringList();
    this.render();
  }

  /** What happened, or why nothing did: in the frame's foot, and read aloud. */
  say(words) {
    this.frame?.say(words);
  }

  /** Initialize UI event handlers */
  initUI() {
    this.frame = dressPage();
    this.initLibrary();
    const head = document.querySelector('.mtf-head');
    if (head && typeof ResizeObserver === 'function') {
      new ResizeObserver(() => document.documentElement.style.setProperty('--ef-head', `${head.offsetHeight}px`)).observe(head);
    }

    const on = (id, type, run) => $(id).addEventListener(type, run);

    // How the pads look
    for (const id of ['layout', 'orientation', 'labelMode']) {
      on(id, 'change', (e) => {
        this.settings[id] = e.target.value;
        this.updateOrientationVisibility();
        this.render();
        saveSettings(this.settings);
      });
    }
    on('baseMidi', 'input', (e) => {
      this.settings.baseMidi = Math.round(Number(e.target.value));
      this.render();
      this.updateMIDIHoldIfActive();
      saveSettings(this.settings);
    });

    // Key and set
    for (const id of ['key', 'set']) {
      on(id, 'change', () => {
        $('customRow').hidden = $('set').value !== 'custom';
        this.litInstead = null;
        this.updatePatternMetadata();
        this.render();
        this.updateMIDIHoldIfActive();
        if ($('autoSuggestChords').checked) this.generateChordSuggestion();
      });
    }
    on('customPC', 'input', () => {
      this.litInstead = null;
      this.render();
      this.updateMIDIHoldIfActive();
    });

    // Fingers
    on('fingeringMode', 'change', (e) => {
      this.fingeringMode = e.target.checked;
      $('fingeringModeInfo').hidden = !this.fingeringMode;
      $('finger').disabled = !this.fingeringMode;
      this.render();
    });
    on('fingeringHand', 'change', (e) => { this.currentHand = e.target.value; });
    on('finger', 'change', (e) => { this.currentFinger = Number(e.target.value); });
    document.addEventListener('keydown', (e) => {
      if (this.fingeringMode && /^[1-5]$/.test(e.key) && singleKeyShortcutAllowed(e)) {
        this.currentFinger = Number(e.key);
        $('finger').value = e.key;
      }
    });
    on('clearFingerings', 'click', () => this.clearFingerings());
    on('suggestFingerings', 'click', () => this.suggestFingerings());
    on('analyzeErgo', 'click', () => this.analyzeErgonomics());
    on('handSize', 'change', (e) => {
      ergoAnalyzer.setHandSize(e.target.value);
      this.settings.handSize = e.target.value;
      saveSettings(this.settings);
    });
    on('fingeringType', 'change', (e) => {
      this.settings.fingeringType = e.target.value;
      saveSettings(this.settings);
    });

    // Keep and share
    on('savePattern', 'click', () => this.saveCurrentPattern());
    on('exportPattern', 'click', () => this.exportPattern());
    on('importPatternBtn', 'click', () => $('importPattern').click());
    on('importPattern', 'change', (e) => this.importPattern(e));

    // MIDI (the output is chosen in the frame's head)
    on('midiHoldDuration', 'input', (e) => {
      const value = Math.round(Number(e.target.value));
      midiManager.setHoldDuration(value);
      this.settings.midiHoldDuration = value;
      saveSettings(this.settings);
    });
    on('midiOctaveRange', 'input', (e) => {
      const value = Math.round(Number(e.target.value));
      midiManager.setOctaveRange(value);
      this.settings.midiOctaveRange = value;
      saveSettings(this.settings);
    });
    on('midiHoldToggle', 'change', (e) => {
      if (e.target.checked) {
        midiManager.enableHold();
        this.sendHighlightedNotes();
      } else {
        midiManager.disableHold();
      }
    });
    on('midiSendHighlighted', 'click', () => this.sendHighlightedNotes());

    // Chord capture
    on('captureHand', 'change', (e) => { this.chordCaptureHand = e.target.value; });
    on('startChordCapture', 'click', () => this.startChordCapture());
    on('stopChordCapture', 'click', () => this.stopChordCapture());
    on('saveCapturedFingering', 'click', () => this.saveChordFingering());
    on('discardCapturedFingering', 'click', () => this.discardChordFingering());
    on('exportChordFingerings', 'click', () => this.exportChordFingerings());

    // Handprints
    on('printHand', 'change', (e) => { this.handprintCaptureHand = e.target.value; });
    on('startHandprintCapture', 'click', () => this.startHandprintCapture());
    on('exportHandprints', 'click', () => this.exportHandprints());

    // Fingerings from handprints
    on('generateSuggestion', 'click', () => this.generateChordSuggestion());
    on('saveSuggestion', 'click', () => this.saveSuggestionAsPattern());
    on('nextSuggestion', 'click', () => this.showNextSuggestion());
    on('comfortRating', 'input', (e) => { this.currentSuggestionRating = Math.round(Number(e.target.value)); });
    NOTE_NAMES.forEach((name, pc) => {
      const b = button(name, () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')));
      b.dataset.pc = pc;
      b.setAttribute('aria-pressed', 'false');
      $('chordNotes').append(b);
    });
    on('clearChordNotes', 'click', () => {
      for (const b of $('chordNotes').children) b.setAttribute('aria-pressed', 'false');
      $('suggestionsList').replaceChildren();
      $('chordSuggestionsStatus').textContent = '';
    });
    on('findChordFingerings', 'click', () => this.findChordFingeringSuggestions());
  }

  /** A pad was pressed: a finger for it, a step of a capture, or its note. */
  pressPad({ row, col, midi, hex }) {
    if (this.handprintMode) this.handleHandprintClick(row, col);
    else if (this.fingeringMode && hex) this.handleFingeringClick(row, col);
    else {
      if (this.fingeringMode) this.say('Fingers are given to Exquis’s own pads: choose Exquis under Pads, Layout.');
      midiManager.playNote(midi);
    }
  }

  /** Load stored settings */
  loadStoredSettings() {
    const s = this.settings;
    $('layout').value = s.layout;
    $('orientation').value = s.orientation;
    // An older version could store the numbering it used only while capturing.
    if (!['pc', 'note', 'midi'].includes(s.labelMode)) s.labelMode = 'pc';
    $('labelMode').value = s.labelMode;
    $('baseMidi').value = s.baseMidi;
    $('midiHoldDuration').value = s.midiHoldDuration;
    midiManager.setHoldDuration(s.midiHoldDuration);
    $('midiOctaveRange').value = s.midiOctaveRange;
    midiManager.setOctaveRange(s.midiOctaveRange);
    $('handSize').value = s.handSize;
    ergoAnalyzer.setHandSize(s.handSize);
    if (s.fingeringType) $('fingeringType').value = s.fingeringType;
    this.updateOrientationVisibility();
    this.updatePatternList();
  }

  /** Which way Exquis stands means nothing on the square. */
  updateOrientationVisibility() {
    $('orientation').hidden = this.settings.layout === 'square';
  }

  /** Draw the pads: what is lit, and which finger plays which. */
  render() {
    const capturing = this.handprintMode;
    const pcs = this.litInstead ?? this.getHighlightedPCs();
    let pattern = this.currentPattern;
    if (capturing) {
      pattern = new FingeringPattern('handprint');
      for (const cap of this.handprintCaptures) pattern.setFingering(cap.row, cap.col, this.handprintCaptureHand, cap.finger);
    } else {
      // Control plane: broadcast the lit collection as a `scale`, on change
      // only, so PitchFold / PickPCS / the workspace can act on it.
      const mask = [...pcs].reduce((m, pc) => m | (1 << (pc % 12)), 0);
      if (mask && mask !== this._lastScaleMask) {
        this._lastScaleMask = mask;
        broadcastFingering(pcs, `${pcs.size}-note fingering`);
      }
    }
    this.pads.draw({
      // A handprint is a shape on Exquis's own pads, whatever the page shows otherwise.
      layout: capturing ? 'hex' : this.settings.layout,
      turned: this.settings.orientation === 'landscape',
      labels: this.settings.labelMode,
      baseMidi: this.settings.baseMidi,
      highlight: capturing ? [] : pcs,
      names: capturing ? null : this.getSpelledNames(),
      pattern,
      inOrder: capturing,
    });
    $('pads').classList.toggle('ef-assigning', this.fingeringMode || capturing);
    this.frame?.setCurrent(this.litInstead
      ? { label: namesOf(pcs), detail: 'a suggested fingering' }
      : { label: $('set').value === 'custom' ? namesOf(pcs) || 'No notes' : `${$('key').value} ${$('set').selectedOptions[0].textContent}`.replace(/ [A-Z]/g, (m) => m.toLowerCase()) });
  }

  /** Properly spelled names for the current key/set, or null (chromatic fallback). */
  getSpelledNames() {
    try {
      const key = document.getElementById('key').value;
      const setType = document.getElementById('set').value;
      if (setType === 'custom') return null;
      return getSpelledNoteNames(key, setType);
    } catch {
      return null;
    }
  }

  getHighlightedPCs() {
    const setType = document.getElementById('set').value;
    if (setType === 'custom') {
      const customPC = document.getElementById('customPC').value;
      return parseCustomPitchClasses(customPC);
    } else {
      const key = document.getElementById('key').value;
      return getPitchClasses(key, setType);
    }
  }

  /**
   * Handle fingering click
   */
  handleFingeringClick(row, col) {
    const existing = this.currentPattern.getFingering(row, col);
    if (existing && existing.hand === this.currentHand && existing.finger === this.currentFinger) {
      // Remove if clicking same fingering
      this.currentPattern.removeFingering(row, col);
    } else {
      // Set new fingering
      this.currentPattern.setFingering(row, col, this.currentHand, this.currentFinger);
    }
    this.render();
  }

  /** Take every finger off, with the suite's one way back. */
  clearFingerings() {
    const was = this.currentPattern;
    if (!was.fingerings.size) { this.say('No fingers to clear.'); return; }
    this.currentPattern = new FingeringPattern();
    this.updatePatternMetadata();
    this.render();
    toast({ text: 'Fingers cleared', undo: () => { this.currentPattern = was; this.render(); } });
  }

  /**
   * Suggest fingerings for highlighted notes
   */
  suggestFingerings() {
    const pcs = this.getHighlightedPCs();
    if (pcs.size === 0) {
      this.say('Nothing is lit yet: pick a scale or a set first.');
      return;
    }

    // Get all (row, col) positions for highlighted pads
    const highlightedPads = [];
    for (let row = 0; row < 11; row++) {
      for (let col = 0; col < (row % 2 === 0 ? 6 : 5); col++) {
        const padIndex = getPadIndex(row, col); // Use correct grid calculation
        const midiNote = this.settings.baseMidi + padIndex;
        const pc = midiNote % 12;
        if (pcs.has(pc)) {
          highlightedPads.push({ row, col });
        }
      }
    }

    if (highlightedPads.length === 0) {
      this.say('None of these notes are on the pads.');
      return;
    }

    // Get selected hand
    const hand = document.getElementById('fingeringHand').value;

    // Get suggestions from ErgoAnalyzer
    const suggestions = ergoAnalyzer.suggestFingerings(highlightedPads, hand, this.settings.baseMidi);

    // Clear existing fingerings for this hand
    const existingPads = this.currentPattern.getPadsForHand(hand);
    existingPads.forEach(pad => {
      this.currentPattern.removeFingering(pad.row, pad.col);
    });

    // Apply suggestions
    suggestions.forEach(suggestion => {
      this.currentPattern.setFingering(
        suggestion.row,
        suggestion.col,
        suggestion.hand,
        suggestion.finger
      );
    });

    this.render();
    this.say(`Fingers suggested for ${suggestions.length} pads, ${hand} hand.`);
  }

  // ── The library, and the frame's MIDI and Library buttons ───────────────

  initLibrary() {
    // One-time migration: the old "Save as Pattern" suggestion path wrote an
    // orphan localStorage key ('fingeringPatterns') that nothing read — fold
    // any stranded entries into the real store, then retire the key.
    try {
      const orphans = JSON.parse(localStorage.getItem('fingeringPatterns') || 'null');
      if (orphans && typeof orphans === 'object') {
        for (const [name, data] of Object.entries(orphans)) savePattern(name, data);
        localStorage.removeItem('fingeringPatterns');
      }
    } catch { /* unreadable — leave it */ }

    this.library = createLibraryBrowser($('library'), {
      items: this.libraryItems(),
      title: 'Library',
      compact: true,
      favorites: false,
      frontDoors: false,
      openOnRowClick: true,
      keys: { name: 'name', date: 'savedAt' },
      sorts: [{ value: 'recent', label: 'Recent' }, { value: 'name', label: 'Name A–Z' }],
      facets: [
        { key: 'kind', label: 'Kind', kind: 'multi', badge: true,
          accessor: (it) => (it.kind === 'patch' ? 'Handprint' : it.id.startsWith('cf:') ? 'Chord fingering' : 'Pattern') },
      ],
      rowActionsFor: (it) => (it.id.startsWith('pat:') ? ['open', 'delete'] : ['delete']),
      emptyHint: 'Save a fingering, or capture a handprint or a chord fingering.',
      onOpen: (it) => { if (it.id.startsWith('pat:')) this.loadPatternByName(it.id.slice(4)); },
      onDelete: (it) => this.deleteLibraryItem(it),
    });

    // Ask for MIDI at startup only where it was already allowed; otherwise the
    // first send or capture asks.
    (async () => {
      if (!midiManager.isSupported) return;
      try {
        const st = await navigator.permissions?.query?.({ name: 'midi', sysex: true });
        if (st?.state === 'granted') await this.initMIDI();
      } catch { /* permissions API absent */ }
    })();
  }

  /** The frame's MIDI button, from midiManager's current state. */
  clusterMidiState() {
    if (!midiManager.isSupported) return { unavailable: true };
    return {
      outputs: midiManager.getOutputDevices(),
      selectedOutId: midiManager.selectedOutput?.id ?? null,
      sysex: true,
      onSelectOut: async (id) => {
        if (!midiManager.midiAccess) { try { await this.initMIDI(); } catch { return; } }
        if (id) midiManager.selectOutputDevice(id);
        this.refreshSharedFrame();
      },
    };
  }

  /** Push the current MIDI and library state into the frame and the browser. */
  refreshSharedFrame() {
    this.frame?.cluster?.update({
      midi: this.clusterMidiState(),
      library: { count: this.libraryItems().length, onToggle: () => this.toggleLibrary() },
    });
    this.library?.setItems(this.libraryItems());
  }

  /** The Library's rows — all three saved collections, one surface:
   *  fingering patterns (document) · handprints (patch) · captured chord
   *  fingerings (document). */
  libraryItems() {
    const items = [];
    for (const name of getPatternNames()) {
      items.push({ id: `pat:${name}`, name, kind: 'document', meta: 'fingering pattern', source: 'you' });
    }
    for (const hp of this.savedHandprints) {
      items.push({
        id: `hp:${hp.capturedAt}`, name: `${hp.hand} handprint`, kind: 'patch',
        meta: `comfort ${hp.comfortRating ?? '?'} · MIDI ${hp.baseMidi}`, source: 'captured',
      });
    }
    for (const cf of this.savedChordFingerings) {
      items.push({
        id: `cf:${cf.id}`, name: `${getChordName(cf.chordRoot, cf.chordQuality)} (${cf.hand})`,
        kind: 'document', meta: `${cf.positions.length} fingers · comfort ${cf.comfortRating}/5`,
        source: 'captured',
      });
    }
    return items;
  }

  toggleLibrary() {
    const host = $('library');
    host.hidden = !host.hidden;
    if (host.hidden) return;
    this.library?.setItems(this.libraryItems());
    host.scrollIntoView?.({ block: 'nearest' });
  }

  /** Delete with the suite's one destructive idiom (Q4): optimistic + undo toast. */
  deleteLibraryItem(item) {
    if (item.id.startsWith('pat:')) {
      const name = item.id.slice(4);
      const data = loadPattern(name);
      deletePattern(name);
      toast({ text: `Deleted "${name}"`, undo: () => { if (data) { savePattern(name, data); this.refreshSharedFrame(); } } });
      this.updatePatternList();
      return;
    }
    if (item.id.startsWith('hp:')) {
      const at = Number(item.id.slice(3));
      const removed = this.savedHandprints.find((hp) => hp.capturedAt === at);
      this.savedHandprints = this.savedHandprints.filter((hp) => hp.capturedAt !== at);
      this.settings.handprints = this.savedHandprints;
      saveSettings(this.settings);
      this.updateHandprintList();
      if (removed) toast({
        text: `Deleted "${removed.hand} handprint"`,
        undo: () => { this.savedHandprints = [...this.savedHandprints, removed]; this.settings.handprints = this.savedHandprints; saveSettings(this.settings); this.updateHandprintList(); },
      });
      return;
    }
    if (item.id.startsWith('cf:')) {
      const id = item.id.slice(3);
      const removed = this.savedChordFingerings.find((cf) => cf.id === id);
      this.savedChordFingerings = this.savedChordFingerings.filter((cf) => cf.id !== id);
      this.settings.chordFingerings = this.savedChordFingerings;
      saveSettings(this.settings);
      this.updateChordFingeringList();
      if (removed) toast({
        text: `Deleted "${item.name}"`,
        undo: () => { this.savedChordFingerings = [...this.savedChordFingerings, removed]; this.settings.chordFingerings = this.savedChordFingerings; saveSettings(this.settings); this.updateChordFingeringList(); },
      });
    }
    this.refreshSharedFrame();
  }

  /** Save the fingers on the pads: under the name given, else under the date and time. */
  saveCurrentPattern() {
    if (!this.currentPattern.fingerings.size) { this.say('No fingers to save yet: turn on Assign fingers and press some pads.'); return; }
    const name = document.getElementById('patternName')?.value.trim()
      || `Pattern ${new Date().toISOString().slice(5, 16).replace('T', ' ')}`;

    const patternData = {
      ...this.currentPattern.toJSON(),
      key: document.getElementById('key').value,
      set: document.getElementById('set').value,
      baseMidi: this.settings.baseMidi
    };

    savePattern(name, patternData);
    this.updatePatternList();
    const nameEl = document.getElementById('patternName');
    if (nameEl) nameEl.value = '';
    this.say(`Saved “${name}” to the library.`);
  }

  /**
   * Load pattern by name
   */
  loadPatternByName(name) {
    const patternData = loadPattern(name);
    if (!patternData) {
      this.say(`“${name}” isn’t in the library any more.`);
      return;
    }

    this.currentPattern = FingeringPattern.fromJSON(patternData);
    document.getElementById('key').value = patternData.key;
    document.getElementById('set').value = patternData.set;
    this.settings.baseMidi = patternData.baseMidi;
    document.getElementById('baseMidi').value = patternData.baseMidi;
    $('customRow').hidden = patternData.set !== 'custom';
    this.litInstead = null;

    this.render();
    this.say(`Opened “${name}”.`);
  }

  /**
   * Export current pattern to JSON file
   */
  exportPattern() {
    if (this.currentPattern.fingerings.size === 0) {
      this.say('No fingers to export yet: turn on Assign fingers and press some pads.');
      return;
    }

    // Update metadata before export
    this.updatePatternMetadata();

    // Update pattern name from input
    const nameInput = document.getElementById('patternName');
    if (nameInput.value.trim()) {
      this.currentPattern.name = nameInput.value.trim();
    }

    // Generate default filename based on metadata if name is "Untitled"
    let filename;
    if (this.currentPattern.name === 'Untitled' || !this.currentPattern.name.trim()) {
      const key = this.currentPattern.metadata.key || 'C';
      const setType = this.currentPattern.metadata.setType || 'major';
      const hand = this.currentHand || 'right';
      // Add timestamp to distinguish multiple attempts at same scale
      const timestamp = new Date().toISOString().slice(11, 19).replace(/:/g, '');
      filename = `${key}_${setType}_${hand}_${timestamp}`;
    } else {
      filename = this.currentPattern.name;
    }

    // Create JSON blob
    const json = JSON.stringify(this.currentPattern.toJSON(), null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    // Create download link and trigger
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    this.say(`Exported to ${a.download}.`);
  }

  /**
   * Import pattern from JSON file
   */
  importPattern(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result);
        const pattern = FingeringPattern.fromJSON(json);

        // Load the imported pattern
        this.currentPattern = pattern;
        document.getElementById('patternName').value = pattern.name;

        // Render and update UI
        this.render();
        this.say(`Opened “${pattern.name}”, ${pattern.fingerings.size} fingers.`);

        // Reset file input
        event.target.value = '';
      } catch (err) {
        this.say(`That file couldn’t be read as a fingering (${err.message}).`);
        console.error('Import error:', err);
      }
    };

    reader.readAsText(file);
  }

  /**
   * Patterns changed — refresh the Library drawer + cluster count (the old
   * dropdown this filled lives in the drawer now).
   */
  updatePatternList() {
    this.refreshSharedFrame();
  }

  /**
   * Initialize MIDI
   */
  async initMIDI() {
    try {
      await midiManager.init();
      this.updateMIDIDeviceList();
      this.updateMIDIStatus();
    } catch (err) {
      this.updateMIDIStatus(err.message);
    }
  }

  /**
   * MIDI device state changed — the cluster's chip is the display now.
   */
  updateMIDIDeviceList() {
    this.refreshSharedFrame();
  }

  updateMIDIStatus() {
    this.refreshSharedFrame();
  }

  /**
   * Send all highlighted notes via MIDI
   */
  sendHighlightedNotes() {
    const pcs = this.getHighlightedPCs();
    const notes = [];

    // Collect all MIDI notes that match the highlighted PCs
    for (let padIndex = 0; padIndex < 39; padIndex++) {
      const midiNote = this.settings.baseMidi + padIndex;
      const pc = midiNote % 12;
      if (pcs.has(pc)) {
        notes.push(midiNote);
      }
    }

    if (!midiManager.selectedOutput) this.say('Choose a MIDI output at the top of the page to hear these.');
    // Send as chord with stagger
    midiManager.playChord(notes, 100, null, 20);
  }

  /**
   * Update pattern metadata with current key and set type
   */
  updatePatternMetadata() {
    const key = document.getElementById('key').value;
    const setType = document.getElementById('set').value;

    this.currentPattern.metadata.key = key;
    this.currentPattern.metadata.setType = setType;
    this.currentPattern.metadata.modifiedAt = Date.now();
  }

  /**
   * Update MIDI hold when PCS changes
   * If hold mode is active, release old notes and play new ones
   */
  updateMIDIHoldIfActive() {
    const holdToggle = document.getElementById('midiHoldToggle');
    if (holdToggle && holdToggle.checked && midiManager.getStatus().isHolding) {
      // Release old notes
      midiManager.releaseAllNotes();
      // Play new highlighted notes
      this.sendHighlightedNotes();
    }
  }

  /**
   * Analyze ergonomics
   */
  analyzeErgonomics() {
    const result = ergoAnalyzer.analyzePattern(this.currentPattern);

    const out = $('ergoResult');
    const score = el('div', 'ef-score');
    score.append(el('strong', '', String(result.score)), el('span', '', result.recommendation));
    out.replaceChildren(score);
    if (result.issues.length) {
      const list = el('ul');
      list.append(...result.issues.map((issue) => el('li', '', this.formatIssue(issue))));
      out.append(list);
    }
    this.say(`Comfort score ${result.score}. ${result.issues.length ? `${result.issues.length} thing${result.issues.length === 1 ? '' : 's'} to look at.` : 'Nothing awkward found.'}`);
  }

  /**
   * Format ergonomic issue for display
   */
  formatIssue(issue) {
    switch (issue.type) {
      case 'excessive_stretch':
        return `A stretch too far between fingers ${issue.fingers.join(' and ')} (${issue.hand} hand)`;
      case 'uncomfortable_stretch':
        return `An uncomfortable stretch between fingers ${issue.fingers.join(' and ')} (${issue.hand} hand)`;
      case 'finger_crossing':
        return `Fingers that may cross: ${issue.fingers.join(' and ')} (${issue.hand} hand)`;
      default:
        return JSON.stringify(issue);
    }
  }

  /**
   * Start handprint capture session
   * Auto-enables MIDI if not already enabled
   */
  async startHandprintCapture() {
    // If already in handprint mode, stop the session instead
    if (this.handprintMode) {
      this.stopHandprintSession();
      return;
    }

    // Change button immediately to show we're starting
    $('startHandprintCapture').textContent = 'Stop capture';

    // Auto-enable MIDI if not enabled
    if (!midiManager.getStatus().isInitialized) {
      try {
        await midiManager.init();
        this.updateMIDIDeviceList();
        this.updateMIDIStatus();

        // Auto-select output device, preferring "Exquis" over others
        const devices = midiManager.getOutputDevices();
        if (devices.length > 0) {
          // Try to find "Exquis" device first
          const exquisDevice = devices.find(d => d.name.toLowerCase().includes('exquis'));
          const selectedDevice = exquisDevice || devices[0];

          midiManager.selectOutputDevice(selectedDevice.id);
          this.updateMIDIStatus(); // the cluster's chip shows the selection
        }
      } catch (err) {
        this.say(`No MIDI here (${err.message}): press the pads on the page instead.`);
      }
    }

    // Start capture session
    this.handprintMode = true;
    this.handprintCaptureState = 'waiting_basenote'; // Need to calibrate Developer Mode offset
    this.handprintCaptures = [];
    this.handprintSessionBaseMidi = this.settings.baseMidi;
    this.handprintSessionPadOffset = null; // Developer Mode pad ID offset
    this.handprintSessionID = `session_${Date.now()}`;
    this.handprintSessionCount = 0;
    this.lastHandprintNoteTime = 0;  // For debouncing

    // Switch grid to chromatic mode (sequential pad numbering)
    setGridMode('chromatic');

    // Enter Exquis Developer Mode (pads send pad IDs on channel 16)
    midiManager.enterExquisDeveloperMode();

    this.render();

    this.tellHandprint('Press the pad at the bottom left', 'on Exquis or here, so the pads can be counted from it.');

    // Listen for MIDI input in Developer Mode (channel 16, pad IDs)
    midiManager.setNoteHandler((padID, velocity) => {
      if (this.handprintMode && velocity > 0) {
        // Debounce rapid note events (prevent note on + off triggering twice)
        const now = Date.now();
        if (now - this.lastHandprintNoteTime > 100) {  // 100ms debounce
          this.lastHandprintNoteTime = now;
          this.handleHandprintPadID(padID);
        }
      }
    }, true); // true = Developer Mode
  }

  /**
   * Stop handprint capture session
   */
  stopHandprintSession() {
    const captured = this.handprintSessionCount;

    // Exit Exquis Developer Mode
    midiManager.exitExquisDeveloperMode();

    // Reset capture state
    this.handprintMode = false;
    this.handprintCaptureState = null;
    this.handprintCaptures = [];
    this.handprintSessionBaseMidi = null;
    this.handprintSessionID = null;
    this.handprintSessionCount = 0;
    midiManager.setNoteHandler(null);

    // Restore grid to intervals mode (musical thirds layout)
    setGridMode('intervals');

    $('handprintCaptureStatus').replaceChildren();
    this.say(captured ? `${captured} handprint${captured > 1 ? 's' : ''} captured.` : 'Capture stopped, nothing kept.');
    $('startHandprintCapture').textContent = 'Capture handprints';

    this.render();
  }

  /** Where a capture stands, beside its button and in the frame's foot. */
  tellHandprint(what, more = '', ...controls) {
    const box = el('div', 'es-well ef-found');
    box.append(el('strong', '', what));
    if (more) box.append(el('span', '', more));
    box.append(...controls);
    $('handprintCaptureStatus').replaceChildren(box);
    this.say(more ? `${what}: ${more}`.replace(/: on/, ', on') : what);
  }
  tellFingers() {
    const n = this.handprintCaptures.length;
    this.tellHandprint(`${this.handprintCaptureHand === 'left' ? 'Left' : 'Right'} hand, ${n} of 5 fingers`, n < 5 ? `press a pad with finger ${n + 1}.` : '');
  }

  /**
   * Handle pad ID from Developer Mode (0-60)
   */
  handleHandprintPadID(padID) {
    // Calibration step: establish offset
    if (this.handprintCaptureState === 'waiting_basenote') {
      // User pressed pad 0,0 - record the offset
      this.handprintSessionPadOffset = padID;
      this.handprintCaptureState = 'capturing_fingers';

      debugLog('handprint', `[HANDPRINT] Developer Mode calibrated: pad 0,0 has ID ${padID}`);

      this.tellFingers();
      this.render();
      return;
    }

    if (this.handprintCaptureState !== 'capturing_fingers') return;
    if (this.handprintCaptures.length >= 5) return;

    // Apply offset to get actual pad index
    const actualPadIndex = padID - this.handprintSessionPadOffset;

    // Check if this pad has already been captured
    if (this.handprintCaptures.some(cap => cap.padIndex === actualPadIndex)) {
      console.log('Ignoring duplicate pad:', actualPadIndex);
      return;
    }

    // Convert to (row, col) using chromatic grid logic
    try {
      const { row, col } = getRowCol(actualPadIndex);
      const midiNote = this.handprintSessionBaseMidi + actualPadIndex;

      this.handprintCaptures.push({
        row,
        col,
        padIndex: actualPadIndex,
        midiNote,
        finger: this.handprintCaptures.length + 1,
        timestamp: Date.now()
      });

      this.tellFingers();

      // Visual feedback on grid (show numbered fingers)
      this.render();

      if (this.handprintCaptures.length === 5) {
        this.finishHandprintCapture();
      }
    } catch (err) {
      console.error('Invalid pad index:', actualPadIndex, 'from pad ID:', padID, err);
    }
  }

  /**
   * Handle pad click during handprint capture (fallback if no MIDI/Developer Mode)
   */
  handleHandprintClick(row, col) {
    const padIndex = getPadIndex(row, col);
    if (this.handprintCaptureState === 'waiting_basenote') { // the page's own pads count from 0
      this.handprintSessionPadOffset = 0;
      this.handprintCaptureState = 'capturing_fingers';
      this.tellFingers();
      return;
    }
    if (this.handprintCaptureState !== 'capturing_fingers') return;
    if (this.handprintCaptures.length >= 5) return;

    // Check if this pad has already been captured
    if (this.handprintCaptures.some(cap => cap.padIndex === padIndex)) {
      console.log('Ignoring duplicate pad click:', padIndex);
      return;
    }

    const midiNote = this.handprintSessionBaseMidi + padIndex;

    this.handprintCaptures.push({
      row,
      col,
      padIndex,
      midiNote,
      finger: this.handprintCaptures.length + 1,
      timestamp: Date.now()
    });

    this.tellFingers();

    // Visual feedback on grid (show numbered fingers)
    this.render();

    if (this.handprintCaptures.length === 5) {
      this.finishHandprintCapture();
    }
  }

  /**
   * Complete handprint capture and ask for comfort rating
   */
  finishHandprintCapture() {
    this.handprintCaptureState = 'rating';

    let comfort = 100;
    const slider = el('div'), row = el('div', 'es-row');
    row.append(button('Save the handprint', () => this.saveHandprint(comfort), 'es-btn es-small es-primary'), button('Discard', () => this.discardHandprint()));
    this.tellHandprint('Five fingers down', 'how comfortable was it?', slider, row);
    createSlider(slider, {
      label: 'Comfort', min: 0, max: 100, step: 5, value: comfort, curve: 'int', ends: ['awkward', 'easy'],
      format: (v) => `${Math.round(v)}%`, onChange: (v) => { comfort = Math.round(v); },
    });

    // NOTE: Don't reset button here - we're still in the capture session!
    // The button stays "Stop capture" until stopHandprintSession() is called.

    this.render();
  }

  /**
   * Save handprint with comfort rating
   */
  saveHandprint(comfortRating) {
    // Calculate all finger-pair distances
    const measurements = {};
    for (let i = 0; i < 5; i++) {
      for (let j = i + 1; j < 5; j++) {
        const pad1 = this.handprintCaptures[i];
        const pad2 = this.handprintCaptures[j];
        const distance = Math.sqrt(
          Math.pow(pad2.row - pad1.row, 2) + Math.pow(pad2.col - pad1.col, 2)
        );
        const key = `${i + 1}-${j + 1}`;
        measurements[key] = distance;
      }
    }

    // Get MIDI device name
    const midiStatus = midiManager.getStatus();
    const deviceName = midiStatus.deviceName || 'Unknown';

    // Create handprint with unique ID and complete metadata
    const handprintID = `${this.handprintCaptureHand}_${Date.now()}`;
    const handprint = {
      id: handprintID,
      sessionID: this.handprintSessionID,
      hand: this.handprintCaptureHand,
      orientation: this.settings.orientation,
      baseMidi: this.handprintSessionBaseMidi,
      midiDevice: deviceName,
      comfortRating,
      positions: this.handprintCaptures,
      measurements,
      capturedAt: Date.now()
    };

    // Save to settings immediately
    this.savedHandprints.push(handprint);
    this.settings.handprints = this.savedHandprints;
    saveSettings(this.settings);

    // Increment session count
    this.handprintSessionCount++;

    // Update UI
    this.updateHandprintList();

    // Clear captures and prepare for next handprint (reuse basenote)
    this.handprintCaptures = [];
    this.handprintCaptureState = 'capturing_fingers';

    this.tellHandprint(`Handprint ${this.handprintSessionCount} saved`, 'press five more pads for another, or stop the capture.');

    this.render();
  }

  /**
   * Discard captured handprint and continue session
   */
  discardHandprint() {
    this.handprintCaptures = [];
    this.handprintCaptureState = 'capturing_fingers';

    this.tellHandprint('Discarded', 'press five pads again, from finger 1.');

    this.render();
  }

  /**
   * Update handprint list display
   */
  updateHandprintList() {
    // The list lives in the Library drawer now; here we only gate the
    // file-export sharing button and refresh the drawer/cluster.
    $('exportHandprints').hidden = !this.savedHandprints.length;
    this.refreshSharedFrame();
  }

  /** Save something to a JSON file. */
  download(name, data) {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = el('a');
    a.href = url;
    a.download = `${name}_${new Date().toISOString().slice(0, 19).replace(/:/g, '')}.json`;
    document.body.append(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    this.say(`Exported to ${a.download}.`);
  }

  exportHandprints() {
    this.download('handprints', { exportedAt: new Date().toISOString(), handprints: this.savedHandprints });
  }

  exportChordFingerings() {
    this.download('chord_fingerings', { exportedAt: new Date().toISOString(), chordFingerings: this.savedChordFingerings });
  }

  /**
   * Find chord fingering suggestions based on selected notes
   */
  findChordFingeringSuggestions() {
    const notes = [...$('chordNotes').querySelectorAll('[aria-pressed="true"]')].map((b) => Number(b.dataset.pc));
    const tell = (words) => { $('chordSuggestionsStatus').textContent = words; this.say(words); $('suggestionsList').replaceChildren(); };
    if (notes.length < 3 || notes.length > 5) { tell('Choose three to five notes.'); return; }
    if (!this.savedHandprints.length) { tell('Capture some handprints first.'); return; }
    const matches = findChordFingerings(notes, this.savedHandprints, this.settings.baseMidi);
    if (!matches.length) { tell('None of your handprints play this chord. More of them would help.'); return; }
    this.displayChordSuggestions(rankFingerings(matches));
  }

  /** The five best matches, best first; press one to see it on the pads. */
  displayChordSuggestions(fingerings) {
    const words = `${fingerings.length} fingering${fingerings.length > 1 ? 's' : ''} found. Press one to see it on the pads.`;
    $('chordSuggestionsStatus').textContent = words;
    this.say(words);
    const rows = fingerings.slice(0, 5).map((f) => {
      const row = button('', () => {
        for (const other of rows) other.removeAttribute('aria-current');
        row.setAttribute('aria-current', 'true');
        this.showSuggestionOnGrid(f);
      }, 'es-list-row');
      const fingers = [...f.positions].sort((a, b) => a.finger - b.finger).map((p) => p.finger).join(' ');
      row.append(
        el('span', 'es-num', namesOf(f.positions.map((p) => p.pitchClass))),
        el('span', 'es-note', `${f.hand} hand, fingers ${fingers}`),
        el('span', 'es-num', `${f.score}`),
      );
      row.title = `Score ${f.score}: comfort ${f.comfortScore}, geometry ${f.geometricScore}, ergonomics ${f.ergonomicScore}`;
      return row;
    });
    $('suggestionsList').replaceChildren(...rows);
  }

  /**
   * Show a fingering suggestion on the grid
   */
  showSuggestionOnGrid(fingering) {
    // Create a temporary fingering pattern
    const pattern = new FingeringPattern('chord_suggestion');

    fingering.positions.forEach(pos => {
      pattern.setFingering(pos.row, pos.col, fingering.hand, pos.finger);
    });

    this.currentPattern = pattern;
    this.litInstead = new Set(fingering.positions.map(p => p.pitchClass));
    this.render();
  }

  /**
   * Generate chord fingering suggestion using synthesis
   */
  generateChordSuggestion() {
    // Get target pitch classes from selected key/set
    const pcs = this.getHighlightedPCs();
    if (pcs.size === 0) {
      this.say('Nothing is lit yet: pick a scale or a set first.');
      return;
    }

    const targetPitchClasses = Array.from(pcs);

    // Check if we have handprints
    if (this.savedHandprints.length === 0) {
      this.say('Capture some handprints first: suggestions come from them.');
      return;
    }

    // Get selected hand
    const hand = document.getElementById('suggestionHand').value;

    // Generate suggestions
    const suggestions = synthesizeFingerings(
      targetPitchClasses,
      this.savedHandprints,
      this.settings.baseMidi,
      hand,
      10 // Generate up to 10 suggestions
    );

    if (suggestions.length === 0) {
      this.say('No fingering found for these notes. Try another lowest pad, or capture more handprints.');
      return;
    }

    // Store suggestions
    this.currentSuggestions = suggestions;
    this.currentSuggestionIndex = 0;

    // Display first suggestion
    this.displayCurrentSuggestion();
  }

  /**
   * Display the current suggestion
   */
  displayCurrentSuggestion() {
    if (this.currentSuggestions.length === 0) return;

    const suggestion = this.currentSuggestions[this.currentSuggestionIndex];

    // Create pattern from suggestion
    const pattern = new FingeringPattern('synthesized_suggestion');
    suggestion.positions.forEach(pos => {
      pattern.setFingering(pos.row, pos.col, suggestion.hand, pos.finger);
    });

    this.currentPattern = pattern;
    this.litInstead = new Set(suggestion.targetPitchClasses);
    this.render();

    const which = `Suggestion ${this.currentSuggestionIndex + 1} of ${this.currentSuggestions.length}, score ${Math.round(suggestion.score)}`;
    const list = el('ol');
    for (const p of [...suggestion.positions].sort((a, b) => a.finger - b.finger)) {
      const item = el('li');
      const change = button('Change', () => this.showFingerSelector(p.row, p.col, p.finger));
      change.setAttribute('aria-label', `Change finger ${p.finger}, row ${p.row + 1}, pad ${p.col + 1}`);
      item.append(el('span', '', `Finger ${p.finger}: row ${p.row + 1}, pad ${p.col + 1}`), change);
      list.append(item);
    }
    $('suggestionDisplay').replaceChildren(el('strong', 'es-num', namesOf(suggestion.targetPitchClasses)), el('span', 'es-note', `${which}, ${suggestion.hand} hand`), list);
    $('currentSuggestion').hidden = false;
    this.say(`${which}.`);
  }

  /**
   * Show next suggestion
   */
  showNextSuggestion() {
    if (this.currentSuggestions.length === 0) return;

    this.currentSuggestionIndex = (this.currentSuggestionIndex + 1) % this.currentSuggestions.length;
    this.displayCurrentSuggestion();
  }

  /**
   * Save current suggestion as a pattern
   */
  saveSuggestionAsPattern() {
    if (this.currentSuggestions.length === 0) return;

    const suggestion = this.currentSuggestions[this.currentSuggestionIndex];

    // Get chord name from key/set
    const key = document.getElementById('key').value;
    const setType = document.getElementById('set').value;
    const setName = document.querySelector(`#set option[value="${setType}"]`).textContent;
    const patternName = `${key} ${setName}`;

    // Create pattern
    const pattern = new FingeringPattern(patternName);
    suggestion.positions.forEach(pos => {
      pattern.setFingering(pos.row, pos.col, suggestion.hand, pos.finger);
    });

    // Add metadata
    pattern.metadata = {
      key,
      setType,
      baseMidi: this.settings.baseMidi,
      createdAt: Date.now(),
      modifiedAt: Date.now(),
      comfortRating: this.currentSuggestionRating,
      synthesized: true,
      hand: suggestion.hand
    };

    // Save pattern
    const patternData = {
      ...pattern.toJSON(),
      ...pattern.metadata
    };

    // Through the ONE pattern store (this used to write the orphan
    // 'fingeringPatterns' key that nothing read — the Library reads
    // exquisPatterns via storage.js, so saves finally show up).
    savePattern(patternName, patternData);

    // Update the Library drawer + cluster count
    this.updatePatternList();

    // Show feedback
    this.say(`Saved “${patternName}” to the library, comfort ${this.currentSuggestionRating} of 5.`);
  }

  /**
   * Show finger selector dialog for a pad
   */
  showFingerSelector(row, col, currentFinger) {
    // Get all fingers used in current suggestion
    const suggestion = this.currentSuggestions[this.currentSuggestionIndex];
    const usedFingers = new Set(suggestion.positions.map(p => p.finger));

    // Remove current finger from used set (since we're changing it)
    usedFingers.delete(currentFinger);

    const dialog = el('dialog', 'es-dialog');
    dialog.append(el('h2', '', `Row ${row + 1}, pad ${col + 1}: which finger?`));
    const fingers = el('div', 'es-row');
    for (let f = 1; f <= 5; f++) {
      const b = button(String(f), () => { dialog.close(); this.changeSuggestionFinger(row, col, f); }, 'es-btn es-big');
      b.setAttribute('aria-pressed', String(f === currentFinger));
      b.disabled = usedFingers.has(f);
      if (b.disabled) b.title = 'On another pad already';
      fingers.append(b);
    }
    dialog.append(fingers, button('Cancel', () => dialog.close()));
    dialog.addEventListener('close', () => dialog.remove());
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
    document.body.append(dialog);
    dialog.showModal();
  }

  /**
   * Change finger assignment for a pad in current suggestion
   */
  changeSuggestionFinger(row, col, newFinger) {
    if (this.currentSuggestions.length === 0) return;

    const suggestion = this.currentSuggestions[this.currentSuggestionIndex];

    // Find the position to update
    const posIndex = suggestion.positions.findIndex(p => p.row === row && p.col === col);
    if (posIndex === -1) return;

    // Check if new finger is already used
    const fingerUsed = suggestion.positions.some((p, i) => i !== posIndex && p.finger === newFinger);
    if (fingerUsed) {
      this.say(`Finger ${newFinger} is on another pad already.`);
      return;
    }

    // Update the finger
    suggestion.positions[posIndex].finger = newFinger;

    // Refresh display
    this.displayCurrentSuggestion();
  }

  /**
   * Start chord fingering capture
   */
  async startChordCapture() {
    // Get chord from selectors
    const rootPC = parseInt(document.getElementById('chordRoot').value);
    const quality = document.getElementById('chordQuality').value;

    // Get pitch classes for this chord
    const pitchClasses = getChordPitchClasses(rootPC, quality);
    const chordName = getChordName(rootPC, quality);

    this.chordCaptureRoot = rootPC;
    this.chordCaptureQuality = quality;
    this.chordCapturePitchClasses = pitchClasses;
    this.chordCaptureSequence = [];

    // Auto-enable MIDI if not enabled (same as handprint capture)
    if (!midiManager.getStatus().isInitialized) {
      try {
        await midiManager.init();
        this.updateMIDIDeviceList();
        this.updateMIDIStatus();

        // Auto-select output device, preferring "Exquis" over others
        const devices = midiManager.getOutputDevices();
        if (devices.length > 0) {
          // Try to find "Exquis" device first
          const exquisDevice = devices.find(d => d.name.toLowerCase().includes('exquis'));
          const selectedDevice = exquisDevice || devices[0];

          midiManager.selectOutputDevice(selectedDevice.id);
          this.updateMIDIStatus(); // the cluster's chip shows the selection

          console.log('[ChordCapture] Auto-selected MIDI device:', selectedDevice.name);
        }
      } catch (err) {
        this.say(`A capture needs Exquis over MIDI, and MIDI didn’t open: ${err.message}.`);
        return;
      }
    }

    // Check if device is selected (Fix #1)
    if (!midiManager.selectedOutput) {
      this.say('Choose Exquis as the MIDI output, at the top of the page, first.');
      return;
    }

    // Get dev mode instance
    const devMode = midiManager.getDevMode();
    console.log('[ChordCapture] Dev mode instance:', devMode);

    // Set flag BEFORE entering dev mode to prevent timing issues
    this.chordCaptureActive = true;

    // Enter dev mode (pads only)
    try {
      await devMode.enter(0x01); // ZONE_MASK.PADS
      console.log('[ChordCapture] Entered dev mode');

      // Highlight chord across entire grid
      devMode.highlightChord(pitchClasses, rootPC, 0, 0);
      console.log('[ChordCapture] Highlighted chord:', chordName, 'PCs:', pitchClasses);

      // Set up pad event handler
      devMode.on('padPress', (padId, velocity) => {
        console.log('[ChordCapture] Pad press event:', padId, velocity);
        this.handleChordCapturePadPress(padId, velocity);
      });

      // Enable MIDI input in developer mode
      // Pass empty handler - MIDI manager will route dev mode messages automatically
      midiManager.setNoteHandler(() => {}, true); // true = Developer Mode
      console.log('[ChordCapture] Enabled MIDI input handler for dev mode');

      // Update UI
      this.tellCapture(`Capturing ${chordName}.`);
      $('chordCaptureActive').hidden = false;
      this.updateCaptureProgress();

    } catch (err) {
      this.chordCaptureActive = false;
      this.say(`Exquis didn’t answer: ${err.message}.`);
      console.error('Dev mode error:', err);
    }
  }

  /**
   * Handle pad press during chord capture
   */
  handleChordCapturePadPress(padId, velocity) {
    console.log('[ChordCapture] handleChordCapturePadPress called:', { padId, velocity, active: this.chordCaptureActive });

    if (!this.chordCaptureActive) {
      console.log('[ChordCapture] Ignoring pad press - capture not active');
      return;
    }

    // Get current finger number (sequence length + 1)
    const fingerNum = this.chordCaptureSequence.length + 1;

    if (fingerNum > 5) {
      // Already captured 5 fingers, ignore
      console.log('[ChordCapture] Ignoring pad press - already have 5 fingers');
      return;
    }

    // Record this pad
    this.chordCaptureSequence.push({
      padId: padId,
      finger: fingerNum,
      timestamp: Date.now(),
      velocity: velocity
    });

    console.log('[ChordCapture] Recorded pad press - finger', fingerNum, 'at pad', padId);

    // Update progress
    this.updateCaptureProgress();

    // If we've captured 5 fingers (or user stops early), move to rating
    if (this.chordCaptureSequence.length >= 5) {
      console.log('[ChordCapture] Captured all 5 fingers, stopping...');
      setTimeout(() => {
        this.stopChordCapture();
      }, 300);
    }
  }

  tellCapture(words) {
    $('chordCaptureStatus').textContent = words;
    this.say(words);
  }

  /**
   * Update capture progress display
   */
  updateCaptureProgress() {
    const progress = document.getElementById('captureProgress');
    const captured = this.chordCaptureSequence.length;
    const fingers = this.chordCaptureSequence.map(p => `finger ${p.finger} on pad ${p.padId}`).join(', ');

    progress.textContent = captured ? `${captured} of 5 fingers: ${fingers}` : 'Press the first pad, with finger 1.';
  }

  /**
   * Stop chord capture
   */
  async stopChordCapture() {
    if (!this.chordCaptureActive) return;

    // Exit dev mode
    const devMode = midiManager.getDevMode();
    await devMode.exit();

    // Disable MIDI handler
    midiManager.setNoteHandler(null, false);

    this.chordCaptureActive = false;

    // If we have at least 3 fingers, show rating UI
    if (this.chordCaptureSequence.length >= 3) {
      this.showChordCaptureRating();
    } else {
      // Not enough fingers, just clear
      this.tellCapture('Capture stopped. A fingering needs three fingers or more.');
      $('chordCaptureActive').hidden = true;
      this.chordCaptureSequence = [];
    }
  }

  /**
   * Show rating UI for captured fingering
   */
  showChordCaptureRating() {
    $('chordCaptureActive').hidden = true;
    const list = el('ul');
    list.append(...this.chordCaptureSequence.map((p) => {
      // Simplified: assumes pad IDs map directly to pitch classes
      const inChord = this.chordCapturePitchClasses.includes(p.padId % 12);
      return el('li', '', `Finger ${p.finger}: pad ${p.padId}${inChord ? '' : ', outside the chord, skipped'}`);
    }));
    const chordName = getChordName(this.chordCaptureRoot, this.chordCaptureQuality);
    $('capturedFingeringDisplay').replaceChildren(el('strong', '', `${chordName}, ${this.chordCaptureHand} hand`), list);
    $('chordCaptureRate').hidden = false;
    this.tellCapture('Captured. How comfortable was it?');
  }

  /**
   * Save captured chord fingering
   */
  saveChordFingering() {
    const comfort = parseInt(document.getElementById('captureComfort').value);

    // Convert pad IDs to MIDI notes (assuming intervals mode)
    const positions = this.chordCaptureSequence.map(pad => ({
      padId: pad.padId,
      finger: pad.finger,
      // We'll analyze MIDI notes based on pad positions
      timestamp: pad.timestamp
    }));

    const fingering = {
      id: `chord_${Date.now()}`,
      chordRoot: this.chordCaptureRoot,
      chordQuality: this.chordCaptureQuality,
      pitchClasses: this.chordCapturePitchClasses,
      hand: this.chordCaptureHand,
      positions: positions,
      comfortRating: comfort,
      capturedAt: Date.now()
    };

    // Save to storage
    this.savedChordFingerings.push(fingering);
    this.settings.chordFingerings = this.savedChordFingerings;
    saveSettings(this.settings);

    // Show success
    const chordName = getChordName(this.chordCaptureRoot, this.chordCaptureQuality);
    this.tellCapture(`Saved ${chordName} to the library, comfort ${comfort} of 5.`);

    // Clear UI
    $('chordCaptureRate').hidden = true;
    this.chordCaptureSequence = [];

    // Update list
    this.updateChordFingeringList();
  }

  /**
   * Discard captured chord fingering
   */
  discardChordFingering() {
    $('chordCaptureRate').hidden = true;
    $('chordCaptureStatus').textContent = '';
    this.chordCaptureSequence = [];
  }

  /**
   * Update chord fingering list display
   */
  updateChordFingeringList() {
    // The list lives in the Library drawer now; here we only gate the
    // file-export sharing button and refresh the drawer/cluster.
    $('exportChordFingerings').hidden = !this.savedChordFingerings.length;
    this.refreshSharedFrame();
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.app = new ExquisFingerings();
});
