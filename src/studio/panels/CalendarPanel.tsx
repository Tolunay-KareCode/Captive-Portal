import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { StudioSwitch } from '../../components/ui/Controls';
import { DateInput, toIso } from '../../components/ui/DateTime';
import { BACKGROUND_ASSETS } from '../../data/themes';
import type { AmbianceEffect, HolidayCategory, HolidayRule } from '../../types/portal';
import { findRuleOverlaps, formatDateRange, resolveHolidayForDate } from '../../utils/holidays';
import { useStudio } from '../StudioContext';
import { Card, Dialog, Empty, Field, Group, Note, SelectField, Sides, SwitchItem, TextField } from '../ui';

const CATEGORIES: Record<HolidayCategory, { label: string; color: string }> = {
  national: { label: 'Resmî', color: '#DC2626' }, religious: { label: 'Dinî', color: '#C8A15A' }, memorial: { label: 'Anma', color: '#8A8F98' }, campaign: { label: 'Size özel', color: '#10B981' },
};
const AMBIANCES: Array<{ value: AmbianceEffect; label: string }> = [{ value: 'none', label: 'Yok' }, { value: 'subtle-glow', label: 'Hafif ışık' }, { value: 'soft-particles', label: 'Uçuşan ışıklar' }];
const WEEKDAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

function AddDialog({ initialDate, onAdd, onClose }: { initialDate: string; onAdd: (rule: HolidayRule) => void; onClose: () => void }) {
  const [name, setName] = useState('');
  const [start, setStart] = useState(initialDate);
  const [end, setEnd] = useState(initialDate);
  const [color, setColor] = useState('#10B981');
  const add = () => {
    onAdd({
      id: `custom-${Date.now()}`, name: name.trim(), shortName: name.trim().slice(0, 12), category: 'campaign', startDate: start, endDate: end < start ? start : end, enabled: true, priority: 4,
      backgroundUrl: null, accentColor: color, badgeText: name.trim(), greetingTitle: name.trim(), greetingSubtitle: '', monochromeMode: false, ambiance: 'subtle-glow', overlayOpacity: 44, isCustom: true,
    });
    onClose();
  };
  return (
    <Dialog title="Özel gün ekle" hint="Yıl dönümü, sezon açılışı, sevgililer günü" width={480} onClose={onClose}
      footer={<><button type="button" className="ks-btn ks-btn--ghost" onClick={onClose}>Vazgeç</button><button type="button" className="ks-btn" disabled={!name.trim()} onClick={add}><Plus size={15} /> Ekle</button></>}
    >
      <TextField label="Adı" value={name} placeholder="Sevgililer Günü" onChange={setName} />
      <div className="ks-two">
        <Group label="Başlangıç"><DateInput label="Başlangıç" value={start} onChange={(iso) => { setStart(iso); if (end < iso) setEnd(iso); }} /></Group>
        <Group label="Bitiş"><DateInput label="Bitiş" value={end} min={start} onChange={setEnd} /></Group>
      </div>
      <Field label="Ana renk"><input type="color" className="ks-color" value={color} onChange={(e) => setColor(e.target.value)} /></Field>
    </Dialog>
  );
}

function MonthCard({ onPick, onAdd }: { onPick: (iso: string, rule: HolidayRule | null) => void; onAdd: () => void }) {
  const { config, update, simulatedDate } = useStudio();
  const [month, setMonth] = useState(simulatedDate.slice(0, 7));
  const [y, m] = month.split('-').map(Number);
  const go = (step: number) => setMonth(toIso(y, m - 1 + step, 1).slice(0, 7));
  const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const count = Math.ceil((offset + new Date(Date.UTC(y, m, 0)).getUTCDate()) / 7) * 7;
  const title = new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 1)));
  return (
    <Card title="Özel gün takvimi" hint="Güne basın, önizleme o tarihe geçsin" aside={<button type="button" className="ks-btn ks-btn--small" onClick={onAdd}><Plus size={15} /> Ekle</button>}>
      <div className="ks-month-head">
        <button type="button" className="ks-ib ks-ib--line" aria-label="Önceki ay" onClick={() => go(-1)}><ChevronLeft size={16} /></button>
        <strong>{title}</strong>
        <button type="button" className="ks-ib ks-ib--line" aria-label="Sonraki ay" onClick={() => go(1)}><ChevronRight size={16} /></button>
      </div>
      <div className="ks-month">
        {WEEKDAYS.map((d) => <span key={d}>{d}</span>)}
        {Array.from({ length: count }, (_, i) => {
          const iso = toIso(y, m - 1, i - offset + 1);
          const { active, matches } = resolveHolidayForDate(iso, config.holidayRules);
          return (
            <button key={iso} type="button" data-outside={iso.slice(0, 7) !== month || undefined} aria-pressed={iso === simulatedDate} title={matches.map((r) => r.name).join(', ') || undefined} onClick={() => onPick(iso, active)}>
              {Number(iso.slice(8))}{active && <em style={{ ['--c' as string]: active.accentColor }}>{active.shortName}</em>}
            </button>
          );
        })}
      </div>
      <SwitchItem label="Özel gün temaları açık" hint="Kapalıysa sayfa her gün aynı görünür" checked={config.calendarAutomationEnabled} onChange={(calendarAutomationEnabled) => update({ calendarAutomationEnabled })} />
    </Card>
  );
}

function RuleCard({ rule, onChange, onDelete }: { rule: HolidayRule; onChange: (patch: Partial<HolidayRule>) => void; onDelete: () => void }) {
  return (
    <Card title={rule.name} hint={formatDateRange(rule.startDate, rule.endDate)} aside={rule.isCustom && <button type="button" className="ks-ib ks-ib--danger" aria-label={`${rule.name} gününü sil`} title="Sil" onClick={onDelete}><Trash2 size={15} /></button>}>
      <div className="ks-two">
        <Group label="Başlangıç"><DateInput label="Başlangıç" value={rule.startDate} onChange={(startDate) => onChange({ startDate, endDate: rule.endDate < startDate ? startDate : rule.endDate })} /></Group>
        <Group label="Bitiş"><DateInput label="Bitiş" value={rule.endDate} min={rule.startDate} onChange={(endDate) => onChange({ endDate })} /></Group>
      </div>
      <TextField label="Başlık" value={rule.greetingTitle} onChange={(greetingTitle) => onChange({ greetingTitle })} />
      <TextField label="Alt mesaj" value={rule.greetingSubtitle} onChange={(greetingSubtitle) => onChange({ greetingSubtitle })} />
      <TextField label="Etiket" value={rule.badgeText} onChange={(badgeText) => onChange({ badgeText })} />
      <Group label="Arka plan">
        <div className="ks-tiles" role="radiogroup" aria-label="Özel gün arka planı" style={{ ['--ks-tile' as string]: '86px' }}>
          <button type="button" role="radio" aria-checked={!rule.backgroundUrl} className="ks-swatch" onClick={() => onChange({ backgroundUrl: null })}><span className="ks-swatch-own">Aynı</span>Kendi arka planım</button>
          {BACKGROUND_ASSETS.map((b) => <button key={b.id} type="button" role="radio" aria-checked={rule.backgroundUrl === b.url} className="ks-swatch" onClick={() => onChange({ backgroundUrl: b.url })}><span style={{ backgroundImage: `url("${b.url}")` }} />{b.label}</button>)}
        </div>
      </Group>
      <div className="ks-two">
        <Field label="Ana renk"><input type="color" className="ks-color" value={rule.accentColor} onChange={(e) => onChange({ accentColor: e.target.value })} /></Field>
        <SelectField label="Işık efekti" value={rule.ambiance} choices={AMBIANCES} onChange={(ambiance) => onChange({ ambiance })} />
      </div>
      <SwitchItem label="Siyah beyaz" hint="Anma günleri için; kutlama ve seçili kampanyalar da kapanır" checked={rule.monochromeMode} onChange={(monochromeMode) => onChange({ monochromeMode })} />
    </Card>
  );
}

export function CalendarPanel() {
  const { config, update, updateWithUndo, simulatedDate, setSimulatedDate } = useStudio();
  const rules = config.holidayRules;
  const [selectedId, setSelectedId] = useState<string | null>(resolveHolidayForDate(simulatedDate, rules).active?.id ?? null);
  const [adding, setAdding] = useState(false);
  const year = Number(simulatedDate.slice(0, 4));
  const listed = rules.filter((r) => r.startDate.slice(0, 4) <= String(year) && r.endDate.slice(0, 4) >= String(year)).sort((a, b) => a.startDate.localeCompare(b.startDate));
  const overlaps = findRuleOverlaps(rules, year);
  const selected = rules.find((r) => r.id === selectedId);
  const change = (id: string, patch: Partial<HolidayRule>) => update({ holidayRules: rules.map((r) => (r.id === id ? { ...r, ...patch } : r)) });
  const open = (rule: HolidayRule) => {
    setSelectedId(rule.id);
    setSimulatedDate(rule.startDate);
  };
  return (
    <Sides
      left={<>
        {/* Başka aya geçilince takvim de o ayı açar */}
        <MonthCard key={simulatedDate.slice(0, 7)} onAdd={() => setAdding(true)} onPick={(iso, rule) => { setSimulatedDate(iso); if (rule) setSelectedId(rule.id); }} />
        {selected
          ? <RuleCard key={selected.id} rule={selected} onChange={(patch) => change(selected.id, patch)} onDelete={() => updateWithUndo({ holidayRules: rules.filter((r) => r.id !== selected.id) }, `${selected.name} silindi`)} />
          : <Empty>Takvimden veya listeden bir özel gün seçin; başlığını, rengini ve arka planını burada değiştirin.</Empty>}
      </>}
      right={<>
        <Card title={`${year} özel günleri`} hint={`${listed.filter((r) => r.enabled).length} gün açık`} list>
          {listed.map((rule) => (
            <div key={rule.id} className="ks-item" data-active={rule.id === selectedId || undefined}>
              <span className="ks-day" style={{ ['--c' as string]: rule.accentColor }}><b>{Number(rule.startDate.slice(8))}</b>{new Intl.DateTimeFormat('tr-TR', { month: 'short', timeZone: 'UTC' }).format(new Date(`${rule.startDate}T00:00:00Z`))}</span>
              <button type="button" className="ks-item-text ks-item-open" onClick={() => open(rule)}><strong>{rule.name}</strong><small>{CATEGORIES[rule.category].label}, {formatDateRange(rule.startDate, rule.endDate)}</small></button>
              <StudioSwitch checked={rule.enabled} onChange={(enabled) => change(rule.id, { enabled })} ariaLabel={`${rule.name} açık`} />
            </div>
          ))}
          {!listed.length && <div className="ks-item"><span className="ks-item-text"><small>{year} yılında özel gün yok.</small></span></div>}
        </Card>
        {overlaps.map(({ ruleA, ruleB, overlapStart, overlapEnd }) => {
          const [first, second] = ruleA.priority <= ruleB.priority ? [ruleA, ruleB] : [ruleB, ruleA];
          return (
            <Card key={`${ruleA.id}-${ruleB.id}`} title="Aynı güne denk geliyor" hint={formatDateRange(overlapStart, overlapEnd)}>
              <Note level="warning"><strong>{first.shortName}</strong> gösteriliyor, <strong>{second.shortName}</strong> görünmüyor.</Note>
              <button type="button" className="ks-btn ks-btn--ghost ks-btn--small" onClick={() => change(second.id, { priority: Math.max(0, first.priority - 1) })}>Yerine {second.shortName} gösterilsin</button>
            </Card>
          );
        })}
        {adding && <AddDialog initialDate={simulatedDate} onClose={() => setAdding(false)} onAdd={(rule) => { update({ holidayRules: [...rules, rule] }); open(rule); }} />}
      </>}
    />
  );
}
