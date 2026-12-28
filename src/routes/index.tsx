import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  FileText,
  Gamepad2,
  Layers,
  ShieldCheck,
} from "lucide-react";

import { SIGN_TONE_BG, SignShapeIcon } from "@/components/sign-shape-icon";
import { TOTAL_TICKET_QUESTIONS, TOTAL_TICKETS } from "@/data/biletlar-meta";
import { img } from "@/data/content";
import { SIGN_CATEGORIES, TOTAL_ROAD_SIGNS } from "@/data/road-signs";
import { itemsFor } from "@/lib/quiz";
import { countUniqueTrainerSigns } from "@/lib/trainer";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Prava Dars — yo‘l belgilari va YHQ raqamlarini yodlash" },
      {
        name: "description",
        content: "48 ta yo‘l belgisi, kalit so‘zlar va muhim raqamlar: o‘rganing, kartochkalar bilan takrorlang va test ishlang.",
      },
      { property: "og:title", content: "Prava Dars — yo‘l belgilari va YHQ raqamlarini yodlash" },
      {
        property: "og:description",
        content: "48 ta yo‘l belgisi, kalit so‘zlar va muhim raqamlar: o‘rganing, kartochkalar bilan takrorlang va test ishlang.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const STEPS = [
  {
    to: "/organish",
    step: "1-qadam",
    title: "O‘rganish",
    text: "Belgilar mavzularga bo‘lingan, har birida oson yodlash qoidasi bor.",
    icon: BookOpen,
  },
  {
    to: "/kartochka",
    step: "2-qadam",
    title: "Kartochkalar",
    text: "Kartochkani bosing — javob ochiladi. Bilmaganlaringiz qayta chiqadi.",
    icon: Layers,
  },
  {
    to: "/test",
    step: "3-qadam",
    title: "Test",
    text: "O‘zingizni sinang va xatolaringiz ustida qayta ishlang.",
    icon: ClipboardCheck,
  },
] as const;

const PREVIEW = ["b1-1", "b2-1", "b3-20", "b4-3", "b5-16-1", "b1-22"];

function Index() {
  const stats = [
    { n: TOTAL_ROAD_SIGNS, label: "yo‘l belgisi" },
    { n: SIGN_CATEGORIES.length, label: "guruh" },
    { n: itemsFor("kalit").length, label: "kalit so‘z" },
    { n: itemsFor("raqam").length, label: "raqam" },
  ];
  return (
    <div className="space-y-6 lg:space-y-8">
      <section className="overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground sm:p-8 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-center lg:gap-10 lg:p-12">
        <div className="min-w-0">
        <p className="inline-block rounded-full bg-signal px-3 py-1 text-xs font-bold uppercase tracking-wider text-signal-foreground">
          Imtihonga tayyorgarlik
        </p>
        <h1 className="mt-4 text-3xl leading-[1.1] font-extrabold text-balance sm:text-4xl lg:text-5xl">
          Yo‘l belgilari va raqamlarni oson yodlang
        </h1>
        <p className="mt-3 max-w-md text-sm text-primary-foreground/75 lg:text-base">
          Dars videolari va qo‘llanmalardagi barcha ma’lumot bir joyda: avval o‘qing, keyin takrorlang, so‘ng o‘zingizni tekshiring.
        </p>
        <Link
          to="/biletlar"
          className="btn-press mt-6 hidden h-13 items-center justify-center gap-2 rounded-2xl bg-signal px-8 text-base font-bold text-signal-foreground hover:scale-[1.02] lg:inline-flex"
        >
          Testni boshlash <ArrowRight className="size-5" />
        </Link>
        </div>
        <div className="mt-5 flex gap-2 lg:mt-0 lg:grid lg:grid-cols-3 lg:gap-3">
          {PREVIEW.map((p, i) => (
            <div
              key={p}
              style={{ animationDelay: `${i * 45}ms` }}
              className="animate-tile-enter flex aspect-square min-w-0 flex-1 items-center justify-center rounded-xl bg-tile p-1.5 transition-transform duration-200 hover:-translate-y-1 hover:scale-[1.03]"
            >
              <img src={img(p)} alt="" className="h-full w-full object-contain" />
            </div>
          ))}
        </div>
        <Link
          to="/biletlar"
          className="btn-press mt-6 flex h-13 items-center justify-center gap-2 rounded-2xl bg-signal px-5 text-base font-bold text-signal-foreground lg:hidden"
        >
          Testni boshlash <ArrowRight className="size-5" />
        </Link>
      </section>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-border bg-card p-3.5 text-center">
            <dd className="font-display text-3xl font-extrabold tabular-nums">{s.n}</dd>
            <dt className="text-xs font-semibold text-muted-foreground">{s.label}</dt>
          </div>
        ))}
      </dl>

      <div className="grid gap-3 lg:grid-cols-3 lg:gap-4">
        <Link
          to="/biletlar"
          className="surface-interactive flex flex-col justify-between gap-4 rounded-3xl border border-primary/25 bg-card p-5 hover:border-primary/70 sm:p-6"
        >
          <div className="flex min-w-0 items-center gap-4">
            <span className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-signal text-signal-foreground">
              <FileText className="size-7" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-extrabold sm:text-xl">Biletlar</h2>
              <p className="text-sm text-muted-foreground tabular-nums">
                {TOTAL_TICKETS} ta bilet · {TOTAL_TICKET_QUESTIONS.toLocaleString("ru-RU")} ta savol · 25 daqiqa
              </p>
            </div>
          </div>
          <span className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-sm font-extrabold whitespace-nowrap text-primary-foreground">
            Biletlarga o‘tish <ArrowRight className="size-4" aria-hidden="true" />
          </span>
        </Link>

        <Link
          to="/real-imtihon"
          className="surface-interactive flex flex-col justify-between gap-4 rounded-3xl border border-border bg-card p-5 hover:border-primary/70 sm:p-6"
        >
          <div className="flex min-w-0 items-center gap-4">
            <span className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <ShieldCheck className="size-7 text-signal" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-extrabold sm:text-xl">Real imtihon</h2>
              <p className="text-sm text-muted-foreground tabular-nums">
                Takrorlanmas tasodifiy bilet · 25 daqiqa · 90%
              </p>
            </div>
          </div>
          <span className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-signal px-5 text-sm font-extrabold whitespace-nowrap text-signal-foreground">
            Imtihonni boshlash <ArrowRight className="size-4" aria-hidden="true" />
          </span>
        </Link>

        <Link
          to="/trenajor"
          className="surface-interactive flex flex-col justify-between gap-4 rounded-3xl border border-border bg-card p-5 hover:border-primary/60 sm:p-6"
        >
          <div className="flex min-w-0 items-center gap-4">
            <span className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-primary text-signal">
              <Gamepad2 className="size-7" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-extrabold sm:text-xl">Belgilar trenajori</h2>
              <p className="text-sm text-muted-foreground tabular-nums">
                {countUniqueTrainerSigns("barchasi")} ta noyob belgi · o‘yin tarzida yodlang
              </p>
            </div>
          </div>
          <span className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-border bg-background px-5 text-sm font-extrabold whitespace-nowrap text-foreground">
            Mashqni boshlash <ArrowRight className="size-4" aria-hidden="true" />
          </span>
        </Link>
      </div>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold lg:text-xl">Yo‘l belgilari guruhlari</h2>
            <p className="text-sm text-muted-foreground">
              YHQ 1-ilovasi bo‘yicha 7 ta guruh va barcha {TOTAL_ROAD_SIGNS} ta belgi
            </p>
          </div>
          <Link
            to="/belgilar"
            className="hidden items-center gap-1 text-sm font-semibold whitespace-nowrap text-sign-blue hover:underline sm:inline-flex"
          >
            Barchasi <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-3">
          {SIGN_CATEGORIES.map((category, i) => (
            <Link
              key={category.slug}
              to="/belgilar"
              search={{ guruh: category.slug }}
              style={{ animationDelay: `${i * 35}ms` }}
              className="surface-interactive animate-tile-enter flex items-center gap-3 rounded-2xl border border-border bg-card p-3.5 hover:border-primary/60"
            >
              <span
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-xl",
                  SIGN_TONE_BG[category.tone],
                )}
              >
                <SignShapeIcon shape={category.shape} className="size-7.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-sm font-extrabold">
                  {category.title}
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground tabular-nums">
                  {category.groupNum}-guruh · {category.signs.length} ta · {category.range}
                </span>
              </span>
            </Link>
          ))}

          <Link
            to="/belgilar"
            className="surface-interactive flex items-center gap-3 rounded-2xl border border-primary bg-primary p-3.5 text-primary-foreground hover:opacity-95"
          >
            <SignShapeIcon
              shape="all"
              className="size-11 rounded-xl bg-signal text-signal-foreground"
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-display text-sm font-extrabold">
                Barcha belgilar
              </span>
              <span className="mt-0.5 block text-xs text-primary-foreground/75 tabular-nums">
                7 guruh · {TOTAL_ROAD_SIGNS} ta · qidiruv bilan
              </span>
            </span>
          </Link>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-extrabold lg:text-xl">Qanday yodlash kerak</h2>
        <div className="grid gap-3 lg:grid-cols-3 lg:gap-4">
          {STEPS.map((s) => (
            <Link
              key={s.to}
              to={s.to}
              className="surface-interactive grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-border bg-card p-4 hover:border-primary/60"
            >
              <span className="flex size-12 items-center justify-center rounded-xl bg-signal text-signal-foreground">
                <s.icon className="size-6" />
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  {s.step}
                </span>
                <span className="block font-display text-lg font-extrabold">{s.title}</span>
                <span className="block text-sm text-muted-foreground">{s.text}</span>
              </span>
              <ArrowRight className="size-5 text-muted-foreground" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
