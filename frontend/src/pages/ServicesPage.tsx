import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowRight, Code2 } from 'lucide-react';
import { fetchServices } from '../lib/api';
import SectionHeading from '../components/ui/SectionHeading';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import { SEO, SITE_URL } from '../components/seo/SEO';
import { breadcrumbSchema } from '../lib/seo-data';

export default function ServicesPage() {
  const { data: services, isLoading } = useQuery({ queryKey: ['services'], queryFn: fetchServices });

  return (
    <>
      <SEO
        title="Software Development Services"
        description="Explore SoftechInc.ai services for custom software development, AI solutions, web applications, mobile apps, product design, and launch support."
        path="/services"
        keywords={['software development services', 'AI development services', 'web development', 'mobile app development']}
        structuredData={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Services', path: '/services' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'Software Development Services',
            url: `${SITE_URL}/services`,
          },
        ]}
      />

      <section className="public-page-hero">
        <div className="absolute inset-0 grid-bg" />
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-accent/[0.04] rounded-full blur-[128px]" />
        <div className="public-page-hero-inner">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="text-accent text-xs font-semibold uppercase tracking-[0.2em] mb-4 block">Services</span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">Solutions That <span className="text-accent">Scale</span></h1>
            <p className="text-dark-200 text-lg max-w-2xl mx-auto">End-to-end technology services designed to transform your business.</p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom">
          {isLoading ? (
            <LoadingSkeleton count={6} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {services?.map((service: any, i: number) => (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                >
                  <Link to={`/services/${service.slug}`} className="card-outline group block h-full">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                        <Code2 className="w-6 h-6 text-accent" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-accent transition-colors">{service.title}</h3>
                        <p className="text-dark-200 text-sm leading-relaxed mb-4 line-clamp-3">{service.description}</p>
                        {service.features && service.features.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-4">
                            {service.features.slice(0, 4).map((f: any, j: number) => (
                              <span key={j} className="px-2.5 py-0.5 rounded-full text-xs bg-white/5 text-dark-300 border border-white/10">
                                {typeof f === 'string' ? f : f.title || f.name}
                              </span>
                            ))}
                          </div>
                        )}
                        <span className="inline-flex items-center gap-1 text-accent text-sm font-medium group-hover:gap-2 transition-all">
                          Learn More <ArrowRight className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
