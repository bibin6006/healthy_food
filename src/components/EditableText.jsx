import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useData } from '../context/DataContext';

/**
 * EditableText — renders plain text for normal visitors and becomes a
 * click-to-edit floating popover editor when an authenticated admin has
 * Live Edit Mode enabled.
 */
export default function EditableText({
  value,
  onSave,
  label = 'Edit text',
  multiline = false,
  className = '',
  placeholder = 'Enter text...',
  children,
}) {
  const { editMode } = useData();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value ?? '');
  const [saving, setSaving] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setDraft(value ?? '');
      const id = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(id);
    }
  }, [open, value]);

  if (!editMode) {
    return children !== undefined ? children : value;
  }

  const handleOpen = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setOpen(true);
  };

  const handleClose = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setOpen(false);
  };

  const handleSave = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setSaving(true);
    try {
      await onSave(draft);
      setOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      handleClose(e);
    } else if (!multiline && e.key === 'Enter') {
      handleSave(e);
    } else if (multiline && (e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      handleSave(e);
    }
  };

  return (
    <>
      <span
        role="button"
        tabIndex={0}
        onClick={handleOpen}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleOpen(e);
        }}
        title={`Click to edit: ${label}`}
        className={`relative group/edit inline cursor-pointer rounded-[6px] outline-1 outline-dashed outline-primary/60 hover:outline-2 hover:outline-primary hover:bg-primary/10 transition-all px-0.5 -mx-0.5 ${className}`}
      >
        {children !== undefined ? children : value || <span className="italic opacity-60">{placeholder}</span>}
        <span
          aria-hidden="true"
          className="pointer-events-none hidden group-hover/edit:inline-flex items-center gap-1 ml-1.5 px-1.5 py-0.5 rounded-pill bg-primary text-accent-ink text-[10px] font-sans font-semibold leading-none align-middle shadow-sm whitespace-nowrap"
        >
          ✎ Edit
        </span>
      </span>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[900] bg-ink/55 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={handleClose}
          >
            <div
              className="w-full max-w-lg bg-card text-ink rounded-card border border-rule shadow-elevated p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-[11px] font-semibold text-primary uppercase tracking-wide">
                    Live Site Editor
                  </span>
                  <h3 className="text-base font-display font-semibold text-ink">
                    {label}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-8 h-8 rounded-pill bg-paper-2 text-muted hover:text-ink flex items-center justify-center text-sm cursor-pointer"
                  aria-label="Close editor"
                >
                  ✕
                </button>
              </div>

              {multiline ? (
                <textarea
                  ref={inputRef}
                  rows={5}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={placeholder}
                  className="w-full px-3.5 py-2.5 rounded-control border border-rule bg-paper text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary resize-y"
                />
              ) : (
                <input
                  ref={inputRef}
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={placeholder}
                  className="w-full px-3.5 py-2.5 rounded-control border border-rule bg-paper text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                />
              )}

              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-[11px] text-muted">
                  {multiline ? 'Ctrl+Enter to save · Esc to cancel' : 'Enter to save · Esc to cancel'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-4 py-2 rounded-pill border border-rule text-xs font-medium text-muted hover:text-ink cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSave}
                    className="px-5 py-2 rounded-pill bg-primary hover:bg-primary-dark text-accent-ink text-xs font-semibold shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : 'Save to DB'}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
