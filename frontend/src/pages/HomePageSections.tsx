import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Cpu,
  Globe,
  HeartHandshake,
  Layers,
  Lightbulb,
  Quote,
  Rocket,
  Search,
  Shield,
  Zap,
} from 'lucide-react';
import { fetchFeaturedBlogs, fetchFeaturedProjects, fetchServices, fetchTestimonials } from '../lib/api';
import SectionHeading from '../components/ui/SectionHeading';

const clientLogos = [
  'TechCorp', 'Innovate AI', 'DataStream', 'CloudNex', 'PixelForge',
  'NeuralWorks', 'CyberFlow', 'QuantumEdge',
];

const process = [
  { num: '01', title: 'Discovery', desc: 'Deep dive into your vision, goals, and technical requirements to craft the right product direction.', icon: Search },
  { num: '02', title: 'Design', desc: 'Shape interfaces and user journeys that feel premium, intuitive, and ready for real customers.', icon: Lightbulb },
  { num: '03', title: 'Develop', desc: 'Build scalable systems with modern engineering standards, product thinking, and delivery discipline.', icon: Code2 },
  { num: '04', title: 'Deliver', desc: 'Launch with confidence, then keep improving with dependable support after release.', icon: Rocket },
];

const techStack = [
  'React', 'Next.js', 'TypeScript', 'Node.js', 'Python', 'AWS',
  'Docker', 'PostgreSQL', 'MongoDB', 'GraphQL', 'Tailwind CSS', 'Flutter',
  'TensorFlow', 'Kubernetes', 'Redis', 'Firebase',
];

const whyUs = [
  { title: 'On-Time Delivery', desc: 'We respect deadlines and keep scope, communication, and execution moving in the same direction.', icon: Rocket },
  { title: 'Dedicated Teams', desc: 'You get focused product and engineering support, not fragmented handoffs between disconnected vendors.', icon: HeartHandshake },
  { title: 'Scalable Architecture', desc: 'Solutions are built to grow with your roadmap, your traffic, and your team.', icon: Layers },
  { title: 'Post-Launch Support', desc: 'We stay involved after launch with optimization, fixes, and support that keep momentum high.', icon: Shield },
];

const industries = [
  'Healthcare', 'Fintech', 'E-Commerce', 'Education',
  'Real Estate', 'Logistics', 'SaaS', 'AI & ML',
];

const featuredTestimonials = [
  {
    id: 'greg-horton',
    name: 'Greg Horton',
    title: 'Director',
    company: 'Mastery Martial Art',
    text: 'We have worked together for a long time, and that consistency comes from trust. Softech Inc understands our concerns quickly, communicates clearly, and delivers solutions that fit the business instead of just checking development boxes.',
  },
  {
    id: 'matt-powell',
    name: 'Matt Powell',
    title: 'CEO',
    company: 'Stick & Tin LLC / Shynabal Digital',
    text: 'Their team goes beyond development. They helped us think through scaling, product direction, and how the final experience should perform in the real world. That broader mindset made a big difference for us.',
  },
  {
    id: 'rob-ross',
    name: 'Rob Ross',
    title: 'CEO',
    company: 'Think Smart Inc',
    text: 'Softech Inc took the time to understand exactly what we wanted and then executed with focus. The process was smooth, the communication was strong, and the end result felt polished from day one.',
  },
  {
    id: 'ramesh-dontha',
    name: 'Ramesh Dontha',
    title: 'Author',
    company: 'The 60 Minutes Startup',
    text: 'What stood out most was how quickly they understood the bigger goal behind the project. They brought structure, clarity, and dependable execution, which made the entire engagement far more productive.',
  },
  {
    id: 'seema-pabla',
    name: 'Seema Pabla',
    title: 'Director of Science',
    company: 'King Charles School UK',
    text: 'They listened carefully, understood our priorities, and turned complex requirements into a solution that felt practical and well considered. The support extended well beyond simply building the product.',
  },
  {
    id: 'dalibar-cornal',
    name: 'Dalibar Cornal',
    title: 'CEO',
    company: 'AI Data s.r.o',
    text: 'Softech Inc approached our work like a true long-term partner. From development to scaling conversations, they stayed thoughtful, responsive, and genuinely invested in helping us move forward with confidence.',
  },
];

const iconMap: Record<string, any> = {
  zap: Zap,
  shield: Shield,
  cpu: Cpu,
  globe: Globe,
  code: Code2,
  layers: Layers,
};

function getIcon(name?: string) {
  if (!name) return Code2;
  const key = name.toLowerCase().replace(/[^a-z]/g, '');
  return iconMap[key] || Code2;
}

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
};

export default function HomePageSections() {
  const { data: services, isLoading: loadingServices } = useQuery({ queryKey: ['services'], queryFn: fetchServices });
  const { data: projects, isLoading: loadingProjects } = useQuery({ queryKey: ['featured-projects'], queryFn: fetchFeaturedProjects });
  const { data: blogs } = useQuery({ queryKey: ['featured-blogs'], queryFn: fetchFeaturedBlogs });
  const { data: testimonials } = useQuery({ queryKey: ['testimonials'], queryFn: fetchTestimonials });

  const displayTestimonials = testimonials && testimonials.length > 0 ? testimonials : featuredTestimonials;

  return (
    <>
      <section className="section-deferred section-padding">
        <div className="container-custom">
          <SectionHeading
            label="What We Do"
            title="Services that drive growth."
            description="End-to-end software development services designed to transform your business with technology."
          />
          {loadingServices ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => <div key={i} className="h-64 rounded-2xl bg-dark-800/50 animate-pulse" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {services?.slice(0, 6).map((service: any, i: number) => {
                const Icon = getIcon(service.icon);

                return (
                  <motion.div key={service.id} {...fadeUp} transition={{ duration: 0.5, delay: i * 0.08 }}>
                    <Link to={`/services/${service.slug}`} className="card-outline group block h-full">
                      <div className="w-11 h-11 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center mb-5 group-hover:bg-accent/20 transition-colors duration-500">
                        <Icon className="w-5 h-5 text-accent" />
                      </div>
                      <h3 className="text-lg font-semibold text-white mb-3 group-hover:text-accent transition-colors duration-300">{service.title}</h3>
                      <p className="text-dark-200 text-sm leading-relaxed line-clamp-3">{service.description}</p>
                      <div className="mt-5 flex items-center gap-1.5 text-accent text-xs font-medium uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        Learn More <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
          <motion.div {...fadeUp} className="text-center mt-14">
            <Link to="/services" className="btn-outline text-xs">
              All Services <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="section-deferred section-padding bg-dark-900/30">
        <div className="container-custom">
          <SectionHeading label="Our Process" title="How we bring ideas to life." />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {process.map((step, i) => (
              <motion.div key={step.num} {...fadeUp} transition={{ duration: 0.5, delay: i * 0.1 }} className="card-outline relative group">
                <span className="text-[5rem] font-bold leading-none text-white/[0.03] absolute top-4 right-4 group-hover:text-accent/[0.06] transition-colors duration-500">{step.num}</span>
                <div className="relative">
                  <step.icon className="w-6 h-6 text-accent mb-5" />
                  <h3 className="text-lg font-semibold text-white mb-3">{step.title}</h3>
                  <p className="text-dark-200 text-sm leading-relaxed">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-deferred section-padding">
        <div className="container-custom">
          <SectionHeading
            label="Our Work"
            title="Selected projects."
            description="A curated selection of our most impactful work across industries."
          />
          {loadingProjects ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {[1, 2].map((i) => <div key={i} className="h-80 rounded-2xl bg-dark-800/50 animate-pulse" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {projects?.slice(0, 4).map((project: any, i: number) => (
                <motion.div key={project.id} {...fadeUp} transition={{ duration: 0.5, delay: i * 0.1 }}>
                  <Link to={`/projects/${project.slug}`} className="group block relative overflow-hidden rounded-2xl border border-white/[0.06] hover:border-accent/20 transition-all duration-500">
                    {project.main_image ? (
                      <div className="h-72 md:h-80 overflow-hidden">
                        <img
                          src={project.main_image}
                          alt={project.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/40 to-transparent" />
                      </div>
                    ) : (
                      <div className="h-72 md:h-80 bg-dark-800/50" />
                    )}
                    <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                      <div className="flex flex-wrap gap-2 mb-3">
                        {project.tags?.slice(0, 3).map((tag: string) => (
                          <span key={tag} className="tag-accent text-[10px]">{tag}</span>
                        ))}
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2 group-hover:text-accent transition-colors duration-300">{project.title}</h3>
                      <p className="text-dark-100 text-sm line-clamp-2">{project.short_description}</p>
                    </div>
                    <div className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:bg-accent">
                      <ArrowUpRight className="w-4 h-4 text-white group-hover:text-[rgb(var(--ink-on-accent))]" />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
          <motion.div {...fadeUp} className="text-center mt-14">
            <Link to="/projects" className="btn-outline text-xs">
              View All Projects <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="section-deferred py-20 border-y border-white/[0.06]">
        <div className="container-custom px-5 sm:px-8 lg:px-12">
          <motion.div {...fadeUp} className="text-center mb-14">
            <p className="text-accent text-xs font-semibold uppercase tracking-[0.2em] mb-4">Tech Stack</p>
            <h2 className="text-3xl md:text-4xl font-bold">Technologies we master.</h2>
          </motion.div>
          <motion.div {...fadeUp} className="flex flex-wrap justify-center gap-3">
            {techStack.map((tech) => (
              <span key={tech} className="px-5 py-2.5 rounded-full border border-white/[0.08] text-sm text-dark-100 font-medium hover:border-accent/40 hover:text-accent transition-all duration-300 cursor-default">
                {tech}
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="section-deferred section-padding">
        <div className="container-custom">
          <SectionHeading label="Why Us" title="Why companies choose Softech Inc." />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {whyUs.map((item, i) => (
              <motion.div key={item.title} {...fadeUp} transition={{ duration: 0.5, delay: i * 0.1 }} className="card-outline flex gap-5">
                <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
                  <p className="text-dark-200 text-sm leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-deferred section-padding bg-dark-900/30">
        <div className="container-custom">
          <SectionHeading
            label="Testimonials"
            title="What our clients say."
            description="Long-term relationships built on clarity, execution, and support that goes beyond shipping code."
          />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {displayTestimonials.slice(0, 6).map((testimonial: any, i: number) => (
              <motion.div key={testimonial.id || testimonial.name} {...fadeUp} transition={{ duration: 0.5, delay: i * 0.08 }} className="card-outline">
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: testimonial.rating || 5 }).map((_, j) => (
                      <span key={j} className="text-accent text-sm">&#9733;</span>
                    ))}
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-accent/20 bg-accent/10 text-accent">
                    <Quote className="h-4 w-4" />
                  </div>
                </div>
                <p className="text-dark-100 text-sm leading-relaxed mb-6">"{testimonial.text}"</p>
                <div className="pt-5 border-t border-white/[0.06]">
                  <div className="text-white font-medium text-sm">{testimonial.name}</div>
                  <div className="mt-1 text-dark-300 text-xs uppercase tracking-[0.14em]">
                    {testimonial.title}{testimonial.company ? ` · ${testimonial.company}` : ''}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-deferred py-16 border-b border-white/[0.06] overflow-hidden">
        <div className="container-custom px-5 sm:px-8 lg:px-12 mb-8">
          <p className="text-dark-300 text-xs font-medium uppercase tracking-[0.2em] text-center">Trusted by Industry Leaders</p>
        </div>
        <div className="relative">
          <div className="flex animate-marquee will-change-transform">
            {[...clientLogos, ...clientLogos].map((name, i) => (
              <div key={`${name}-${i}`} className="flex-shrink-0 mx-12 flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center">
                  <span className="text-accent text-xs font-bold">{name.charAt(0)}</span>
                </div>
                <span className="text-dark-200 text-sm font-medium whitespace-nowrap">{name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-deferred py-20 border-b border-white/[0.06]">
        <div className="container-custom px-5 sm:px-8 lg:px-12">
          <motion.div {...fadeUp} className="text-center mb-14">
            <p className="text-accent text-xs font-semibold uppercase tracking-[0.2em] mb-4">Industries</p>
            <h2 className="text-3xl md:text-4xl font-bold">Domains we specialize in.</h2>
          </motion.div>
          <motion.div {...fadeUp} className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {industries.map((industry) => (
              <div key={industry} className="card-outline text-center group cursor-default">
                <h3 className="text-white font-semibold group-hover:text-accent transition-colors duration-300">{industry}</h3>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {blogs && blogs.length > 0 && (
        <section className="section-deferred section-padding">
          <div className="container-custom">
            <SectionHeading label="Insights" title="From our blog." description="Perspectives on technology, engineering, and building great products." />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {blogs.slice(0, 3).map((blog: any, i: number) => (
                <motion.div key={blog.id} {...fadeUp} transition={{ duration: 0.5, delay: i * 0.1 }}>
                  <Link to={`/blog/${blog.slug}`} className="group block h-full">
                    {blog.featured_image && (
                      <div className="relative h-52 rounded-2xl overflow-hidden mb-5 border border-white/[0.06]">
                        <img
                          src={blog.featured_image}
                          alt={blog.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                      </div>
                    )}
                    <div className="flex items-center gap-3 mb-3">
                      <span className="tag-accent text-[10px]">{blog.category}</span>
                      <span className="text-dark-300 text-xs">{blog.read_time}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-accent transition-colors duration-300 leading-snug">{blog.title}</h3>
                    <p className="text-dark-200 text-sm line-clamp-2 leading-relaxed">{blog.excerpt}</p>
                  </Link>
                </motion.div>
              ))}
            </div>
            <motion.div {...fadeUp} className="text-center mt-14">
              <Link to="/blog" className="btn-outline text-xs">
                All Articles <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          </div>
        </section>
      )}
    </>
  );
}
