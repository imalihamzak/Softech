import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, CheckCircle, MessageCircle } from 'lucide-react';
import { fetchSettings, submitContact } from '../lib/api';
import { SEO, SITE_URL } from '../components/seo/SEO';
import { breadcrumbSchema } from '../lib/seo-data';
import PublicSelect, { type PublicSelectOption } from '../components/ui/PublicSelect';

const serviceOptions: PublicSelectOption[] = [
  { value: '', label: 'Select a service' },
  { value: 'Web Development', label: 'Web Development' },
  { value: 'Mobile Development', label: 'Mobile Development' },
  { value: 'AI/ML Solutions', label: 'AI/ML Solutions' },
  { value: 'UI/UX Design', label: 'UI/UX Design' },
  { value: 'Cloud Services', label: 'Cloud Services' },
  { value: 'Consulting', label: 'Consulting' },
  { value: 'Other', label: 'Other' },
];

const budgetOptions: PublicSelectOption[] = [
  { value: '', label: 'Select budget' },
  { value: '$5k - $10k', label: '$5k - $10k' },
  { value: '$10k - $25k', label: '$10k - $25k' },
  { value: '$25k - $50k', label: '$25k - $50k' },
  { value: '$50k - $100k', label: '$50k - $100k' },
  { value: '$100k+', label: '$100k+' },
];

export default function ContactPage() {
  const [formData, setFormData] = useState({
    first_name: '', last_name: '', email: '', company: '', service: '', budget: '', message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const { data: settings } = useQuery({ queryKey: ['settings'], queryFn: fetchSettings });

  const mutation = useMutation({
    mutationFn: submitContact,
    onSuccess: () => {
      setSubmitted(true);
      setFormData({ first_name: '', last_name: '', email: '', company: '', service: '', budget: '', message: '' });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(formData);
  };

  const update = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((p) => ({ ...p, [key]: e.target.value }));
  };

  const updateField = (key: string, value: string) => {
    setFormData((p) => ({ ...p, [key]: value }));
  };

  const contactSettings = settings?.contact || {};
  const businessSettings = settings?.business || {};
  const contactEmail = contactSettings.contact_email || 'contact@softechinc.ai';
  const contactPhone = contactSettings.contact_phone || '(337) 541-1937';
  const whatsappNumber = contactSettings.whatsapp_number || '(+923087441727)';
  const businessAddress = businessSettings.business_address || 'Lafayette, Louisiana';
  const inputClass = 'public-input';

  return (
    <>
      <SEO
        title="Contact Softech Inc"
        description="Contact SoftechInc.ai to discuss custom software development, AI solutions, SaaS products, mobile apps, web platforms, and long-term product support."
        path="/contact"
        structuredData={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Contact', path: '/contact' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'ContactPage',
            name: 'Contact Softech Inc',
            url: `${SITE_URL}/contact`,
          },
        ]}
      />

      <section className="public-page-hero">
        <div className="absolute inset-0 grid-bg" />
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-accent/[0.04] rounded-full blur-[128px]" />
        <div className="public-page-hero-inner">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="text-accent text-xs font-semibold uppercase tracking-[0.2em] mb-4 block">Contact</span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">Let's Build <span className="text-accent">Together</span></h1>
            <p className="text-dark-200 text-lg max-w-2xl mx-auto">Have a project in mind? We'd love to hear from you.</p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding pt-0">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2">
              {submitted ? (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card-outline text-center py-16">
                  <CheckCircle className="w-16 h-16 text-accent mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-white mb-2">Message Sent!</h2>
                  <p className="text-dark-200 mb-6">Thank you for reaching out. We'll get back to you within 24 hours.</p>
                  <button onClick={() => setSubmitted(false)} className="text-accent hover:text-accent-300 font-medium">Send another message</button>
                </motion.div>
              ) : (
                <motion.form
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  onSubmit={handleSubmit}
                  className="card-outline space-y-5"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-dark-300 text-sm mb-1.5">First Name *</label>
                      <input type="text" required value={formData.first_name} onChange={update('first_name')} className={inputClass} placeholder="John" />
                    </div>
                    <div>
                      <label className="block text-dark-300 text-sm mb-1.5">Last Name *</label>
                      <input type="text" required value={formData.last_name} onChange={update('last_name')} className={inputClass} placeholder="Doe" />
                    </div>
                    <div>
                      <label className="block text-dark-300 text-sm mb-1.5">Email *</label>
                      <input type="email" required value={formData.email} onChange={update('email')} className={inputClass} placeholder="john@example.com" />
                    </div>
                    <div>
                      <label className="block text-dark-300 text-sm mb-1.5">Company</label>
                      <input type="text" value={formData.company} onChange={update('company')} className={inputClass} placeholder="Your Company" />
                    </div>
                    <div>
                      <label className="block text-dark-300 text-sm mb-1.5">Service Interested In</label>
                      <PublicSelect
                        value={formData.service}
                        options={serviceOptions}
                        placeholder="Select a service"
                        ariaLabel="Service interested in"
                        onChange={(value) => updateField('service', value)}
                      />
                    </div>
                    <div>
                      <label className="block text-dark-300 text-sm mb-1.5">Budget Range</label>
                      <PublicSelect
                        value={formData.budget}
                        options={budgetOptions}
                        placeholder="Select budget"
                        ariaLabel="Budget range"
                        onChange={(value) => updateField('budget', value)}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-dark-300 text-sm mb-1.5">Message *</label>
                    <textarea required rows={5} value={formData.message} onChange={update('message')} className={`${inputClass} resize-none`} placeholder="Tell us about your project..." />
                  </div>
                  <button
                    type="submit"
                    disabled={mutation.isPending}
                    className="btn-primary disabled:opacity-50"
                  >
                    {mutation.isPending ? 'Sending...' : 'Send Message'} <Send className="w-4 h-4" />
                  </button>
                  {mutation.isError && <p className="text-red-400 text-sm mt-2">Something went wrong. Please try again.</p>}
                </motion.form>
              )}
            </div>

            <div className="space-y-6">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card-outline">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">Email</h3>
                    <p className="text-dark-200 text-sm break-all">{contactEmail}</p>
                  </div>
                </div>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card-outline">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">Phone</h3>
                    <p className="text-dark-200 text-sm whitespace-pre-line">{contactPhone}</p>
                  </div>
                </div>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card-outline">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">Location</h3>
                    <p className="text-dark-200 text-sm whitespace-pre-line">{businessAddress}</p>
                  </div>
                </div>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="card-outline">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">WhatsApp</h3>
                    <p className="text-dark-200 text-sm whitespace-pre-line">{whatsappNumber}</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
