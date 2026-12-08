import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import { CLASSES } from '../data/biboCatalog';
import type { Bibo, PlayerSave } from '../types/bibo';
import { decodeBiboSaveCode, encodeBiboSaveCode } from '../utils/saveCode';
import { BiboInspectorModal, BiboTile } from './BiboCardVisual';

interface AccountPanelProps {
  user: User | null;
  authReady: boolean;
  save: PlayerSave;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onUpdateSave: (next: PlayerSave) => void;
  onNavigate: (tab: 'arena' | 'market') => void;
}

export const AccountPanel: React.FC<AccountPanelProps> = ({
  user,
  authReady,
  save,
  onSignIn,
  onSignOut,
  onUpdateSave,
  onNavigate,
}) => {
  const [nameInput, setNameInput] = useState(save.displayName);
  const [importText, setImportText] = useState('');
  const [feedback, setFeedback] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [inspectedBibo, setInspectedBibo] = useState<Bibo | null>(null);

  const exportCode = encodeBiboSaveCode(save);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.replace(/[^\w ]/g, '').trim().slice(0, 24);
    if (!cleaned) {
      setFeedback('Enter a trainer name (at least 1 character).');
      return;
    }
    onUpdateSave({
      ...save,
      displayName: cleaned,
      t: Date.now(),
    });
    setFeedback('Trainer name updated.');
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(exportCode);
      setFeedback('Save code copied to clipboard.');
    } catch {
      setFeedback('Copy failed — please select and copy the code manually.');
    }
  };

  const handleImportCode = () => {
    try {
      const parsed = decodeBiboSaveCode(importText);
      const nextTeam = parsed.own.length >= 3 ? [0, 1, 2] : parsed.own.map((_, i) => i);
      onUpdateSave({
        ...save,
        pot: parsed.pot,
        tro: parsed.tro,
        best: Math.max(save.best, parsed.best),
        nextId: parsed.nextId,
        own: parsed.own,
        selectedTeam: nextTeam,
        t: Date.now(),
      });
      setImportText('');
      setFeedback(`Imported ${parsed.own.length} Bibos and 🧪 ${parsed.pot} Potions!`);
    } catch {
      setFeedback('Invalid save code. Make sure it starts with BIBO1: and was copied completely.');
    }
  };

  const handleGoogleLogin = async () => {
    setAuthLoading(true);
    setFeedback('');
    try {
      await onSignIn();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Sign-in cancelled or failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full px-4 py-6">
      <div className="bg-[#FFF6E5] dark:bg-[#2a1a5e] border-4 border-[#4B2E83] rounded-3xl p-5 sm:p-6 shadow-[0_8px_0_#2d1b55]">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#4B2E83]/15 dark:border-white/15">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-b from-[#ffd0e6] to-[#FF7BB5] border-4 border-[#4B2E83] flex items-center justify-center font-display font-bold text-2xl text-[#4B2E83] shrink-0">
              {save.displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold leading-tight">
                {save.displayName}
              </h1>
              <p className="text-xs font-semibold opacity-75">
                {user
                  ? `Cloud Synced · ${user.email || 'Google Account'}`
                  : 'Local Device Save · Sign in with Google for Cloud Sync & Online Arena'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {authReady && (
              user ? (
                <button
                  type="button"
                  onClick={() => onSignOut()}
                  className="px-4 py-2 rounded-xl bg-[#FF7BB5] text-[#4B2E83] font-bold text-sm border-[3px] border-[#4B2E83] shadow-[0_3px_0_#4B2E83] cursor-pointer whitespace-nowrap shrink-0"
                >
                  Log Out
                </button>
              ) : (
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={handleGoogleLogin}
                  className="px-4 py-2 rounded-xl bg-[#FFA630] text-[#4B2E83] font-bold text-sm border-[3px] border-[#4B2E83] shadow-[0_3px_0_#4B2E83] cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  {authLoading ? 'Signing In...' : 'Sign In with Google'}
                </button>
              )
            )}
          </div>
        </div>

        {/* KPI Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
          <div className="rounded-2xl bg-[#4B2E83]/10 dark:bg-black/25 border-[3px] border-[#4B2E83] p-3 text-center">
            <div className="font-display text-2xl font-bold tabular-nums">{save.own.length}</div>
            <div className="text-xs font-semibold opacity-80">Bibos Owned</div>
          </div>
          <div className="rounded-2xl bg-[#4B2E83]/10 dark:bg-black/25 border-[3px] border-[#4B2E83] p-3 text-center">
            <div className="font-display text-2xl font-bold tabular-nums">🧪 {save.pot}</div>
            <div className="text-xs font-semibold opacity-80">Potions</div>
          </div>
          <div className="rounded-2xl bg-[#4B2E83]/10 dark:bg-black/25 border-[3px] border-[#4B2E83] p-3 text-center">
            <div className="font-display text-2xl font-bold tabular-nums">🏆 {save.tro}</div>
            <div className="text-xs font-semibold opacity-80">Arena Trophies</div>
          </div>
          <div className="rounded-2xl bg-[#4B2E83]/10 dark:bg-black/25 border-[3px] border-[#4B2E83] p-3 text-center">
            <div className="font-display text-2xl font-bold tabular-nums">{save.best}</div>
            <div className="text-xs font-semibold opacity-80">Best Stage</div>
          </div>
        </div>

        {/* Trainer Profile & Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <form onSubmit={handleSaveName} className="space-y-3">
            <label className="block text-sm font-bold" htmlFor="trainer-name-input">
              Trainer Name
            </label>
            <div className="flex gap-2">
              <input
                id="trainer-name-input"
                type="text"
                maxLength={24}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-[#1f1240] border-[3px] border-[#4B2E83] text-sm font-semibold"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#FFA630] text-[#4B2E83] font-bold text-sm border-[3px] border-[#4B2E83] shadow-[0_3px_0_#4B2E83] cursor-pointer whitespace-nowrap shrink-0"
              >
                Save Name
              </button>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('arena')}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#FFA630] text-[#4B2E83] font-bold text-sm border-[3px] border-[#4B2E83] shadow-[0_3px_0_#4B2E83] cursor-pointer"
              >
                Go to Arena
              </button>
              <button
                type="button"
                onClick={() => onNavigate('market')}
                className="flex-1 py-2.5 px-4 rounded-xl bg-white dark:bg-[#1f1240] font-bold text-sm border-[3px] border-[#4B2E83] shadow-[0_3px_0_#4B2E83] cursor-pointer"
              >
                Open Market
              </button>
            </div>
          </form>

          {/* Save Code Import / Export (BIBO1 compatibility) */}
          <div className="space-y-2">
            <div className="text-sm font-bold">
              Save Code Backup (BIBO1 Import / Export)
            </div>
            <p className="text-xs opacity-80">
              Export a backup code or paste an existing <code>BIBO1:</code> code from your earlier HTML files.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={exportCode}
                aria-label="Exported save code"
                className="flex-1 px-3 py-1.5 rounded-xl bg-white dark:bg-[#1f1240] border-2 border-[#4B2E83] font-mono text-xs"
              />
              <button
                type="button"
                onClick={handleCopyCode}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#1f1240] font-bold text-xs border-2 border-[#4B2E83] cursor-pointer whitespace-nowrap shrink-0"
              >
                Copy
              </button>
            </div>
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="Paste BIBO1:... code here"
                aria-label="Paste BIBO1 save code"
                className="flex-1 px-3 py-1.5 rounded-xl bg-white dark:bg-[#1f1240] border-2 border-[#4B2E83] font-mono text-xs"
              />
              <button
                type="button"
                onClick={handleImportCode}
                disabled={!importText.trim()}
                className="px-3 py-1.5 rounded-xl bg-[#7BE0A4] text-[#4B2E83] font-bold text-xs border-2 border-[#4B2E83] cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0"
              >
                Import
              </button>
            </div>
          </div>
        </div>

        {feedback && (
          <div className="mt-4 px-4 py-2 rounded-xl bg-white/85 dark:bg-[#1f1240] border-2 border-[#4B2E83] text-sm font-semibold">
            {feedback}
          </div>
        )}

        {/* Roster Preview */}
        <div className="mt-6 pt-5 border-t border-[#4B2E83]/15 dark:border-white/15">
          <h2 className="font-display text-lg font-bold mb-3">
            Your Bibos ({save.own.length})
          </h2>
          {save.own.length === 0 ? (
            <p className="text-sm opacity-80">
              No Bibos yet. Visit the Market to adopt your first team!
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {save.own.map((b, i) => (
                <BiboTile
                  key={`${b.id}-${i}`}
                  bibo={b}
                  footerText={`${CLASSES[b.cl].n} · Breeds ${b.br}`}
                  onInspect={() => setInspectedBibo(b)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {inspectedBibo && (
        <BiboInspectorModal
          bibo={inspectedBibo}
          onClose={() => setInspectedBibo(null)}
        />
      )}
    </div>
  );
};
