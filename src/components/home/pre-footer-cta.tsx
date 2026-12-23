import Link from "next/link";
import { UserPlus, FileSpreadsheet, MessageSquareLock, ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

const STEPS = [
  {
    Icon: UserPlus,
    title: "Register your business",
    desc: "Create a Supplier or International Buyer account and submit IEC, GSTIN, or FSSAI documents for admin verification.",
  },
  {
    Icon: FileSpreadsheet,
    title: "Publish catalogue or RFQ",
    desc: "List export-ready spices, coconut products, or cashew grades—or broadcast structured RFQs with HS codes and Incoterms.",
  },
  {
    Icon: MessageSquareLock,
    title: "Quote & message securely",
    desc: "Compare confidential supplier quotations, accept atomically, and negotiate inside private RLS-protected threads.",
  },
];

export function PreFooterCta() {
  return (
    <section className="relative bg-black text-white py-24 sm:py-32">
      <div className="container-page relative z-10">
        <Reveal>
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-[38px] sm:text-[54px] lg:text-[64px] font-normal leading-[1.06] tracking-[-0.03em] text-white">
              Start trading in no time
            </h2>
            <p className="mt-4 text-base sm:text-lg text-neutral-400">
              Built for Indian exporters, FPOs, processors, and commercial food importers across the
              GCC and Europe.
            </p>
          </div>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5">
          {STEPS.map(({ Icon, title, desc }, idx) => (
            <Reveal key={title} delayMs={idx * 70}>
              <div className="h-full rounded-2xl bg-[#0D1015] p-6 ring-1 ring-white/[0.08] hover:ring-[#0D99FF]/50 transition-all">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0D99FF]/12 text-[#0D99FF]">
                  <Icon strokeWidth={1.75} className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-medium text-white">{title}</h3>
                <p className="mt-2 text-sm text-neutral-400 leading-relaxed">{desc}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delayMs={180}>
          <div className="mt-14 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex h-13 items-center justify-center rounded-full bg-white px-8 py-3.5 text-base font-semibold text-black hover:bg-neutral-100 transition-colors"
            >
              Take your shot
            </Link>
            <Link
              href="/products"
              className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-[#0D99FF] px-7 py-3.5 text-base font-semibold text-white hover:bg-[#007BE5] transition-colors"
            >
              Explore Marketplace <ArrowRight strokeWidth={1.75} className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
