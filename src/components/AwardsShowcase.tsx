import { Cloud, Cpu, Globe, Trophy } from "lucide-react";
import { AWARDS_LIST } from "@/data/event";

interface TopPrize {
  title: string;
  amount: string;
  desktopOrder: string;
  mobileOrder: string;
  isFirst?: boolean;
  cardStyle: string;
  titleClass: string;
  amountClass: string;
  iconBoxClass: string;
}

const TOP_PRIZES: TopPrize[] = [
  {
    title: "2nd Place",
    amount: "₹10,000",
    mobileOrder: "order-2",
    desktopOrder: "md:order-1",
    cardStyle:
      "border-[#94A3B8] bg-[linear-gradient(135deg,#F1F5F9_0%,#E2E8F0_42%,#CBD5E1_74%,#E8EDF3_100%)]",
    titleClass: "text-[#1E293B]",
    amountClass: "text-[#0F172A]",
    iconBoxClass: "border-[#94A3B8]/80 bg-white/75 text-[#334155]",
  },
  {
    title: "1st Place",
    amount: "₹20,000",
    mobileOrder: "order-1",
    desktopOrder: "md:order-2",
    isFirst: true,
    cardStyle:
      "border-[#C99B1D] bg-[linear-gradient(135deg,#FBE580_0%,#F5D042_44%,#E5B623_76%,#F7DE79_100%)]",
    titleClass: "text-[#422D04]",
    amountClass: "text-[#241701]",
    iconBoxClass: "border-[#C99B1D]/70 bg-[#FFF8D6]/80 text-[#5C3F06]",
  },
  {
    title: "3rd Place",
    amount: "₹5,000",
    mobileOrder: "order-3",
    desktopOrder: "md:order-3",
    cardStyle:
      "border-[#B86A2E] bg-[linear-gradient(135deg,#F2C194_0%,#E29A5B_44%,#CD7F32_78%,#E8B27D_100%)]",
    titleClass: "text-[#421F08]",
    amountClass: "text-[#291103]",
    iconBoxClass: "border-[#B86A2E]/70 bg-[#FFF0E0]/75 text-[#5C2C0C]",
  },
];

interface SpecialStyle {
  Icon: typeof Cloud;
  cardClass: string;
  iconBoxClass: string;
  titleClass: string;
}

const SPECIAL_STYLES: Record<string, SpecialStyle> = {
  "Best Cloud-Native Solution": {
    Icon: Cloud,
    cardClass: "border-sky-300 bg-sky-100/80 hover:border-sky-400",
    iconBoxClass: "border-sky-300 bg-sky-200/80 text-sky-900",
    titleClass: "text-sky-950",
  },
  "Best AI/ML Integration": {
    Icon: Cpu,
    cardClass: "border-violet-300 bg-violet-100/80 hover:border-violet-400",
    iconBoxClass: "border-violet-300 bg-violet-200/80 text-violet-900",
    titleClass: "text-violet-950",
  },
  "Best Social Impact Solution": {
    Icon: Globe,
    cardClass: "border-teal-300 bg-teal-100/80 hover:border-teal-400",
    iconBoxClass: "border-teal-300 bg-teal-200/80 text-teal-900",
    titleClass: "text-teal-950",
  },
};

export default function AwardsShowcase() {
  const specialAwards = AWARDS_LIST.filter(
    (award) => award.tier === "Special Category"
  );

  return (
    <div>
      {/* Top Three Cash Prize Winners (Podium Order on Desktop/Tablet: 2nd - 1st - 3rd) */}
      <div className="grid items-end gap-4 md:grid-cols-3 lg:gap-5">
        {TOP_PRIZES.map((prize) => (
          <div
            key={prize.title}
            className={`flex flex-col justify-between rounded-xl border p-5 sm:p-6 ${prize.mobileOrder} ${prize.desktopOrder} ${prize.cardStyle} ${
              prize.isFirst
                ? "min-h-[152px] md:min-h-[172px]"
                : "min-h-[144px] md:min-h-[144px]"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <h3
                className={`font-display text-base font-semibold sm:text-lg ${prize.titleClass}`}
              >
                {prize.title}
              </h3>
              <div
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${prize.iconBoxClass}`}
              >
                <Trophy
                  className="h-4 w-4"
                  strokeWidth={1.85}
                  aria-hidden="true"
                />
              </div>
            </div>

            <p
              className={`mt-4 font-display font-bold tracking-tight ${
                prize.isFirst
                  ? "text-3xl sm:text-4xl"
                  : "text-2xl sm:text-3xl"
              } ${prize.amountClass}`}
            >
              {prize.amount}
            </p>
          </div>
        ))}
      </div>

      {/* Special Recognition Awards */}
      <div className="mt-8 border-t border-glacier-mist/70 pt-6">
        <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-crimson">
          Special Recognition Awards
        </h3>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {specialAwards.map((award) => {
            const style = SPECIAL_STYLES[award.title] ?? {
              Icon: Cloud,
              cardClass: "border-sky-300 bg-sky-100/80 hover:border-sky-400",
              iconBoxClass: "border-sky-300 bg-sky-200/80 text-sky-900",
              titleClass: "text-sky-950",
            };
            const Icon = style.Icon;

            return (
              <div
                key={award.title}
                className={`flex items-center gap-3.5 rounded-xl border p-4 transition-colors sm:p-5 ${style.cardClass}`}
              >
                <div
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${style.iconBoxClass}`}
                >
                  <Icon
                    className="h-5 w-5"
                    strokeWidth={1.85}
                    aria-hidden="true"
                  />
                </div>
                <h4
                  className={`font-display text-sm font-semibold sm:text-base ${style.titleClass}`}
                >
                  {award.title}
                </h4>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
