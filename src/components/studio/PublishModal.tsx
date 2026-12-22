import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, CheckCircle2, Copy, Download, Radio, X } from 'lucide-react';
import type { SiteProfile } from '../../types/portal';

interface PublishModalProps {
  open: boolean;
  onClose: () => void;
  site: SiteProfile;
  onCompletePublish: () => void;
  onExportJson: () => void;
}

const DEPLOY_STEPS = [
  'Portal varlıkları ve tema tokenları doğrulanıyor',
  '5651 / KVKK aydınlatma paketi imzalanıyor',
  'Türkiye tatil takvimi kuralları derleniyor',
  'SD-WAN uç gateway üzerine gönderiliyor',
];

export function PublishModal({
  open,
  onClose,
  site,
  onCompletePublish,
  onExportJson,
}: PublishModalProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) {
      setStepIdx(0);
      setDone(false);
      setCopied(false);
      return;
    }

    const timers: number[] = [];
    DEPLOY_STEPS.forEach((_, idx) => {
      timers.push(
        window.setTimeout(() => {
          setStepIdx(idx + 1);
          if (idx === DEPLOY_STEPS.length - 1) {
            setDone(true);
            onCompletePublish();
          }
        }, (idx + 1) * 380)
      );
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const jsonPreview = JSON.stringify(
    {
      site: site.code,
      ssid: site.ssid,
      vlan: site.vlan,
      publishedAt: new Date().toISOString(),
      config: site.config,
    },
    null,
    2
  );

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonPreview);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[490px] rounded-xl border border-[var(--np-border-strong)] bg-[var(--np-surface)] shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-[var(--np-border)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-[var(--np-text)]" />
                <h2 className="text-[13px] font-semibold text-[var(--np-text)]">
                  Portal Dağıtımı · {site.code}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1 rounded-md hover:bg-[var(--np-surface-hover)] text-[var(--np-text-muted)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-2.5">
                {DEPLOY_STEPS.map((label, idx) => {
                  const finished = stepIdx > idx;
                  const active = stepIdx === idx && !done;
                  return (
                    <div key={label} className="flex items-center gap-2.5 text-[12px]">
                      {finished ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : active ? (
                        <span className="w-4 h-4 rounded-full border-2 border-[var(--np-text)] border-t-transparent animate-spin shrink-0" />
                      ) : (
                        <span className="w-4 h-4 rounded-full border border-[var(--np-border-strong)] shrink-0" />
                      )}
                      <span
                        className={
                          finished
                            ? 'text-[var(--np-text)] font-medium'
                            : 'text-[var(--np-text-muted)]'
                        }
                      >
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {done && (
                <div className="p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/[0.08] text-[11.5px] text-emerald-500">
                  <strong>{site.ssid}</strong> (VLAN {site.vlan}) üzerinde başarıyla
                  yayınlandı (simülasyon).
                </div>
              )}

              <div className="rounded-lg border border-[var(--np-border)] bg-[var(--np-canvas)] p-3 max-h-[140px] overflow-auto">
                <pre className="text-[10.5px] font-mono text-[var(--np-text-muted)] leading-relaxed">
                  {jsonPreview.slice(0, 700)}...
                </pre>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="flex-1 h-9 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface-elevated)] hover:bg-[var(--np-surface-hover)] text-[12px] font-medium text-[var(--np-text)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      Kopyalandı
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      JSON Kopyala
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onExportJson}
                  className="flex-1 h-9 rounded-lg bg-[var(--np-primary-bg)] hover:bg-[var(--np-primary-hover)] text-[var(--np-primary-fg)] text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  JSON İndir
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
