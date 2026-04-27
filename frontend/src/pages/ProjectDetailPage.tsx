import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, CircleDot, Film, Image as ImageIcon, Layers3, Target, Trophy, Wrench, X } from 'lucide-react';
import { fetchProjectBySlug } from '../lib/api';
import { getProjectCoverImage, getProjectGalleryMedia } from '../lib/project-media';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import { SEO, SITE_URL, absoluteUrl, truncateDescription } from '../components/seo/SEO';
import { breadcrumbSchema } from '../lib/seo-data';

function normalizeList(value: unknown) {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }

  if (typeof value === 'object') {
    return Object.values(value).flat().filter(Boolean);
  }

  return [];
}

function getItemText(item: unknown) {
  if (typeof item === 'string') {
    return item;
  }

  if (item && typeof item === 'object') {
    const record = item as Record<string, unknown>;
    const label = record.title || record.name || record.metric || record.challenge || record.description;

    if (typeof label === 'string') {
      return label;
    }

    return JSON.stringify(item);
  }

  return String(item ?? '');
}

export default function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [activeImageIndex, setActiveImageIndex] = useState<number | null>(null);
  const [imageDirection, setImageDirection] = useState(0);
  const { data: project, isLoading } = useQuery({
    queryKey: ['project', slug],
    queryFn: () => fetchProjectBySlug(slug!),
    enabled: !!slug,
  });

  const coverImage = project ? getProjectCoverImage(project.main_image, project.images) : null;
  const galleryMedia = project ? getProjectGalleryMedia(project.main_image, project.images) : [];
  const galleryImages = galleryMedia.filter((item) => item.type === 'image');
  const galleryVideos = galleryMedia.filter((item) => item.type === 'video');
  const allImages = coverImage
    ? [
        {
          id: `cover-${coverImage}`,
          type: 'image' as const,
          url: coverImage,
          poster: null,
          filename: null,
          originalName: 'Cover image',
          isCover: true,
          sortOrder: -1,
        },
        ...galleryImages,
      ]
    : galleryImages;
  const visibleImages = galleryImages.slice(0, 4);
  const imageCount = allImages.length;
  const videoCount = galleryVideos.length;
  const activeImage = activeImageIndex !== null ? allImages[activeImageIndex] : null;

  function openImage(url: string) {
    const nextIndex = allImages.findIndex((item) => item.url === url);
    setImageDirection(0);
    setActiveImageIndex(nextIndex >= 0 ? nextIndex : 0);
  }

  function showPreviousImage() {
    if (imageCount === 0) {
      return;
    }

    setImageDirection(-1);
    setActiveImageIndex((current) => (current === null ? imageCount - 1 : (current - 1 + imageCount) % imageCount));
  }

  function showNextImage() {
    if (imageCount === 0) {
      return;
    }

    setImageDirection(1);
    setActiveImageIndex((current) => (current === null ? 0 : (current + 1) % imageCount));
  }

  useEffect(() => {
    if (activeImageIndex === null) {
      return;
    }

    if (imageCount === 0) {
      setActiveImageIndex(null);
      return;
    }

    if (activeImageIndex >= imageCount) {
      setActiveImageIndex(imageCount - 1);
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveImageIndex(null);
      }

      if (event.key === 'ArrowLeft') {
        setImageDirection(-1);
        setActiveImageIndex((current) => (current === null ? imageCount - 1 : (current - 1 + imageCount) % imageCount));
      }

      if (event.key === 'ArrowRight') {
        setImageDirection(1);
        setActiveImageIndex((current) => (current === null ? 0 : (current + 1) % imageCount));
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeImageIndex, imageCount]);

  if (isLoading) return <div className="pt-32 container-custom px-4"><LoadingSkeleton count={1} /></div>;
  if (!project) return <div className="pt-32 container-custom px-4 text-center text-dark-400 py-20">Project not found</div>;

  const tags = normalizeList(project.tags);
  const features = normalizeList(project.key_features);
  const technologies = normalizeList(project.technologies);
  const challenges = normalizeList(project.challenges);
  const results = normalizeList(project.results);

  return (
    <>
      <SEO
        title={project.meta_title || project.title}
        description={project.meta_description || truncateDescription(project.short_description || project.description || `${project.title} project by Softech Inc`)}
        path={`/projects/${project.slug}`}
        image={coverImage}
        keywords={[project.title, project.category, 'software project', 'Softech Inc'].filter(Boolean)}
        structuredData={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Projects', path: '/projects' },
            { name: project.title, path: `/projects/${project.slug}` },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'CreativeWork',
            name: project.title,
            description: project.short_description || project.description,
            url: `${SITE_URL}/projects/${project.slug}`,
            image: coverImage ? absoluteUrl(coverImage) : undefined,
            creator: {
              '@type': 'Organization',
              name: 'Softech Inc',
              url: SITE_URL,
            },
          },
        ]}
      />

      <section className="public-detail-hero">
        <div className="absolute inset-0 grid-bg" />
        <div className="absolute left-[10%] top-24 h-80 w-80 rounded-full bg-accent/10 blur-[120px]" />
        <div className="absolute bottom-0 right-[8%] h-96 w-96 rounded-full bg-dark-500/20 blur-[140px]" />

        <div className="relative container-custom">
          <Link to="/projects" className="mb-8 inline-flex items-center gap-2 text-sm text-dark-200 transition-colors hover:text-accent">
            <ArrowLeft className="h-4 w-4" /> Back to Projects
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="overflow-hidden rounded-[36px] border"
            style={{
              borderColor: 'var(--hero-card-border)',
              background: 'var(--hero-card-bg)',
              boxShadow: 'var(--hero-card-shadow)',
            }}
          >
            <div className="grid gap-0 lg:grid-cols-[0.95fr_1.05fr]">
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-10">
                <div>
                  <div className="mb-5 flex flex-wrap gap-2">
                    {tags.slice(0, 5).map((tag: any) => (
                      <span key={getItemText(tag)} className="tag-accent">{getItemText(tag)}</span>
                    ))}
                  </div>

                  <span className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Project Case Study</span>
                  <h1 className="mt-5 text-4xl font-bold leading-tight text-white md:text-5xl lg:text-6xl">{project.title}</h1>
                  <p className="mt-6 max-w-2xl text-base leading-8 text-dark-200 md:text-lg">{project.short_description}</p>
                </div>

                <div className="mt-8 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-white/10 bg-dark-950/35 p-4">
                    <div className="text-xs uppercase tracking-[0.16em] text-dark-300">Category</div>
                    <div className="mt-2 text-sm font-semibold text-white">{project.category || 'Project'}</div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-dark-950/35 p-4">
                    <div className="text-xs uppercase tracking-[0.16em] text-dark-300">Status</div>
                    <div className="mt-2 text-sm font-semibold capitalize text-white">{project.status || 'completed'}</div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-dark-950/35 p-4">
                    <div className="text-xs uppercase tracking-[0.16em] text-dark-300">Media</div>
                    <div className="mt-2 text-sm font-semibold text-white">{imageCount} image{imageCount === 1 ? '' : 's'}{videoCount ? `, ${videoCount} video${videoCount === 1 ? '' : 's'}` : ''}</div>
                  </div>
                </div>
              </div>

              <div className="min-h-[320px] border-t border-white/10 bg-dark-950/35 lg:border-l lg:border-t-0">
                {coverImage ? (
                  <img src={coverImage} alt={project.title} className="h-full min-h-[320px] w-full object-cover" />
                ) : (
                  <div className="flex h-full min-h-[320px] items-center justify-center text-dark-300">
                    <ImageIcon className="h-10 w-10" />
                  </div>
                )}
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
                <div
                  className="prose prose-invert mt-5 max-w-none text-dark-200 prose-headings:text-white prose-p:leading-8 prose-strong:text-white"
                  dangerouslySetInnerHTML={{ __html: project.description }}
                />
              </div>

              {features.length > 0 && (
                <div>
                  <div className="mb-6">
                    <span className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Built Into The Product</span>
                    <h2 className="mt-3 text-2xl font-bold text-white">Key Features</h2>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {features.map((feature: any, index: number) => (
                      <motion.div
                        key={`${getItemText(feature)}-${index}`}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.45, delay: index * 0.04 }}
                        className="card-outline flex items-start gap-4"
                      >
                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                          <CheckCircle2 className="h-4 w-4" />
                        </div>
                        <span className="text-sm leading-7 text-dark-200">{getItemText(feature)}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {challenges.length > 0 && (
                <div>
                  <div className="mb-6">
                    <span className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Problem Solving</span>
                    <h2 className="mt-3 text-2xl font-bold text-white">Challenges & Solutions</h2>
                  </div>
                  <div className="space-y-4">
                    {challenges.map((challenge: any, index: number) => (
                      <div key={`${getItemText(challenge)}-${index}`} className="card-outline flex items-start gap-4">
                        <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent/25 text-accent">
                          <Target className="h-4 w-4" />
                        </div>
                        <p className="text-sm leading-7 text-dark-200">{getItemText(challenge)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {visibleImages.length > 0 && (
                <div>
                  <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Project Media</span>
                      <h2 className="mt-3 text-2xl font-bold text-white">Gallery</h2>
                    </div>
                    {imageCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setImageDirection(0);
                          setActiveImageIndex(0);
                        }}
                        className="inline-flex w-fit items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-accent transition hover:border-accent/45 hover:bg-accent/15"
                      >
                        <ImageIcon className="h-4 w-4" />
                        View all images ({imageCount})
                      </button>
                    )}
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {visibleImages.map((item, index) => (
                      <motion.button
                        key={`${item.type}-${item.url}-${index}`}
                        type="button"
                        onClick={() => openImage(item.url)}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.45, delay: index * 0.04 }}
                        className="group overflow-hidden rounded-[28px] border border-white/10 bg-dark-900/50 text-left transition hover:border-accent/35"
                      >
                        <div className="relative h-72 overflow-hidden bg-dark-950">
                          <img src={item.url} alt={`${project.title} screenshot ${index + 1}`} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                          {index === visibleImages.length - 1 && imageCount > visibleImages.length && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-dark-950/72 px-5 text-center backdrop-blur-sm">
                              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-white">
                                <ImageIcon className="h-4 w-4 text-accent" />
                                View all images
                              </span>
                              <span className="mt-3 text-sm font-semibold text-dark-100">{imageCount} image{imageCount === 1 ? '' : 's'}</span>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2 px-5 py-4 text-sm text-dark-300">
                          <ImageIcon className="h-4 w-4 text-accent" />
                          Screenshot {index + 1}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {galleryVideos.length > 0 && (
                <div>
                  <div className="mb-6">
                    <span className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Project Videos</span>
                    <h2 className="mt-3 text-2xl font-bold text-white">Video Walkthroughs</h2>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {galleryVideos.map((item, index) => (
                      <motion.div
                        key={`${item.type}-${item.url}-${index}`}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.45, delay: index * 0.04 }}
                        className="overflow-hidden rounded-[28px] border border-white/10 bg-dark-900/50"
                      >
                        <video src={item.url} controls className="h-72 w-full bg-dark-950 object-cover" />
                        <div className="flex items-center gap-2 px-5 py-4 text-sm text-dark-300">
                          <Film className="h-4 w-4 text-accent" />
                          Project video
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
                    <Layers3 className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-white">Project Snapshot</h2>
                    <p className="text-xs text-dark-300">Delivery details</p>
                  </div>
                </div>
                <div className="mt-6 space-y-3">
                  <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-dark-950/35 px-4 py-3 text-sm">
                    <span className="text-dark-300">Category</span>
                    <span className="font-semibold text-white">{project.category || '-'}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-dark-950/35 px-4 py-3 text-sm">
                    <span className="text-dark-300">Status</span>
                    <span className="font-semibold capitalize text-white">{project.status || '-'}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-dark-950/35 px-4 py-3 text-sm">
                    <span className="text-dark-300">Features</span>
                    <span className="font-semibold text-white">{features.length}</span>
                  </div>
                </div>
              </div>

              {technologies.length > 0 && (
                <div className="card-outline">
                  <div className="mb-5 flex items-center gap-3">
                    <Wrench className="h-5 w-5 text-accent" />
                    <h3 className="font-semibold text-white">Technologies</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {technologies.map((tech: any, index: number) => (
                      <span key={`${getItemText(tech)}-${index}`} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-dark-200">
                        {getItemText(tech)}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {results.length > 0 && (
                <div className="card-outline">
                  <div className="mb-5 flex items-center gap-3">
                    <Trophy className="h-5 w-5 text-accent" />
                    <h3 className="font-semibold text-white">Results</h3>
                  </div>
                  <ul className="space-y-3">
                    {results.map((result: any, index: number) => (
                      <li key={`${getItemText(result)}-${index}`} className="flex items-start gap-3 text-sm leading-6 text-dark-200">
                        <CircleDot className="mt-1 h-4 w-4 shrink-0 text-accent" />
                        {getItemText(result)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="card-outline">
                <h3 className="font-semibold text-white">Need something similar?</h3>
                <p className="mt-3 text-sm leading-7 text-dark-200">Tell us what you want to build and we will help shape the best path forward.</p>
                <Link to="/contact" className="btn-primary mt-5">
                  Start a Project <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {activeImage && (
          <motion.div
            className="fixed inset-0 z-[100] flex flex-col bg-dark-950/96 text-white backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.26, ease: 'easeOut' }}
          >
          <motion.div
            className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-4 sm:px-6"
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Project Gallery</div>
              <div className="mt-1 truncate text-sm text-dark-200">
                {activeImageIndex !== null ? activeImageIndex + 1 : 1} of {imageCount} images
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveImageIndex(null)}
              aria-label="Close gallery"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition hover:border-accent/40 hover:text-accent"
            >
              <X className="h-5 w-5" />
            </button>
          </motion.div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 py-6 sm:px-20">
            <motion.button
              type="button"
              onClick={showPreviousImage}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-dark-950/70 text-white shadow-2xl backdrop-blur transition hover:border-accent/40 hover:text-accent sm:left-6 sm:h-12 sm:w-12"
              initial={{ opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <ArrowLeft className="h-5 w-5" />
            </motion.button>

            <div className="relative flex h-full w-full min-w-0 items-center justify-center overflow-hidden">
              <AnimatePresence initial={false} custom={imageDirection} mode="wait">
                <motion.img
                  key={`${activeImage.url}-${activeImageIndex}`}
                  custom={imageDirection}
                  src={activeImage.url}
                  alt={`${project.title} full gallery image ${activeImageIndex !== null ? activeImageIndex + 1 : 1}`}
                  className="absolute max-h-full max-w-full rounded-2xl object-contain shadow-2xl"
                  variants={{
                    enter: (direction: number) => ({
                      opacity: 0,
                      x: direction === 0 ? 0 : direction > 0 ? 90 : -90,
                      scale: 0.98,
                    }),
                    center: {
                      opacity: 1,
                      x: 0,
                      scale: 1,
                    },
                    exit: (direction: number) => ({
                      opacity: 0,
                      x: direction === 0 ? 0 : direction > 0 ? -90 : 90,
                      scale: 0.98,
                    }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: 'spring', stiffness: 210, damping: 28, mass: 0.9 }}
                />
              </AnimatePresence>
            </div>

            <motion.button
              type="button"
              onClick={showNextImage}
              aria-label="Next image"
              className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-dark-950/70 text-white shadow-2xl backdrop-blur transition hover:border-accent/40 hover:text-accent sm:right-6 sm:h-12 sm:w-12"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <ArrowRight className="h-5 w-5" />
            </motion.button>
          </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
