"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import MatrixRain from "@/components/MatrixRain";
import {
  MAIN_TASKS,
  TASKS,
  THEMES,
  TOTAL_DAYS,
  applyTheme,
  diffInDays,
  formatLong,
  formatShort,
  getDays,
  loadTheme,
  loadTracker,
  saveTracker,
  todayISO,
  type Mark,
  type Theme,
  type TrackerData,
} from "@/lib/tracker";

const markKey = (day: number, task: number) => `${day}:${task}`;

const markLabel: Record<Mark, string> = {
  done: "concluído",
  missed: "falta",
};

export default function Home() {
  const [data, setData] = useState<TrackerData | null>(null);
  const [theme, setTheme] = useState<Theme>("matrix");
  const [today, setToday] = useState(todayISO());
  const todayRowRef = useRef<HTMLTableRowElement>(null);

  useEffect(() => {
    const t = loadTheme();
    setTheme(t);
    document.documentElement.dataset.theme = t;
    setData(loadTracker());

    const id = window.setInterval(() => {
      const now = todayISO();
      setToday((prev) => (prev === now ? prev : now));
    }, 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (data) saveTracker(data);
  }, [data]);

  const days = useMemo(() => (data ? getDays(data.startDate) : []), [data]);

  const todayIndex = useMemo(() => {
    if (!data) return null;
    const diff = diffInDays(data.startDate, today);
    return diff >= 0 && diff < TOTAL_DAYS ? diff : null;
  }, [data, today]);

  const finished = useMemo(() => {
    if (!data) return false;
    return diffInDays(data.startDate, today) >= TOTAL_DAYS;
  }, [data, today]);

  const stats = useMemo(() => {
    if (!data) return { done: 0, missed: 0, pending: 0, pct: 0, streak: 0 };
    let done = 0;
    let missed = 0;
    for (const v of Object.values(data.marks)) {
      if (v === "done") done++;
      else missed++;
    }
    let streak = 0;
    if (todayIndex !== null) {
      for (let i = todayIndex; i >= 0; i--) {
        const full = MAIN_TASKS.every(
          (_, ti) => data.marks[markKey(i, ti)] === "done"
        );
        if (!full) break;
        streak++;
      }
    }
    const totalCells = TOTAL_DAYS * TASKS.length;
    return {
      done,
      missed,
      pending: totalCells - done - missed,
      pct: Math.round((done / totalCells) * 100),
      streak,
    };
  }, [data, todayIndex]);

  const didScroll = useRef(false);

  useEffect(() => {
    if (!data || todayIndex === null || didScroll.current) return;
    didScroll.current = true;
    const id = window.setTimeout(() => {
      todayRowRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    }, 250);
    return () => window.clearTimeout(id);
  }, [data, todayIndex]);

  const cycleMark = (day: number, task: number) => {
    setData((prev) => {
      if (!prev) return prev;
      const key = markKey(day, task);
      const cur: Mark | undefined = prev.marks[key];
      const marks = { ...prev.marks };
      if (cur === undefined) marks[key] = "done";
      else if (cur === "done") marks[key] = "missed";
      else delete marks[key];
      return { ...prev, marks };
    });
  };

  const toggleTheme = () => {
    const next = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
    setTheme(next);
    applyTheme(next);
  };

  const resetMarks = () => {
    if (!data) return;
    if (window.confirm("Apagar TODAS as marcações? Não dá para desfazer.")) {
      setData({ ...data, marks: {} });
    }
  };

  if (!data) {
    return (
      <main className="app">
        <p className="loading">
          booting tracker<span className="cursor">_</span>
        </p>
      </main>
    );
  }

  const start = days[0];
  const end = days[days.length - 1];
  const todayDate = todayIndex !== null ? days[todayIndex] : null;

  return (
    <>
      {theme === "matrix" && <MatrixRain />}
      <main className="app">
        <header className="header">
          <div>
            <h1 className="title">
              DEV Study Tracker<span className="cursor">_</span>
            </h1>
            <p className="subtitle">
              100 dias · {formatShort(start)} → {formatShort(end)}
              {finished && " · desafio concluído"}
              {!finished && todayIndex !== null && ` · hoje: dia ${todayIndex + 1}/100`}
            </p>
          </div>
          <div className="header-actions">
            <button className="btn" onClick={toggleTheme}>
              tema: {theme === "matrix" ? "matrix" : "light"}
            </button>
          </div>
        </header>

        <section
          className="progress-block"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={stats.pct}
          aria-label="Progresso geral"
        >
          <div className="progress-top">
            <span>progresso</span>
            <span>{stats.pct}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${stats.pct}%` }} />
          </div>
        </section>

        <section className="stats">
          <div className="stat">
            <span className="stat-label">dia</span>
            <span className="stat-value">{todayIndex !== null ? todayIndex + 1 : finished ? "fim" : "—"}</span>
          </div>
          <div className="stat">
            <span className="stat-label">concluídas</span>
            <span className="stat-value ok">{stats.done}</span>
          </div>
          <div className="stat">
            <span className="stat-label">faltas</span>
            <span className="stat-value bad">{stats.missed}</span>
          </div>
          <div className="stat">
            <span className="stat-label">pendentes</span>
            <span className="stat-value">{stats.pending}</span>
          </div>
          <div className="stat">
            <span className="stat-label">streak</span>
            <span className="stat-value ok" title="dias com as 5 tarefas principais concluídas">
              {stats.streak}d
            </span>
          </div>
        </section>

        {todayDate && todayIndex !== null && (
          <section className="today-panel">
            <h2 className="panel-title">
              hoje · {formatLong(todayDate)} <span className="dim">· dia {todayIndex + 1}</span>
            </h2>
            <div className="today-grid">
              {TASKS.map((task, ti) => {
                const mark = data.marks[markKey(todayIndex, ti)];
                return (
                  <button
                    key={task.name}
                    className={`chip ${mark ?? ""}`}
                    onClick={() => cycleMark(todayIndex, ti)}
                    aria-label={`${task.name}: ${mark ? markLabel[mark] : "pendente"}`}
                  >
                    <span className="chip-name">{task.name}</span>
                    <span className="chip-state">{mark === "done" ? "✓" : mark === "missed" ? "✕" : ""}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <div className="table-wrap">
          <table className="tracker">
            <thead>
              <tr>
                <th className="col-num sticky-col1" scope="col">#</th>
                <th className="col-date sticky-col2" scope="col">data</th>
                {TASKS.map((task) => (
                  <th
                    key={task.name}
                    className="col-task v-head"
                    scope="col"
                    title={`${task.name} · ${task.duration}`}
                  >
                    <span className="vtext">{task.name}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {days.map((date, dayIdx) => {
                const isToday = dayIdx === todayIndex;
                const dayComplete = MAIN_TASKS.every(
                  (_, ti) => data.marks[markKey(dayIdx, ti)] === "done"
                );
                return (
                  <tr
                    key={dayIdx}
                    ref={isToday ? todayRowRef : undefined}
                    className={isToday ? "row-today" : undefined}
                  >
                    <td className="col-num sticky-col1">
                      {dayIdx + 1}
                      {dayComplete && <span className="day-check">✓</span>}
                    </td>
                    <td className="col-date sticky-col2">
                      <span className="d-week">
                        {["dom", "seg", "ter", "qua", "qui", "sex", "sáb"][date.getDay()]}
                      </span>
                      <span className="d-md">
                        {String(date.getDate()).padStart(2, "0")}/
                        {String(date.getMonth() + 1).padStart(2, "0")}
                      </span>
                    </td>
                    {TASKS.map((task, ti) => {
                      const mark = data.marks[markKey(dayIdx, ti)];
                      return (
                        <td key={ti} className="cell">
                          <button
                            className={`mark ${mark ?? ""}`}
                            onClick={() => cycleMark(dayIdx, ti)}
                            aria-label={`${task.name} em ${formatShort(date)}: ${
                              mark ? markLabel[mark] : "pendente"
                            }`}
                          >
                            {mark === "done" ? "✓" : mark === "missed" ? "✕" : ""}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="legend">
          <span className="lg">
            <span className="sw done" /> concluído
          </span>
          <span className="lg">
            <span className="sw missed" /> falta
          </span>
          <span className="lg">
            <span className="sw" /> pendente
          </span>
          <span className="lg dim">✓ no # = 5 principais do dia ok</span>
          <span className="lg dim">clique para alternar</span>
        </div>

        <footer className="note">
          <span>
            dados salvos no navegador (localStorage) — permanecem após deploy na vercel
          </span>
          <button className="btn danger" onClick={resetMarks}>
            resetar marcações
          </button>
        </footer>
      </main>
    </>
  );
}
