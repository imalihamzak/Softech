import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, User } from 'lucide-react';
import { fetchBlogBySlug } from '../lib/api';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import { SEO, SITE_URL, absoluteUrl, truncateDescription } from '../components/seo/SEO';
import { breadcrumbSchema } from '../lib/seo-data';

export default function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: blog, isLoading } = useQuery({
    queryKey: ['blog', slug],
    queryFn: () => fetchBlogBySlug(slug!),
    enabled: !!slug,
  });

  if (isLoading) return <div className="pt-32 container-custom px-4"><LoadingSkeleton count={1} /></div>;
  if (!blog) return <div className="pt-32 container-custom px-4 text-center text-dark-400 py-20">Blog post not found</div>;

  return (
    <>
      <SEO
        title={blog.meta_title || blog.title}
        description={blog.meta_description || truncateDescription(blog.excerpt || `${blog.title} from the SoftechInc.ai blog`)}
        path={`/blog/${blog.slug}`}
        image={blog.featured_image}
        type="article"
        keywords={Array.isArray(blog.tags) ? blog.tags : [blog.category].filter(Boolean)}
        publishedTime={blog.published_at}
        modifiedTime={blog.updated_at}
        structuredData={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Blog', path: '/blog' },
            { name: blog.title, path: `/blog/${blog.slug}` },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: blog.title,
            description: blog.meta_description || blog.excerpt,
            image: blog.featured_image ? absoluteUrl(blog.featured_image) : undefined,
            datePublished: blog.published_at,
            dateModified: blog.updated_at || blog.published_at,
            author: {
              '@type': 'Person',
              name: blog.author || 'Softech Inc',
            },
            publisher: {
              '@type': 'Organization',
              name: 'Softech Inc',
              logo: {
                '@type': 'ImageObject',
                url: absoluteUrl('/softech-logo-exact.png'),
              },
            },
            mainEntityOfPage: `${SITE_URL}/blog/${blog.slug}`,
          },
        ]}
      />

      <article>
        <section className="public-detail-hero">
          <div className="absolute inset-0 grid-bg" />
          <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-accent/[0.04] rounded-full blur-[128px]" />
          <div className="relative container-custom px-4 sm:px-6 lg:px-8 max-w-4xl">
            <Link to="/blog" className="inline-flex items-center gap-2 text-dark-200 hover:text-accent mb-8 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back to Blog
            </Link>
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
              <span className="text-accent text-xs font-medium uppercase tracking-wider">{blog.category}</span>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mt-2 mb-4 leading-tight">{blog.title}</h1>
              <p className="text-dark-200 text-lg mb-6">{blog.excerpt}</p>
              <div className="flex items-center gap-6 text-sm text-dark-300">
                <div className="flex items-center gap-1.5"><User className="w-4 h-4" /> {blog.author}</div>
                <div className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {blog.read_time}</div>
                {blog.published_at && <span>{new Date(blog.published_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>}
              </div>
              {blog.tags && blog.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {blog.tags.map((tag: string) => (
                    <span key={tag} className="tag-accent">{tag}</span>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </section>

        {blog.featured_image && (
          <div className="container-custom px-4 sm:px-6 lg:px-8 max-w-4xl mb-12">
            <div className="rounded-2xl overflow-hidden border border-white/10">
              <img src={blog.featured_image} alt={blog.title} className="w-full h-auto max-h-[450px] object-cover" />
            </div>
          </div>
        )}

        <div className="container-custom px-4 sm:px-6 lg:px-8 max-w-4xl pb-20">
          <div
            className="prose prose-lg max-w-none text-dark-300 leading-relaxed
              prose-headings:text-white prose-headings:font-bold
              prose-a:text-accent prose-a:no-underline hover:prose-a:underline
              prose-strong:text-white
              prose-code:text-accent-300 prose-code:bg-white/5 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded
              prose-pre:bg-dark-900 prose-pre:border prose-pre:border-white/10 prose-pre:rounded-xl
              prose-img:rounded-xl prose-img:border prose-img:border-white/10"
            dangerouslySetInnerHTML={{ __html: blog.content }}
          />
        </div>
      </article>
    </>
  );
}
