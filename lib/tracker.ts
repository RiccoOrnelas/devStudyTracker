export const TOTAL_DAYS = 100;
export const STORAGE_KEY = "dev-study-tracker-v1";
export const THEME_KEY = "dev-study-tracker-theme";

export type Theme = "matrix" | "dracula" | "sky" | "light";
export const THEMES: Theme[] = ["matrix", "dracula", "sky", "light"];
export type Mark = "done" | "missed";
export type MarkMap = Record<string, Mark>;

export interface TrackerData {
  version: 1;
  startDate: string;
  marks: MarkMap;
}

export interface Task {
  name: string;
  duration: string;
}

export const TASKS: Task[] = [
  { name: "Devocional", duration: "diário" },
  { name: "Palavra", duration: "diário" },
  { name: "Pratica de Ingles", duration: "40 min" },
  { name: "Caça de aplicações", duration: "40 min" },
  { name: "LeetCode", duration: "1 hora" },
  { name: "System Designer", duration: "40 min" },
  { name: "Atividades open english", duration: "25 min" },
  { name: "Bible is Open", duration: "1 hora" },
  { name: "Mock interview IA", duration: "25 min" },
];

export const MAIN_TASKS = TASKS.slice(0, 5);

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseISODate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

export function diffInDays(fromISO: string, toISO: string): number {
  return Math.round(
    (parseISODate(toISO).getTime() - parseISODate(fromISO).getTime()) / 86_400_000
  );
}

export function getDays(startISO: string): Date[] {
  const start = parseISODate(startISO);
  return Array.from({ length: TOTAL_DAYS }, (_, i) => addDays(start, i));
}

const WEEKDAYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const WEEKDAYS_FULL = [
  "domingo",
  "segunda-feira",
  "terça-feira",
  "quarta-feira",
  "quinta-feira",
  "sexta-feira",
  "sábado",
];
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const MONTHS_FULL = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

export function formatShort(d: Date): string {
  return `${WEEKDAYS[d.getDay()]} ${String(d.getDate()).padStart(2, "0")} ${
    MONTHS[d.getMonth()]
  }`;
}

export function formatLong(d: Date): string {
  return `${WEEKDAYS_FULL[d.getDay()]}, ${d.getDate()} de ${MONTHS_FULL[d.getMonth()]}`;
}

export function loadTracker(): TrackerData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<TrackerData>;
      if (
        parsed.version === 1 &&
        typeof parsed.startDate === "string" &&
        parsed.marks &&
        typeof parsed.marks === "object"
      ) {
        return { version: 1, startDate: parsed.startDate, marks: parsed.marks };
      }
    }
  } catch {
    // dados corrompidos ou storage indisponível: recomeça
  }
  const fresh: TrackerData = { version: 1, startDate: todayISO(), marks: {} };
  saveTracker(fresh);
  return fresh;
}

export function saveTracker(data: TrackerData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // storage cheio/indisponível: ignora
  }
}

export function loadTheme(): Theme {
  try {
    const t = window.localStorage.getItem(THEME_KEY);
    return THEMES.includes(t as Theme) ? (t as Theme) : "matrix";
  } catch {
    return "matrix";
  }
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignora
  }
}
