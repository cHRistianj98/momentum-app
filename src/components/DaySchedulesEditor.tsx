import { useState } from 'react';
import { ChevronDown, Clock3, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { TimePicker, DurationPicker } from './FormControls';
import { minuteOfDay, timeFromMinutes, weekdayLongLabels } from '../lib/date';
import { WEEKDAYS_FROM_MONDAY } from '../lib/recurrence';
import { count, tr } from '../lib/i18n';
import type { DaySchedule } from '../types';

interface Props {
  /** Dni tygodnia, w których seria występuje (Date.getDay()). */
  weekdays: number[];
  /** Godzina i długość z szablonu — „jak zwykle”. */
  time: string;
  duration: number;
  value: DaySchedule[];
  onChange: (value: DaySchedule[]) => void;
}

/** „08:30–16:30”. */
export function timeRangeLabel(time: string, duration: number): string {
  return `${time}–${timeFromMinutes((minuteOfDay(time) + duration) % (24 * 60))}`;
}

/**
 * Ustawienia zaawansowane serii: inna godzina i czas trwania w wybrane dni tygodnia,
 * np. praca 8:30–16:30, a w dni siłowni 10:30–18:30.
 */
export function DaySchedulesEditor({ weekdays, time, duration, value, onChange }: Props) {
  // Wpisy dni, których seria już nie obejmuje, zostają w stanie (powrócą po ponownym zaznaczeniu dnia), ale się nie zapisują.
  const active = value.filter(item => weekdays.includes(item.weekday));
  const [open, setOpen] = useState(active.length > 0);
  const dayNames = weekdayLongLabels();
  const days = WEEKDAYS_FROM_MONDAY.filter(day => weekdays.includes(day));
  const custom = (day: number) => value.find(item => item.weekday === day);
  const update = (day: number, patch: Partial<DaySchedule> | null) => {
    const rest = value.filter(item => item.weekday !== day);
    if (!patch) { onChange(rest); return; }
    const current = custom(day) ?? { weekday: day, time, duration };
    onChange([...rest, { ...current, ...patch }]);
  };

  return <div className={`day-schedules ${open ? 'is-open' : ''}`}>
    <button type="button" className="day-schedules-toggle" aria-expanded={open} onClick={() => setOpen(current => !current)}>
      <SlidersHorizontal size={14}/>
      <span>{tr('Ustawienia zaawansowane', 'Advanced settings')}</span>
      {active.length > 0 && <em>{count(active.length, ['inny dzień', 'inne dni', 'innych dni'], ['custom day', 'custom days'])}</em>}
      <ChevronDown size={15} className="day-schedules-chevron"/>
    </button>
    {open && <div className="day-schedules-body">
      <p>{tr('Inna godzina w wybrane dni — np. praca 8:30–16:30, a w dni siłowni 10:30–18:30.', 'A different time on selected days — e.g. work 8:30–16:30, but 10:30–18:30 on gym days.')}</p>
      {days.length === 0 && <small className="day-schedules-empty">{tr('Najpierw wybierz dni powtarzania.', 'Choose the repeat days first.')}</small>}
      <div className="day-schedules-list">
        {days.map(day => {
          const own = custom(day);
          return <div key={day} className={`day-schedule-row ${own ? 'is-custom' : ''}`}>
            <strong className="day-schedule-day">{dayNames[day]}</strong>
            {own ? <>
              <div className="day-schedule-controls">
                <TimePicker value={own.time} onChange={next => update(day, { time: next ?? own.time })}/>
                <DurationPicker value={own.duration} onChange={next => update(day, { duration: next })}/>
              </div>
              <span className="day-schedule-range"><Clock3 size={12}/> {timeRangeLabel(own.time, own.duration)}</span>
              <button type="button" className="day-schedule-reset" onClick={() => update(day, null)}
                aria-label={tr(`Przywróć zwykłą godzinę: ${dayNames[day]}`, `Restore the usual time: ${dayNames[day]}`)} title={tr('Jak zwykle', 'As usual')}><RotateCcw size={14}/></button>
            </> : <>
              <span className="day-schedule-usual">{tr('Jak zwykle', 'As usual')} · {timeRangeLabel(time, duration)}</span>
              <button type="button" className="day-schedule-set" onClick={() => update(day, {})}>{tr('Inna godzina', 'Different time')}</button>
            </>}
          </div>;
        })}
      </div>
    </div>}
  </div>;
}
