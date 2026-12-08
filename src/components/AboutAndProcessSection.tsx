import {Film} from 'lucide-react';
import {useState} from 'react';
import {HERO_MEDIA, PROCESS_STEPS} from '../data/studioData';

export function AboutAndProcessSection() {
  const [aboutImgError, setAboutImgError] = useState(false);

  return (
    <>
      {/* ABOUT SECTION */}
      <section id="about" className="border-b border-zinc-800/80 bg-[#09090B] py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <div className="relative h-full min-h-[300px] overflow-hidden rounded-2xl border border-zinc-800 bg-[#111115]">
                {!aboutImgError ? (
                  <img
                    src={HERO_MEDIA.aboutImageUrl}
                    alt="ANDEOLA video editor and creative director working at dual-monitor post-production console"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setAboutImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-zinc-900 to-zinc-950 p-8 text-center">
                    <Film className="mb-3 h-10 w-10 text-violet-400" />
                    <p className="font-display text-base text-zinc-300">ANDEOLA Studio</p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-center space-y-6 lg:col-span-7">
              <p className="text-xs font-medium tracking-widest text-violet-400">
                About ANDEOLA
              </p>

              <h2
                style={{textWrap: 'balance'}}
                className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl"
              >
                Every Frame Earns Its Place on the Timeline
              </h2>

              <div className="space-y-4 text-base leading-relaxed text-zinc-300">
                <p>
                  ANDEOLA is an independent video editing and visual storytelling studio built for
                  creators, brands, and agencies who care about how a story feels—not just how fast
                  it cuts.
                </p>
                <p className="text-zinc-400">
                  Great editing begins long before the first transition. It starts with understanding
                  the audience, sculpting spoken rhythm through clean dialogue and sound design, and
                  giving visual moments enough breathing room to land. Whether structuring a 20-minute
                  documentary essay or tightening a 30-second commercial cut, we obsess over pacing,
                  color continuity, and typographic clarity.
                </p>
                <p className="text-zinc-400">
                  Reliability matters just as much as taste. Clear communication, organized review
                  rounds, and consistent delivery standards ensure your production moves smoothly from
                  raw footage or rough concept to final broadcast-ready files.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* OUR PROCESS SECTION */}
      <section id="process" className="border-b border-zinc-800/80 bg-[#09090B] py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-14 max-w-2xl space-y-3">
            <p className="text-xs font-medium tracking-widest text-violet-400">
              Our Process
            </p>
            <h2
              style={{textWrap: 'balance'}}
              className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl"
            >
              From Raw Requirements to Mastered Delivery
            </h2>
            <p className="text-base leading-relaxed text-zinc-400">
              A transparent seven-step workflow designed to eliminate guesswork and keep creative
              reviews focused and predictable.
            </p>
          </div>

          <ol className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {PROCESS_STEPS.map((item, idx) => (
              <li
                key={item.step}
                className={`rounded-2xl border border-zinc-800 bg-[#111115] p-6 ${
                  idx === PROCESS_STEPS.length - 1 ? 'md:col-span-2 lg:col-span-3' : ''
                }`}
              >
                <div className="mb-4 flex items-center justify-between border-b border-zinc-800/80 pb-3">
                  <span className="font-mono text-sm font-medium text-violet-400 tabular-nums">
                    Step {item.step}
                  </span>
                </div>
                <h3 className="mb-2 font-display text-lg font-semibold tracking-tight text-white">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-zinc-400">{item.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
