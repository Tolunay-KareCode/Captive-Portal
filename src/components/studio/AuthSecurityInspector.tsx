import { KeyRound, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import type { AuthSettings } from '../../types/portal';
import { StudioSwitch } from '../ui/Controls';

interface AuthSecurityInspectorProps {
  auth: AuthSettings;
  onUpdateAuth: (patch: Partial<AuthSettings>) => void;
}

export function AuthSecurityInspector({
  auth,
  onUpdateAuth,
}: AuthSecurityInspectorProps) {
  return (
    <div className="space-y-5">
      {/* Active Auth Flow Card */}
      <div className="p-3 rounded-lg border border-[var(--np-border-strong)] bg-[var(--np-surface-elevated)] space-y-1">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--np-text)]">
            <KeyRound className="w-3.5 h-3.5 text-[var(--np-text-muted)]" />
            Aktif Doğrulama Akışı
          </span>
          <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-[var(--np-soft-active)] text-[var(--np-text)] border border-[var(--np-border)]">
            2FA SMS
          </span>
        </div>
        <p className="text-[11px] text-[var(--np-text-muted)] leading-relaxed">
          Kullanıcı Adı + Şifre → Tek Kullanımlık SMS OTP → 5651 Zaman Damgalı Giriş
        </p>
      </div>

      {/* Form & OTP Copy */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--np-text-subtle)]">
          <SlidersHorizontal className="w-3 h-3" />
          Giriş & SMS Ayarları
        </div>

        <label className="block space-y-1">
          <span className="text-[10.5px] text-[var(--np-text-muted)]">Birincil Buton Metni</span>
          <input
            type="text"
            value={auth.submitLabel}
            onChange={(e) => onUpdateAuth({ submitLabel: e.target.value })}
            className="w-full h-8 px-2.5 rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] text-[11.5px] text-[var(--np-text)] outline-none focus:border-[var(--np-text-subtle)]"
          />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="text-[10.5px] text-[var(--np-text-muted)]">Maskeli SMS Tel</span>
            <input
              type="text"
              value={auth.otpMaskedPhone}
              onChange={(e) => onUpdateAuth({ otpMaskedPhone: e.target.value })}
              className="w-full h-8 px-2.5 rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] text-[11px] font-mono text-[var(--np-text)] outline-none focus:border-[var(--np-text-subtle)]"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10.5px] text-[var(--np-text-muted)]">OTP Süresi (sn)</span>
            <input
              type="number"
              min={30}
              max={600}
              step={15}
              value={auth.otpExpirySeconds}
              onChange={(e) =>
                onUpdateAuth({ otpExpirySeconds: Math.max(30, Number(e.target.value)) })
              }
              className="w-full h-8 px-2.5 rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] text-[11.5px] font-mono text-[var(--np-text)] outline-none focus:border-[var(--np-text-subtle)] tabular-nums"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="text-[10.5px] text-[var(--np-text-muted)]">Oturum Süresi (dk)</span>
            <input
              type="number"
              min={15}
              max={1440}
              step={15}
              value={auth.sessionDurationMinutes}
              onChange={(e) =>
                onUpdateAuth({
                  sessionDurationMinutes: Math.max(15, Number(e.target.value)),
                })
              }
              className="w-full h-8 px-2.5 rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] text-[11.5px] font-mono text-[var(--np-text)] outline-none focus:border-[var(--np-text-subtle)] tabular-nums"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10.5px] text-[var(--np-text-muted)]">Hız Limiti (Mbps)</span>
            <input
              type="number"
              min={5}
              max={1000}
              step={5}
              value={auth.bandwidthLimitMbps}
              onChange={(e) =>
                onUpdateAuth({ bandwidthLimitMbps: Math.max(5, Number(e.target.value)) })
              }
              className="w-full h-8 px-2.5 rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] text-[11.5px] font-mono text-[var(--np-text)] outline-none focus:border-[var(--np-text-subtle)] tabular-nums"
            />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-[10.5px] text-[var(--np-text-muted)]">
            Giriş Sonrası Yönlendirme URL
          </span>
          <input
            type="url"
            value={auth.redirectUrl}
            onChange={(e) => onUpdateAuth({ redirectUrl: e.target.value })}
            className="w-full h-8 px-2.5 rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] text-[11px] font-mono text-[var(--np-text)] outline-none focus:border-[var(--np-text-subtle)]"
          />
        </label>
      </section>

      {/* KVKK / 5651 Settings */}
      <section className="space-y-2.5 pt-3 border-t border-[var(--np-border)]">
        <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--np-text-subtle)]">
          <ShieldCheck className="w-3 h-3 text-emerald-500" />
          5651 & KVKK Uyumluluk
        </div>

        <label className="block space-y-1">
          <span className="text-[10.5px] text-[var(--np-text-muted)]">
            Aydınlatma Metni Başlığı
          </span>
          <input
            type="text"
            value={auth.kvkkTitle}
            onChange={(e) => onUpdateAuth({ kvkkTitle: e.target.value })}
            className="w-full h-8 px-2.5 rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] text-[11.5px] text-[var(--np-text)] outline-none focus:border-[var(--np-text-subtle)]"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-[10.5px] text-[var(--np-text-muted)]">
            Aydınlatma Metni İçeriği
          </span>
          <textarea
            rows={5}
            value={auth.kvkkFullText}
            onChange={(e) => onUpdateAuth({ kvkkFullText: e.target.value })}
            className="w-full px-2.5 py-2 rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] text-[11px] leading-relaxed text-[var(--np-text)] outline-none focus:border-[var(--np-text-subtle)] resize-y"
          />
        </label>

        <div className="flex items-center justify-between text-[11.5px] text-[var(--np-text)] pt-1">
          <span>İsteğe bağlı İYS ticari ileti kutusu</span>
          <StudioSwitch
            size="sm"
            checked={auth.enableMarketingConsent}
            onChange={(v) => onUpdateAuth({ enableMarketingConsent: v })}
            ariaLabel="İYS ticari ileti kutusu"
          />
        </div>

        {auth.enableMarketingConsent && (
          <label className="block space-y-1">
            <span className="text-[10.5px] text-[var(--np-text-muted)]">İYS Onay Metni</span>
            <textarea
              rows={2}
              value={auth.marketingConsentText}
              onChange={(e) => onUpdateAuth({ marketingConsentText: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-md border border-[var(--np-border)] bg-[var(--np-surface-elevated)] text-[11px] text-[var(--np-text)] outline-none focus:border-[var(--np-text-subtle)] resize-none"
            />
          </label>
        )}
      </section>
    </div>
  );
}
