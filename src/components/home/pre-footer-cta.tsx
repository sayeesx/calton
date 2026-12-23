import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";

const STEPS = [
  {
    num: "01",
    title: "Register your business",
    desc: "Create a Supplier or International Buyer account and upload IEC, GSTIN, or FSSAI documents for admin verification.",
  },
  {
    num: "02",
    title: "Publish catalogue or RFQ",
    desc: "List export-ready spices, coconut products, or cashew grades—or broadcast structured RFQs with HS codes and Incoterms.",
  },
  {
    num: "03",
    title: "Quote & message securely",
    desc: "Compare confidential supplier quotations, accept atomically, and negotiate inside private RLS-protected threads.",
  },
];

export function PreFooterCta() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-black via-[#041028] to-black text-white py-20 sm:py-28 border-t border-white/10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 bottom-0 -translate-x-1/2 h-[280px] w-[620px] rounded-full bg-blue-600/20 blur-[110px]"
      />
      <div className="container-page relative z-10">
        <Reveal>
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-[38px] sm:text-[54px] lg:text-[64px] font-normal leading-[1.06] tracking-[-0.025em] text-white">
              Start trading in no time
            </h2>
            <p className="mt-4 text-base sm:text-lg text-slate-300">
              Built for Indian exporters, FPOs, processors, and commercial food importers across the
              GCC and Europe.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
          {STEPS.map((s, idx) => (
            <Reveal key={s.num} delayMs={idx * 80}>
              <div className="h-full rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm hover:border-blue-400/40 transition-colors">
                <span className="font-mono text-xs font-semibold text-sky-400">{s.num}</span>
                <h3 className="mt-2 text-lg font-semibold text-white">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delayMs={200}>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex h-13 items-center justify-center rounded-full bg-white px-8 py-3.5 text-base font-semibold text-black hover:bg-blue-50 transition-all shadow-lg active:scale-[0.98]"
            >
              Take your shot
            </Link>
            <Link
              href="/products"
              className="inline-flex h-13 items-center justify-center rounded-full border border-white/25 bg-white/5 px-7 py-3.5 text-base font-semibold text-white hover:bg-white/15 transition-all"
            >
              Explore Marketplace
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
