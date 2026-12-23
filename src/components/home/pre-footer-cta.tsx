import Link from "next/link";
import { UserPlus, FileSpreadsheet, MessageSquareLock, ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

const STEPS = [
  {
    Icon: UserPlus,
    title: "Register your business",
    desc: "Create a Supplier or International Buyer account and submit IEC, GSTIN, or FSSAI documents for admin verification.",
    image: "/images/workflow-register.jpg",
    imageAlt: "Trade compliance executive holding export business registration documents",
  },
  {
    Icon: FileSpreadsheet,
    title: "Publish catalogue or RFQ",
    desc: "List export-ready spices, coconut products, or cashew grades—or broadcast structured RFQs with HS codes and Incoterms.",
    image: "/images/workflow-catalogue.jpg",
    imageAlt: "Agricultural export specialist inspecting graded black pepper and cardamom samples",
  },
  {
    Icon: MessageSquareLock,
    title: "Quote & message securely",
    desc: "Compare confidential supplier quotations, accept atomically, and negotiate inside private RLS-protected threads.",
    image: "/images/workflow-quote.jpg",
    imageAlt: "International B2B trade executive reviewing quotations and messaging on a laptop",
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

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-5">
          {STEPS.map(({ Icon, title, desc, image, imageAlt }, idx) => (
            <Reveal key={title} delayMs={idx * 70}>
              <div className="group relative h-full min-h-[250px] overflow-hidden rounded-2xl bg-[#0D1015] p-6 ring-1 ring-white/[0.08] hover:ring-[#0D99FF]/50 transition-all flex flex-col justify-between">
                {/* Right-aligned editorial photograph with seamless left-to-right gradient blend into #0D1015 */}
                <div className="pointer-events-none absolute inset-y-0 right-0 w-[68%] sm:w-[66%] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image}
                    alt={imageAlt}
                    width={800}
                    height={450}
                    loading="lazy"
                    className="h-full w-full object-cover object-right transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  {/* Seamless horizontal gradient fade from #0D1015 on the left to transparent on the right */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(90deg, #0D1015 0%, rgba(13,16,21,0.92) 24%, rgba(13,16,21,0.45) 56%, rgba(13,16,21,0.08) 100%)",
                    }}
                  />
                  {/* Subtle vertical edge feathering so top and bottom sit cleanly inside the dark card */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(13,16,21,0.35) 0%, transparent 25%, transparent 72%, rgba(13,16,21,0.68) 100%)",
                    }}
                  />
                </div>

                {/* Foreground copy anchored cleanly on the left 62% of the card */}
                <div className="relative z-10 max-w-[64%]">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white backdrop-blur-sm">
                    <Icon strokeWidth={1.75} className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-lg font-medium leading-snug text-white">{title}</h3>
                  <p className="mt-2 text-xs sm:text-[13px] text-neutral-300 leading-relaxed">
                    {desc}
                  </p>
                </div>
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
