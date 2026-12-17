import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';

export async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const field = document.createElement('textarea');
  field.value = text;
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  document.execCommand('copy');
  field.remove();
}

export function CopyButton({ text, label = 'Copy', copiedLabel = 'Copied' }: { text: string; label?: string; copiedLabel?: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  return (
    <button className="copy-button" type="button" onClick={() => void copyText(text).then(() => setCopied(true))}>
      {copied ? <Check size={15} /> : <Copy size={15} />}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}
