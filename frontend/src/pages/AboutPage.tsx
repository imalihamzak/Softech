import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Users, Target, Lightbulb, Heart } from 'lucide-react';
import { fetchTeamByLevel } from '../lib/api';
import SectionHeading from '../components/ui/SectionHeading';
import { SEO, SITE_URL } from '../components/seo/SEO';
import { breadcrumbSchema } from '../lib/seo-data';

const values = [
  { icon: Target, title: 'Mission-Driven', desc: 'We focus on delivering real value and measurable results for every client.' },
  { icon: Lightbulb, title: 'Innovation First', desc: 'We stay at the cutting edge of technology to build future-proof solutions.' },
  { icon: Users, title: 'Collaborative', desc: 'We work as an extension of your team, ensuring seamless communication.' },
  { icon: Heart, title: 'Quality Obsessed', desc: 'Every line of code is crafted with precision, performance, and scalability.' },
];

const featuredMembers = [
  {
    id: 'muhammad-wahab',
    name: 'Muhammad Wahab',
    role: 'Founder & CEO',
    platforms: ['Upwork', 'LinkedIn'],
  },
];

export default function AboutPage() {
  const { data: teamByLevel } = useQuery({ queryKey: ['team-by-level'], queryFn: fetchTeamByLevel });

  const fetchedMembers = teamByLevel
    ? [...(teamByLevel.top_management || []), ...(teamByLevel.manager || []), ...(teamByLevel.team || [])]
    : [];

  const allMembers = [
    ...featuredMembers,
    ...fetchedMembers.filter((member: any) => member.name?.toLowerCase() !== 'muhammad wahab'),
  ];

  return (
    <>
      <SEO
        title="About Softech Inc"
        description="Learn about SoftechInc.ai, our mission, values, and the team building premium software, AI products, and long-term digital solutions."
        path="/about"
        structuredData={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'About', path: '/about' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'AboutPage',
            name: 'About Softech Inc',
            url: `${SITE_URL}/about`,
          },
        ]}
      />

      {/* Hero */}
      <section className="public-page-hero">
        <div className="absolute inset-0 grid-bg" />
        <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-accent/[0.04] rounded-full blur-[128px]" />
        <div className="public-page-hero-inner">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="text-accent text-xs font-semibold uppercase tracking-[0.2em] mb-4 block">About Us</span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">We Build <span className="text-accent">Digital Excellence</span></h1>
            <p className="text-dark-200 text-lg max-w-2xl mx-auto leading-relaxed">
              SoftechInc.ai is a premium software development company that combines cutting-edge technology with creative design to deliver transformative digital solutions.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="section-padding">
        <div className="container-custom">
          <SectionHeading label="Our Values" title="What Drives Us" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="card-outline text-center"
              >
                <div className="w-14 h-14 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center mx-auto mb-4">
                  <v.icon className="w-7 h-7 text-accent" />
                </div>
                <h3 className="text-white font-semibold mb-2">{v.title}</h3>
                <p className="text-dark-200 text-sm">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="section-padding relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-accent/[0.02] to-transparent pointer-events-none" />
        <div className="relative container-custom">
          <SectionHeading label="Our Team" title="Meet the People Behind the Code" description="Experienced builders focused on strategy, product quality, and long-term client success." />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {allMembers.map((member: any, i: number) => (
              <motion.div
                key={member.id || member.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                className="card-outline group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-white font-semibold text-lg">{member.name}</h3>
                    <p className="mt-2 text-accent text-sm uppercase tracking-[0.16em]">{member.role}</p>
                  </div>
                  <div className="h-11 w-11 rounded-2xl border border-accent/20 bg-accent/10 flex items-center justify-center text-accent font-semibold">
                    {member.name.charAt(0)}
                  </div>
                </div>
                {((member.platforms && member.platforms.length > 0) || member.social_links) && (
                  <div className="mt-6 flex flex-wrap gap-2">
                    {member.platforms?.map((platform: string) => (
                      <span key={platform} className="tag-accent">
                        {platform}
                      </span>
                    ))}
                    {member.social_links && Object.entries(member.social_links).map(([platform, url]: any) => (
                      <a key={platform} href={url} target="_blank" rel="noopener noreferrer" className="tag-accent hover:border-accent/50">
                        {platform}
                      </a>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
