import {ArrowUpRight} from 'lucide-react';
import {STUDIO_SERVICES} from '../data/studioData';

interface ServicesSectionProps {
  onSelectServiceForQuote: (videoType: string) => void;
}

export function ServicesSection({onSelectServiceForQuote}: ServicesSectionProps) {
  return (
    <section id="services" className="border-b border-zinc-800/80 bg-[#09090B] py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-14 max-w-2xl space-y-3">
          <p className="text-xs font-medium tracking-widest text-violet-400">
            Production &amp; Post-Production Capabilities
          </p>
          <h2
            style={{textWrap: 'balance'}}
            className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl"
          >
            Focused Video Services Built Around Retention and Clarity
          </h2>
          <p className="text-base leading-relaxed text-zinc-400">
            Whether you need a single flagship campaign film, ongoing YouTube post-production, or a
            narrative script from the ground up, every engagement is tailored to your deliverables.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-800 md:grid-cols-2">
          {STUDIO_SERVICES.map((service) => (
            <div
              key={service.id}
              className="flex flex-col justify-between gap-6 bg-[#111115] p-6 transition-colors hover:bg-[#15151B] lg:p-8"
            >
              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-mono text-xs font-medium text-violet-400 tabular-nums">
                    {service.number}.
                  </span>
                </div>

                <h3 className="font-display text-xl font-semibold tracking-tight text-white">
                  {service.title}
                </h3>

                <p className="text-sm leading-relaxed text-zinc-400">{service.shortSummary}</p>

                <p className="pt-1 text-xs text-zinc-500">
                  {service.deliverables.join(' · ')}
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onSelectServiceForQuote(service.quoteVideoType)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-200 transition-colors hover:text-violet-400"
                >
                  <span>Include in Quote Request</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
