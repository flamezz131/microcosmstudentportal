/**
 * The organisations the team works with, in a fixed order. Logos are transparent cut-outs in
 * public/images/partners. `className` evens out their visual weight (the wide wordmarks are shorter than the tall WWF panda).
 */
const PARTNERS = [
  { name: "Harvard University", logo: "/images/partners/harvard-university.webp", width: 804, height: 209, className: "h-12 sm:h-10 md:h-12 lg:h-14" },
  { name: "Environmental Defense Fund", logo: "/images/partners/environmental-defense-fund.webp", width: 900, height: 252, className: "h-12 sm:h-10 md:h-12 lg:h-14" },
  { name: "WWF", logo: "/images/partners/wwf.webp", width: 429, height: 606, className: "h-24 sm:h-20 md:h-24 lg:h-28" },
  { name: "Young Indians", logo: "/images/partners/young-indians.webp", width: 547, height: 446, className: "h-24 sm:h-20 md:h-24 lg:h-28" },
  { name: "Ministry of Youth Affairs and Sports, Government of India", logo: "/images/partners/ministry-youth-affairs-sports.webp", width: 800, height: 424, className: "h-20 sm:h-16 md:h-20 lg:h-24" },
  { name: "PUM", logo: "/images/partners/pum.webp", width: 700, height: 218, className: "h-11 sm:h-9 md:h-11 lg:h-12" },
];

/**
 * More partners, in the order supplied, for the sliding strip below the static logos. Transparent cut-outs in
 * public/images/partners/more, all 160px tall; `wide` marks the very long wordmarks (GreenEra, IIT Madras, StartupTN), shown shorter so
 * every logo looks about the same weight. Two logos had no readable name in the supplied image.
 */
const MORE_PARTNERS: { name: string; file: string; width: number; wide?: boolean }[] = [
  { name: "Uzhavan Foundation", file: "uzhavan-foundation", width: 173 },
  { name: "ABT Foods", file: "abt-foods", width: 213 },
  { name: "Auroville Botanical Gardens", file: "auroville-botanical-gardens", width: 341 },
  { name: "Janani", file: "janani", width: 160 },
  { name: "GreenEra Recyclers", file: "greenera-recyclers", width: 612, wide: true },
  { name: "ICAR-National Institute of Animal Nutrition and Physiology (NIANP)", file: "nianp", width: 170 },
  { name: "Indian Institute of Technology Madras", file: "iit-madras", width: 713, wide: true },
  { name: "Tamil Nadu Veterinary and Animal Sciences University", file: "tanuvas", width: 161 },
  { name: "International Livestock Research Institute (ILRI)", file: "ilri", width: 161 },
  { name: "CGIAR", file: "cgiar", width: 137 },
  { name: "Siruthuli", file: "siruthuli", width: 201 },
  { name: "Partner organisation", file: "partner-tree", width: 125 },
  { name: "Partner organisation", file: "partner-hills", width: 119 },
  { name: "The Naturalist School", file: "the-naturalist-school", width: 394 },
  { name: "Salim Ali Centre for Ornithology and Natural History (SACON)", file: "sacon", width: 104 },
  { name: "Indo-German Centre for Sustainability (IGCS)", file: "igcs", width: 248 },
  { name: "OSAI", file: "osai", width: 260 },
  { name: "Aavin", file: "aavin", width: 326 },
  { name: "EDII-TN", file: "edii-tn", width: 164 },
  { name: "StartupTN, Government of Tamil Nadu", file: "startup-tn", width: 724, wide: true },
];
/** The strip holds the list twice, so sliding it by half its width loops with no visible jump. */
const STRIP = [...MORE_PARTNERS, ...MORE_PARTNERS];

/**
 * The extra partners as one line of logos that slides from left to right without end (the site's
 * mc-marquee keyframes, run in reverse). Like the site's other moving strip, it pauses while the pointer
 * or keyboard focus is on it and stays still if the visitor has asked for reduced motion.
 * Its logos load straight away (not lazily): most of the strip sits off-screen, and lazy images would
 * only start loading as they slide in, appearing late.
 */
function PartnerSlider() {
  return (
    <div role="group" aria-label="More partners" className="group mt-12 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)] lg:mt-14">
      <ul className="flex w-max animate-[mc-marquee_87s_linear_infinite_reverse] items-center group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {STRIP.map((p, k) => (
          <li key={k} aria-hidden={k >= MORE_PARTNERS.length ? true : undefined} className="flex shrink-0 items-center px-6 sm:px-8 lg:px-10">
            <img
              src={`/images/partners/more/${p.file}.webp`}
              alt={k < MORE_PARTNERS.length ? p.name : ""}
              width={p.width}
              height={160}
              loading="eager"
              decoding="async"
              className={`${p.wide ? "h-11 sm:h-12 lg:h-14" : "h-16 sm:h-[4.5rem] lg:h-20"} w-auto max-w-none`}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Partners band: a heading between two thin lines, then the partner logos, static, three to a row from tablets up
 * (each centred in its column, so the second row sits under the first); stacked in the same order on phones,
 * where a row of three would be too small to read.
 * Below them, the other partners slide past in one endless line (PartnerSlider), the full width of the page.
 * The band is white in both colour modes (the logos are dark ink), so its heading and lines use the
 * light mode's ink colour (#12281c) at night too.
 */
export function PartnersSection() {
  return (
    <section id="partners" aria-labelledby="partners-title" className="bg-[#fff] py-14 lg:py-16">
      <div className="container-page">
        <div className="flex items-center gap-4 sm:gap-6">
          <span aria-hidden className="h-px min-w-6 flex-1 bg-[#12281c]/30" />
          <h2 id="partners-title" className="text-center font-display text-2xl leading-[1.06] font-bold tracking-[-0.01em] text-[#12281c] sm:text-[30px]">
            Our partners
          </h2>
          <span aria-hidden className="h-px min-w-6 flex-1 bg-[#12281c]/30" />
        </div>
        <ul className="mx-auto mt-10 grid max-w-4xl grid-cols-1 place-items-center gap-y-8 sm:grid-cols-3 sm:gap-x-8 sm:gap-y-10 lg:gap-y-12">
          {PARTNERS.map((p) => (
            <li key={p.name} className="flex items-center justify-center">
              <img src={p.logo} alt={p.name} width={p.width} height={p.height} loading="lazy" decoding="async" className={`${p.className} w-auto max-w-full`} />
            </li>
          ))}
        </ul>
      </div>
      <PartnerSlider />
    </section>
  );
}
