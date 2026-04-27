import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Clock, Briefcase, ChevronDown, ChevronUp, Send } from 'lucide-react';
import { fetchJobPositions, fetchOpenPositions, submitApplication } from '../lib/api';
import SectionHeading from '../components/ui/SectionHeading';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import { SEO, SITE_URL } from '../components/seo/SEO';
import { breadcrumbSchema } from '../lib/seo-data';

export default function CareersPage() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ full_name: '', email: '', phone: '', position: '', experience: '', linkedin: '', portfolio: '', cover_letter: '' });
  const [resume, setResume] = useState<File | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const { data: positions, isLoading: loadingPositions } = useQuery({ queryKey: ['job-positions'], queryFn: fetchJobPositions });
  const { data: openPositions, isLoading: loadingOpen } = useQuery({ queryKey: ['open-positions'], queryFn: fetchOpenPositions });

  const mutation = useMutation({
    mutationFn: (data: FormData) => submitApplication(data),
    onSuccess: () => {
      setSubmitSuccess(true);
      setShowForm(false);
      setFormData({ full_name: '', email: '', phone: '', position: '', experience: '', linkedin: '', portfolio: '', cover_letter: '' });
      setResume(null);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(formData).forEach(([k, v]) => fd.append(k, v));
    if (resume) fd.append('resume', resume);
    mutation.mutate(fd);
  };

  const allPositions = [...(positions || []), ...(openPositions || [])];

  const getPositionKey = (pos: any, index: number) => pos.slug ? `job-${pos.slug}` : `open-${pos.id || index}`;
  const normalizeList = (value: unknown) => Array.isArray(value) ? value.filter(Boolean) : [];
  const formatDate = (value?: string | null) => value ? new Date(`${value}T00:00:00`).toLocaleDateString() : '';
  const renderDescription = (description?: string) => {
    if (!description) return null;

    if (/<[a-z][\s\S]*>/i.test(description)) {
      return <div dangerouslySetInnerHTML={{ __html: description }} />;
    }

    return <p className="whitespace-pre-line">{description}</p>;
  };

  return (
    <>
      <SEO
        title="Careers at Softech Inc"
        description="Explore open roles and career opportunities at SoftechInc.ai for developers, designers, product specialists, and technology professionals."
        path="/careers"
        structuredData={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Careers', path: '/careers' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'Careers at Softech Inc',
            url: `${SITE_URL}/careers`,
          },
        ]}
      />

      <section className="public-page-hero">
        <div className="absolute inset-0 grid-bg" />
        <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-accent/[0.04] rounded-full blur-[128px]" />
        <div className="public-page-hero-inner">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="text-accent text-xs font-semibold uppercase tracking-[0.2em] mb-4 block">Careers</span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">Join Our <span className="text-accent">Team</span></h1>
            <p className="text-dark-200 text-lg max-w-2xl mx-auto">Be part of a team that's building the future of technology. We're always looking for talented individuals.</p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding pt-0">
        <div className="container-custom max-w-4xl">
          <SectionHeading label="Open Positions" title="Current Opportunities" align="left" />

          {(loadingPositions || loadingOpen) ? (
            <LoadingSkeleton count={3} className="grid-cols-1" />
          ) : allPositions.length === 0 ? (
            <div className="card-outline text-center py-12">
              <p className="text-dark-200 text-lg">No open positions at the moment. Check back soon!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {allPositions.map((pos: any, i: number) => {
                const positionKey = getPositionKey(pos, i);
                const skills = normalizeList(pos.skills);
                const requirements = normalizeList(pos.requirements);
                const responsibilities = normalizeList(pos.responsibilities);
                const benefits = normalizeList(pos.benefits);

                return (
                  <motion.div
                    key={positionKey}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: i * 0.05 }}
                    className="card-outline"
                  >
                    <button
                      onClick={() => setExpandedId(expandedId === positionKey ? null : positionKey)}
                      className="w-full flex items-center justify-between text-left"
                    >
                      <div>
                        <h3 className="text-lg font-semibold text-white">{pos.title}</h3>
                        <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-dark-200">
                          {pos.department && <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" /> {pos.department}</span>}
                          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {pos.location || 'Remote'}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {pos.employment_type || 'Full-time'}</span>
                        </div>
                      </div>
                      {expandedId === positionKey ? <ChevronUp className="w-5 h-5 text-dark-200 shrink-0" /> : <ChevronDown className="w-5 h-5 text-dark-200 shrink-0" />}
                    </button>
                    <AnimatePresence>
                      {expandedId === positionKey && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                          <div className="pt-4 mt-4 border-t border-white/5 text-dark-300 text-sm leading-relaxed space-y-4">
                            <div className="flex flex-wrap gap-2">
                              {pos.location_type && <span className="tag-accent capitalize">{pos.location_type}</span>}
                              {pos.experience_level && <span className="tag-accent">{pos.experience_level}</span>}
                              {pos.salary_range && <span className="tag-accent">{pos.salary_range}</span>}
                              {pos.application_deadline && <span className="tag-accent">Apply by {formatDate(pos.application_deadline)}</span>}
                            </div>
                            {renderDescription(pos.description)}
                            {skills.length > 0 && (
                              <div>
                                <h4 className="text-white font-medium mb-2">Skills</h4>
                                <div className="flex flex-wrap gap-2">
                                  {skills.map((s: string, j: number) => (
                                    <span key={j} className="tag-accent">{s}</span>
                                  ))}
                                </div>
                              </div>
                            )}
                            {requirements.length > 0 && (
                              <div>
                                <h4 className="text-white font-medium mb-2">Requirements</h4>
                                <ul className="space-y-2 list-disc list-inside text-dark-200">
                                  {requirements.map((item: string, j: number) => (
                                    <li key={j}>{item}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {responsibilities.length > 0 && (
                              <div>
                                <h4 className="text-white font-medium mb-2">Responsibilities</h4>
                                <ul className="space-y-2 list-disc list-inside text-dark-200">
                                  {responsibilities.map((item: string, j: number) => (
                                    <li key={j}>{item}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {benefits.length > 0 && (
                              <div>
                                <h4 className="text-white font-medium mb-2">Benefits</h4>
                                <ul className="space-y-2 list-disc list-inside text-dark-200">
                                  {benefits.map((item: string, j: number) => (
                                    <li key={j}>{item}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            <button
                              onClick={() => { setShowForm(true); setFormData(prev => ({ ...prev, position: pos.title })); }}
                              className="btn-primary text-xs"
                            >
                              Apply Now <Send className="w-4 h-4" />
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Application Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
            style={{ background: 'var(--public-overlay)' }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="public-modal-surface w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl p-8"
            >
              <h2 className="text-2xl font-bold text-white mb-6">Apply for {formData.position}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input type="text" placeholder="Full Name *" required value={formData.full_name} onChange={(e) => setFormData(p => ({ ...p, full_name: e.target.value }))} className="public-input" />
                  <input type="email" placeholder="Email *" required value={formData.email} onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))} className="public-input" />
                  <input type="tel" placeholder="Phone" value={formData.phone} onChange={(e) => setFormData(p => ({ ...p, phone: e.target.value }))} className="public-input" />
                  <input type="text" placeholder="Experience *" required value={formData.experience} onChange={(e) => setFormData(p => ({ ...p, experience: e.target.value }))} className="public-input" />
                  <input type="url" placeholder="LinkedIn Profile" value={formData.linkedin} onChange={(e) => setFormData(p => ({ ...p, linkedin: e.target.value }))} className="public-input" />
                  <input type="url" placeholder="Portfolio URL" value={formData.portfolio} onChange={(e) => setFormData(p => ({ ...p, portfolio: e.target.value }))} className="public-input" />
                </div>
                <textarea placeholder="Cover Letter" rows={4} value={formData.cover_letter} onChange={(e) => setFormData(p => ({ ...p, cover_letter: e.target.value }))} className="public-input resize-none" />
                <div>
                  <label className="block text-dark-400 text-sm mb-2">Resume (PDF/DOC) *</label>
                  <input type="file" accept=".pdf,.doc,.docx" required onChange={(e) => setResume(e.target.files?.[0] || null)} className="w-full text-dark-400 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-accent file:text-[rgb(var(--ink-on-accent))] hover:file:bg-accent-300 file:cursor-pointer" />
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <button type="submit" disabled={mutation.isPending} className="btn-primary disabled:opacity-50">
                    {mutation.isPending ? 'Submitting...' : 'Submit Application'}
                  </button>
                  <button type="button" onClick={() => setShowForm(false)} className="public-secondary-btn">Cancel</button>
                </div>
                {mutation.isError && <p className="text-red-400 text-sm">Something went wrong. Please try again.</p>}
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {submitSuccess && (
        <div className="public-modal-surface fixed bottom-6 right-6 z-50 max-w-sm rounded-2xl p-6">
          <p className="text-white font-semibold mb-1">Application Submitted!</p>
          <p className="text-dark-200 text-sm">Thank you for applying. We'll review your application and get back to you soon.</p>
          <button onClick={() => setSubmitSuccess(false)} className="mt-3 text-accent text-sm hover:text-accent-300">Dismiss</button>
        </div>
      )}
    </>
  );
}
