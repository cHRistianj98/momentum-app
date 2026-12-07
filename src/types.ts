import type { Language } from './lib/i18n';

export type CategoryKey = 'unpaid' | 'potential' | 'income';
export type Page = 'overview' | 'calendar' | 'tasks' | 'routines' | 'insights' | 'review' | 'projects';
export type IconKey = string; // Nazwa ikony Lucide, wybierana z katalogu ponad 1000 ikon.

export interface CategoryStyle {
  label: string;
  description: string;
  color: string;
  tint: string;
}

export type CategoryConfig = Record<CategoryKey, CategoryStyle>;

export interface Task {
  id: string;
  title: string;
  description: string;
  category: CategoryKey;
  icon: IconKey;
  image?: string;
  date: string | null; // YYYY-MM-DD (local), null = Inbox
  time: string | null; // HH:mm; null = bez godziny
  duration: number;
  done: boolean;
  /**
   * Pamiątka po ręcznie ustawianym XP. Aplikacja liczy XP sama (lib/xp.ts) i tego pola nie czyta;
   * zapisuje w nim wartość z klucza tylko dla zgodności ze starszymi wersjami i kopiami JSON.
   */
  xp: number;
  createdAt: string;
  projectId?: string | null;
  milestoneId?: string | null;
  subtasks?: ProjectSubtask[];
  /** Przypomnienia w minutach przed rozpoczęciem (0 = w chwili startu). Działają dla zadań z datą i godziną. */
  reminders?: number[];
}

export interface RoutineStep {
  id: string;
  title: string;
  /** Optional ID of the parent step; only one level of nesting. */
  parentId?: string;
  /** 0 = Sunday ... 6 = Saturday. Missing property means every occurrence of the routine. */
  weekdays?: number[];
  /** Optional interval recurrence for individual steps. */
  repeatEveryDays?: number;
  /** First date (YYYY-MM-DD) of interval recurrence. */
  repeatFrom?: string;
  /** Stoper kroku w sekundach (1–3600), np. mycie zębów 120 s — po upływie czasu krok sam się odhacza. */
  timerSeconds?: number;
}

export type RepeatUnit = 'day' | 'week' | 'month';

/** Reguła powtarzania serii. Bez niej rutyna powtarza się co tydzień w dni z `weekdays` (jak dotąd). */
export interface RepeatRule {
  every: RepeatUnit;
  /** Co ile jednostek, np. 2 = co 2 tygodnie. */
  interval: number;
  /** Pierwszy dzień serii (YYYY-MM-DD); wcześniej nie ma wystąpień. */
  start: string;
  /** Ostatni dzień serii (włącznie) po jej zakończeniu. */
  until?: string;
}

/**
 * Inna godzina (i czas trwania) w wybrany dzień tygodnia, np. praca 8:30 w pn, ale 10:30 we wt i czw (siłownia rano).
 * Dotyczy całej serii; pojedyncze przeniesienie wystąpienia (timeOverride w logu) nadal ma pierwszeństwo.
 */
export interface DaySchedule {
  /** 0 = niedziela ... 6 = sobota. */
  weekday: number;
  time: string;
  duration: number;
}

export interface Routine {
  id: string;
  title: string;
  description: string;
  icon: IconKey;
  image?: string; // miniatura lub własny obrazek dla rutyny
  category: CategoryKey;
  time: string;
  duration: number;
  weekdays: number[]; // 0 = niedziela ... 6 = sobota
  steps: RoutineStep[];
  /** Jak w zadaniu: wartość tylko dla zgodności — XP rutyny liczy lib/xp.ts (czas, kategoria, kroki, regularność). */
  xp: number;
  active: boolean;
  /** Przypomnienia dla każdego wystąpienia, w minutach przed godziną rutyny. */
  reminders?: number[];
  /** 'task' = zadanie cykliczne: bez kroków, odhaczane jednym kliknięciem. Brak = klasyczna rutyna. */
  kind?: 'routine' | 'task';
  repeat?: RepeatRule;
  /** Ustawienia zaawansowane: inna godzina/długość w wybrane dni tygodnia. Brak = każdego dnia `time` i `duration`. */
  daySchedules?: DaySchedule[];
}

export interface RoutineLog {
  id: string; // routineId + YYYY-MM-DD
  checkedStepIds: string[];
  completed: boolean;
  completedAt?: string;
  /** Wyjątek długości tylko dla danego dnia; szablon rutyny pozostaje bez zmian. */
  durationOverride?: number;
  /** Nadpisanie godziny tylko dla tego wystąpienia rutyny. */
  timeOverride?: string;
  /** Nadpisanie dnia: wpis logu zostaje pod pierwotną datą, wraz z krokami i XP. */
  dateOverride?: string;
  /** Wystąpienie usunięte z serii (tylko ten jeden dzień). */
  skipped?: boolean;
}

export interface ProjectSubtask {
  id: string;
  title: string;
  done: boolean;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  description: string;
  targetDate: string | null;
  done: boolean;
  subtasks: ProjectSubtask[];
}

export interface Project {
  id: string;
  title: string;
  description: string;
  icon: IconKey;
  category: CategoryKey;
  targetDate: string | null;
  createdAt: string;
  milestones: ProjectMilestone[];
  archived?: boolean;
}

export interface NotificationSettings {
  /** Użytkownik włączył powiadomienia systemowe w Momentum. Zgoda przeglądarki/iOS jest osobna. */
  enabled: boolean;
  /** Domyślne przypomnienia proponowane dla nowych zadań. */
  taskDefaults: number[];
  /** Domyślne przypomnienia proponowane dla nowych rutyn. */
  routineDefaults: number[];
}

export interface AppData {
  tasks: Task[];
  projects: Project[];
  routines: Routine[];
  routineLogs: Record<string, RoutineLog>;
  categories: CategoryConfig;
  theme: 'light' | 'dark';
  notifications?: NotificationSettings;
  /** Język interfejsu; brak = polski (dane sprzed wersji z językiem angielskim). */
  language?: Language;
}

export interface TaskPreset {
  title: string;
  icon: IconKey;
  category: CategoryKey;
  duration: number;
}
