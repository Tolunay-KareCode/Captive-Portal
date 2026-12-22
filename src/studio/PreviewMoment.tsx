import { CalendarClock, X } from 'lucide-react';
import type { Moment } from '../captive/schedule';
import { Calendar, ClockGrid, formatLongDate, today } from '../components/ui/DateTime';
import { Popup } from '../components/ui/Popup';
import { resolveHolidayForDate } from '../utils/holidays';
import { useStudio } from './StudioContext';

/** Önizlemenin "bugün"ü. Kaydedilen bir ayar değildir; özel gün, kampanya, anket ve çalışma saatleri o an gelmiş gibi denenir. */
export function PreviewMoment({ moment, onTime }: { moment: Moment; onTime: (time: string) => void }) {
  const { config, setSimulatedDate } = useStudio();
  const isToday = moment.date === today();
  const upcoming = config.holidayRules.filter((r) => r.enabled && r.endDate >= today()).sort((a, b) => a.startDate.localeCompare(b.startDate)).slice(0, 5);
  return (
    <span className="ks-moment" data-other={!isToday || undefined}>
      <Popup
        label={`Önizleme tarihi: ${formatLongDate(moment.date)} ${moment.time}`} align="end" width={324} className="ks-moment-button"
        trigger={<><CalendarClock size={16} /><span><small>Önizleme tarihi</small><strong>{isToday ? 'Bugün' : formatLongDate(moment.date)}, {moment.time}</strong></span></>}
      >
        {() => (
          <>
            <p className="ks-popup-text"><strong>Sayfa o gün nasıl görünür?</strong> Bayram teması, kampanya, anket ve çalışma saatlerini seçtiğiniz tarih gelmiş gibi dener. Gerçek ayarı değiştirmez.</p>
            <Calendar value={moment.date} onChange={setSimulatedDate} mark={(iso) => {
              const { active } = resolveHolidayForDate(iso, config.holidayRules);
              return active ? { color: active.accentColor, title: active.name } : undefined;
            }} />
            {upcoming.length > 0 && (
              <div className="ks-quick">
                {upcoming.map((r) => <button key={r.id} type="button" aria-pressed={moment.date >= r.startDate && moment.date <= r.endDate} onClick={() => setSimulatedDate(r.startDate)}>{r.shortName}</button>)}
              </div>
            )}
            <ClockGrid value={moment.time} onChange={onTime} />
          </>
        )}
      </Popup>
      {!isToday && <button type="button" className="ks-ib" aria-label="Bugüne dön" title="Bugüne dön" onClick={() => setSimulatedDate(today())}><X size={15} /></button>}
    </span>
  );
}
