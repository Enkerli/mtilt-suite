import { useEffect, useState } from 'react';
import { setSingleKeyShortcuts, singleKeyShortcutsEnabled } from '@enkerli/ui/keyboard';
import { Toggle } from './suite';

/**
 * The shortcut legend, with the switch for letter shortcuts (WCAG 2.1.4).
 * Letters can fire by accident under speech input or a stray key, so anyone
 * can turn them off; the switch is shared by every suite app on the device.
 */
export function KeyboardShortcutsBar() {
  const [letters, setLetters] = useState(singleKeyShortcutsEnabled);
  useEffect(() => {
    const sync = () => setLetters(singleKeyShortcutsEnabled());
    window.addEventListener('enkerli:prefs', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('enkerli:prefs', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  const key = (keys: string, what: string, letter = false) => (
    <li className={letter && !letters ? 'is-off' : undefined}><kbd>{keys}</kbd> {what}</li>
  );
  return (
    <details className="es-card mc-keys">
      <summary>Keys</summary>
      <ul>
        {key('↑ ↓', 'Clips')}{key('← →', 'Segments')}{key('Space', 'Play or pause')}{key('Enter', 'Keep the chord')}{key('Delete', 'Delete the clip')}
        {key('S', 'Scissors', true)}{key('D', 'Export MIDI', true)}{key('G', 'Make a family', true)}{key('V', 'Make one variant', true)}{key('X', 'Flag', true)}
      </ul>
      <Toggle label="Letter keys" pressed={letters} onChange={(on) => { setSingleKeyShortcuts(on); setLetters(on); }} />
      <p className="es-note">Your clips stay on this device.</p>
    </details>
  );
}
