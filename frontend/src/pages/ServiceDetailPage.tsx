import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BadgeDollarSign,
  Bot,
  CheckCircle2,
  Code2,
  Cpu,
  Globe2,
  Layers3,
  Monitor,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { fetchServiceBySlug } from '../lib/api';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import { SEO, SITE_URL, truncateDescription } from '../components/seo/SEO';
import { breadcrumbSchema } from '../lib/seo-data';

function normalizeList(value: unknown) {
  return Array.isArray(value) ? value.filter(Boolean) : [];
}

function getItemText(item: unknown) {
  if (typeof item === 'string') {
    return item;
  }

  if (item && typeof item === 'object') {
    const record = item as Record<string, unknown>;
    const label = record.title || record.name || record.label || record.description;

    if (typeof label === 'string') {
      return label;
    }

    return JSON.stringify(item);
  }

  return String(item ?? '');
}

function getServiceIcon(icon?: string | null) {
  const normalizedIcon = icon?.toLowerCase().trim();
  const iconMap = {
    ai: Bot,
    bot: Bot,
    automation: Bot,
    code: Code2,
    development: Code2,
    globe: Globe2,
    web: Globe2,
    monitor: Monitor,
    platform: Monitor,
    cpu: Cpu,
    shield: ShieldCheck,
    security: ShieldCheck,
    smartphone: Smartphone,
    mobile: Smartphone,
    layers: Layers3,
  };

  return iconMap[normalizedIcon as keyof typeof iconMap] || Sparkles;
}

export default function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: service, isLoading } = useQuery({
    queryKey: ['service', slug],
    queryFn: () => fetchServiceBySlug(slug!),
    enabled: !!slug,
  });

  if (isLoading) return <div className="pt-32 container-custom px-4"><LoadingSkeleton count={1} /></div>;
  if (!service) return <div className="pt-32 container-custom px-4 text-center text-dark-400">Service not found</div>;

  const features = normalizeList(service.features);
  const pricing = normalizeList(service.pricing);
  const ServiceIcon = getServiceIcon(service.icon);

  return (
    <>
      <SEO
        title={service.meta_title || service.title}
        description={service.meta_description || truncateDescription(service.description || `${service.title} by Softech Inc`)}
        path={`/services/${service.slug}`}
        keywords={[service.title, 'software development service', 'Softech Inc']}
        structuredData={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Services', path: '/services' },
            { name: service.title, path: `/services/${service.slug}` },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: service.title,
            description: service.meta_description || service.description,
            url: `${SITE_URL}/services/${service.slug}`,
            provider: {
              '@type': 'Organization',
              name: 'Softech Inc',
              url: SITE_URL,
            },
          },
        ]}
      />

      <section className="public-detail-hero">
        <div className="absolute inset-0 grid-bg" />
        <div className="absolute left-[8%] top-24 h-80 w-80 rounded-full bg-accent/10 blur-[120px]" />
        <div className="absolute bottom-0 right-[10%] h-96 w-96 rounded-full bg-dark-500/20 blur-[140px]" />
        <div className="relative container-custom">
          <Link to="/services" className="mb-8 inline-flex items-center gap-2 text-sm text-dark-200 transition-colors hover:text-accent">
            <ArrowLeft className="h-4 w-4" /> Back to Services
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="overflow-hidden rounded-[36px] border p-6 sm:p-8 lg:p-10"
            style={{
              borderColor: 'var(--hero-card-border)',
              background: 'var(--hero-card-bg)',
              boxShadow: 'var(--hero-card-shadow)',
            }}
          >
            <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">
              <div className="flex flex-col justify-between">
                <div>
                  <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-accent/25 bg-accent/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-accent">
                    <ServiceIcon className="h-4 w-4" />
                    Service Detail
                  </div>
                  <h1 className="max-w-4xl text-4xl font-bold leading-tight text-white md:text-5xl lg:text-6xl">{service.title}</h1>
                  <p className="mt-6 max-w-3xl text-base leading-8 text-dark-200 md:text-lg">{service.description}</p>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link to="/contact" className="btn-primary">
                    Start a Project <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/services" className="btn-outline">
                    View All Services
                  </Link>
                </div>
              </div>

              <div className="rounded-[30px] border border-white/10 bg-dark-950/35 p-5 backdrop-blur-xl">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <div className="mt-5 text-3xl font-bold text-white">{features.length}</div>
                    <div className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-dark-300">Key Features</div>
                  </div>

                  <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                      <BadgeDollarSign className="h-6 w-6" />
                    </div>
                    <div className="mt-5 text-3xl font-bold text-white">{pricing.length}</div>
                    <div className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-dark-300">Package Notes</div>
                  </div>
                </div>

                <div className="mt-4 rounded-3xl border border-white/10 bg-dark-900/45 p-5">
                  <div className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">How this helps</div>
                  <p className="mt-3 text-sm leading-7 text-dark-200">
                    A focused delivery track for teams that need clear planning, reliable implementation, and practical support after launch.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="section-padding pt-0">
        <div className="container-custom">
          <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
            <div className="space-y-8">
              <div className="card-outline">
                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Overview</span>
                <h2 className="mt-4 text-2xl font-bold text-white md:text-3xl">What this service includes</h2>
                <p className="mt-4 text-sm leading-8 text-dark-200 md:text-base">{service.description}</p>
              </div>

              {features.length > 0 && (
                <div>
                  <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Capabilities</span>
                      <h2 className="mt-3 text-2xl font-bold text-white">Key Features</h2>
                    </div>
                    <span className="text-sm text-dark-300">{features.length} item{features.length === 1 ? '' : 's'}</span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {features.map((feature: any, index: number) => (
                      <motion.div
                        key={`${getItemText(feature)}-${index}`}
                        initial={{ opacity: 0, y: 22 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.45, delay: index * 0.05 }}
                        className="card-outline flex items-start gap-4"
                      >
                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                          <CheckCircle2 className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-white">{getItemText(feature)}</div>
                          <div className="mt-2 text-xs leading-6 text-dark-300">Planned, delivered, and supported with clear ownership.</div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
              <div className="card-dark">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                    <ServiceIcon className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">{service.title}</div>
                    <div className="text-xs text-dark-300">Delivery-ready service</div>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-dark-950/35 px-4 py-3 text-sm">
                    <span className="text-dark-300">Features</span>
                    <span className="font-semibold text-white">{features.length}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-dark-950/35 px-4 py-3 text-sm">
                    <span className="text-dark-300">Package notes</span>
                    <span className="font-semibold text-white">{pricing.length}</span>
                  </div>
                </div>
              </div>

              {pricing.length > 0 && (
                <div className="card-outline">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                      <BadgeDollarSign className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-white">Pricing & Packages</h2>
                      <p className="text-xs text-dark-300">Notes added from admin</p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3">
                    {pricing.map((item: any, index: number) => (
                      <div key={`${getItemText(item)}-${index}`} className="rounded-2xl border border-white/10 bg-dark-950/35 p-4">
                        <div className="flex items-start gap-3">
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent" />
                          <span className="text-sm leading-6 text-dark-200">{getItemText(item)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>

      <section className="section-padding pt-0">
        <div className="container-custom">
          <div className="card-dark overflow-hidden p-0">
            <div className="grid gap-0 lg:grid-cols-[1fr_0.72fr]">
              <div className="p-8 md:p-12">
                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Next step</span>
                <h2 className="mt-4 max-w-2xl text-3xl font-bold leading-tight text-white md:text-4xl">Ready to discuss this service for your product?</h2>
                <p className="mt-4 max-w-xl text-sm leading-7 text-dark-200">
                  Share your goals and we will help shape the right plan, scope, and delivery path.
                </p>
                <Link to="/contact" className="btn-primary mt-7">
                  Get in Touch <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="border-t border-white/10 bg-dark-950/35 p-8 md:p-12 lg:border-l lg:border-t-0">
                <div className="space-y-4">
                  {['Clear scope', 'Delivery planning', 'Launch support'].map((item) => (
                    <div key={item} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-dark-900/45 px-4 py-3">
                      <CheckCircle2 className="h-4 w-4 text-accent" />
                      <span className="text-sm font-medium text-dark-200">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
