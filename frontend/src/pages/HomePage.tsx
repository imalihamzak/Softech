import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Play } from 'lucide-react';
import { SEO } from '../components/seo/SEO';
import { organizationSchema, websiteSchema } from '../lib/seo-data';

const stats = [
  { value: '150+', label: 'Projects Delivered' },
  { value: '50+', label: 'Global Clients' },
  { value: '99%', label: 'Client Satisfaction' },
  { value: '8+', label: 'Years of Excellence' },
];

const heroHighlights = [
  { title: 'Strategy + execution', desc: 'Discovery, planning, and delivery stay aligned from day one.' },
  { title: 'Web, mobile, and AI', desc: 'Modern software built as one connected product system.' },
  { title: 'Support beyond delivery', desc: 'Post-launch help keeps performance and momentum moving.' },
];

const heroPillars = ['Web + Mobile', 'AI Enablement', 'End-to-End Support'];

const deliverySignals = [
  {
    label: 'Delivery cadence',
    value: 'Weekly',
    detail: 'Clear ownership and dependable weekly progress.',
    tone: 'text-orange-200',
  },
  {
    label: 'Client satisfaction',
    value: '99%',
    detail: 'Reliable quality and fast communication.',
    tone: 'text-accent',
  },
  {
    label: 'Projects shipped',
    value: '150+',
    detail: 'Products launched across SaaS and operations.',
    tone: 'text-orange-300',
  },
];

const heroOperatingPoints = [
  { label: 'Weekly planning', detail: 'Clear priorities and visible milestones.' },
  { label: 'Senior delivery', detail: 'Design, engineering, and QA stay aligned.' },
  { label: 'Launch support', detail: 'Release help and iteration stay covered.' },
];

const HomePageSections = lazy(() => import('./HomePageSections'));

const heroContainer = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.22,
    },
  },
};

const heroItem = {
  hidden: { opacity: 0, y: 22, filter: 'blur(10px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.72, ease: 'easeOut' },
  },
};

const heroPanel = {
  hidden: { opacity: 0, x: 42, scale: 0.98, filter: 'blur(12px)' },
  show: {
    opacity: 1,
    x: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.9, ease: 'easeOut', delay: 0.38 },
  },
};

function HomeSectionsFallback() {
  return (
    <div className="section-padding">
      <div className="container-custom">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-56 rounded-[28px] bg-white/[0.04] border border-white/[0.08] animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <SEO
        title="Premium Software Development & AI Solutions"
        description="SoftechInc.ai builds polished web, mobile, SaaS, and AI products with design, engineering, QA, launch, and post-release support in one accountable team."
        path="/"
        keywords={['software development company', 'AI solutions', 'SaaS development', 'web app development', 'mobile app development']}
        structuredData={[organizationSchema, websiteSchema]}
      />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-35" />
        <motion.div
          className="absolute -top-24 left-[4%] h-[20rem] w-[20rem] rounded-full blur-[120px] sm:h-[28rem] sm:w-[28rem]"
          style={{ background: 'var(--ambient-1)' }}
          animate={{ x: [0, 24, 0], y: [0, 18, 0], scale: [1, 1.06, 1] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute right-[4%] top-[10%] h-[20rem] w-[20rem] rounded-full blur-[120px] sm:h-[26rem] sm:w-[26rem]"
          style={{ background: 'var(--ambient-2)' }}
          animate={{ x: [0, -22, 0], y: [0, 20, 0], scale: [1, 1.08, 1] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        />

        <div className="home-hero-shell relative container-custom flex h-[100svh] flex-col px-5 pb-4 pt-[5.85rem] sm:px-8 sm:pb-5 sm:pt-[5.95rem] lg:px-12 lg:pb-6 lg:pt-[6.05rem]">
          <div className="flex flex-1">
            <motion.div
              className="home-hero-card relative flex h-full w-full overflow-hidden rounded-[32px] border px-5 py-5 sm:px-7 sm:py-6 lg:px-8 lg:py-7 xl:px-9"
              initial={{ opacity: 0, y: 24, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.82, ease: 'easeOut' }}
              style={{
                borderColor: 'var(--hero-card-border)',
                background: 'var(--hero-card-bg)',
                boxShadow: 'var(--hero-card-shadow)',
              }}
            >
              <div className="absolute inset-[1px] rounded-[33px] bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0))]" />
              <motion.div
                className="absolute inset-0 grid-bg opacity-[0.07]"
                animate={{ backgroundPosition: ['0px 0px', '60px 60px'] }}
                transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
              />
              <motion.div
                className="absolute -bottom-20 left-[4%] h-52 w-52 rounded-full blur-[95px]"
                style={{ background: 'var(--ambient-2)' }}
                animate={{ x: [0, 18, 0], y: [0, -16, 0], opacity: [0.72, 1, 0.72] }}
                transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.div
                className="absolute right-[7%] top-[14%] hidden h-16 w-16 rounded-full bg-accent/20 blur-[2px] lg:block"
                animate={{ y: [0, -10, 0], opacity: [0.36, 0.72, 0.36] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.div
                className="absolute bottom-[16%] right-[44%] hidden h-10 w-10 rounded-full bg-accent/14 blur-[1px] lg:block"
                animate={{ y: [0, 12, 0], opacity: [0.28, 0.62, 0.28] }}
                transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
              />

              <div className="home-hero-grid relative grid h-full items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(500px,0.94fr)] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_minmax(560px,0.96fr)]">
                <motion.div className="max-w-[39rem] self-center" variants={heroContainer} initial="hidden" animate="show">
                  <motion.div
                    variants={heroItem}
                    className="inline-flex items-center rounded-full border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-accent sm:text-[11px]"
                    style={{
                      borderColor: 'rgba(237, 119, 36, 0.28)',
                      background: 'linear-gradient(135deg, rgba(237, 119, 36, 0.08), rgba(255, 255, 255, 0.03))',
                    }}
                  >
                    Premium Product Delivery
                  </motion.div>

                  <div className="mt-4">
                    <motion.h1 className="home-hero-heading max-w-[14ch] text-[clamp(2.35rem,4.1vw,4.5rem)] font-bold leading-[0.93] tracking-[-0.055em] text-white" variants={heroContainer}>
                      <motion.span variants={heroItem} className="block">Ship polished products</motion.span>
                      <motion.span variants={heroItem} className="mt-1 block bg-gradient-to-r from-[rgb(248,180,133)] via-[rgb(237,119,36)] to-[rgb(214,98,21)] bg-clip-text text-transparent">
                        with less friction.
                      </motion.span>
                    </motion.h1>

                    <motion.p variants={heroItem} className="home-hero-copy mt-4 max-w-[29rem] text-[0.95rem] leading-relaxed text-dark-100 sm:text-[1rem]">
                      Softech gives SaaS teams one accountable partner for design, engineering, QA, launch, and post-release support.
                    </motion.p>

                    <motion.div variants={heroContainer} className="home-hero-pills mt-5 flex flex-wrap gap-2.5">
                      {heroPillars.map((capability) => (
                        <motion.span
                          key={capability}
                          variants={heroItem}
                          className="rounded-full border px-3.5 py-2 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-dark-100 sm:text-[0.72rem]"
                          style={{
                            borderColor: 'var(--surface-border-strong)',
                            background: 'linear-gradient(180deg, rgb(var(--dark-950) / 0.58) 0%, rgb(var(--dark-900) / 0.34) 100%)',
                          }}
                        >
                          {capability}
                        </motion.span>
                      ))}
                    </motion.div>
                  </div>

                  <motion.div variants={heroItem} className="home-hero-actions mt-6 flex flex-col items-start gap-3 sm:flex-row">
                    <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                      <Link to="/contact" className="btn-primary min-w-[205px] justify-center">
                        Start a Project <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </motion.div>
                    <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                      <Link to="/projects" className="btn-outline min-w-[205px] justify-center">
                        <Play className="h-4 w-4" /> View Our Work
                      </Link>
                    </motion.div>
                  </motion.div>

                  <motion.div variants={heroContainer} className="mt-5 grid w-full gap-2 sm:grid-cols-3 lg:hidden">
                    {deliverySignals.map((item) => (
                      <motion.div
                        key={item.label}
                        variants={heroItem}
                        className="rounded-[18px] border px-4 py-3 backdrop-blur-xl"
                        style={{
                          borderColor: 'var(--surface-border)',
                          background: 'linear-gradient(180deg, rgb(var(--dark-950) / 0.78) 0%, rgb(var(--dark-900) / 0.62) 100%)',
                        }}
                      >
                        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-dark-300">{item.label}</p>
                        <div className={`mt-1.5 text-[1.05rem] font-semibold ${item.tone}`}>{item.value}</div>
                      </motion.div>
                    ))}
                  </motion.div>
                </motion.div>

                <motion.div className="home-hero-panel-wrap hidden w-full self-center lg:justify-self-end lg:block" variants={heroPanel} initial="hidden" animate="show">
                  <motion.div
                    className="home-hero-panel relative overflow-hidden rounded-[28px] border px-5 py-5 backdrop-blur-xl xl:px-6"
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                    style={{
                      borderColor: 'var(--surface-border-strong)',
                      background: 'var(--hero-panel-bg)',
                      boxShadow: '0 20px 55px rgba(0,0,0,0.18)',
                    }}
                  >
                    <motion.div
                      className="absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-[rgba(248,180,133,0.72)] to-transparent"
                      animate={{ opacity: [0.42, 1, 0.42] }}
                      transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
                    />

                    <motion.div className="home-hero-panel-inner relative" variants={heroContainer} initial="hidden" animate="show">
                      <div className="home-hero-panel-top grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_172px]">
                        <motion.div variants={heroItem}>
                          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-accent">Operating Model</p>
                          <p className="home-hero-panel-title mt-2 max-w-[13ch] text-[1.3rem] font-semibold leading-tight text-white">
                            One partner.
                            <span className="block">Steady weekly delivery.</span>
                          </p>
                          <p className="home-hero-panel-copy mt-2 max-w-[22rem] text-[0.8rem] leading-relaxed text-dark-100">
                            Product teams stay moving while stakeholders stay informed with cleaner execution and fewer handoff gaps.
                          </p>
                        </motion.div>

                        <motion.div
                          variants={heroItem}
                          className="home-hero-panel-stat rounded-[20px] border px-4 py-4"
                          style={{
                            borderColor: 'var(--surface-border)',
                            background: 'var(--hero-panel-subtle-bg)',
                          }}
                        >
                          <p className="text-[0.64rem] font-semibold uppercase tracking-[0.18em] text-dark-300">
                            Client Satisfaction
                          </p>
                          <p className="mt-2 text-[1.8rem] font-semibold leading-none text-accent">99%</p>
                          <p className="mt-2 text-[0.73rem] leading-relaxed text-dark-100">
                            Responsive communication and dependable output.
                          </p>
                        </motion.div>
                      </div>

                      <motion.div
                        variants={heroItem}
                        className="home-hero-panel-band mt-4 rounded-[22px] border px-5 py-4"
                        style={{
                          borderColor: 'var(--surface-border)',
                          background: 'var(--hero-panel-subtle-bg)',
                        }}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-dark-300">
                              Engagement Structure
                            </p>
                            <p className="mt-2 text-[1.58rem] font-semibold leading-none text-white">End-to-end delivery</p>
                            <p className="mt-2 max-w-[22rem] text-[0.78rem] leading-relaxed text-dark-100">
                              Planning, design, engineering, QA, launch, and support stay connected in one workflow.
                            </p>
                          </div>

                          <div
                            className="min-w-[92px] rounded-[18px] border px-3 py-3 text-right"
                            style={{ borderColor: 'var(--surface-border)', background: 'linear-gradient(180deg, rgb(var(--dark-950) / 0.72) 0%, rgb(var(--dark-900) / 0.58) 100%)' }}
                          >
                            <p className="text-[1.2rem] font-semibold leading-none text-white">150+</p>
                            <p className="mt-1 text-[0.62rem] uppercase tracking-[0.16em] text-dark-300">Projects</p>
                          </div>
                        </div>
                      </motion.div>

                      <motion.div variants={heroContainer} className="home-hero-panel-points mt-4 grid grid-cols-3 gap-3">
                        {heroOperatingPoints.map((item) => (
                          <motion.div
                            key={item.label}
                            variants={heroItem}
                            className="home-hero-panel-point rounded-[18px] border px-4 py-3.5"
                            style={{
                              borderColor: 'var(--surface-border)',
                              background: 'var(--hero-panel-subtle-bg)',
                            }}
                          >
                            <p className="text-[0.64rem] font-semibold uppercase tracking-[0.18em] text-dark-300">
                              {item.label}
                            </p>
                            <p className="mt-2 text-[0.73rem] leading-relaxed text-dark-100">
                              {item.detail}
                            </p>
                          </motion.div>
                        ))}
                      </motion.div>
                    </motion.div>
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="relative min-h-[100svh] overflow-hidden border-y border-white/[0.06]">
        <div className="absolute inset-0 grid-bg opacity-[0.16]" />
        <div
          className="absolute left-[8%] top-[14%] h-[16rem] w-[16rem] rounded-full blur-[110px]"
          style={{ background: 'var(--ambient-1)' }}
        />
        <div
          className="absolute bottom-[10%] right-[8%] h-[18rem] w-[18rem] rounded-full blur-[120px]"
          style={{ background: 'var(--ambient-2)' }}
        />

        <div className="relative container-custom flex min-h-[100svh] items-center px-5 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
          <div className="grid w-full items-center gap-4 xl:grid-cols-[minmax(0,1.08fr)_minmax(360px,0.82fr)]">
            <div
              className="rounded-[30px] border px-5 py-6 sm:px-7 sm:py-7 lg:px-8 lg:py-8"
              style={{
                borderColor: 'var(--surface-border)',
                background: 'var(--public-feature-surface)',
                boxShadow: '0 24px 65px rgba(15, 23, 42, 0.14)',
              }}
            >
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-accent">What Teams Get</p>
              <h2 className="mt-3 max-w-[30rem] text-[1.7rem] font-semibold leading-tight text-white sm:text-[1.95rem] lg:text-[2.2rem]">
                A cleaner delivery model from planning to post-launch support.
              </h2>
              <p className="mt-3 max-w-[34rem] text-[0.92rem] leading-relaxed text-dark-100 sm:text-[0.97rem]">
                We combine product thinking, design precision, engineering discipline, and long-term support so teams can move
                faster without sacrificing polish.
              </p>

              <div className="mt-5 grid gap-3 md:grid-cols-3">
                {heroHighlights.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-[22px] border px-4 py-4 backdrop-blur-xl"
                    style={{ borderColor: 'var(--surface-border)', background: 'var(--public-feature-panel)' }}
                  >
                    <div className="mb-3 h-1 w-10 rounded-full bg-accent/70" />
                    <h3 className="text-[12px] font-semibold uppercase tracking-[0.18em] text-white">{item.title}</h3>
                    <p className="mt-2 text-[0.92rem] leading-relaxed text-dark-100">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex min-h-[164px] flex-col justify-between rounded-[24px] border px-5 py-5 backdrop-blur-xl lg:min-h-[178px]"
                  style={{
                    borderColor: 'var(--surface-border)',
                    background: 'var(--public-feature-panel)',
                    boxShadow: 'var(--panel-shadow)',
                  }}
                >
                  <div className="text-3xl font-bold text-accent md:text-[2rem]">{stat.value}</div>
                  <div className="text-sm uppercase tracking-[0.14em] text-dark-100">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Suspense fallback={<HomeSectionsFallback />}>
        <HomePageSections />
      </Suspense>
    </>
  );
}
