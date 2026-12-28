import { createFileRoute } from "@tanstack/react-router";
import { Check, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { PageTitle, SignImage, TopicChips } from "@/components/study-ui";
import { itemsFor, parseTopic, shuffle, type Item, type TopicChoice } from "@/lib/quiz";

export const Route = createFileRoute("/kartochka")({
  validateSearch: (search: Record<string, unknown>): { mavzu?: TopicChoice } => {
    const t = parseTopic(search["mavzu"]);
    return t === "aralash" ? {} : { mavzu: t };
  },
  head: () => ({
    meta: [
      { title: "Kartochkalar — yo‘l belgilarini takrorlash | Prava Dars" },
      { name: "description", content: "Kartochkani bosing — javob ochiladi. Bilmagan belgi va raqamlaringiz qayta chiqadi." },
      { property: "og:title", content: "Kartochkalar — yo‘l belgilarini takrorlash | Prava Dars" },
      { property: "og:description", content: "Kartochkani bosing — javob ochiladi. Bilmagan belgi va raqamlaringiz qayta chiqadi." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Cards,
});

function Cards() {
  const topic = Route.useSearch().mavzu ?? "aralash";
  const total = itemsFor(topic).length;
  const [deck, setDeck] = useState<Item[] | null>(null);
  const [open, setOpen] = useState(false);

  const restart = () => {
    setDeck(shuffle(itemsFor(topic)));
    setOpen(false);
  };
  // Aralashtirish faqat brauzerda bajariladi, shunda server va brauzer bir xil sahifa chizadi.
  useEffect(restart, [topic]);
  const actionsRef = useRef<HTMLDivElement>(null);
  // Javob ochilgach «Bilaman» tugmalari ekranga chiqadi.
  useEffect(() => {
    if (open) actionsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [open]);

  const card = deck?.[0];
  const known = deck ? total - deck.length : 0;

  const next = (learned: boolean) => {
    if (!deck || !card) return;
    setDeck(learned ? deck.slice(1) : [...deck.slice(1), card]);
    setOpen(false);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="Kartochkalar" sub="Javobni o‘ylang, keyin kartochkani bosib tekshiring." />
      <TopicChips to="/kartochka" value={topic} />

      <div className="mt-4 mb-3 flex items-center justify-between text-sm font-semibold">
        <span className="text-success">Yodlandi: {known}</span>
        <span className="text-muted-foreground">Qoldi: {deck ? deck.length : total}</span>
      </div>
      <div className="mb-4 h-2 overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-success transition-all" style={{ width: `${(known / total) * 100}%` }} />
      </div>

      {deck === null ? (
        <div className="h-80 animate-pulse rounded-3xl border border-border bg-card" />
      ) : card ? (
        <>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="flex min-h-80 w-full flex-col items-center justify-center rounded-3xl border border-border bg-card p-5 text-center transition-[transform,border-color] hover:border-primary active:scale-[0.99]"
          >
            <span className="rounded-full bg-secondary px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              {card.eyebrow}
            </span>
            {card.image ? (
              <SignImage
                src={card.image}
                alt=""
                eager
                {...(card.wide ? { wide: true } : {})}
                className={card.wide ? "mt-4 w-full max-w-sm" : "mt-4 size-40"}
              />
            ) : null}
            <span className="mt-4 text-lg leading-snug font-bold text-balance">{card.prompt}</span>
            {open ? (
              <span className="mt-4 block w-full rounded-2xl bg-signal/35 p-4">
                <span className="block font-display text-2xl leading-tight font-extrabold text-balance">{card.answer}</span>
                {card.note ? <span className="mt-2 block text-sm leading-snug text-muted-foreground">{card.note}</span> : null}
              </span>
            ) : (
              <span className="mt-5 text-sm font-semibold text-muted-foreground">Javobni ko‘rish uchun bosing</span>
            )}
          </button>

          {open ? (
            <div ref={actionsRef} className="mt-3 grid scroll-mb-28 grid-cols-2 gap-3 md:scroll-mb-6">
              <button
                type="button"
                onClick={() => next(false)}
                className="flex h-14 items-center justify-center gap-2 rounded-2xl border border-border bg-card font-bold active:bg-secondary"
              >
                <RotateCcw className="size-5" /> Yana takrorlash
              </button>
              <button
                type="button"
                onClick={() => next(true)}
                className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-primary font-bold text-primary-foreground active:opacity-90"
              >
                <Check className="size-5" /> Bilaman
              </button>
            </div>
          ) : null}
        </>
      ) : (
        <div className="rounded-3xl border border-border bg-card p-8 text-center">
          <p className="font-display text-2xl font-extrabold">Barakalla!</p>
          <p className="mt-2 text-muted-foreground">Bu mavzudagi {total} ta kartochkaning hammasini yodladingiz.</p>
          <button
            type="button"
            onClick={restart}
            className="mt-5 h-13 w-full rounded-2xl bg-primary font-bold text-primary-foreground"
          >
            Qaytadan boshlash
          </button>
        </div>
      )}
    </div>
  );
}
