import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Clock, ArrowRight } from 'lucide-react';
import { fetchBlogs, fetchBlogCategories } from '../lib/api';
import SectionHeading from '../components/ui/SectionHeading';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import { cn } from '../lib/cn';
import { SEO, SITE_URL } from '../components/seo/SEO';
import { breadcrumbSchema } from '../lib/seo-data';

export default function BlogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = searchParams.get('page') || '1';
  const category = searchParams.get('category') || '';

  const { data, isLoading } = useQuery({
    queryKey: ['blogs', page, category],
    queryFn: () => fetchBlogs({ page, ...(category ? { category } : {}) }),
  });

  const { data: categories } = useQuery({
    queryKey: ['blog-categories'],
    queryFn: fetchBlogCategories,
  });

  return (
    <>
      <SEO
        title="Software Development & AI Blog"
        description="Read SoftechInc.ai insights on software development, AI, product engineering, digital transformation, and building scalable web and mobile products."
        path="/blog"
        keywords={['software development blog', 'AI blog', 'product engineering', 'digital transformation']}
        structuredData={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Blog', path: '/blog' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'Blog',
            name: 'SoftechInc.ai Blog',
            url: `${SITE_URL}/blog`,
          },
        ]}
      />

      <section className="public-page-hero">
        <div className="absolute inset-0 grid-bg" />
        <div className="absolute top-1/3 right-1/3 w-96 h-96 bg-purple-600/15 rounded-full blur-[128px]" />
        <div className="public-page-hero-inner">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider text-brand-400 bg-brand-500/10 border border-brand-500/20 mb-4">Blog</span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">Insights & <span className="text-gradient">Articles</span></h1>
            <p className="text-dark-400 text-lg max-w-2xl mx-auto">Deep dives into technology, development best practices, and industry trends.</p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding pt-0">
        <div className="container-custom">
          {categories && categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-10">
              <button
                onClick={() => setSearchParams({})}
                className={cn('px-4 py-2 rounded-lg text-sm font-medium transition-all', !category ? 'bg-brand-600 text-white' : 'bg-white/5 text-dark-400 hover:bg-white/10')}
              >
                All
              </button>
              {categories.map((cat: string) => (
                <button
                  key={cat}
                  onClick={() => setSearchParams({ category: cat })}
                  className={cn('px-4 py-2 rounded-lg text-sm font-medium transition-all', category === cat ? 'bg-brand-600 text-white' : 'bg-white/5 text-dark-400 hover:bg-white/10')}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {isLoading ? (
            <LoadingSkeleton count={6} />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {data?.data?.map((blog: any, i: number) => (
                  <motion.div
                    key={blog.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.08 }}
                  >
                    <Link to={`/blog/${blog.slug}`} className="glass-card group block h-full">
                      {blog.featured_image && (
                        <div className="relative -mx-6 -mt-6 mb-4 h-48 overflow-hidden">
                          <img src={blog.featured_image} alt={blog.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        </div>
                      )}
                      <span className="text-brand-400 text-xs font-medium uppercase tracking-wider">{blog.category}</span>
                      <h3 className="text-lg font-semibold text-white mt-2 mb-2 group-hover:text-brand-400 transition-colors line-clamp-2">{blog.title}</h3>
                      <p className="text-dark-400 text-sm line-clamp-2 mb-4">{blog.excerpt}</p>
                      <div className="flex items-center justify-between text-xs text-dark-500">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {blog.read_time}
                        </div>
                        <span>{blog.author}</span>
                      </div>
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
                      className={`w-10 h-10 rounded-lg text-sm font-medium transition-all ${String(p) === page ? 'bg-brand-600 text-white' : 'bg-white/5 text-dark-400 hover:bg-white/10'}`}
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
