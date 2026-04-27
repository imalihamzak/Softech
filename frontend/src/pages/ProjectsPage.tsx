import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { fetchProjects } from '../lib/api';
import SectionHeading from '../components/ui/SectionHeading';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import { SEO, SITE_URL } from '../components/seo/SEO';
import { breadcrumbSchema } from '../lib/seo-data';

export default function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = searchParams.get('page') || '1';
  const category = searchParams.get('category') || '';

  const { data, isLoading } = useQuery({
    queryKey: ['projects', page, category],
    queryFn: () => fetchProjects({ page, ...(category ? { category } : {}) }),
  });

  return (
    <>
      <SEO
        title="Software Project Portfolio"
        description="Explore SoftechInc.ai projects across web, mobile, SaaS, automation, AI, and digital product delivery."
        path="/projects"
        keywords={['software portfolio', 'AI projects', 'web app portfolio', 'mobile app portfolio']}
        structuredData={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Projects', path: '/projects' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'Softech Inc Project Portfolio',
            url: `${SITE_URL}/projects`,
          },
        ]}
      />

      <section className="public-page-hero">
        <div className="absolute inset-0 grid-bg" />
        <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-accent/[0.04] rounded-full blur-[128px]" />
        <div className="public-page-hero-inner">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="text-accent text-xs font-semibold uppercase tracking-[0.2em] mb-4 block">Portfolio</span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">Our <span className="text-accent">Projects</span></h1>
            <p className="text-dark-200 text-lg max-w-2xl mx-auto">Showcasing our best work across industries and technologies.</p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding pt-0">
        <div className="container-custom">
          {isLoading ? (
            <LoadingSkeleton count={6} />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {data?.data?.map((project: any, i: number) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.08 }}
                  >
                    <Link to={`/projects/${project.slug}`} className="card-outline group block h-full overflow-hidden">
                      {project.main_image && (
                        <div className="relative -mx-6 -mt-6 mb-4 h-52 overflow-hidden">
                          <img src={project.main_image} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          <div className="absolute inset-0 bg-gradient-to-t from-dark-950 to-transparent opacity-60" />
                          {project.status && (
                            <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-xs font-medium bg-dark-900/80 backdrop-blur text-dark-200 border border-white/10">{project.status}</span>
                          )}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-2 mb-3">
                        {project.tags?.slice(0, 3).map((tag: string) => (
                          <span key={tag} className="tag-accent text-[10px]">{tag}</span>
                        ))}
                      </div>
                      <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-accent transition-colors">{project.title}</h3>
                      <p className="text-dark-200 text-sm line-clamp-2">{project.short_description}</p>
                      <div className="mt-3 text-xs text-dark-300">{project.category}</div>
                    </Link>
                  </motion.div>
                ))}
              </div>

              {data?.pagination && data.pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-12">
                  {Array.from({ length: data.pagination.totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => setSearchParams({ page: String(p), ...(category ? { category } : {}) })}
                      className={`w-10 h-10 rounded-lg text-sm font-medium transition-all ${
                        String(p) === page ? 'bg-accent text-[rgb(var(--ink-on-accent))]' : 'bg-white/5 text-dark-200 hover:bg-white/10'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
