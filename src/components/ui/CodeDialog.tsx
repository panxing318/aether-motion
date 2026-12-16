import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { CopyButton } from './CopyButton';

interface CodeDialogProps {
  open: boolean;
  title: string;
  code: string;
  onClose: () => void;
}

export function CodeDialog({ open, title, code, onClose }: CodeDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="code-dialog"
      aria-label={`${title} source code`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
    >
      <div className="code-dialog-panel">
        <header className="code-dialog-header">
          <div>
            <span className="eyebrow">COPY / PASTE / SHIP</span>
            <h3>{title}</h3>
          </div>
          <div className="code-dialog-actions">
            <CopyButton text={code} label="Copy source" />
            <button className="icon-button" type="button" aria-label="Close source code" onClick={onClose}>
              <X size={19} />
            </button>
          </div>
        </header>
        <pre><code>{code}</code></pre>
      </div>
    </dialog>
  );
}
