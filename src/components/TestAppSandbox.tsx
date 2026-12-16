import React from 'react';
import { Lock, Mail, MessageSquare, Search, Globe, Trash2, Copy, Undo2, Redo2 } from 'lucide-react';
import type { InputFieldType } from '../types/keyboard';

interface TestAppSandboxProps {
  fieldType: InputFieldType;
  onFieldTypeChange: (next: InputFieldType) => void;
  text: string;
  onTextChange: (next: string) => void;
  sentMessages: string[];
  onClearMessages: () => void;
  onCopyText: (value: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  inputRef: React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>;
}

const FIELD_MODES: Array<{ id: InputFieldType; label: string; icon: React.ReactNode }> = [
  { id: 'messaging', label: 'Messaging', icon: <MessageSquare className="w-3.5 h-3.5" /> },
  { id: 'search', label: 'Search', icon: <Search className="w-3.5 h-3.5" /> },
  { id: 'url', label: 'Browser URL', icon: <Globe className="w-3.5 h-3.5" /> },
  { id: 'email', label: 'Email', icon: <Mail className="w-3.5 h-3.5" /> },
  { id: 'password', label: 'Password', icon: <Lock className="w-3.5 h-3.5" /> },
];

export const TestAppSandbox: React.FC<TestAppSandboxProps> = ({
  fieldType,
  onFieldTypeChange,
  text,
  onTextChange,
  sentMessages,
  onClearMessages,
  onCopyText,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  inputRef,
}) => {
  const placeholder =
    fieldType === 'messaging'
      ? 'Tap keys below or swipe across letters to compose a message…'
      : fieldType === 'search'
      ? 'Search apps, emojis, or notes…'
      : fieldType === 'url'
      ? 'Enter website URL (e.g. liquidglass.dev)…'
      : fieldType === 'email'
      ? 'name@example.com'
      : 'Enter password (learning & clipboard excluded)';

  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-0.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 overflow-x-auto">
          {FIELD_MODES.map((mode) => {
            const active = fieldType === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onFieldTypeChange(mode.id)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {mode.icon}
                {mode.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            aria-label="Undo text edit"
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 transition-colors"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            aria-label="Redo text edit"
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 transition-colors"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onCopyText(text)}
            disabled={!text || fieldType === 'password'}
            aria-label="Copy typed text to keyboard clipboard"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/70 disabled:opacity-40 whitespace-nowrap shrink-0 transition-colors"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy
          </button>
          <button
            type="button"
            onClick={() => {
              onTextChange('');
              onClearMessages();
            }}
            aria-label="Clear sandbox input"
            className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {fieldType === 'messaging' && sentMessages.length > 0 && (
        <div className="max-h-28 overflow-y-auto space-y-1.5 pr-1">
          {sentMessages.map((msg, idx) => (
            <div key={idx} className="flex justify-end">
              <div className="font-emoji-mffm max-w-[85%] rounded-2xl rounded-br-sm bg-sky-600 text-white px-3.5 py-2 text-sm shadow-xs">
                {msg}
              </div>
            </div>
          ))}
        </div>
      )}

      {fieldType === 'password' && (
        <div className="flex items-center justify-between text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 rounded-lg px-3 py-1.5">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Lock className="w-3.5 h-3.5" />
            Sensitive field detected — predictions, learning, and clipboard capture suspended
          </span>
        </div>
      )}

      <div>
        <label htmlFor="sandbox-input" className="sr-only">
          Test Keyboard Input Field
        </label>
        {fieldType === 'messaging' ? (
          <textarea
            id="sandbox-input"
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            value={text}
            onChange={(e) => onTextChange(e.target.value)}
            rows={2}
            placeholder={placeholder}
            className="font-emoji-mffm w-full resize-none rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
          />
        ) : (
          <input
            id="sandbox-input"
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type={fieldType === 'password' ? 'password' : 'text'}
            value={text}
            onChange={(e) => onTextChange(e.target.value)}
            placeholder={placeholder}
            className="font-emoji-mffm w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
          />
        )}
      </div>
    </div>
  );
};
