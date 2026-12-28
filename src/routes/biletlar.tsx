import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Shuffle,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { PageTitle } from "@/components/study-ui";
import {
  QuestionImage,
  TicketErrorBox,
  TicketExamView,
  TicketLoadingSkeleton,
  ZoomImageDialog,
} from "@/components/ticket-exam";
import {
  PASS_THRESHOLD_PCT,
  TICKETS_META,
  TOTAL_TICKET_QUESTIONS,
  TOTAL_TICKETS,
  fetchTicket,
  isValidTicketNumber,
  loadTicketProgress,
  saveTicketResult,
  type TicketData,
  type TicketProgressMap,
} from "@/data/biletlar-meta";
import { cn } from "@/lib/utils";

type TicketMode = "test" | "javoblar";
type FilterKey = "barchasi" | "yechilmagan" | "otilgan" | "xatoli" | "yangi";

type BiletlarSearch = {
  bilet?: number;
  rejim?: TicketMode;
};

export const Route = createFileRoute("/biletlar")({
  validateSearch: (search: Record<string, unknown>): BiletlarSearch => {
    const rawBilet = search["bilet"];
    const parsedNum =
      typeof rawBilet === "number"
        ? rawBilet
        : typeof rawBilet === "string" && /^\d+$/.test(rawBilet)
          ? Number(rawBilet)
          : NaN;
    const rawRejim = search["rejim"];
    const out: BiletlarSearch = {};
    if (isValidTicketNumber(parsedNum)) {
      out.bilet = parsedNum;
      if (rawRejim === "javoblar" || rawRejim === "test") {
        out.rejim = rawRejim;
      }
    }
    return out;
  },
  head: () => ({
    meta: [
      { title: "Biletlar — 64 ta rasmiy bilet | Prava Dars" },
      {
        name: "description",
        content:
          "Avto imtihon uchun 64 ta bilet va 1 279 ta rasmiy savol. Haqiqiy 25 daqiqalik test rejimi, to‘g‘ri javoblar va to‘liq YHQ izohlari.",
      },
      { property: "og:title", content: "Biletlar — 64 ta rasmiy bilet | Prava Dars" },
      {
        property: "og:description",
        content:
          "64 ta bilet, 1 279 ta savol, 25 daqiqa taymer, 90% o‘tish chegarasi va to‘liq YHQ tushuntirishlari bilan mashq qiling.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: BiletlarPage,
});

function BiletlarPage() {
  const search = Route.useSearch();
  const ticketNum = search.bilet;
  const mode: TicketMode = search.rejim === "javoblar" ? "javoblar" : "test";

  const [progress, setProgress] = useState<TicketProgressMap>({});

  useEffect(() => {
    setProgress(loadTicketProgress());
  }, []);

  const handleSaved = useCallback((ticket: number, score: number, total: number) => {
    setProgress(saveTicketResult(ticket, score, total));
  }, []);

  if (ticketNum !== undefined) {
    return mode === "javoblar" ? (
      <TicketAnswersView key={`ans-${ticketNum}`} ticketNum={ticketNum} />
    ) : (
      <TicketExamView
        key={`exam-${ticketNum}`}
        ticketNum={ticketNum}
        onFinishSaved={handleSaved}
      />
    );
  }

  return <TicketsOverview progress={progress} />;
}

function TicketsOverview({ progress }: { progress: TicketProgressMap }) {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<FilterKey>("barchasi");

  const stats = useMemo(() => {
    let passed = 0;
    let attempted = 0;
    let failed = 0;
    for (const meta of TICKETS_META) {
      const entry = progress[meta.ticket];
      if (!entry) continue;
      attempted++;
      if (entry.passed) passed++;
      else failed++;
    }
    const unsolved = TOTAL_TICKETS - attempted;
    return { passed, attempted, failed, unsolved };
  }, [progress]);

  const nextUnsolved = useMemo(() => {
    const found = TICKETS_META.find((m) => !progress[m.ticket]?.passed);
    return found ? found.ticket : 1;
  }, [progress]);

  const filtered = useMemo(() => {
    return TICKETS_META.filter((m) => {
      const entry = progress[m.ticket];
      switch (filter) {
        case "yechilmagan":
          return !entry;
        case "otilgan":
          return Boolean(entry?.passed);
        case "xatoli":
          return Boolean(entry && !entry.passed);
        case "yangi":
          return m.isNew;
        default:
          return true;
      }
    });
  }, [filter, progress]);

  const openRandom = () => {
    const rand = Math.floor(Math.random() * TOTAL_TICKETS) + 1;
    void navigate({ to: "/biletlar", search: { bilet: rand, rejim: "test" } });
  };

  const progressPct = Math.round((stats.passed / TOTAL_TICKETS) * 100);

  const filterTabs: Array<{ key: FilterKey; label: string; count: number }> = [
    { key: "barchasi", label: "Barchasi", count: TOTAL_TICKETS },
    { key: "yechilmagan", label: "Yechilmagan", count: stats.unsolved },
    { key: "otilgan", label: "O‘tilgan", count: stats.passed },
    { key: "xatoli", label: "Xatoli", count: stats.failed },
    { key: "yangi", label: "Yangi", count: 5 },
  ];

  return (
    <div className="space-y-6">
      <PageTitle
        title="Biletlar"
        sub={`${TOTAL_TICKETS} ta bilet · ${TOTAL_TICKET_QUESTIONS.toLocaleString("ru-RU")} ta rasmiy savol · 25 daqiqa`}
      />

      <section className="overflow-hidden rounded-3xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              O‘zlashtirish darajasi
            </p>
            <p className="font-display text-2xl font-extrabold tabular-nums sm:text-3xl">
              {stats.passed}{" "}
              <span className="text-base font-bold text-muted-foreground">
                / {TOTAL_TICKETS} bilet o‘tildi
              </span>
            </p>
            <p className="text-xs text-muted-foreground tabular-nums">
              O‘tish chegarasi: {PASS_THRESHOLD_PCT}% (20 tadan kamida 18 ta to‘g‘ri) · Har bir
              biletdagi javob va YHQ izohlari mavjud
            </p>
          </div>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <Link
              to="/biletlar"
              search={{ bilet: nextUnsolved, rejim: "test" }}
              className="surface-interactive inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-signal px-5 text-sm font-extrabold whitespace-nowrap text-signal-foreground sm:flex-none"
            >
              {nextUnsolved}-bilet
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              to="/real-imtihon"
              className="surface-interactive inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-sm font-extrabold whitespace-nowrap text-primary-foreground sm:flex-none"
            >
              <ShieldCheck className="size-4" aria-hidden="true" />
              Real imtihon
            </Link>
            <button
              type="button"
              onClick={openRandom}
              className="btn-press inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-border bg-background px-4 text-sm font-bold whitespace-nowrap text-foreground hover:border-primary sm:w-auto"
            >
              <Shuffle className="size-4" aria-hidden="true" />
              Tasodifiy
            </button>
          </div>
        </div>

        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-success transition-[width] duration-500 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      <div
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
        role="tablist"
        aria-label="Biletlarni saralash"
      >
        {filterTabs.map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.key)}
              className={cn(
                "btn-press inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold whitespace-nowrap",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary/60 hover:text-foreground",
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "text-xs tabular-nums",
                  active ? "text-primary-foreground/75" : "text-muted-foreground",
                )}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-border bg-card p-8 text-center">
          <p className="font-display text-base font-extrabold text-foreground">
            Bu bo‘limda hozircha bilet yo‘q
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Barcha biletlarni ko‘rish uchun filtrni o‘zgartiring.
          </p>
          <button
            type="button"
            onClick={() => setFilter("barchasi")}
            className="mt-4 inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground"
          >
            Barchasini ko‘rsatish
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {filtered.map((meta) => {
            const entry = progress[meta.ticket];
            const passed = Boolean(entry?.passed);
            const failed = Boolean(entry && !entry.passed);

            return (
              <div
                key={meta.ticket}
                className={cn(
                  "cv-auto surface-interactive flex flex-col overflow-hidden rounded-2xl border bg-card",
                  passed
                    ? "border-success/55"
                    : failed
                      ? "border-destructive/45"
                      : "border-border hover:border-primary/60",
                )}
              >
                <Link
                  to="/biletlar"
                  search={{ bilet: meta.ticket, rejim: "test" }}
                  className="flex flex-1 flex-col justify-between p-3.5 transition-colors hover:bg-secondary/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-display text-2xl leading-none font-extrabold tabular-nums text-foreground">
                      {meta.ticket}
                    </span>
                    {passed ? (
                      <span
                        className="flex size-6 items-center justify-center rounded-full bg-success text-white"
                        aria-label="O‘tilgan"
                      >
                        <Check className="size-3.5 stroke-[3]" />
                      </span>
                    ) : failed ? (
                      <span
                        className="flex size-6 items-center justify-center rounded-full bg-destructive text-destructive-foreground"
                        aria-label="Qayta ishlash kerak"
                      >
                        <X className="size-3.5 stroke-[3]" />
                      </span>
                    ) : meta.isNew ? (
                      <span className="text-[11px] font-bold uppercase tracking-wide text-sign-amber">
                        Yangi
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-3 space-y-0.5">
                    <p className="text-xs font-semibold text-muted-foreground tabular-nums">
                      {meta.count} ta savol
                    </p>
                    {entry ? (
                      <p
                        className={cn(
                          "text-xs font-bold tabular-nums",
                          passed ? "text-success" : "text-destructive",
                        )}
                      >
                        {entry.bestScore}/{entry.total} · {passed ? "O‘tilgan" : "Qayta urining"}
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground/75">Boshlash</p>
                    )}
                  </div>
                </Link>

                <Link
                  to="/biletlar"
                  search={{ bilet: meta.ticket, rejim: "javoblar" }}
                  className="flex h-10 items-center justify-center gap-1.5 border-t border-border/80 bg-secondary/35 text-xs font-bold text-foreground/85 transition-colors hover:bg-signal/35 hover:text-foreground"
                >
                  <BookOpen className="size-3.5" aria-hidden="true" />
                  Javoblar
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TicketAnswersView({ ticketNum }: { ticketNum: number }) {
  const [data, setData] = useState<TicketData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [zoomSrc, setZoomSrc] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setData(null);
    setError(null);
    fetchTicket(ticketNum)
      .then((res) => {
        if (!active) return;
        setData(res);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Noma’lum xatolik yuz berdi");
      });
    return () => {
      active = false;
    };
  }, [ticketNum, reloadTick]);

  const prevTicket = ticketNum > 1 ? ticketNum - 1 : null;
  const nextTicket = ticketNum < TOTAL_TICKETS ? ticketNum + 1 : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/biletlar"
          search={{}}
          className="inline-flex h-10 items-center gap-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Barcha biletlar
        </Link>

        <Link
          to="/biletlar"
          search={{ bilet: ticketNum, rejim: "test" }}
          className="surface-interactive inline-flex h-10 items-center gap-2 rounded-full bg-signal px-5 text-sm font-extrabold text-signal-foreground"
        >
          Test sifatida yechish
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <PageTitle
        title={`${ticketNum}-bilet — Javoblar`}
        sub={
          data
            ? `${data.count} ta savol · barcha to‘g‘ri javoblar va YHQ izohlari`
            : "Yuklanmoqda..."
        }
      />

      {error ? (
        <TicketErrorBox message={error} onRetry={() => setReloadTick((v) => v + 1)} />
      ) : !data ? (
        <TicketLoadingSkeleton />
      ) : (
        <>
          <ol className="space-y-4">
            {data.questions.map((q) => (
              <li
                key={q.id}
                className="cv-auto space-y-4 rounded-3xl border border-border bg-card p-4 sm:p-6"
              >
                <div
                  className={cn(
                    q.image
                      ? "grid gap-4 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start"
                      : "space-y-3",
                  )}
                >
                  {q.image ? (
                    <QuestionImage
                      src={q.image}
                      alt={`${q.num}-savol rasmi`}
                      onZoom={() => setZoomSrc(q.image ?? null)}
                    />
                  ) : null}

                  <div className="min-w-0 space-y-3">
                    <div className="space-y-1">
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground tabular-nums">
                        {q.num}-savol
                      </p>
                      <h2 className="font-display text-base leading-snug font-extrabold text-foreground sm:text-lg">
                        {q.text}
                      </h2>
                    </div>

                    <ul className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const isRight = optIdx === q.answerIndex;
                        return (
                          <li
                            key={`${q.id}-a-${optIdx}`}
                            className={cn(
                              "flex items-center gap-3 rounded-2xl border p-2.5 pr-3.5 text-sm leading-snug",
                              isRight
                                ? "border-success/60 bg-success/12 font-bold text-foreground"
                                : "border-border/80 bg-background/70 text-muted-foreground",
                            )}
                          >
                            <span
                              className={cn(
                                "grid h-8 min-w-8 shrink-0 place-items-center rounded-xl px-1 font-display text-xs font-extrabold tabular-nums",
                                isRight
                                  ? "bg-success text-white"
                                  : "bg-secondary text-muted-foreground",
                              )}
                              aria-hidden="true"
                            >
                              {isRight ? <Check className="size-4 stroke-[3]" /> : `F${optIdx + 1}`}
                            </span>
                            <span className="min-w-0 flex-1">{opt}</span>
                            {isRight ? (
                              <span className="hidden shrink-0 text-xs font-bold text-success sm:inline">
                                To‘g‘ri javob
                              </span>
                            ) : null}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>

                {q.explanation ? (
                  <div className="rounded-2xl bg-signal/25 p-3.5 text-sm leading-relaxed text-foreground">
                    <strong className="font-bold">YHQ izohi:</strong> {q.explanation}
                  </div>
                ) : null}
              </li>
            ))}
          </ol>

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
            {prevTicket ? (
              <Link
                to="/biletlar"
                search={{ bilet: prevTicket, rejim: "javoblar" }}
                className="inline-flex h-12 items-center gap-1.5 rounded-2xl border border-border bg-card px-4 text-sm font-bold text-foreground transition-colors hover:border-primary"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                {prevTicket}-bilet
              </Link>
            ) : (
              <span />
            )}

            <Link
              to="/biletlar"
              search={{ bilet: ticketNum, rejim: "test" }}
              className="surface-interactive inline-flex h-12 items-center gap-2 rounded-2xl bg-signal px-5 text-sm font-extrabold text-signal-foreground"
            >
              Test sifatida yechish
            </Link>

            {nextTicket ? (
              <Link
                to="/biletlar"
                search={{ bilet: nextTicket, rejim: "javoblar" }}
                className="inline-flex h-12 items-center gap-1.5 rounded-2xl border border-border bg-card px-4 text-sm font-bold text-foreground transition-colors hover:border-primary"
              >
                {nextTicket}-bilet
                <ChevronRight className="size-4" aria-hidden="true" />
              </Link>
            ) : (
              <span />
            )}
          </div>
        </>
      )}

      <ZoomImageDialog src={zoomSrc} onClose={() => setZoomSrc(null)} />
    </div>
  );
}
