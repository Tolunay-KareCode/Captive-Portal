import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  ExternalLink,
  Gauge,
  Globe,
  KeyRound,
  Lock,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  User,
  Wifi,
  X,
} from 'lucide-react';
import { FONT_FAMILY_MAP } from '../../data/presets';
import type {
  AuthStep,
  EffectivePortalState,
  PortalConfig,
  SiteProfile,
} from '../../types/portal';
import { getReadableTextColor } from '../../utils/contrast';
import {
  formatCountdown,
  generateDemoOtp,
  generateLog5651Id,
  normalizeOtpDigits,
  normalizeUsername,
} from '../../utils/phone';
import { CustomCheckbox } from '../ui/Controls';

interface CaptivePortalViewProps {
  site: SiteProfile;
  config: PortalConfig;
  effective: EffectivePortalState;
  step: AuthStep;
  onStepChange: (step: AuthStep) => void;
  variant?: 'mobile' | 'desktop' | 'fullscreen';
  onExitFullscreen?: () => void;
  simulatedDateLabel?: string;
}

const PARTICLES = [
  { left: '14%', top: '20%', size: 3, delay: '0s', duration: '8s' },
  { left: '82%', top: '16%', size: 3, delay: '1.6s', duration: '9s' },
  { left: '72%', top: '70%', size: 4, delay: '0.8s', duration: '10s' },
  { left: '22%', top: '76%', size: 3, delay: '2.4s', duration: '7.5s' },
];

export function CaptivePortalView({
  site,
  config,
  effective,
  step,
  onStepChange,
  variant = 'mobile',
  onExitFullscreen,
  simulatedDateLabel,
}: CaptivePortalViewProps) {
  const [lang, setLang] = useState<'TR' | 'EN'>('TR');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [kvkkAccepted, setKvkkAccepted] = useState(false);
  const [marketingAccepted, setMarketingAccepted] = useState(false);
  const [kvkkOpen, setKvkkOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // OTP state
  const [expectedOtp, setExpectedOtp] = useState('482913');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [showSmsBanner, setShowSmsBanner] = useState(false);
  const [countdown, setCountdown] = useState(config.auth.otpExpirySeconds);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpShakeKey, setOtpShakeKey] = useState(0);
  const [verifying, setVerifying] = useState(false);
  const [logId, setLogId] = useState(() => generateLog5651Id(site.code));

  const otpInputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (step === 'otp') {
      const code = generateDemoOtp();
      setExpectedOtp(code);
      setOtpDigits(['', '', '', '', '', '']);
      setOtpError(null);
      setCountdown(config.auth.otpExpirySeconds);
      const t = window.setTimeout(() => {
        setShowSmsBanner(true);
        otpInputRefs.current[0]?.focus();
      }, 260);
      return () => window.clearTimeout(t);
    } else {
      setShowSmsBanner(false);
    }
  }, [step, config.auth.otpExpirySeconds]);

  useEffect(() => {
    if (step === 'connected') {
      setLogId(generateLog5651Id(site.code));
    }
  }, [step, site.code]);

  useEffect(() => {
    if (step !== 'otp' || countdown <= 0) return;
    const interval = window.setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [step, countdown]);

  const isDark = config.cardTone === 'dark';
  const isFullscreen = variant === 'fullscreen';
  const isMobile = variant === 'mobile';
  const isSplitEditorial = !isMobile && config.layoutMode === 'split-editorial';

  // Ensure crisp readable accent button text even with pure white or near-black accents
  const effectiveAccentText = useMemo(
    () => getReadableTextColor(effective.accentColor),
    [effective.accentColor]
  );

  // If accent color is nearly identical to surface tone (e.g., white accent on light card), flip gracefully
  const safeAccentBg = useMemo(() => {
    const lower = effective.accentColor.toLowerCase();
    if (!isDark && (lower === '#fafafa' || lower === '#ffffff' || lower === '#f4f4f5')) {
      return '#111113';
    }
    if (isDark && (lower === '#09090b' || lower === '#111113' || lower === '#000000')) {
      return '#FAFAFA';
    }
    return effective.accentColor;
  }, [effective.accentColor, isDark]);

  const safeAccentFg = useMemo(
    () => getReadableTextColor(safeAccentBg),
    [safeAccentBg]
  );

  const headingFontCss =
    config.fontFamily === 'playfair'
      ? FONT_FAMILY_MAP.playfair.css
      : FONT_FAMILY_MAP[config.fontFamily]?.css ?? FONT_FAMILY_MAP.jakarta.css;

  const uiFontCss =
    config.fontFamily === 'playfair'
      ? FONT_FAMILY_MAP.jakarta.css
      : FONT_FAMILY_MAP[config.fontFamily]?.css ?? FONT_FAMILY_MAP.jakarta.css;

  const panelBgStyle = useMemo(() => {
    if (config.cardSurface === 'glass' && !isSplitEditorial && !isMobile) {
      return isDark
        ? 'bg-[#0C0D10]/78 backdrop-blur-2xl border border-white/[0.12] text-zinc-50 shadow-[0_32px_90px_rgba(0,0,0,0.6)]'
        : 'bg-white/82 backdrop-blur-2xl border border-black/[0.08] text-zinc-950 shadow-[0_28px_72px_rgba(0,0,0,0.18)]';
    }
    if (config.cardSurface === 'elevated' && !isSplitEditorial && !isMobile) {
      return isDark
        ? 'bg-[#111216] border border-white/[0.10] text-zinc-50 shadow-[0_32px_88px_rgba(0,0,0,0.65)]'
        : 'bg-white border border-zinc-200 text-zinc-950 shadow-[0_28px_72px_rgba(0,0,0,0.16)]';
    }
    return isDark
      ? 'bg-[#0C0D10] text-zinc-50'
      : 'bg-[#FAF8F4] text-zinc-950';
  }, [config.cardSurface, isSplitEditorial, isMobile, isDark]);

  const inputClasses = isDark
    ? 'bg-white/[0.035] border-white/[0.12] text-zinc-50 placeholder:text-zinc-500 focus:border-white/40 focus:bg-white/[0.06]'
    : 'bg-white border-zinc-300/80 text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-900';

  const mutedText = isDark ? 'text-zinc-400' : 'text-zinc-600';
  const subtleText = isDark ? 'text-zinc-500' : 'text-zinc-500';
  const hairline = isDark ? 'border-white/[0.08]' : 'border-zinc-900/[0.09]';

  const labels = useMemo(() => {
    if (lang === 'EN') {
      return {
        usernameLabel: 'Username',
        usernamePlaceholder: 'name.surname or guest code',
        passwordLabel: 'Password',
        passwordPlaceholder: '••••••••',
        submitLabel: 'Continue & Send SMS Code',
        otpHeading: 'SMS Verification',
        otpSubtitle: 'Enter the 6-digit one-time code sent to your mobile number.',
        otpVerifyLabel: 'Verify & Connect',
        demoFill: 'Fill demo',
        fillCode: 'Fill code',
        resend: 'Resend',
        editInfo: 'Back to sign in',
        secureBadge: '5651 Compliant · Encrypted',
        kvkkError: 'Please accept the 5651 & KVKK notice to continue.',
        emptyError: 'Enter both your username and password.',
        otpErrorWrong: 'Code does not match. Use the simulated SMS code above.',
        otpErrorIncomplete: 'Enter all 6 verification digits.',
        connectedHeading: 'You Are Online',
        connectedMessage: 'Identity verified. Secure isolated Wi-Fi access is active.',
        goOnline: 'Continue to Web',
        restart: 'Restart Flow',
        smsSender: 'NetPulse OTP',
        smsBody: 'Verification code:',
        vlan: 'VLAN',
        speed: 'Speed',
        duration: 'Session',
        assignedIp: 'IP Address',
        logIdLabel: '5651 Log Reference',
        step1: '01 Credentials',
        step2: '02 SMS OTP',
      };
    }
    return {
      usernameLabel: config.auth.usernameLabel,
      usernamePlaceholder: config.auth.usernamePlaceholder,
      passwordLabel: config.auth.passwordLabel,
      passwordPlaceholder: config.auth.passwordPlaceholder,
      submitLabel: config.auth.submitLabel,
      otpHeading: config.auth.otpHeading,
      otpSubtitle: config.auth.otpSubtitle,
      otpVerifyLabel: config.auth.otpVerifyLabel,
      demoFill: 'Demo doldur',
      fillCode: 'Doldur',
      resend: 'Tekrar gönder',
      editInfo: 'Bilgileri düzenle',
      secureBadge: '5651 Uyumlu · Şifreli',
      kvkkError: 'Devam etmek için 5651 & KVKK metnini onaylamalısınız.',
      emptyError: 'Lütfen kullanıcı adı ve şifre girin.',
      otpErrorWrong: 'Kod eşleşmedi. Üstteki simüle SMS bildirimini kullanın.',
      otpErrorIncomplete: 'Lütfen 6 haneli kodun tamamını girin.',
      connectedHeading: config.auth.successHeading,
      connectedMessage: config.auth.successMessage,
      goOnline: config.auth.successCtaLabel,
      restart: 'Baştan Test Et',
      smsSender: 'NetPulse OTP',
      smsBody: 'Doğrulama kodunuz:',
      vlan: 'VLAN',
      speed: 'Hız Limiti',
      duration: 'Oturum',
      assignedIp: 'Atanan IP',
      logIdLabel: '5651 Kayıt Referansı',
      step1: '01 Kimlik',
      step2: '02 SMS Onay',
    };
  }, [lang, config.auth]);

  const handleDemoFill = () => {
    setUsername(config.auth.demoUsername);
    setPassword(config.auth.demoPassword);
    setKvkkAccepted(true);
    setFormError(null);
  };

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = normalizeUsername(username);
    if (!cleanUser || !password.trim()) {
      setFormError(labels.emptyError);
      return;
    }
    if (!kvkkAccepted) {
      setFormError(labels.kvkkError);
      return;
    }
    setUsername(cleanUser);
    setFormError(null);
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      onStepChange('otp');
    }, 300);
  };

  const handleOtpChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (!cleaned) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }
    const digit = cleaned.slice(-1);
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    setOtpError(null);
    if (index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = normalizeOtpDigits(e.clipboardData.getData('text'));
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setOtpDigits(next);
    setOtpError(null);
    otpInputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleAutoFillOtp = () => {
    setOtpDigits(expectedOtp.split(''));
    setOtpError(null);
    otpInputRefs.current[5]?.focus();
  };

  const handleResendOtp = () => {
    const fresh = generateDemoOtp();
    setExpectedOtp(fresh);
    setOtpDigits(['', '', '', '', '', '']);
    setCountdown(config.auth.otpExpirySeconds);
    setOtpError(null);
    setShowSmsBanner(false);
    window.setTimeout(() => setShowSmsBanner(true), 120);
    otpInputRefs.current[0]?.focus();
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const entered = otpDigits.join('');
    if (entered.length < 6) {
      setOtpError(labels.otpErrorIncomplete);
      setOtpShakeKey((k) => k + 1);
      return;
    }
    if (entered !== expectedOtp) {
      setOtpError(labels.otpErrorWrong);
      setOtpShakeKey((k) => k + 1);
      return;
    }
    setOtpError(null);
    setVerifying(true);
    window.setTimeout(() => {
      setVerifying(false);
      setShowSmsBanner(false);
      onStepChange('connected');
    }, 320);
  };

  const handleRestart = () => {
    setUsername('');
    setPassword('');
    setKvkkAccepted(false);
    setMarketingAccepted(false);
    setFormError(null);
    setOtpError(null);
    onStepChange('credentials');
  };

  const displayTitle = effective.holidayTitle ?? config.heading;
  const displaySubtitle = effective.holidaySubtitle ?? config.subtitle;

  const bgImageCss = effective.backgroundUrl
    ? `url("${effective.backgroundUrl}")`
    : 'radial-gradient(circle at 22% 20%, #1d1f26 0%, #09090b 68%)';

  const bgFilterCss = [
    config.backgroundBlur > 0 ? `blur(${config.backgroundBlur}px)` : '',
    effective.monochromeMode ? 'grayscale(100%) contrast(1.06)' : '',
  ]
    .filter(Boolean)
    .join(' ');

  // Shared Simulated SMS Banner
  const smsBanner = (
    <AnimatePresence>
      {showSmsBanner && step === 'otp' && (
        <motion.div
          initial={{ y: -80, opacity: 0, scale: 0.97 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -80, opacity: 0, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          className="absolute top-3 left-3 right-3 z-40 mx-auto max-w-[360px]"
        >
          <div className="rounded-xl bg-[#111216]/95 border border-white/15 backdrop-blur-xl px-3 py-2.5 shadow-[0_18px_48px_rgba(0,0,0,0.6)] text-white flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
              <MessageSquare className="w-3.5 h-3.5 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-tight">
                  {labels.smsSender}
                </span>
                <span className="text-[9.5px] text-zinc-400">şimdi</span>
              </div>
              <p className="text-[11px] text-zinc-300 mt-0.5 truncate">
                {labels.smsBody}{' '}
                <span className="font-mono font-semibold text-white tracking-widest">
                  {expectedOtp}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={handleAutoFillOtp}
              className="shrink-0 px-2.5 py-1.5 rounded-lg text-[10.5px] font-semibold transition hover:opacity-90 cursor-pointer"
              style={{ backgroundColor: effective.accentColor, color: effectiveAccentText }}
            >
              {labels.fillCode}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // Shared KVKK / 5651 Drawer Modal (never resets parent form state)
  const kvkkModal = (
    <AnimatePresence>
      {kvkkOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
        >
          <motion.div
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 28, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            className={`w-full max-w-[440px] max-h-[88%] rounded-xl border overflow-hidden flex flex-col ${
              isDark
                ? 'bg-[#121317] border-white/14 text-zinc-100'
                : 'bg-white border-zinc-200 text-zinc-900'
            }`}
          >
            <div className={`px-4 py-3 border-b flex items-center justify-between ${hairline}`}>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <h2 className="text-[12.5px] font-semibold">{config.auth.kvkkTitle}</h2>
              </div>
              <button
                type="button"
                onClick={() => setKvkkOpen(false)}
                aria-label="Kapat"
                className={`p-1 rounded-md transition cursor-pointer ${
                  isDark ? 'hover:bg-white/10' : 'hover:bg-zinc-100'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div
              className={`p-4 text-[11.5px] leading-relaxed whitespace-pre-line overflow-y-auto ${mutedText}`}
            >
              {config.auth.kvkkFullText}
            </div>
            <div className={`p-3 border-t flex items-center gap-2 ${hairline}`}>
              <button
                type="button"
                onClick={() => {
                  setKvkkAccepted(true);
                  setFormError(null);
                  setKvkkOpen(false);
                }}
                className="flex-1 h-9 rounded-lg text-[12px] font-semibold transition hover:brightness-105 cursor-pointer"
                style={{ backgroundColor: safeAccentBg, color: safeAccentFg }}
              >
                Okudum, Kabul Ediyorum
              </button>
              <button
                type="button"
                onClick={() => setKvkkOpen(false)}
                className={`px-3.5 h-9 rounded-lg text-[11.5px] font-medium border cursor-pointer ${hairline}`}
              >
                Kapat
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // Shared Form Flow Body
  const authFormBody = (
    <div className="w-full flex flex-col justify-between flex-1 min-h-0">
      <div>
        {/* Minimal Brand Row + Language Toggle (hidden on mobile hero since hero already shows brand) */}
        {!isMobile && (
          <div className="flex items-center justify-between gap-3 mb-7">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-bold tracking-tight shrink-0"
                style={{ backgroundColor: safeAccentBg, color: safeAccentFg }}
              >
                {config.brandMonogram.slice(0, 2).toUpperCase() || 'NP'}
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold tracking-tight truncate">
                  {config.brandName}
                </div>
                <div className={`text-[10.5px] font-mono flex items-center gap-1.5 ${subtleText}`}>
                  <Wifi className="w-3 h-3" />
                  <span className="truncate">{site.ssid}</span>
                </div>
              </div>
            </div>

            {config.showLanguageToggle && (
              <button
                type="button"
                onClick={() => setLang((prev) => (prev === 'TR' ? 'EN' : 'TR'))}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10.5px] font-mono font-medium border transition cursor-pointer ${
                  isDark
                    ? 'border-white/[0.12] hover:bg-white/[0.06] text-zinc-300'
                    : 'border-zinc-300 hover:bg-zinc-100 text-zinc-700'
                }`}
              >
                <Globe className="w-3 h-3 opacity-70" />
                {lang}
              </button>
            )}
          </div>
        )}

        {/* Quiet Stepper Rail */}
        {step !== 'connected' && (
          <div className="flex items-center gap-4 mb-5">
            {([
              { id: 'credentials', label: labels.step1 },
              { id: 'otp', label: labels.step2 },
            ] as const).map((item) => {
              const active = step === item.id;
              const completed = step === 'otp' && item.id === 'credentials';
              return (
                <div key={item.id} className="flex items-center gap-1.5">
                  <span
                    className={`text-[10.5px] font-mono tracking-wide transition ${
                      active
                        ? isDark
                          ? 'text-zinc-100 font-semibold'
                          : 'text-zinc-950 font-semibold'
                        : completed
                          ? 'text-emerald-500 font-medium'
                          : subtleText
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
              );
            })}
            {step === 'credentials' && (
              <button
                type="button"
                onClick={handleDemoFill}
                className={`ml-auto text-[10.5px] font-medium underline underline-offset-4 transition cursor-pointer ${
                  isDark
                    ? 'text-zinc-400 hover:text-white'
                    : 'text-zinc-500 hover:text-zinc-950'
                }`}
              >
                {labels.demoFill}
              </button>
            )}
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === 'credentials' && (
            <motion.form
              key="step-credentials"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onSubmit={handleCredentialsSubmit}
              className="space-y-3.5"
            >
              {!isSplitEditorial && !isMobile && (
                <div className="mb-3">
                  {effective.holidayBadge && (
                    <div
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium mb-2.5 border"
                      style={{
                        borderColor: `${effective.accentColor}45`,
                        backgroundColor: `${effective.accentColor}16`,
                        color: isDark ? '#FAFAFA' : '#18181B',
                      }}
                    >
                      <Sparkles
                        className="w-3 h-3"
                        style={{ color: effective.accentColor }}
                      />
                      {effective.holidayBadge}
                    </div>
                  )}
                  <h1
                    className="text-[22px] font-semibold tracking-tight leading-tight"
                    style={{ fontFamily: headingFontCss }}
                  >
                    {displayTitle}
                  </h1>
                  <p className={`text-[12.5px] leading-relaxed mt-1.5 ${mutedText}`}>
                    {displaySubtitle}
                  </p>
                </div>
              )}

              {isSplitEditorial && (
                <div className="mb-4">
                  <h1
                    className="text-[24px] font-semibold tracking-tight leading-tight"
                    style={{ fontFamily: headingFontCss }}
                  >
                    {config.heading}
                  </h1>
                  <p className={`text-[12.5px] leading-relaxed mt-1.5 ${mutedText}`}>
                    {config.subtitle}
                  </p>
                </div>
              )}

              {/* Username */}
              <div className="space-y-1.5">
                <label
                  htmlFor="portal-username"
                  className={`block text-[11px] font-medium ${mutedText}`}
                >
                  {labels.usernameLabel}
                </label>
                <div className="relative">
                  <User
                    className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${subtleText}`}
                  />
                  <input
                    id="portal-username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setFormError(null);
                    }}
                    placeholder={labels.usernamePlaceholder}
                    className={`w-full h-10 pl-9 pr-3 rounded-lg border text-[12.5px] outline-none transition ${inputClasses}`}
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label
                  htmlFor="portal-password"
                  className={`block text-[11px] font-medium ${mutedText}`}
                >
                  {labels.passwordLabel}
                </label>
                <div className="relative">
                  <Lock
                    className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${subtleText}`}
                  />
                  <input
                    id="portal-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setFormError(null);
                    }}
                    placeholder={labels.passwordPlaceholder}
                    className={`w-full h-10 pl-9 pr-9 rounded-lg border text-[12.5px] outline-none transition ${inputClasses}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    className={`absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md transition cursor-pointer ${
                      isDark
                        ? 'text-zinc-500 hover:text-zinc-100'
                        : 'text-zinc-400 hover:text-zinc-900'
                    }`}
                  >
                    {showPassword ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Custom Styled KVKK & IYS Checkboxes */}
              <div className="space-y-2 pt-1">
                <div className="flex items-start gap-2.5">
                  <CustomCheckbox
                    checked={kvkkAccepted}
                    onChange={(v) => {
                      setKvkkAccepted(v);
                      setFormError(null);
                    }}
                    accentColor={safeAccentBg}
                    checkColor={safeAccentFg}
                    darkSurface={isDark}
                    ariaLabel={config.auth.kvkkTitle}
                    size="sm"
                  />
                  <span className={`text-[11px] leading-snug ${mutedText}`}>
                    <button
                      type="button"
                      onClick={() => setKvkkOpen(true)}
                      className={`font-semibold underline underline-offset-2 hover:opacity-80 cursor-pointer ${
                        isDark ? 'text-zinc-100' : 'text-zinc-900'
                      }`}
                    >
                      {config.auth.kvkkTitle}
                    </button>{' '}
                    koşullarını okudum ve kabul ediyorum.
                  </span>
                </div>

                {config.auth.enableMarketingConsent && (
                  <div className="flex items-start gap-2.5">
                    <CustomCheckbox
                      checked={marketingAccepted}
                      onChange={setMarketingAccepted}
                      accentColor={safeAccentBg}
                      checkColor={safeAccentFg}
                      darkSurface={isDark}
                      ariaLabel="İYS Ticari İleti İzni"
                      size="sm"
                    />
                    <span className={`text-[10.5px] leading-snug ${subtleText}`}>
                      {config.auth.marketingConsentText}
                    </span>
                  </div>
                )}
              </div>

              <AnimatePresence>
                {formError && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className={`rounded-lg px-3 py-2 text-[11px] font-medium border ${
                      isDark
                        ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                        : 'bg-rose-50 border-rose-200 text-rose-700'
                    }`}
                  >
                    {formError}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Primary CTA (48px Fitts Target) */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-[46px] px-4 rounded-lg font-semibold text-[12.5px] flex items-center justify-center gap-2 transition active:scale-[0.99] hover:opacity-92 disabled:opacity-65 cursor-pointer"
                style={{ backgroundColor: safeAccentBg, color: safeAccentFg }}
              >
                {submitting ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    SMS kodu gönderiliyor...
                  </>
                ) : (
                  <>
                    {labels.submitLabel}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </motion.form>
          )}

          {step === 'otp' && (
            <motion.form
              key="step-otp"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onSubmit={handleVerifyOtp}
              className="space-y-4"
            >
              <div>
                <div
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center mb-3 ${
                    isDark
                      ? 'bg-white/[0.04] border-white/[0.12] text-zinc-100'
                      : 'bg-zinc-100 border-zinc-200 text-zinc-900'
                  }`}
                >
                  <KeyRound className="w-4 h-4" />
                </div>
                <h1
                  className="text-[21px] font-semibold tracking-tight"
                  style={{ fontFamily: headingFontCss }}
                >
                  {labels.otpHeading}
                </h1>
                <p className={`text-[12px] leading-relaxed mt-1 ${mutedText}`}>
                  {labels.otpSubtitle}
                </p>
                <div
                  className={`mt-2.5 inline-flex items-center gap-2 px-2.5 py-1 rounded-md text-[11px] font-mono border ${
                    isDark
                      ? 'bg-white/[0.03] text-zinc-200 border-white/[0.10]'
                      : 'bg-zinc-100 text-zinc-800 border-zinc-200'
                  }`}
                >
                  <MessageSquare className="w-3 h-3 opacity-70" />
                  {config.auth.otpMaskedPhone}
                </div>
              </div>

              <motion.div
                key={otpShakeKey}
                animate={otpShakeKey > 0 ? { x: [0, -7, 7, -4, 4, 0] } : undefined}
                transition={{ duration: 0.32 }}
                className="grid grid-cols-6 gap-1.5"
              >
                {otpDigits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      otpInputRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    aria-label={`Kod ${index + 1}. hane`}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    onPaste={handleOtpPaste}
                    className={`h-11 text-center font-mono text-[16px] font-semibold rounded-lg border outline-none transition ${inputClasses}`}
                    style={digit ? { borderColor: safeAccentBg } : undefined}
                  />
                ))}
              </motion.div>

              <div className="flex items-center justify-between text-[11px]">
                <span className={`inline-flex items-center gap-1.5 font-mono tabular-nums ${subtleText}`}>
                  <Clock className="w-3 h-3" />
                  {countdown > 0 ? formatCountdown(countdown) : 'Süre doldu'}
                </span>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  className={`font-medium underline underline-offset-4 cursor-pointer ${
                    isDark
                      ? 'text-zinc-300 hover:text-white'
                      : 'text-zinc-700 hover:text-zinc-950'
                  }`}
                >
                  {labels.resend}
                </button>
              </div>

              <AnimatePresence>
                {otpError && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className={`rounded-lg px-3 py-2 text-[11px] font-medium border ${
                      isDark
                        ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                        : 'bg-rose-50 border-rose-200 text-rose-700'
                    }`}
                  >
                    {otpError}
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="submit"
                disabled={verifying}
                className="w-full h-[46px] px-4 rounded-lg font-semibold text-[12.5px] flex items-center justify-center gap-2 transition active:scale-[0.99] hover:opacity-92 disabled:opacity-65 cursor-pointer"
                style={{ backgroundColor: safeAccentBg, color: safeAccentFg }}
              >
                {verifying ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Doğrulanıyor...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    {labels.otpVerifyLabel}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onStepChange('credentials')}
                className={`w-full py-1 text-[11px] inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${mutedText} hover:opacity-100`}
              >
                <ArrowLeft className="w-3 h-3" />
                {labels.editInfo}
              </button>
            </motion.form>
          )}

          {step === 'connected' && (
            <motion.div
              key="step-connected"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              className="space-y-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/12 border border-emerald-500/30 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                </div>
                <div>
                  <h1
                    className="text-[20px] font-semibold tracking-tight leading-tight"
                    style={{ fontFamily: headingFontCss }}
                  >
                    {labels.connectedHeading}
                  </h1>
                  <p className={`text-[12px] leading-relaxed mt-1 ${mutedText}`}>
                    {labels.connectedMessage}
                  </p>
                </div>
              </div>

              <div
                className={`rounded-lg border p-3.5 grid grid-cols-2 gap-3 ${
                  isDark
                    ? 'bg-white/[0.025] border-white/[0.09]'
                    : 'bg-white border-zinc-200'
                }`}
              >
                <div>
                  <div className={`text-[9.5px] uppercase tracking-wider ${subtleText}`}>
                    {labels.assignedIp}
                  </div>
                  <div className="text-[12px] font-mono font-semibold mt-0.5 tabular-nums">
                    {site.assignedSubnet}
                  </div>
                </div>
                <div>
                  <div className={`text-[9.5px] uppercase tracking-wider ${subtleText}`}>
                    {labels.vlan}
                  </div>
                  <div className="text-[12px] font-mono font-semibold mt-0.5 tabular-nums">
                    VLAN {site.vlan}
                  </div>
                </div>
                <div>
                  <div className={`text-[9.5px] uppercase tracking-wider flex items-center gap-1 ${subtleText}`}>
                    <Gauge className="w-3 h-3" />
                    {labels.speed}
                  </div>
                  <div className="text-[12px] font-mono font-semibold mt-0.5 tabular-nums">
                    {config.auth.bandwidthLimitMbps} Mbps
                  </div>
                </div>
                <div>
                  <div className={`text-[9.5px] uppercase tracking-wider flex items-center gap-1 ${subtleText}`}>
                    <Clock className="w-3 h-3" />
                    {labels.duration}
                  </div>
                  <div className="text-[12px] font-mono font-semibold mt-0.5 tabular-nums">
                    {config.auth.sessionDurationMinutes} dk
                  </div>
                </div>
                <div className={`col-span-2 pt-2.5 border-t ${hairline}`}>
                  <div className={`text-[9.5px] uppercase tracking-wider ${subtleText}`}>
                    {labels.logIdLabel}
                  </div>
                  <div className="text-[10.5px] font-mono text-emerald-500 mt-0.5 truncate">
                    {logId}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <a
                  href={config.auth.redirectUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full h-[46px] px-4 rounded-lg font-semibold text-[12.5px] flex items-center justify-center gap-2 transition hover:opacity-92"
                  style={{ backgroundColor: safeAccentBg, color: safeAccentFg }}
                >
                  {labels.goOnline}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={handleRestart}
                  className={`w-full h-9 rounded-lg text-[11.5px] font-medium inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    isDark
                      ? 'hover:bg-white/[0.06] text-zinc-400'
                      : 'hover:bg-zinc-200/60 text-zinc-600'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {labels.restart}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Minimal Footer */}
      {config.showNetworkBadge && (
        <div
          className={`mt-5 pt-3 border-t flex items-center justify-between text-[10px] font-mono ${hairline} ${subtleText}`}
        >
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            {labels.secureBadge}
          </span>
          <span className="tabular-nums">
            {site.code} · {site.latencyMs}ms
          </span>
        </div>
      )}
    </div>
  );

  // Fullscreen exit pill
  const fullscreenExitBar = isFullscreen && onExitFullscreen && (
    <div className="absolute top-4 left-4 z-40 flex items-center gap-2">
      <button
        type="button"
        onClick={onExitFullscreen}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11.5px] font-medium bg-black/55 hover:bg-black/75 text-white border border-white/15 backdrop-blur-md transition cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Stüdyoya Dön
      </button>
      {simulatedDateLabel && (
        <div className="px-2.5 py-1.5 rounded-lg text-[11px] font-mono bg-black/45 text-white/85 border border-white/15 backdrop-blur-md">
          {simulatedDateLabel}
        </div>
      )}
    </div>
  );

  // Ambient effect helper
  const ambientLayers = (
    <>
      {effective.ambiance === 'subtle-glow' && (
        <div
          className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[460px] h-[220px] rounded-full blur-[80px] opacity-28 transition-colors duration-700"
          style={{ backgroundColor: effective.accentColor }}
        />
      )}
      {effective.ambiance === 'soft-particles' && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {PARTICLES.map((p, idx) => (
            <span
              key={idx}
              className="np-ambient-particle absolute rounded-full"
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                backgroundColor: effective.accentColor,
                boxShadow: `0 0 10px ${effective.accentColor}`,
                animationDelay: p.delay,
                animationDuration: p.duration,
              }}
            />
          ))}
        </div>
      )}
    </>
  );

  // === LAYOUT 1: MOBILE (CNA 375px / Android 360px) ===
  if (isMobile) {
    return (
      <div
        className={`relative w-full h-full flex flex-col overflow-hidden ${panelBgStyle}`}
        style={{ fontFamily: uiFontCss }}
      >
        {smsBanner}
        {/* Atmospheric edge-to-edge hero header */}
        <div className="relative h-[156px] shrink-0 overflow-hidden flex flex-col justify-between p-4">
          <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-500"
            style={{ backgroundImage: bgImageCss, filter: bgFilterCss }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: effective.monochromeMode
                ? `rgba(9,9,11,${Math.max(0.42, effective.overlayOpacity / 100)})`
                : `linear-gradient(180deg, rgba(9,9,11,0.38) 0%, rgba(9,9,11,${Math.min(
                    0.88,
                    effective.overlayOpacity / 100 + 0.34
                  )}) 100%)`,
            }}
          />
          {ambientLayers}

          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-md bg-white/95 text-zinc-950 flex items-center justify-center text-[10.5px] font-bold shrink-0">
                {config.brandMonogram.slice(0, 2).toUpperCase() || 'NP'}
              </div>
              <div className="min-w-0 text-white">
                <div className="text-[12px] font-semibold tracking-tight truncate">
                  {config.brandName}
                </div>
                <div className="text-[9.5px] font-mono text-white/70 truncate">
                  {site.ssid}
                </div>
              </div>
            </div>
            {config.showLanguageToggle && (
              <button
                type="button"
                onClick={() => setLang((prev) => (prev === 'TR' ? 'EN' : 'TR'))}
                className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-black/35 text-white border border-white/20 backdrop-blur-sm cursor-pointer"
              >
                {lang}
              </button>
            )}
          </div>

          <div className="relative z-10 text-white">
            {effective.holidayBadge && (
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9.5px] font-mono uppercase tracking-wider bg-white/15 border border-white/20 backdrop-blur-sm mb-1.5">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: effective.accentColor }}
                />
                {effective.holidayBadge}
              </div>
            )}
            <h2
              className="text-[18px] font-semibold tracking-tight leading-snug line-clamp-1"
              style={{ fontFamily: headingFontCss }}
            >
              {displayTitle}
            </h2>
            <p className="text-[11px] text-white/75 line-clamp-1 mt-0.5">
              {displaySubtitle}
            </p>
          </div>
        </div>

        {/* Clean full-width auth sheet */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 flex flex-col">
          {authFormBody}
        </div>
        {kvkkModal}
      </div>
    );
  }

  // === LAYOUT 2: DESKTOP / FULLSCREEN SPLIT-EDITORIAL ===
  if (isSplitEditorial) {
    return (
      <div
        className={`relative w-full overflow-hidden flex ${
          isFullscreen ? 'min-h-screen' : 'h-full'
        } ${panelBgStyle}`}
        style={{ fontFamily: uiFontCss }}
      >
        {fullscreenExitBar}
        {smsBanner}

        {/* Left Editorial Photography Stage */}
        <div className="relative w-[52%] shrink-0 overflow-hidden flex flex-col justify-between p-7 xl:p-10">
          <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-700 scale-[1.02]"
            style={{ backgroundImage: bgImageCss, filter: bgFilterCss }}
          />
          <div
            className="absolute inset-0 transition-all duration-500"
            style={{
              background: effective.monochromeMode
                ? `rgba(9,9,11,${Math.max(0.32, effective.overlayOpacity / 100)})`
                : `linear-gradient(180deg, rgba(9,9,11,0.22) 0%, rgba(9,9,11,0.12) 45%, rgba(9,9,11,${Math.min(
                    0.88,
                    effective.overlayOpacity / 100 + 0.42
                  )}) 100%)`,
            }}
          />
          {ambientLayers}

          <div className={`relative z-10 flex items-center gap-2 text-white/85 ${isFullscreen ? 'mt-11' : ''}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="text-[10.5px] font-mono tracking-wider uppercase">
              {site.location} · {site.code}
            </span>
          </div>

          <div className="relative z-10 max-w-[440px] text-white space-y-2.5">
            {effective.holidayBadge ? (
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-widest bg-black/35 border border-white/20 backdrop-blur-sm">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: effective.accentColor }}
                />
                {effective.holidayBadge}
              </div>
            ) : (
              <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/65">
                Misafir Ağ Erişimi · {site.ssid}
              </div>
            )}
            <h2
              className="text-[28px] xl:text-[34px] font-semibold tracking-tight leading-[1.12]"
              style={{ fontFamily: headingFontCss }}
            >
              {effective.holidayTitle ?? `${config.brandName}`}
            </h2>
            <p className="text-[13px] leading-relaxed text-white/75">
              {effective.holidaySubtitle ??
                'Yüksek hızlı, izole VLAN altyapısı ve 5651 uyumlu güvenli bağlantı.'}
            </p>
          </div>
        </div>

        {/* Right Architectural Form Panel */}
        <div
          className={`relative flex-1 min-w-0 border-l ${hairline} overflow-y-auto flex items-center justify-center p-6 xl:p-10`}
        >
          <div className="w-full max-w-[360px] flex flex-col">
            {authFormBody}
          </div>
        </div>

        {kvkkModal}
      </div>
    );
  }

  // === LAYOUT 3: DESKTOP / FULLSCREEN CENTERED MONOLITH ===
  return (
    <div
      className={`relative w-full overflow-hidden flex items-center justify-center p-5 ${
        isFullscreen ? 'min-h-screen' : 'h-full'
      }`}
      style={{ fontFamily: uiFontCss }}
    >
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-700 scale-[1.03]"
        style={{ backgroundImage: bgImageCss, filter: bgFilterCss }}
      />
      <div
        className="absolute inset-0 transition-all duration-500"
        style={{
          background: effective.monochromeMode
            ? `rgba(9,9,11,${Math.max(0.4, effective.overlayOpacity / 100)})`
            : `rgba(9,9,11,${Math.min(0.85, effective.overlayOpacity / 100 + 0.08)})`,
        }}
      />
      {ambientLayers}
      {fullscreenExitBar}
      {smsBanner}

      <motion.div
        layout
        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
        className={`relative z-10 w-full max-w-[410px] max-h-full overflow-y-auto p-6 ${panelBgStyle}`}
        style={{ borderRadius: `${config.cardRadius}px` }}
      >
        {authFormBody}
      </motion.div>
      {kvkkModal}
    </div>
  );
}
