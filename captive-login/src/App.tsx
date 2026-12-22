import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  MessageSquare,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  User,
  X,
} from 'lucide-react';

type AuthStep = 'credentials' | 'otp' | 'connected';
type Atmosphere = 'day' | 'night';
type Lang = 'TR' | 'EN';

const OTP_DURATION = 120;
const DEMO_USER = 'muhammet.kaya';
const DEMO_PASS = 'Aurelia2026';
const MASKED_PHONE = '+90 532 ••• •• 42';

function generateOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function generateLogId(): string {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const tail = Math.floor(1000 + Math.random() * 9000);
  return `5651-AUR-${stamp}-${tail}`;
}

function formatTime(secs: number): string {
  const s = Math.max(0, secs);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/** Custom thin-stroke geometric brand emblem */
function AureliaMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="16" cy="16" r="13.25" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
      <path
        d="M16 6.5L23.5 23.5H20.1L16 14.1L11.9 23.5H8.5L16 6.5Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="21" r="1.4" fill="currentColor" />
    </svg>
  );
}

/** Animated check control with Framer Motion pathLength drawing */
function TactileCheckbox({
  checked,
  onChange,
  isNight,
  ariaLabel,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  isNight: boolean;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={`mt-[2px] w-[19px] h-[19px] shrink-0 rounded-[6px] border flex items-center justify-center transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 ${
        checked
          ? isNight
            ? 'bg-[#FAF9F6] border-[#FAF9F6] text-[#111114] focus-visible:ring-white/40'
            : 'bg-[#141311] border-[#141311] text-[#FAF9F6] focus-visible:ring-black/25'
          : isNight
            ? 'bg-white/[0.05] border-white/25 hover:border-white/50 focus-visible:ring-white/30'
            : 'bg-white/60 border-[#141311]/25 hover:border-[#141311]/55 focus-visible:ring-black/20'
      }`}
    >
      <svg viewBox="0 0 14 14" fill="none" className="w-3 h-3">
        <motion.path
          d="M2.5 7.3L5.6 10.4L11.5 3.6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    </button>
  );
}

export default function App() {
  const [atmosphere, setAtmosphere] = useState<Atmosphere>('day');
  const [lang, setLang] = useState<Lang>('TR');
  const [step, setStep] = useState<AuthStep>('credentials');

  // Step 1 state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [kvkkAccepted, setKvkkAccepted] = useState(false);
  const [iysAccepted, setIysAccepted] = useState(false);
  const [kvkkOpen, setKvkkOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Step 2 state
  const [expectedOtp, setExpectedOtp] = useState('482913');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [showSmsToast, setShowSmsToast] = useState(false);
  const [countdown, setCountdown] = useState(OTP_DURATION);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [shakeCount, setShakeCount] = useState(0);
  const [verifying, setVerifying] = useState(false);

  // Step 3 state
  const [logId, setLogId] = useState(() => generateLogId());

  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  const isNight = atmosphere === 'night';

  useEffect(() => {
    if (step !== 'otp' || countdown <= 0) return;
    const id = window.setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [step, countdown]);

  const copy = useMemo(() => {
    if (lang === 'EN') {
      return {
        eyebrow: 'Guest Wi-Fi Access',
        heading: 'Welcome to Aurelia',
        subtitle: 'Sign in with your guest credentials to receive a one-time SMS verification code.',
        userLabel: 'Username',
        userPlaceholder: 'name.surname',
        passLabel: 'Password',
        passPlaceholder: 'Enter password',
        demoFill: 'Fill demo',
        kvkkLink: '5651 & Privacy Notice',
        kvkkRest: '— I have read and accept the network terms.',
        iysText: 'Receive occasional invitations and seasonal updates. (Optional)',
        submit: 'Continue with SMS',
        sending: 'Sending verification code…',
        emptyErr: 'Please enter both your username and password.',
        kvkkErr: 'Please accept the 5651 & Privacy Notice to continue.',
        otpHeading: 'Enter verification code',
        otpSub: 'A 6-digit one-time passcode has been sent to',
        verify: 'Verify & Connect',
        verifying: 'Establishing secure session…',
        resend: 'Resend code',
        back: 'Edit sign-in details',
        otpIncomplete: 'Enter all 6 digits of your SMS code.',
        otpWrong: 'Incorrect code. Use the code from the SMS banner above.',
        smsTitle: 'Aurelia Guest Auth',
        smsBody: 'Your one-time Wi-Fi code:',
        autoFill: 'Auto-fill',
        connectedTitle: 'You are connected',
        connectedSub: 'Your device is verified and enjoying secure, high-speed internet.',
        speedLabel: 'Bandwidth',
        durationLabel: 'Session',
        networkLabel: 'Network',
        logLabel: '5651 Reference',
        goOnline: 'Continue to Web',
        restart: 'Test flow again',
        footerNote: 'Protected under Law No. 5651 · Isolated guest network',
        kvkkModalTitle: '5651 & Privacy Notice',
        kvkkBody:
          'Under Law No. 5651 on Regulation of Publications on the Internet, guest network access requires identity verification and secure, timestamped retention of session metadata (local IP, MAC address, connection time) for 2 years.\n\nYour personal data is processed strictly for legal compliance and network security in accordance with KVKK. Marketing consent is completely optional and never required for Wi-Fi access.\n\nGuest traffic is isolated from corporate and internal infrastructure.',
        acceptBtn: 'Accept & Continue',
        closeBtn: 'Close',
        now: 'now',
        expired: 'Expired',
      };
    }
    return {
      eyebrow: 'Misafir Wi-Fi Erişimi',
      heading: 'Aurelia’ya Hoş Geldiniz',
      subtitle: 'Güvenli internet erişimi için kullanıcı bilgilerinizi girin ve SMS ile doğrulayın.',
      userLabel: 'Kullanıcı Adı',
      userPlaceholder: 'ad.soyad',
      passLabel: 'Şifre',
      passPlaceholder: 'Şifrenizi girin',
      demoFill: 'Demo doldur',
      kvkkLink: '5651 & KVKK Aydınlatma Metni',
      kvkkRest: 'kapsamındaki koşulları okudum, kabul ediyorum.',
      iysText: 'Etkinlik ve ayrıcalık duyuruları için İYS kapsamında ileti almayı kabul ediyorum.',
      submit: 'Devam Et ve SMS Gönder',
      sending: 'SMS kodu gönderiliyor…',
      emptyErr: 'Lütfen kullanıcı adı ve şifre alanlarını doldurun.',
      kvkkErr: 'Devam etmek için 5651 & KVKK aydınlatma metnini onaylayın.',
      otpHeading: 'Doğrulama Kodu',
      otpSub: '6 haneli tek kullanımlık kod şu numaraya iletildi:',
      verify: 'Doğrula ve Bağlan',
      verifying: 'Güvenli oturum kuruluyor…',
      resend: 'Kodu tekrar gönder',
      back: 'Giriş bilgilerini düzenle',
      otpIncomplete: 'Lütfen 6 haneli kodun tamamını girin.',
      otpWrong: 'Hatalı kod girdiniz. Üstteki SMS bildirimindeki kodu kullanın.',
      smsTitle: 'Aurelia Wi-Fi',
      smsBody: 'Tek kullanımlık giriş kodunuz:',
      autoFill: 'Otomatik Doldur',
      connectedTitle: 'Bağlantı Kuruldu',
      connectedSub: 'Kimliğiniz doğrulandı. Yüksek hızlı misafir ağına güvenle bağlandınız.',
      speedLabel: 'Hız Limiti',
      durationLabel: 'Süre',
      networkLabel: 'Ağ',
      logLabel: '5651 Referans',
      goOnline: 'İnternete Devam Et',
      restart: 'Akışı Tekrar Test Et',
      footerNote: '5651 Sayılı Kanun uyumlu · İzole misafir ağı',
      kvkkModalTitle: '5651 & KVKK Aydınlatma Metni',
      kvkkBody:
        '5651 sayılı Kanun gereğince misafir Wi-Fi erişiminde kimlik doğrulaması ve oturum bilgilerinin (iç IP, MAC adresi, bağlantı başlangıç/bitiş zamanı) zaman damgalı olarak 2 yıl süreyle güvenli biçimde saklanması yasal zorunluluktur.\n\nKişisel verileriniz 6698 sayılı KVKK kapsamında yalnızca yasal yükümlülüklerin yerine getirilmesi ve ağ güvenliği amacıyla işlenir. İYS ticari ileti izni tamamen isteğe bağlıdır ve internet erişimi için şart koşulmaz.\n\nMisafir ağı, kurumsal ve iç sistemlerden tamamen izole edilmiştir.',
      acceptBtn: 'Okudum, Kabul Ediyorum',
      closeBtn: 'Kapat',
      now: 'şimdi',
      expired: 'Süre doldu',
    };
  }, [lang]);

  const handleDemoFill = () => {
    setUsername(DEMO_USER);
    setPassword(DEMO_PASS);
    setKvkkAccepted(true);
    setFormError(null);
  };

  const triggerOtpStep = () => {
    const code = generateOtp();
    setExpectedOtp(code);
    setOtpDigits(['', '', '', '', '', '']);
    setCountdown(OTP_DURATION);
    setOtpError(null);
    setStep('otp');
    window.setTimeout(() => {
      setShowSmsToast(true);
      otpRefs.current[0]?.focus();
    }, 340);
  };

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = username.trim().replace(/\s+/g, '.').toLowerCase();
    if (!cleaned || !password.trim()) {
      setFormError(copy.emptyErr);
      return;
    }
    if (!kvkkAccepted) {
      setFormError(copy.kvkkErr);
      return;
    }
    setUsername(cleaned);
    setFormError(null);
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      triggerOtpStep();
    }, 320);
  };

  const handleOtpChange = (index: number, raw: string) => {
    const digit = raw.replace(/\D/g, '').slice(-1);
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    setOtpError(null);
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!digits) return;
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < digits.length; i++) next[i] = digits[i];
    setOtpDigits(next);
    setOtpError(null);
    otpRefs.current[Math.min(digits.length, 5)]?.focus();
  };

  const handleAutoFill = () => {
    setOtpDigits(expectedOtp.split(''));
    setOtpError(null);
    otpRefs.current[5]?.focus();
  };

  const handleResend = () => {
    const fresh = generateOtp();
    setExpectedOtp(fresh);
    setOtpDigits(['', '', '', '', '', '']);
    setCountdown(OTP_DURATION);
    setOtpError(null);
    setShowSmsToast(false);
    window.setTimeout(() => setShowSmsToast(true), 120);
    otpRefs.current[0]?.focus();
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const entered = otpDigits.join('');
    if (entered.length < 6) {
      setOtpError(copy.otpIncomplete);
      setShakeCount((c) => c + 1);
      return;
    }
    if (entered !== expectedOtp) {
      setOtpError(copy.otpWrong);
      setShakeCount((c) => c + 1);
      return;
    }
    setOtpError(null);
    setVerifying(true);
    window.setTimeout(() => {
      setVerifying(false);
      setShowSmsToast(false);
      setLogId(generateLogId());
      setStep('connected');
    }, 360);
  };

  const handleRestart = () => {
    setUsername('');
    setPassword('');
    setKvkkAccepted(false);
    setIysAccepted(false);
    setFormError(null);
    setOtpError(null);
    setShowSmsToast(false);
    setStep('credentials');
  };

  // Theme tokens tuned for material realism & editorial contrast
  const cardStyle: React.CSSProperties = isNight
    ? {
        background: 'rgba(13, 14, 18, 0.68)',
        border: '1px solid rgba(255, 255, 255, 0.13)',
        boxShadow:
          'inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 40px 110px rgba(0, 0, 0, 0.62), 0 10px 30px rgba(0, 0, 0, 0.35)',
      }
    : {
        background: 'rgba(255, 253, 250, 0.78)',
        border: '1px solid rgba(255, 255, 255, 0.65)',
        boxShadow:
          'inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 36px 96px rgba(24, 18, 12, 0.28), 0 8px 24px rgba(24, 18, 12, 0.12)',
      };

  const textPrimary = isNight ? 'text-[#FAF9F6]' : 'text-[#141311]';
  const textMuted = isNight ? 'text-[#B4B2AC]' : 'text-[#57524B]';
  const textSubtle = isNight ? 'text-[#87857F]' : 'text-[#7A746B]';
  const hairline = isNight ? 'border-white/[0.11]' : 'border-[#141311]/[0.10]';

  const inputClasses = isNight
    ? 'bg-white/[0.06] border-white/[0.13] text-[#FAF9F6] placeholder:text-white/35 focus:bg-white/[0.09] focus:border-white/40 focus:ring-4 focus:ring-white/[0.07]'
    : 'bg-white/75 border-[#141311]/[0.12] text-[#141311] placeholder:text-[#141311]/35 focus:bg-white focus:border-[#141311]/45 focus:ring-4 focus:ring-[#141311]/[0.06]';

  const ctaClasses = isNight
    ? 'bg-[#FAF9F6] text-[#121215] hover:bg-white shadow-[0_10px_28px_rgba(0,0,0,0.38)]'
    : 'bg-[#141311] text-[#FAF9F6] hover:bg-[#25221E] shadow-[0_12px_28px_rgba(20,19,17,0.28)]';

  // Circular countdown ring geometry
  const ringR = 8;
  const ringC = 2 * Math.PI * ringR;
  const ringProgress = countdown / OTP_DURATION;

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between">
      {/* Dual Crossfading Photographic Atmospheres */}
      <div className="fixed inset-0 -z-10 overflow-hidden bg-[#121110]">
        <motion.div
          aria-hidden="true"
          animate={{ opacity: isNight ? 0 : 1 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 bg-cover bg-center aurelia-bg-breathe"
          style={{ backgroundImage: 'url("/backgrounds/bg-luxury-hotel.jpg")' }}
        />
        <motion.div
          aria-hidden="true"
          animate={{ opacity: isNight ? 1 : 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 bg-cover bg-center aurelia-bg-breathe"
          style={{ backgroundImage: 'url("/backgrounds/bg-sdwan-obsidian.jpg")' }}
        />

        {/* Soft calibrated vignette for legibility without crushing photography */}
        <div
          className="absolute inset-0 transition-all duration-700"
          style={{
            background: isNight
              ? 'radial-gradient(circle at 50% 42%, rgba(9,10,14,0.22) 0%, rgba(7,8,11,0.68) 100%)'
              : 'radial-gradient(circle at 50% 42%, rgba(255,248,236,0.08) 0%, rgba(24,18,12,0.42) 100%)',
          }}
        />

        {/* Delicate analog film grain */}
        <div className="aurelia-grain absolute inset-0 opacity-[0.045] mix-blend-overlay pointer-events-none" />
      </div>

      {/* Simulated iOS / macOS Frosted SMS Notification Banner */}
      <AnimatePresence>
        {showSmsToast && step === 'otp' && (
          <motion.div
            initial={{ y: -96, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -96, opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="fixed top-5 left-4 right-4 z-50 mx-auto max-w-[392px]"
          >
            <div
              className="rounded-2xl px-4 py-3 flex items-center gap-3 backdrop-blur-2xl backdrop-saturate-150"
              style={{
                background: 'rgba(20, 21, 26, 0.84)',
                border: '1px solid rgba(255, 255, 255, 0.16)',
                boxShadow:
                  'inset 0 1px 0 rgba(255,255,255,0.18), 0 24px 60px rgba(0,0,0,0.48)',
              }}
            >
              <div className="w-9 h-9 rounded-xl bg-white/12 border border-white/10 flex items-center justify-center shrink-0 text-white">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1 text-white">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-semibold tracking-tight">
                    {copy.smsTitle}
                  </span>
                  <span className="text-[10px] text-white/50">{copy.now}</span>
                </div>
                <p className="text-[11.5px] text-white/75 mt-0.5 truncate">
                  {copy.smsBody}{' '}
                  <span className="font-mono font-semibold text-white tracking-[0.14em]">
                    {expectedOtp}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={handleAutoFill}
                className="shrink-0 px-3 py-1.5 rounded-lg bg-[#FAF9F6] text-[#141311] text-[11px] font-semibold hover:bg-white transition cursor-pointer"
              >
                {copy.autoFill}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Minimal Floating Top Strip */}
      <header className="relative z-20 px-6 sm:px-10 pt-6 sm:pt-7 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-white">
          <AureliaMark className="w-8 h-8 drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]" />
          <div className="leading-tight">
            <div className="text-[12.5px] font-semibold tracking-[0.22em] uppercase drop-shadow-[0_1px_8px_rgba(0,0,0,0.35)]">
              Aurelia
            </div>
            <div className="flex items-center gap-1.5 text-[10.5px] font-mono text-white/80 drop-shadow-[0_1px_8px_rgba(0,0,0,0.35)]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
              Guest-5G
            </div>
          </div>
        </div>

        {/* Single Frosted Utility Pill */}
        <div
          className="inline-flex items-center rounded-full p-1 backdrop-blur-xl backdrop-saturate-150"
          style={{
            background: isNight ? 'rgba(18,19,24,0.52)' : 'rgba(20,18,15,0.28)',
            border: '1px solid rgba(255,255,255,0.22)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18)',
          }}
        >
          <button
            type="button"
            onClick={() => setLang((l) => (l === 'TR' ? 'EN' : 'TR'))}
            className="h-7 px-3 rounded-full text-[11px] font-mono font-medium text-white/90 hover:text-white hover:bg-white/12 transition cursor-pointer"
            aria-label="Dil değiştir"
          >
            {lang}
          </button>
          <span className="w-px h-3.5 bg-white/20" />
          <button
            type="button"
            onClick={() => setAtmosphere((a) => (a === 'day' ? 'night' : 'day'))}
            className="h-7 w-7 rounded-full flex items-center justify-center text-white/90 hover:text-white hover:bg-white/12 transition cursor-pointer"
            aria-label={isNight ? 'Gün Işığı atmosferi' : 'Gece atmosferi'}
            title={isNight ? 'Gün Işığı' : 'Gece'}
          >
            {isNight ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      {/* Center Architectural Glass Monolith */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8 sm:py-10">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-[444px] rounded-[28px] p-8 sm:p-10 backdrop-blur-[28px] backdrop-saturate-150 transition-colors duration-500"
          style={cardStyle}
        >
          {/* Thin animated step rail */}
          {step !== 'connected' && (
            <div className="flex items-center justify-between gap-4 mb-7">
              <div className="flex items-center gap-2 flex-1 max-w-[92px]">
                <div
                  className={`h-[2px] flex-1 rounded-full transition-all duration-500 ${
                    isNight ? 'bg-[#FAF9F6]' : 'bg-[#141311]'
                  }`}
                />
                <div
                  className={`h-[2px] flex-1 rounded-full transition-all duration-500 ${
                    step === 'otp'
                      ? isNight
                        ? 'bg-[#FAF9F6]'
                        : 'bg-[#141311]'
                      : isNight
                        ? 'bg-white/18'
                        : 'bg-[#141311]/14'
                  }`}
                />
              </div>

              {step === 'credentials' ? (
                <button
                  type="button"
                  onClick={handleDemoFill}
                  className={`text-[11px] font-medium tracking-wide transition cursor-pointer underline underline-offset-4 ${textSubtle} ${
                    isNight ? 'hover:text-[#FAF9F6]' : 'hover:text-[#141311]'
                  }`}
                >
                  {copy.demoFill}
                </button>
              ) : (
                <span className={`text-[10.5px] font-mono tabular-nums ${textSubtle}`}>
                  02 / 02
                </span>
              )}
            </div>
          )}

          <AnimatePresence mode="wait">
            {/* === STEP 1: USERNAME & PASSWORD === */}
            {step === 'credentials' && (
              <motion.form
                key="credentials"
                initial={{ opacity: 0, x: -16, filter: 'blur(6px)' }}
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, x: -20, filter: 'blur(6px)' }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                onSubmit={handleCredentialsSubmit}
                className="space-y-5"
              >
                <div className="space-y-2 pb-1">
                  <p className={`text-[10.5px] font-mono uppercase tracking-[0.2em] ${textSubtle}`}>
                    {copy.eyebrow}
                  </p>
                  <h1
                    className={`text-[30px] sm:text-[33px] font-medium tracking-[-0.02em] leading-[1.12] ${textPrimary}`}
                    style={{ fontFamily: 'var(--font-serif)' }}
                  >
                    {copy.heading}
                  </h1>
                  <p className={`text-[13.5px] leading-relaxed ${textMuted}`}>
                    {copy.subtitle}
                  </p>
                </div>

                <div className="space-y-3.5">
                  {/* Username */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="aurelia-user"
                      className={`block text-[11.5px] font-medium ${textMuted}`}
                    >
                      {copy.userLabel}
                    </label>
                    <div className="relative">
                      <User
                        className={`w-[17px] h-[17px] absolute left-4 top-1/2 -translate-y-1/2 ${textSubtle}`}
                        strokeWidth={1.7}
                      />
                      <input
                        id="aurelia-user"
                        type="text"
                        autoComplete="username"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          setFormError(null);
                        }}
                        placeholder={copy.userPlaceholder}
                        className={`w-full h-[52px] pl-11 pr-4 rounded-2xl border text-[14px] outline-none transition-all duration-200 ${inputClasses}`}
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="aurelia-pass"
                      className={`block text-[11.5px] font-medium ${textMuted}`}
                    >
                      {copy.passLabel}
                    </label>
                    <div className="relative">
                      <Lock
                        className={`w-[17px] h-[17px] absolute left-4 top-1/2 -translate-y-1/2 ${textSubtle}`}
                        strokeWidth={1.7}
                      />
                      <input
                        id="aurelia-pass"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setFormError(null);
                        }}
                        placeholder={copy.passPlaceholder}
                        className={`w-full h-[52px] pl-11 pr-12 rounded-2xl border text-[14px] outline-none transition-all duration-200 ${inputClasses}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                        className={`absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-xl transition cursor-pointer ${textSubtle} hover:opacity-100`}
                      >
                        {showPassword ? (
                          <EyeOff className="w-[17px] h-[17px]" strokeWidth={1.7} />
                        ) : (
                          <Eye className="w-[17px] h-[17px]" strokeWidth={1.7} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Consents */}
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-start gap-3">
                    <TactileCheckbox
                      checked={kvkkAccepted}
                      onChange={(next) => {
                        setKvkkAccepted(next);
                        setFormError(null);
                      }}
                      isNight={isNight}
                      ariaLabel={copy.kvkkLink}
                    />
                    <span className={`text-[12px] leading-snug ${textMuted}`}>
                      <button
                        type="button"
                        onClick={() => setKvkkOpen(true)}
                        className={`font-semibold underline underline-offset-[3px] decoration-current/45 hover:decoration-current transition cursor-pointer ${textPrimary}`}
                      >
                        {copy.kvkkLink}
                      </button>{' '}
                      {copy.kvkkRest}
                    </span>
                  </div>

                  <div className="flex items-start gap-3">
                    <TactileCheckbox
                      checked={iysAccepted}
                      onChange={setIysAccepted}
                      isNight={isNight}
                      ariaLabel="İYS Ticari İleti İzni"
                    />
                    <span className={`text-[11.5px] leading-snug ${textSubtle}`}>
                      {copy.iysText}
                    </span>
                  </div>
                </div>

                {/* Inline validation feedback */}
                <AnimatePresence>
                  {formError && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className={`rounded-xl px-3.5 py-2.5 text-[12px] font-medium border ${
                        isNight
                          ? 'bg-rose-500/12 border-rose-400/25 text-rose-200'
                          : 'bg-rose-50/90 border-rose-200 text-rose-700'
                      }`}
                    >
                      {formError}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Primary CTA */}
                <motion.button
                  type="submit"
                  disabled={submitting}
                  whileTap={{ scale: 0.985 }}
                  className={`aurelia-cta w-full h-[52px] rounded-2xl text-[14px] font-semibold tracking-[-0.01em] flex items-center justify-center gap-2 transition disabled:opacity-70 cursor-pointer ${ctaClasses}`}
                >
                  {submitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      {copy.sending}
                    </>
                  ) : (
                    <>
                      {copy.submit}
                      <ArrowRight className="w-4 h-4" strokeWidth={2} />
                    </>
                  )}
                </motion.button>
              </motion.form>
            )}

            {/* === STEP 2: SMS OTP === */}
            {step === 'otp' && (
              <motion.form
                key="otp"
                initial={{ opacity: 0, x: 24, filter: 'blur(6px)' }}
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, x: -20, filter: 'blur(6px)' }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                onSubmit={handleVerifyOtp}
                className="space-y-5"
              >
                <div className="space-y-2">
                  <h1
                    className={`text-[29px] sm:text-[31px] font-medium tracking-[-0.02em] leading-[1.14] ${textPrimary}`}
                    style={{ fontFamily: 'var(--font-serif)' }}
                  >
                    {copy.otpHeading}
                  </h1>
                  <p className={`text-[13px] leading-relaxed ${textMuted}`}>
                    {copy.otpSub}{' '}
                    <span className={`font-mono font-medium ${textPrimary}`}>
                      {MASKED_PHONE}
                    </span>
                  </p>
                </div>

                {/* 6 Tactile OTP Cells */}
                <motion.div
                  key={shakeCount}
                  animate={shakeCount > 0 ? { x: [0, -9, 9, -6, 6, -2, 0] } : undefined}
                  transition={{ duration: 0.38 }}
                  className="grid grid-cols-6 gap-2 sm:gap-2.5 pt-1"
                >
                  {otpDigits.map((digit, i) => (
                    <motion.input
                      key={i}
                      ref={(el) => {
                        otpRefs.current[i] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      aria-label={`SMS kodu ${i + 1}. hane`}
                      value={digit}
                      animate={{ scale: digit ? [1, 1.08, 1] : 1 }}
                      transition={{ duration: 0.16 }}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(i, e)}
                      onPaste={handleOtpPaste}
                      className={`h-[56px] w-full text-center font-mono text-[22px] font-semibold rounded-2xl border outline-none transition-all duration-150 ${inputClasses}`}
                      style={
                        digit
                          ? {
                              borderColor: isNight
                                ? 'rgba(250,249,246,0.58)'
                                : 'rgba(20,19,17,0.55)',
                            }
                          : undefined
                      }
                    />
                  ))}
                </motion.div>

                {/* Circular Countdown Ring + Resend */}
                <div className="flex items-center justify-between text-[12px]">
                  <div className={`inline-flex items-center gap-2 font-mono tabular-nums ${textMuted}`}>
                    <svg viewBox="0 0 22 22" className="w-[18px] h-[18px] -rotate-90">
                      <circle
                        cx="11"
                        cy="11"
                        r={ringR}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        opacity="0.18"
                      />
                      <circle
                        cx="11"
                        cy="11"
                        r={ringR}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeDasharray={ringC}
                        strokeDashoffset={ringC * (1 - ringProgress)}
                        className="transition-all duration-700 ease-linear"
                      />
                    </svg>
                    <span>{countdown > 0 ? formatTime(countdown) : copy.expired}</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleResend}
                    className={`font-medium underline underline-offset-4 decoration-current/40 hover:decoration-current transition cursor-pointer ${textPrimary}`}
                  >
                    {copy.resend}
                  </button>
                </div>

                <AnimatePresence>
                  {otpError && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className={`rounded-xl px-3.5 py-2.5 text-[12px] font-medium border ${
                        isNight
                          ? 'bg-rose-500/12 border-rose-400/25 text-rose-200'
                          : 'bg-rose-50/90 border-rose-200 text-rose-700'
                      }`}
                    >
                      {otpError}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-2.5 pt-1">
                  <motion.button
                    type="submit"
                    disabled={verifying}
                    whileTap={{ scale: 0.985 }}
                    className={`aurelia-cta w-full h-[52px] rounded-2xl text-[14px] font-semibold flex items-center justify-center gap-2 transition disabled:opacity-70 cursor-pointer ${ctaClasses}`}
                  >
                    {verifying ? (
                      <>
                        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        {copy.verifying}
                      </>
                    ) : (
                      copy.verify
                    )}
                  </motion.button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowSmsToast(false);
                      setStep('credentials');
                    }}
                    className={`w-full py-1.5 text-[12px] font-medium inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${textMuted} hover:opacity-100`}
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    {copy.back}
                  </button>
                </div>
              </motion.form>
            )}

            {/* === STEP 3: CONNECTED (PEAK-END RULE) === */}
            {step === 'connected' && (
              <motion.div
                key="connected"
                initial={{ opacity: 0, scale: 0.96, filter: 'blur(6px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                className="space-y-6 text-center"
              >
                <div className="flex flex-col items-center">
                  <div className="relative w-16 h-16 mb-5 flex items-center justify-center">
                    <motion.span
                      initial={{ scale: 0.8, opacity: 0.5 }}
                      animate={{ scale: [1, 1.28, 1], opacity: [0.45, 0.08, 0.45] }}
                      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                      className="absolute inset-0 rounded-full bg-emerald-500"
                    />
                    <div className="relative w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center">
                      <svg viewBox="0 0 28 28" fill="none" className="w-8 h-8 text-emerald-500">
                        <motion.path
                          d="M6.5 14.5L11.5 19.5L21.5 8.5"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </svg>
                    </div>
                  </div>

                  <h1
                    className={`text-[30px] font-medium tracking-[-0.02em] leading-tight ${textPrimary}`}
                    style={{ fontFamily: 'var(--font-serif)' }}
                  >
                    {copy.connectedTitle}
                  </h1>
                  <p className={`text-[13px] leading-relaxed mt-2 max-w-[300px] ${textMuted}`}>
                    {copy.connectedSub}
                  </p>
                </div>

                {/* Hairline Session Details */}
                <div className={`border-y py-4 grid grid-cols-3 gap-2 text-center ${hairline}`}>
                  <div>
                    <div className={`text-[10px] uppercase tracking-wider ${textSubtle}`}>
                      {copy.speedLabel}
                    </div>
                    <div className={`text-[13.5px] font-mono font-semibold mt-1 tabular-nums ${textPrimary}`}>
                      150 Mbps
                    </div>
                  </div>
                  <div className={`border-x ${hairline}`}>
                    <div className={`text-[10px] uppercase tracking-wider ${textSubtle}`}>
                      {copy.durationLabel}
                    </div>
                    <div className={`text-[13.5px] font-mono font-semibold mt-1 tabular-nums ${textPrimary}`}>
                      4 Saat
                    </div>
                  </div>
                  <div>
                    <div className={`text-[10px] uppercase tracking-wider ${textSubtle}`}>
                      {copy.networkLabel}
                    </div>
                    <div className={`text-[13.5px] font-mono font-semibold mt-1 ${textPrimary}`}>
                      Guest-5G
                    </div>
                  </div>
                </div>

                <div className={`text-[11px] font-mono ${textSubtle}`}>
                  {copy.logLabel}:{' '}
                  <span className="text-emerald-500 font-medium">{logId}</span>
                </div>

                <div className="space-y-2.5 pt-1">
                  <a
                    href="https://www.apple.com"
                    target="_blank"
                    rel="noreferrer"
                    className={`aurelia-cta w-full h-[52px] rounded-2xl text-[14px] font-semibold flex items-center justify-center gap-2 transition ${ctaClasses}`}
                  >
                    {copy.goOnline}
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={handleRestart}
                    className={`w-full py-2 text-[12px] font-medium inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${textMuted} hover:opacity-100`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {copy.restart}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* In-Card KVKK / 5651 Sheet (preserves form inputs) */}
          <AnimatePresence>
            {kvkkOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-30 rounded-[28px] bg-black/40 backdrop-blur-md flex items-end sm:items-center justify-center p-4"
              >
                <motion.div
                  initial={{ y: 24, opacity: 0, scale: 0.97 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: 24, opacity: 0, scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className={`w-full max-h-[90%] rounded-2xl border overflow-hidden flex flex-col ${
                    isNight
                      ? 'bg-[#14151a] border-white/15 text-[#FAF9F6]'
                      : 'bg-[#FAF8F4] border-[#141311]/12 text-[#141311]'
                  }`}
                >
                  <div className={`px-5 py-3.5 border-b flex items-center justify-between ${hairline}`}>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-500" />
                      <h2 className="text-[13px] font-semibold">{copy.kvkkModalTitle}</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setKvkkOpen(false)}
                      aria-label={copy.closeBtn}
                      className={`p-1 rounded-lg transition cursor-pointer ${
                        isNight ? 'hover:bg-white/10' : 'hover:bg-black/5'
                      }`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className={`p-5 text-[12px] leading-relaxed whitespace-pre-line overflow-y-auto ${textMuted}`}>
                    {copy.kvkkBody}
                  </div>
                  <div className={`p-4 border-t flex items-center gap-2 ${hairline}`}>
                    <button
                      type="button"
                      onClick={() => {
                        setKvkkAccepted(true);
                        setFormError(null);
                        setKvkkOpen(false);
                      }}
                      className={`flex-1 h-10 rounded-xl text-[12.5px] font-semibold transition cursor-pointer ${ctaClasses}`}
                    >
                      {copy.acceptBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => setKvkkOpen(false)}
                      className={`px-4 h-10 rounded-xl text-[12px] font-medium border cursor-pointer ${hairline}`}
                    >
                      {copy.closeBtn}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </main>

      {/* Quiet Bottom Legal Footer */}
      <footer className="relative z-10 px-6 pb-5 pt-1 text-center">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/75 drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          {copy.footerNote}
        </p>
      </footer>
    </div>
  );
}
