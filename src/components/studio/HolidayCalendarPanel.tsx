import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Eye,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { BACKGROUND_ASSETS } from '../../data/presets';
import type {
  AmbianceEffect,
  HolidayCategory,
  HolidayRule,
} from '../../types/portal';
import {
  findRuleOverlaps,
  formatDateRange,
  formatTurkishDate,
} from '../../utils/holidays';
import { CustomCheckbox, StudioSwitch } from '../ui/Controls';

interface HolidayCalendarPanelProps {
  enabled: boolean;
  onToggleEnabled: (enabled: boolean) => void;
  rules: HolidayRule[];
  simulatedDate: string;
  onPreviewDate: (date: string) => void;
  onUpdateRule: (ruleId: string, patch: Partial<HolidayRule>) => void;
  onAddRule: (rule: HolidayRule) => void;
  onDeleteRule: (ruleId: string) => void;
}

const CATEGORY_META: Record<
  HolidayCategory,
  { label: string; dotColor: string; badgeClass: string }
> = {
  national: {
    label: 'Resmî',
    dotColor: '#DC2626',
    badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/25',
  },
  religious: {
    label: 'Dinî',
    dotColor: '#C8A15A',
    badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/25',
  },
  memorial: {
    label: 'Anma',
    dotColor: '#A1A1AA',
    badgeClass: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/25',
  },
  campaign: {
    label: 'Kampanya',
    dotColor: '#10B981',
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
  },
};

const MONTHS_FULL = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

const WEEKDAYS_TR = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function HolidayCalendarPanel({
  enabled,
  onToggleEnabled,
  rules,
  simulatedDate,
  onPreviewDate,
  onUpdateRule,
  onAddRule,
  onDeleteRule,
}: HolidayCalendarPanelProps) {
  const initialYear = simulatedDate.startsWith('2027') ? 2027 : 2026;
  const initialMonth = Math.max(0, Math.min(11, Number(simulatedDate.slice(5, 7)) - 1 || 9));

  const [selectedYear, setSelectedYear] = useState<2026 | 2027>(initialYear);
  const [selectedMonth, setSelectedMonth] = useState<number>(initialMonth);
  const [selectedRuleId, setSelectedRuleId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Add custom rule draft
  const [draftName, setDraftName] = useState('');
  const [draftStart, setDraftStart] = useState(`${selectedYear}-02-14`);
  const [draftEnd, setDraftEnd] = useState(`${selectedYear}-02-14`);
  const [draftAccent, setDraftAccent] = useState('#10B981');
  const [draftGreeting, setDraftGreeting] = useState('');

  const yearRules = useMemo(() => {
    const start = `${selectedYear}-01-01`;
    const end = `${selectedYear}-12-31`;
    return rules
      .filter((r) => r.endDate >= start && r.startDate <= end)
      .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.priority - b.priority);
  }, [rules, selectedYear]);

  const overlaps = useMemo(
    () => findRuleOverlaps(rules, selectedYear),
    [rules, selectedYear]
  );

  // Build calendar cells for selectedMonth/selectedYear (Monday-first)
  const calendarCells = useMemo(() => {
    const firstDay = new Date(Date.UTC(selectedYear, selectedMonth, 1));
    const daysInMonth = new Date(Date.UTC(selectedYear, selectedMonth + 1, 0)).getUTCDate();
    // Convert Sunday=0..Saturday=6 to Monday=0..Sunday=6
    const startOffset = (firstDay.getUTCDay() + 6) % 7;

    const cells: Array<{
      dateStr: string | null;
      day: number | null;
      matchingRules: HolidayRule[];
    }> = [];

    for (let i = 0; i < startOffset; i++) {
      cells.push({ dateStr: null, day: null, matchingRules: [] });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${selectedYear}-${pad2(selectedMonth + 1)}-${pad2(d)}`;
      const matchingRules = rules
        .filter((r) => dateStr >= r.startDate && dateStr <= r.endDate)
        .sort((a, b) => a.priority - b.priority);
      cells.push({ dateStr, day: d, matchingRules });
    }
    return cells;
  }, [selectedYear, selectedMonth, rules]);

  const activeRuleEditor = useMemo(
    () => rules.find((r) => r.id === selectedRuleId) ?? null,
    [rules, selectedRuleId]
  );

  const handleShiftMonth = (dir: -1 | 1) => {
    const next = selectedMonth + dir;
    if (next < 0) {
      if (selectedYear === 2027) {
        setSelectedYear(2026);
        setSelectedMonth(11);
      }
    } else if (next > 11) {
      if (selectedYear === 2026) {
        setSelectedYear(2027);
        setSelectedMonth(0);
      }
    } else {
      setSelectedMonth(next);
    }
  };

  const handleJumpToRule = (rule: HolidayRule) => {
    const y = Number(rule.startDate.slice(0, 4));
    const m = Number(rule.startDate.slice(5, 7)) - 1;
    if (y === 2026 || y === 2027) setSelectedYear(y);
    if (m >= 0 && m <= 11) setSelectedMonth(m);
    onPreviewDate(rule.startDate);
    setSelectedRuleId(rule.id);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftName.trim() || !draftStart || !draftEnd) return;
    const safeEnd = draftEnd >= draftStart ? draftEnd : draftStart;
    const newRule: HolidayRule = {
      id: `custom-${Date.now()}`,
      name: draftName.trim(),
      shortName: draftName.trim().slice(0, 12),
      category: 'campaign',
      startDate: draftStart,
      endDate: safeEnd,
      enabled: true,
      priority: 4,
      backgroundUrl: '/backgrounds/bg-sdwan-obsidian.jpg',
      accentColor: draftAccent,
      badgeText: draftName.trim(),
      greetingTitle: draftGreeting.trim() || draftName.trim(),
      greetingSubtitle: 'Özel kampanya dönemine özel karşılama ekranı aktif.',
      monochromeMode: false,
      ambiance: 'subtle-glow',
      overlayOpacity: 44,
      isCustom: true,
    };
    onAddRule(newRule);
    handleJumpToRule(newRule);
    setDraftName('');
    setDraftGreeting('');
    setShowAddForm(false);
  };

  return (
    <div className="h-full flex flex-col min-h-0 bg-[var(--np-surface)]">
      {/* Workspace Header */}
      <div className="shrink-0 px-5 py-3.5 border-b border-[var(--np-border)] flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-[15px] font-semibold tracking-tight text-[var(--np-text)]">
            Özel Gün Takvimi · Türkiye {selectedYear}
          </h1>
          <p className="text-[11.5px] text-[var(--np-text-muted)] mt-0.5">
            Bir güne tıklayın; sağdaki canlı telefon ekranı o tarihin temasına geçsin.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-[11.5px] text-[var(--np-text-muted)]">
            <span>Otomasyon</span>
            <StudioSwitch
              size="sm"
              checked={enabled}
              onChange={onToggleEnabled}
              ariaLabel="Otomatik takvim motoru"
            />
          </div>

          <span className="h-4 w-px bg-[var(--np-border)]" />

          <div className="inline-flex rounded-md border border-[var(--np-border)] p-0.5 bg-[var(--np-surface-elevated)]">
            {([2026, 2027] as const).map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => setSelectedYear(y)}
                className={`px-2.5 py-1 rounded text-[11px] font-mono font-semibold transition cursor-pointer ${
                  selectedYear === y
                    ? 'bg-[var(--np-primary-bg)] text-[var(--np-primary-fg)]'
                    : 'text-[var(--np-text-muted)] hover:text-[var(--np-text)]'
                }`}
              >
                {y}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="h-7 px-2.5 rounded-md bg-[var(--np-primary-bg)] hover:bg-[var(--np-primary-hover)] text-[var(--np-primary-fg)] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Özel Gün Ekle
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-5">
        {/* Conflict Warning Banner */}
        {overlaps.length > 0 && (
          <div className="px-3.5 py-2.5 rounded-lg border border-amber-500/30 bg-amber-500/[0.06] flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-[11.5px] text-[var(--np-text)]">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
              {overlaps.map((o, i) => {
                const winner = o.ruleA.priority <= o.ruleB.priority ? o.ruleA : o.ruleB;
                return (
                  <span key={i}>
                    <span className="font-mono text-amber-500">
                      {formatDateRange(o.overlapStart, o.overlapEnd)}
                    </span>
                    : <strong>{o.ruleA.shortName}</strong> &{' '}
                    <strong>{o.ruleB.shortName}</strong> çakışıyor — aktif öncelik{' '}
                    <strong>{winner.shortName}</strong>.
                  </span>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => handleJumpToRule(overlaps[0].ruleA.priority <= overlaps[0].ruleB.priority ? overlaps[0].ruleA : overlaps[0].ruleB)}
              className="text-[11px] font-medium text-amber-500 underline underline-offset-4 hover:opacity-80 cursor-pointer"
            >
              Çakışmayı Önizle
            </button>
          </div>
        )}

        {/* Custom Rule Creation Form */}
        {showAddForm && (
          <form
            onSubmit={handleAddSubmit}
            className="p-4 rounded-xl border border-[var(--np-border-strong)] bg-[var(--np-surface-elevated)] space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-[var(--np-text)] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Yeni Kampanya / Özel Gün
              </span>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="text-[11px] text-[var(--np-text-muted)] hover:text-[var(--np-text)] cursor-pointer"
              >
                Vazgeç
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px_140px_42px] gap-2">
              <input
                type="text"
                required
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Örn: Sevgililer Günü, Yaz Sezonu..."
                className="h-8 px-2.5 rounded-md border border-[var(--np-border)] bg-[var(--np-surface)] text-[11.5px] text-[var(--np-text)] outline-none"
              />
              <input
                type="date"
                required
                value={draftStart}
                onChange={(e) => setDraftStart(e.target.value)}
                className="h-8 px-2 rounded-md border border-[var(--np-border)] bg-[var(--np-surface)] text-[11px] text-[var(--np-text)] outline-none"
              />
              <input
                type="date"
                required
                value={draftEnd}
                onChange={(e) => setDraftEnd(e.target.value)}
                className="h-8 px-2 rounded-md border border-[var(--np-border)] bg-[var(--np-surface)] text-[11px] text-[var(--np-text)] outline-none"
              />
              <input
                type="color"
                value={draftAccent}
                onChange={(e) => setDraftAccent(e.target.value)}
                className="w-full h-8 rounded-md border border-[var(--np-border)] bg-transparent cursor-pointer"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={draftGreeting}
                onChange={(e) => setDraftGreeting(e.target.value)}
                placeholder="Portal karşılama başlığı (isteğe bağlı)"
                className="flex-1 h-8 px-2.5 rounded-md border border-[var(--np-border)] bg-[var(--np-surface)] text-[11.5px] text-[var(--np-text)] outline-none"
              />
              <button
                type="submit"
                className="h-8 px-4 rounded-md bg-[var(--np-primary-bg)] text-[var(--np-primary-fg)] text-[11.5px] font-semibold cursor-pointer"
              >
                Kaydet & Önizle
              </button>
            </div>
          </form>
        )}

        {/* Interactive Monthly Grid */}
        <div className="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-elevated)] overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[var(--np-border)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleShiftMonth(-1)}
                className="h-7 w-7 rounded-md border border-[var(--np-border)] hover:bg-[var(--np-surface-hover)] flex items-center justify-center text-[var(--np-text-muted)] cursor-pointer"
                aria-label="Önceki ay"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-[13px] font-semibold text-[var(--np-text)] min-w-[116px] text-center">
                {MONTHS_FULL[selectedMonth]} {selectedYear}
              </span>
              <button
                type="button"
                onClick={() => handleShiftMonth(1)}
                className="h-7 w-7 rounded-md border border-[var(--np-border)] hover:bg-[var(--np-surface-hover)] flex items-center justify-center text-[var(--np-text-muted)] cursor-pointer"
                aria-label="Sonraki ay"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-3 text-[10px] text-[var(--np-text-subtle)]">
              {(Object.keys(CATEGORY_META) as HolidayCategory[]).map((cat) => (
                <span key={cat} className="inline-flex items-center gap-1">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: CATEGORY_META[cat].dotColor }}
                  />
                  {CATEGORY_META[cat].label}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-[var(--np-border)]">
            {WEEKDAYS_TR.map((day) => (
              <div
                key={day}
                className="py-2 text-center text-[10px] font-mono uppercase tracking-wider text-[var(--np-text-subtle)]"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {calendarCells.map((cell, idx) => {
              if (!cell.dateStr || !cell.day) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="h-[68px] border-r border-b border-[var(--np-border)] bg-[var(--np-canvas)]/40"
                  />
                );
              }
              const isSelected = cell.dateStr === simulatedDate;
              const primary = cell.matchingRules.find((r) => r.enabled) ?? null;
              const hasConflict =
                cell.matchingRules.filter((r) => r.enabled).length > 1;

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => {
                    onPreviewDate(cell.dateStr!);
                    if (primary) setSelectedRuleId(primary.id);
                  }}
                  className={`h-[68px] p-1.5 border-r border-b border-[var(--np-border)] text-left flex flex-col justify-between transition cursor-pointer relative ${
                    isSelected
                      ? 'bg-[var(--np-soft-active)] ring-1 ring-inset ring-[var(--np-primary-bg)]'
                      : 'hover:bg-[var(--np-surface-hover)]'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-[11px] font-mono tabular-nums ${
                        isSelected
                          ? 'text-[var(--np-text)] font-bold'
                          : 'text-[var(--np-text-muted)]'
                      }`}
                    >
                      {cell.day}
                    </span>
                    {hasConflict && (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-amber-500"
                        title="Çakışan özel gün"
                      />
                    )}
                  </div>
                  {primary && (
                    <div
                      className="px-1.5 py-0.5 rounded text-[9.5px] font-medium truncate w-full border"
                      style={{
                        borderColor: `${primary.accentColor}40`,
                        backgroundColor: `${primary.accentColor}16`,
                        color: 'var(--np-text)',
                      }}
                    >
                      {primary.shortName}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Lower Split: Annual Rules Table + Selected Rule Editor */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-4">
          {/* Rules Table */}
          <div className="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-elevated)] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[var(--np-border)] flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--np-text-subtle)]">
                {selectedYear} Özel Gün Kuralları ({yearRules.length})
              </span>
              <span className="text-[10.5px] font-mono text-[var(--np-text-subtle)]">
                Seçili: {formatTurkishDate(simulatedDate)}
              </span>
            </div>
            <div className="divide-y divide-[var(--np-border)]">
              {yearRules.map((rule) => {
                const meta = CATEGORY_META[rule.category];
                const isSelected = rule.id === selectedRuleId;
                const isDateActive =
                  simulatedDate >= rule.startDate && simulatedDate <= rule.endDate;

                return (
                  <div
                    key={rule.id}
                    className={`px-3.5 py-2.5 flex items-center gap-3 transition ${
                      isSelected
                        ? 'bg-[var(--np-soft-active)]'
                        : 'hover:bg-[var(--np-surface-hover)]'
                    } ${!rule.enabled ? 'opacity-50' : ''}`}
                  >
                    <CustomCheckbox
                      checked={rule.enabled}
                      onChange={(checked) =>
                        onUpdateRule(rule.id, { enabled: checked })
                      }
                      ariaLabel={`${rule.name} aktif`}
                      size="sm"
                    />

                    <button
                      type="button"
                      onClick={() => handleJumpToRule(rule)}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: rule.accentColor }}
                        />
                        <span className="text-[12px] font-medium text-[var(--np-text)] truncate">
                          {rule.name}
                        </span>
                        {isDateActive && (
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-500 shrink-0">
                            ÖNİZLEMEDE
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 text-[10px] font-mono text-[var(--np-text-subtle)]">
                        <span className="tabular-nums">
                          {formatDateRange(rule.startDate, rule.endDate)}
                        </span>
                        <span
                          className={`px-1.5 py-[1px] rounded border font-sans text-[9.5px] ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                        {rule.monochromeMode && <span>· Monokrom</span>}
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-[10px] font-mono text-[var(--np-text-subtle)] w-6 text-center tabular-nums">
                        #{rule.priority}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateRule(rule.id, {
                            priority: Math.max(1, rule.priority - 1),
                          })
                        }
                        title="Önceliği artır"
                        className="h-6 w-6 rounded border border-[var(--np-border)] hover:bg-[var(--np-surface)] flex items-center justify-center text-[var(--np-text-muted)] cursor-pointer"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateRule(rule.id, { priority: rule.priority + 1 })
                        }
                        title="Önceliği düşür"
                        className="h-6 w-6 rounded border border-[var(--np-border)] hover:bg-[var(--np-surface)] flex items-center justify-center text-[var(--np-text-muted)] cursor-pointer"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleJumpToRule(rule)}
                        title="Bu günü önizle"
                        className="h-6 px-2 rounded border border-[var(--np-border)] hover:border-[var(--np-text-subtle)] flex items-center gap-1 text-[10px] text-[var(--np-text)] cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Rule Detail Editor */}
          <div className="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-elevated)] p-4 h-fit space-y-3">
            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--np-text-subtle)]">
              Seçili Gün Özelleştirme
            </div>

            {activeRuleEditor ? (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[12.5px] font-semibold text-[var(--np-text)] leading-snug">
                      {activeRuleEditor.name}
                    </div>
                    <div className="text-[10px] font-mono text-[var(--np-text-subtle)] mt-0.5">
                      {formatDateRange(
                        activeRuleEditor.startDate,
                        activeRuleEditor.endDate
                      )}
                    </div>
                  </div>
                  {activeRuleEditor.isCustom && (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteRule(activeRuleEditor.id);
                        setSelectedRuleId(null);
                      }}
                      className="p-1.5 rounded text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                      title="Kuralı sil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <label className="block space-y-1">
                  <span className="text-[10.5px] text-[var(--np-text-muted)]">Rozet Metni</span>
                  <input
                    type="text"
                    value={activeRuleEditor.badgeText}
                    onChange={(e) =>
                      onUpdateRule(activeRuleEditor.id, { badgeText: e.target.value })
                    }
                    className="w-full h-8 px-2.5 rounded-md border border-[var(--np-border)] bg-[var(--np-surface)] text-[11.5px] text-[var(--np-text)] outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[10.5px] text-[var(--np-text-muted)]">
                    Kutlama / Anma Başlığı
                  </span>
                  <input
                    type="text"
                    value={activeRuleEditor.greetingTitle}
                    onChange={(e) =>
                      onUpdateRule(activeRuleEditor.id, { greetingTitle: e.target.value })
                    }
                    className="w-full h-8 px-2.5 rounded-md border border-[var(--np-border)] bg-[var(--np-surface)] text-[11.5px] text-[var(--np-text)] outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[10.5px] text-[var(--np-text-muted)]">Alt Mesaj</span>
                  <textarea
                    rows={2}
                    value={activeRuleEditor.greetingSubtitle}
                    onChange={(e) =>
                      onUpdateRule(activeRuleEditor.id, {
                        greetingSubtitle: e.target.value,
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded-md border border-[var(--np-border)] bg-[var(--np-surface)] text-[11px] text-[var(--np-text)] outline-none resize-none"
                  />
                </label>

                <div className="grid grid-cols-[1fr_38px] gap-2">
                  <select
                    value={activeRuleEditor.backgroundUrl ?? ''}
                    onChange={(e) =>
                      onUpdateRule(activeRuleEditor.id, {
                        backgroundUrl: e.target.value || null,
                      })
                    }
                    className="h-8 px-2 rounded-md border border-[var(--np-border)] bg-[var(--np-surface)] text-[11px] text-[var(--np-text)] outline-none"
                  >
                    {BACKGROUND_ASSETS.filter((b) => b.url).map((b) => (
                      <option key={b.id} value={b.url ?? ''}>
                        {b.label}
                      </option>
                    ))}
                    <option value="">Varsayılan Görsel</option>
                  </select>
                  <input
                    type="color"
                    value={activeRuleEditor.accentColor}
                    onChange={(e) =>
                      onUpdateRule(activeRuleEditor.id, { accentColor: e.target.value })
                    }
                    className="w-full h-8 rounded-md border border-[var(--np-border)] bg-transparent cursor-pointer"
                  />
                </div>

                <select
                  value={activeRuleEditor.ambiance}
                  onChange={(e) =>
                    onUpdateRule(activeRuleEditor.id, {
                      ambiance: e.target.value as AmbianceEffect,
                    })
                  }
                  className="w-full h-8 px-2 rounded-md border border-[var(--np-border)] bg-[var(--np-surface)] text-[11px] text-[var(--np-text)] outline-none"
                >
                  <option value="none">Ambiyans: Kapalı</option>
                  <option value="subtle-glow">Ambiyans: Hafif Işık</option>
                  <option value="soft-particles">Ambiyans: İnce Partikül</option>
                </select>

                <div className="flex items-center justify-between text-[11.5px] text-[var(--np-text)] pt-1">
                  <span>Monokrom Anma Modu</span>
                  <StudioSwitch
                    size="sm"
                    checked={activeRuleEditor.monochromeMode}
                    onChange={(v) =>
                      onUpdateRule(activeRuleEditor.id, { monochromeMode: v })
                    }
                    ariaLabel="Monokrom anma modu"
                  />
                </div>
              </div>
            ) : (
              <p className="text-[11.5px] text-[var(--np-text-muted)] leading-relaxed">
                Arka plan, başlık, vurgu rengi veya monokrom modunu düzenlemek için
                soldaki takvimden veya listeden bir özel gün seçin.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
