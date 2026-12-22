import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  GripVertical,
  Lock,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { WIDGET_CATALOG, getContrastText, getFonts } from '../data/defaults';
import type {
  AuthStep,
  BlockProps,
  BlockType,
  EditorMode,
  HolidayRule,
  PageStyle,
  PortalBlock,
  PreviewDevice,
} from '../types/builder';

interface BuilderCanvasProps {
  mode: EditorMode;
  device: PreviewDevice;
  step: AuthStep;
  onStepChange: (step: AuthStep) => void;
  blocks: PortalBlock[];
  page: PageStyle;
  activeHoliday: HolidayRule | null;
  selectedBlockId: string | null;
  onSelectBlock: (id: string) => void;
  onUpdateBlockProps: (id: string, patch: Partial<BlockProps>) => void;
  onMoveBlock: (id: string, dir: -1 | 1) => void;
  onDuplicateBlock: (id: string) => void;
  onDeleteBlock: (id: string) => void;
  onReorderBlocks: (draggedId: string, targetIndex: number) => void;
  onInsertWidgetAt: (type: BlockType, targetIndex: number) => void;
  draggingWidgetType: BlockType | null;
  onEndDrag: () => void;
}

const DEMO_USER = 'muhammet.kaya';
const DEMO_PASS = 'Aurelia2026';
const OTP_DURATION = 120;

function AureliaMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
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
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
      className={`mt-[2px] w-[18px] h-[18px] shrink-0 rounded-[5px] border flex items-center justify-center transition-all cursor-pointer ${
        checked
          ? isNight
            ? 'bg-[#FAF9F6] border-[#FAF9F6] text-[#111114]'
            : 'bg-[#141311] border-[#141311] text-[#FAF9F6]'
          : isNight
            ? 'bg-white/[0.06] border-white/25'
            : 'bg-white/65 border-[#141311]/25'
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
          transition={{ duration: 0.2 }}
        />
      </svg>
    </button>
  );
}

export function BuilderCanvas({
  mode,
  device,
  step,
  onStepChange,
  blocks,
  page,
  activeHoliday,
  selectedBlockId,
  onSelectBlock,
  onUpdateBlockProps,
  onMoveBlock,
  onDuplicateBlock,
  onDeleteBlock,
  onReorderBlocks,
  onInsertWidgetAt,
  draggingWidgetType,
  onEndDrag,
}: BuilderCanvasProps) {
  const isEdit = mode === 'edit';
  const isNight = page.atmosphere === 'night' || Boolean(activeHoliday?.monochromeMode);
  const fonts = getFonts(page.fontPair);

  // Drag state
  const [draggingBlockId, setDraggingBlockId] = useState<string | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);

  // Interactive Auth state
  const [lang, setLang] = useState<'TR' | 'EN'>('TR');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [kvkkAccepted, setKvkkAccepted] = useState(false);
  const [iysAccepted, setIysAccepted] = useState(false);
  const [kvkkModalBlock, setKvkkModalBlock] = useState<PortalBlock | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // OTP state
  const [expectedOtp, setExpectedOtp] = useState('482913');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [showSmsToast, setShowSmsToast] = useState(false);
  const [countdown, setCountdown] = useState(OTP_DURATION);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (step === 'otp') {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      setExpectedOtp(code);
      setOtpDigits(['', '', '', '', '', '']);
      setCountdown(OTP_DURATION);
      setOtpError(null);
      const t = window.setTimeout(() => setShowSmsToast(true), 240);
      return () => window.clearTimeout(t);
    } else {
      setShowSmsToast(false);
    }
  }, [step]);

  useEffect(() => {
    if (step !== 'otp' || countdown <= 0) return;
    const id = window.setInterval(() => setCountdown((p) => Math.max(0, p - 1)), 1000);
    return () => window.clearInterval(id);
  }, [step, countdown]);

  const effectiveBgUrl =
    (page.calendarEnabled && activeHoliday?.backgroundUrl) ||
    page.customBackgroundUrl.trim() ||
    page.backgroundUrl;

  const effectiveAccent =
    (page.calendarEnabled && activeHoliday?.accentColor) || page.accentColor;

  const textPrimary = isNight ? 'text-[#FAF9F6]' : 'text-[#141311]';
  const textMuted = isNight ? 'text-[#B8B6B0]' : 'text-[#57524B]';
  const textSubtle = isNight ? 'text-[#8C8A84]' : 'text-[#787268]';
  const hairline = isNight ? 'border-white/[0.11]' : 'border-[#141311]/[0.1]';

  const inputClasses = isNight
    ? 'bg-white/[0.06] border-white/[0.13] text-[#FAF9F6] placeholder:text-white/35 focus:bg-white/[0.09] focus:border-white/40'
    : 'bg-white/78 border-[#141311]/[0.13] text-[#141311] placeholder:text-[#141311]/35 focus:bg-white focus:border-[#141311]/45';

  const cardStyle: React.CSSProperties = {
    maxWidth: device === 'mobile' ? '390px' : `${page.cardWidth}px`,
    borderRadius: `${page.cardRadius}px`,
    padding: device === 'mobile' ? '26px' : `${page.cardPadding}px`,
    background: isNight ? 'rgba(13, 14, 18, 0.7)' : 'rgba(255, 253, 250, 0.8)',
    border: isNight
      ? '1px solid rgba(255,255,255,0.14)'
      : '1px solid rgba(255,255,255,0.68)',
    boxShadow: isNight
      ? 'inset 0 1px 0 rgba(255,255,255,0.16), 0 40px 110px rgba(0,0,0,0.6)'
      : 'inset 0 1px 0 rgba(255,255,255,0.92), 0 36px 96px rgba(24,18,12,0.28)',
    fontFamily: fonts.body,
  };

  const handleSubmitCredentials = () => {
    if (isEdit) return;
    const clean = username.trim();
    if (!clean || !password.trim()) {
      setFormError('Lütfen kullanıcı adı ve şifre girin.');
      return;
    }
    const hasKvkk = blocks.some((b) => b.type === 'kvkk-consent' && b.visible);
    if (hasKvkk && !kvkkAccepted) {
      setFormError('Devam etmek için 5651 & KVKK metnini onaylayın.');
      return;
    }
    setFormError(null);
    onStepChange('otp');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const entered = otpDigits.join('');
    if (entered !== expectedOtp) {
      setOtpError('Hatalı kod. Üstteki SMS bildirimindeki kodu kullanın.');
      setShakeKey((k) => k + 1);
      return;
    }
    setOtpError(null);
    setShowSmsToast(false);
    onStepChange('connected');
  };

  const handleDropAt = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    const widgetType = e.dataTransfer.getData('text/cb-widget-type') as BlockType | '';
    const blockId = e.dataTransfer.getData('text/cb-block-id');

    if (widgetType) {
      onInsertWidgetAt(widgetType, targetIndex);
    } else if (blockId) {
      onReorderBlocks(blockId, targetIndex);
    } else if (draggingWidgetType) {
      onInsertWidgetAt(draggingWidgetType, targetIndex);
    } else if (draggingBlockId) {
      onReorderBlocks(draggingBlockId, targetIndex);
    }

    setDropIndex(null);
    setDraggingBlockId(null);
    onEndDrag();
  };

  const handleBlockDragOver = (e: React.DragEvent, index: number) => {
    if (!isEdit) return;
    e.preventDefault();
    e.stopPropagation();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const isBottomHalf = e.clientY > rect.top + rect.height / 2;
    setDropIndex(isBottomHalf ? index + 1 : index);
  };

  const inlineEditableProps = (blockId: string, key: keyof BlockProps) =>
    isEdit
      ? {
          contentEditable: true,
          suppressContentEditableWarning: true,
          onClick: (e: React.MouseEvent) => {
            e.stopPropagation();
            onSelectBlock(blockId);
          },
          onBlur: (e: React.FocusEvent<HTMLElement>) => {
            const next = e.currentTarget.textContent ?? '';
            onUpdateBlockProps(blockId, { [key]: next });
          },
          className: 'cb-inline-editable cursor-text',
        }
      : {};

  const renderBlockContent = (block: PortalBlock) => {
    const alignClass =
      block.props.align === 'center'
        ? 'text-center items-center'
        : block.props.align === 'right'
          ? 'text-right items-end'
          : 'text-left items-start';

    switch (block.type) {
      case 'brand-header':
        return (
          <div className="flex items-center justify-between gap-3 w-full">
            <div className="flex items-center gap-2.5 min-w-0">
              <AureliaMark className={`w-8 h-8 shrink-0 ${textPrimary}`} />
              <div className="leading-tight min-w-0">
                <div
                  {...inlineEditableProps(block.id, 'brandName')}
                  className={`text-[12.5px] font-semibold tracking-[0.2em] uppercase truncate ${textPrimary} ${
                    isEdit ? 'cb-inline-editable cursor-text' : ''
                  }`}
                >
                  {block.props.brandName || 'AURELIA'}
                </div>
                <div className={`flex items-center gap-1.5 text-[10px] font-mono ${textSubtle}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span
                    {...inlineEditableProps(block.id, 'networkName')}
                    className={isEdit ? 'cb-inline-editable cursor-text' : ''}
                  >
                    {block.props.networkName || 'Guest-5G'}
                  </span>
                </div>
              </div>
            </div>
            {block.props.showLangToggle && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLang((l) => (l === 'TR' ? 'EN' : 'TR'));
                }}
                className={`h-7 px-2.5 rounded-full text-[10.5px] font-mono border cursor-pointer ${hairline} ${textMuted}`}
              >
                {lang}
              </button>
            )}
          </div>
        );

      case 'holiday-banner': {
        const badge =
          (page.calendarEnabled && activeHoliday?.badgeText) ||
          block.props.badgeText ||
          'Özel Gün Duyurusu';
        return (
          <div className={`flex flex-col w-full ${alignClass}`}>
            <div
              className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[10.5px] font-mono tracking-wide border"
              style={{
                borderColor: `${effectiveAccent}44`,
                backgroundColor: `${effectiveAccent}18`,
                color: isNight ? '#FAF9F6' : '#141311',
              }}
            >
              <Sparkles className="w-3 h-3" style={{ color: effectiveAccent }} />
              <span
                {...inlineEditableProps(block.id, 'badgeText')}
                className={isEdit ? 'cb-inline-editable cursor-text' : ''}
              >
                {badge}
              </span>
            </div>
          </div>
        );
      }

      case 'heading': {
        const title =
          (page.calendarEnabled && activeHoliday?.greetingTitle) ||
          block.props.title ||
          'Hoş Geldiniz';
        const subtitle =
          (page.calendarEnabled && activeHoliday?.greetingSubtitle) ||
          block.props.subtitle ||
          '';
        return (
          <div className={`flex flex-col w-full space-y-1.5 ${alignClass}`}>
            {block.props.eyebrow && (
              <p
                {...inlineEditableProps(block.id, 'eyebrow')}
                className={`text-[10.5px] font-mono uppercase tracking-[0.2em] ${textSubtle} ${
                  isEdit ? 'cb-inline-editable cursor-text' : ''
                }`}
              >
                {block.props.eyebrow}
              </p>
            )}
            <h1
              {...inlineEditableProps(block.id, 'title')}
              className={`font-medium tracking-[-0.02em] leading-[1.12] ${textPrimary} ${
                isEdit ? 'cb-inline-editable cursor-text' : ''
              }`}
              style={{
                fontFamily: fonts.heading,
                fontSize: `${block.props.titleSize ?? 31}px`,
              }}
            >
              {title}
            </h1>
            {subtitle && (
              <p
                {...inlineEditableProps(block.id, 'subtitle')}
                className={`text-[13px] leading-relaxed ${textMuted} ${
                  isEdit ? 'cb-inline-editable cursor-text' : ''
                }`}
              >
                {subtitle}
              </p>
            )}
          </div>
        );
      }

      case 'credentials-form':
        return (
          <div className="space-y-3 w-full">
            {block.props.showDemoFill && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setUsername(DEMO_USER);
                    setPassword(DEMO_PASS);
                    setKvkkAccepted(true);
                    setFormError(null);
                  }}
                  className={`text-[10.5px] underline underline-offset-4 cursor-pointer ${textSubtle}`}
                >
                  Demo doldur
                </button>
              </div>
            )}
            <div className="space-y-1">
              <label className={`block text-[11px] font-medium ${textMuted}`}>
                {block.props.usernameLabel || 'Kullanıcı Adı'}
              </label>
              <div className="relative">
                <User className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${textSubtle}`} />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onClick={(e) => isEdit && e.stopPropagation()}
                  placeholder={block.props.usernamePlaceholder || 'ad.soyad'}
                  className={`w-full h-[50px] pl-10 pr-3.5 rounded-2xl border text-[13.5px] outline-none transition ${inputClasses}`}
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className={`block text-[11px] font-medium ${textMuted}`}>
                {block.props.passwordLabel || 'Şifre'}
              </label>
              <div className="relative">
                <Lock className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${textSubtle}`} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onClick={(e) => isEdit && e.stopPropagation()}
                  placeholder={block.props.passwordPlaceholder || 'Şifrenizi girin'}
                  className={`w-full h-[50px] pl-10 pr-11 rounded-2xl border text-[13.5px] outline-none transition ${inputClasses}`}
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowPassword((v) => !v);
                  }}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 p-1.5 cursor-pointer ${textSubtle}`}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            {formError && (
              <div className="rounded-xl px-3 py-2 text-[11.5px] bg-rose-500/12 border border-rose-400/30 text-rose-500">
                {formError}
              </div>
            )}
          </div>
        );

      case 'kvkk-consent':
        return (
          <div className="space-y-2.5 w-full">
            <div className="flex items-start gap-2.5">
              <TactileCheckbox
                checked={kvkkAccepted}
                onChange={(v) => {
                  setKvkkAccepted(v);
                  setFormError(null);
                }}
                isNight={isNight}
                ariaLabel={block.props.kvkkTitle ?? 'KVKK'}
              />
              <span className={`text-[11.5px] leading-snug ${textMuted}`}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setKvkkModalBlock(block);
                  }}
                  className={`font-semibold underline underline-offset-2 cursor-pointer ${textPrimary}`}
                >
                  {block.props.kvkkTitle}
                </button>{' '}
                {block.props.kvkkSuffix}
              </span>
            </div>
            {block.props.showIys && (
              <div className="flex items-start gap-2.5">
                <TactileCheckbox
                  checked={iysAccepted}
                  onChange={setIysAccepted}
                  isNight={isNight}
                  ariaLabel="İYS"
                />
                <span className={`text-[11px] leading-snug ${textSubtle}`}>
                  {block.props.iysText}
                </span>
              </div>
            )}
          </div>
        );

      case 'cta-button': {
        const bg = block.props.customBgColor || effectiveAccent;
        const fg = getContrastText(bg);
        return (
          <button
            type="button"
            onClick={(e) => {
              if (!isEdit) {
                e.stopPropagation();
                handleSubmitCredentials();
              }
            }}
            className="aurelia-cta w-full h-[52px] px-4 text-[13.5px] font-semibold flex items-center justify-center gap-2 transition active:scale-[0.99] shadow-lg cursor-pointer"
            style={{
              backgroundColor: bg,
              color: fg,
              borderRadius: `${block.props.buttonRadius ?? 16}px`,
            }}
          >
            <span
              {...inlineEditableProps(block.id, 'buttonText')}
              className={isEdit ? 'cb-inline-editable cursor-text' : ''}
            >
              {block.props.buttonText || 'Devam Et ve SMS Gönder'}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        );
      }

      case 'promo-card':
        return (
          <div
            className={`w-full rounded-2xl border p-3.5 flex flex-col gap-1 ${alignClass} ${
              isNight
                ? 'bg-white/[0.04] border-white/[0.1]'
                : 'bg-[#141311]/[0.035] border-[#141311]/[0.09]'
            }`}
          >
            <span
              className="text-[9.5px] font-mono uppercase tracking-[0.16em]"
              style={{ color: isNight ? '#E6C580' : '#9A6B2F' }}
            >
              {block.props.promoLabel || 'Duyuru'}
            </span>
            <div
              {...inlineEditableProps(block.id, 'promoTitle')}
              className={`text-[13px] font-semibold ${textPrimary} ${
                isEdit ? 'cb-inline-editable cursor-text' : ''
              }`}
            >
              {block.props.promoTitle}
            </div>
            <p
              {...inlineEditableProps(block.id, 'promoBody')}
              className={`text-[11.5px] leading-relaxed ${textMuted} ${
                isEdit ? 'cb-inline-editable cursor-text' : ''
              }`}
            >
              {block.props.promoBody}
            </p>
          </div>
        );

      case 'divider':
        return (
          <div className="w-full flex items-center gap-3">
            <div className={`h-px flex-1 border-t ${hairline}`} />
            {block.props.dividerLabel && (
              <span className={`text-[9.5px] font-mono uppercase tracking-widest ${textSubtle}`}>
                {block.props.dividerLabel}
              </span>
            )}
            <div className={`h-px flex-1 border-t ${hairline}`} />
          </div>
        );

      case 'spacer':
        return (
          <div
            className={`w-full flex items-center justify-center ${
              isEdit ? 'border border-dashed border-amber-500/35 rounded' : ''
            }`}
            style={{ height: `${block.props.spacerHeight ?? 16}px` }}
          >
            {isEdit && (
              <span className="text-[9px] font-mono text-amber-500/75">
                {block.props.spacerHeight ?? 16}px
              </span>
            )}
          </div>
        );

      case 'trust-footer':
        return (
          <div className={`w-full flex flex-col ${alignClass}`}>
            <p className={`inline-flex items-center gap-1.5 text-[10.5px] ${textSubtle}`}>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span
                {...inlineEditableProps(block.id, 'footerText')}
                className={isEdit ? 'cb-inline-editable cursor-text' : ''}
              >
                {block.props.footerText}
              </span>
            </p>
          </div>
        );
    }
  };

  return (
    <main className="relative flex-1 min-w-0 min-h-0 overflow-y-auto flex items-center justify-center p-5 sm:p-10">
      {/* Full-bleed Atmospheric Background */}
      <div className="absolute inset-0 overflow-hidden bg-[#121110]">
        <div
          className="absolute inset-0 bg-cover bg-center aurelia-bg-breathe transition-all duration-700"
          style={{
            backgroundImage: `url("${effectiveBgUrl}")`,
            filter: [
              page.backgroundBlur > 0 ? `blur(${page.backgroundBlur}px)` : '',
              page.calendarEnabled && activeHoliday?.monochromeMode
                ? 'grayscale(100%) contrast(1.06)'
                : '',
            ]
              .filter(Boolean)
              .join(' '),
          }}
        />
        <div
          className="absolute inset-0 transition-all duration-500"
          style={{
            background: isNight
              ? `rgba(8, 9, 12, ${Math.min(0.86, page.overlayOpacity / 100 + 0.16)})`
              : `rgba(24, 18, 12, ${page.overlayOpacity / 100})`,
          }}
        />
        <div className="aurelia-grain absolute inset-0 opacity-[0.04] mix-blend-overlay pointer-events-none" />
      </div>

      {/* Simulated SMS Notification Toast */}
      <AnimatePresence>
        {showSmsToast && step === 'otp' && (
          <motion.div
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="absolute top-4 left-4 right-4 z-50 mx-auto max-w-[380px]"
          >
            <div className="rounded-2xl px-3.5 py-2.5 bg-[#14151a]/92 border border-white/15 backdrop-blur-2xl shadow-2xl flex items-center gap-3 text-white">
              <div className="w-8 h-8 rounded-lg bg-white/12 flex items-center justify-center shrink-0">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold">Aurelia Wi-Fi</div>
                <div className="text-[11px] text-white/75">
                  Kodunuz:{' '}
                  <span className="font-mono font-semibold text-white tracking-widest">
                    {expectedOtp}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOtpDigits(expectedOtp.split(''));
                  setOtpError(null);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-[#FAF9F6] text-[#141311] text-[10.5px] font-semibold cursor-pointer"
              >
                Doldur
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Editable Glass Monolith */}
      <div
        className="relative z-10 w-full backdrop-blur-[28px] backdrop-saturate-150 transition-all duration-300 my-auto"
        style={cardStyle}
        onDragOver={(e) => {
          if (!isEdit) return;
          e.preventDefault();
          if (dropIndex === null) setDropIndex(blocks.length);
        }}
        onDragLeave={(e) => {
          if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) {
            setDropIndex(null);
          }
        }}
        onDrop={(e) => isEdit && handleDropAt(e, dropIndex ?? blocks.length)}
      >
        {/* Active Holiday Auto-Ribbon in Preview/Edit when calendar matches */}
        {page.calendarEnabled && activeHoliday && !blocks.some((b) => b.type === 'holiday-banner' && b.visible) && (
          <div className="mb-4 flex justify-center">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono border"
              style={{
                borderColor: `${activeHoliday.accentColor}50`,
                backgroundColor: `${activeHoliday.accentColor}1c`,
                color: isNight ? '#FAF9F6' : '#141311',
              }}
            >
              <Sparkles className="w-3 h-3" style={{ color: activeHoliday.accentColor }} />
              {activeHoliday.badgeText}
            </span>
          </div>
        )}

        {/* STEP 1: DYNAMIC ELEMENTOR BLOCK STACK */}
        {step === 'credentials' && (
          <div className="flex flex-col">
            {blocks.map((block, index) => {
              if (!block.visible && !isEdit) return null;
              const isSelected = isEdit && selectedBlockId === block.id;
              const def = WIDGET_CATALOG.find((w) => w.type === block.type);

              return (
                <div
                  key={block.id}
                  draggable={isEdit}
                  onDragStart={(e) => {
                    if (!isEdit) return;
                    e.stopPropagation();
                    e.dataTransfer.setData('text/cb-block-id', block.id);
                    e.dataTransfer.effectAllowed = 'move';
                    setDraggingBlockId(block.id);
                  }}
                  onDragEnd={() => {
                    setDraggingBlockId(null);
                    setDropIndex(null);
                    onEndDrag();
                  }}
                  onDragOver={(e) => handleBlockDragOver(e, index)}
                  onDrop={(e) =>
                    isEdit &&
                    handleDropAt(
                      e,
                      dropIndex !== null ? dropIndex : index
                    )
                  }
                  onClick={() => isEdit && onSelectBlock(block.id)}
                  className={`relative transition-all rounded-xl ${
                    isEdit
                      ? isSelected
                        ? 'ring-[1.5px] ring-[#C99A49] bg-[#C99A49]/[0.03]'
                        : 'hover:ring-1 hover:ring-dashed hover:ring-[#C99A49]/55'
                      : ''
                  } ${!block.visible && isEdit ? 'opacity-35' : ''} ${
                    draggingBlockId === block.id ? 'opacity-40' : ''
                  }`}
                  style={{
                    paddingTop: `${block.props.paddingY ?? 4}px`,
                    paddingBottom: `${block.props.paddingY ?? 4}px`,
                    paddingLeft: isEdit ? '6px' : undefined,
                    paddingRight: isEdit ? '6px' : undefined,
                    marginBottom: '6px',
                  }}
                >
                  {/* Drop Indicator Line ABOVE */}
                  {isEdit && dropIndex === index && (
                    <div className="absolute -top-1 left-0 right-0 h-[3px] rounded-full bg-[#C99A49] shadow-[0_0_12px_rgba(201,154,73,0.9)] z-30 pointer-events-none" />
                  )}

                  {/* Floating Elementor Block Action Bar */}
                  {isSelected && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute -top-7 left-0 z-30 inline-flex items-center gap-0.5 px-1.5 h-6 rounded-t-md rounded-br-md bg-[#C99A49] text-[#141311] text-[10px] font-semibold shadow-md"
                    >
                      <GripVertical className="w-3 h-3 cursor-grab" />
                      <span className="pr-1">{def?.label}</span>
                      <button
                        type="button"
                        onClick={() => onMoveBlock(block.id, -1)}
                        disabled={index === 0}
                        className="p-0.5 hover:bg-black/15 rounded disabled:opacity-30 cursor-pointer"
                        title="Yukarı taşı"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveBlock(block.id, 1)}
                        disabled={index === blocks.length - 1}
                        className="p-0.5 hover:bg-black/15 rounded disabled:opacity-30 cursor-pointer"
                        title="Aşağı taşı"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateBlock(block.id)}
                        className="p-0.5 hover:bg-black/15 rounded cursor-pointer"
                        title="Çoğalt"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBlock(block.id)}
                        className="p-0.5 hover:bg-black/15 rounded cursor-pointer"
                        title="Sil"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}

                  {renderBlockContent(block)}
                </div>
              );
            })}

            {/* Final Drop Zone BELOW last block */}
            {isEdit && (dropIndex === blocks.length || blocks.length === 0) && (
              <div className="h-[3px] rounded-full bg-[#C99A49] shadow-[0_0_12px_rgba(201,154,73,0.9)] my-1" />
            )}

            {isEdit && (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDropIndex(blocks.length);
                }}
                onDrop={(e) => handleDropAt(e, blocks.length)}
                className="mt-2 py-2.5 rounded-xl border border-dashed border-current/15 text-center text-[10.5px] opacity-45 hover:opacity-80 transition"
                style={{ color: isNight ? '#FAF9F6' : '#141311' }}
              >
                + Soldan yeni bileşen sürükleyip bırakın
              </div>
            )}
          </div>
        )}

        {/* STEP 2: SMS OTP */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div className="space-y-1.5">
              <p className={`text-[10.5px] font-mono uppercase tracking-[0.2em] ${textSubtle}`}>
                02 / 02 · SMS Doğrulama
              </p>
              <h1
                className={`text-[28px] font-medium tracking-tight leading-tight ${textPrimary}`}
                style={{ fontFamily: fonts.heading }}
              >
                Doğrulama Kodu
              </h1>
              <p className={`text-[13px] ${textMuted}`}>
                +90 532 ••• •• 42 numarasına gönderilen 6 haneli kodu girin.
              </p>
            </div>

            <motion.div
              key={shakeKey}
              animate={shakeKey > 0 ? { x: [0, -8, 8, -5, 5, 0] } : undefined}
              transition={{ duration: 0.34 }}
              className="grid grid-cols-6 gap-2"
            >
              {otpDigits.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    otpRefs.current[i] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '').slice(-1);
                    setOtpDigits((prev) => {
                      const next = [...prev];
                      next[i] = val;
                      return next;
                    });
                    if (val && i < 5) otpRefs.current[i + 1]?.focus();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Backspace' && !otpDigits[i] && i > 0) {
                      otpRefs.current[i - 1]?.focus();
                    }
                  }}
                  onPaste={(e) => {
                    e.preventDefault();
                    const p = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
                    const next = ['', '', '', '', '', ''];
                    for (let idx = 0; idx < p.length; idx++) next[idx] = p[idx];
                    setOtpDigits(next);
                  }}
                  className={`h-[54px] text-center font-mono text-[20px] font-semibold rounded-2xl border outline-none transition ${inputClasses}`}
                />
              ))}
            </motion.div>

            <div className={`flex items-center justify-between text-[11.5px] font-mono ${textMuted}`}>
              <span>
                {String(Math.floor(countdown / 60)).padStart(2, '0')}:
                {String(countdown % 60).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => {
                  setExpectedOtp(String(Math.floor(100000 + Math.random() * 900000)));
                  setCountdown(OTP_DURATION);
                  setShowSmsToast(true);
                }}
                className="underline underline-offset-4 cursor-pointer"
              >
                Tekrar gönder
              </button>
            </div>

            {otpError && (
              <div className="rounded-xl px-3 py-2 text-[11.5px] bg-rose-500/12 border border-rose-400/30 text-rose-500">
                {otpError}
              </div>
            )}

            <button
              type="submit"
              className="aurelia-cta w-full h-[52px] rounded-2xl text-[13.5px] font-semibold cursor-pointer shadow-lg"
              style={{
                backgroundColor: effectiveAccent,
                color: getContrastText(effectiveAccent),
              }}
            >
              Doğrula ve Bağlan
            </button>

            <button
              type="button"
              onClick={() => onStepChange('credentials')}
              className={`w-full py-1 text-[11.5px] inline-flex items-center justify-center gap-1.5 cursor-pointer ${textMuted}`}
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Giriş ekranına dön
            </button>
          </form>
        )}

        {/* STEP 3: CONNECTED */}
        {step === 'connected' && (
          <div className="space-y-5 text-center">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center">
              <svg viewBox="0 0 28 28" fill="none" className="w-7 h-7 text-emerald-500">
                <motion.path
                  d="M6.5 14.5L11.5 19.5L21.5 8.5"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5 }}
                />
              </svg>
            </div>
            <div>
              <h1
                className={`text-[28px] font-medium ${textPrimary}`}
                style={{ fontFamily: fonts.heading }}
              >
                Bağlantı Kuruldu
              </h1>
              <p className={`text-[13px] mt-1.5 ${textMuted}`}>
                Güvenli misafir ağı erişiminiz aktif.
              </p>
            </div>
            <div className={`border-y py-3.5 grid grid-cols-3 text-center ${hairline}`}>
              <div>
                <div className={`text-[9.5px] uppercase ${textSubtle}`}>Hız</div>
                <div className={`text-[13px] font-mono font-semibold ${textPrimary}`}>150 Mbps</div>
              </div>
              <div className={`border-x ${hairline}`}>
                <div className={`text-[9.5px] uppercase ${textSubtle}`}>Süre</div>
                <div className={`text-[13px] font-mono font-semibold ${textPrimary}`}>4 Saat</div>
              </div>
              <div>
                <div className={`text-[9.5px] uppercase ${textSubtle}`}>Kayıt</div>
                <div className="text-[13px] font-mono font-semibold text-emerald-500">5651</div>
              </div>
            </div>
            <a
              href="https://www.apple.com"
              target="_blank"
              rel="noreferrer"
              className="aurelia-cta w-full h-[50px] rounded-2xl text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 shadow-lg"
              style={{
                backgroundColor: effectiveAccent,
                color: getContrastText(effectiveAccent),
              }}
            >
              İnternete Devam Et <ExternalLink className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={() => {
                setUsername('');
                setPassword('');
                setKvkkAccepted(false);
                onStepChange('credentials');
              }}
              className={`w-full py-1 text-[11.5px] inline-flex items-center justify-center gap-1.5 cursor-pointer ${textMuted}`}
            >
              <RotateCcw className="w-3.5 h-3.5" /> Baştan test et
            </button>
          </div>
        )}

        {/* KVKK In-Card Modal */}
        <AnimatePresence>
          {kvkkModalBlock && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 rounded-[inherit] bg-black/45 backdrop-blur-md flex items-center justify-center p-4"
            >
              <div
                className={`w-full max-h-[88%] rounded-2xl border overflow-hidden flex flex-col ${
                  isNight
                    ? 'bg-[#14151a] border-white/15 text-[#FAF9F6]'
                    : 'bg-[#FAF8F4] border-[#141311]/12 text-[#141311]'
                }`}
              >
                <div className={`px-4 py-3 border-b flex items-center justify-between ${hairline}`}>
                  <span className="text-[12.5px] font-semibold flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    {kvkkModalBlock.props.kvkkTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => setKvkkModalBlock(null)}
                    className="p-1 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className={`p-4 text-[11.5px] leading-relaxed whitespace-pre-line overflow-y-auto ${textMuted}`}>
                  {kvkkModalBlock.props.kvkkBody}
                </div>
                <div className={`p-3 border-t flex gap-2 ${hairline}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setKvkkAccepted(true);
                      setFormError(null);
                      setKvkkModalBlock(null);
                    }}
                    className="flex-1 h-9 rounded-xl text-[12px] font-semibold cursor-pointer"
                    style={{
                      backgroundColor: effectiveAccent,
                      color: getContrastText(effectiveAccent),
                    }}
                  >
                    Kabul Ediyorum
                  </button>
                  <button
                    type="button"
                    onClick={() => setKvkkModalBlock(null)}
                    className={`px-3.5 h-9 rounded-xl border text-[11.5px] cursor-pointer ${hairline}`}
                  >
                    Kapat
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
