import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Linkedin, ArrowUpRight, type LucideIcon } from 'lucide-react';
import { fetchSettings } from '../../lib/api';
import logoSrc from '../../assets/softech-logo-round.png';

const companyLinks = [
  { label: 'About Us', href: '/about' },
  { label: 'Our Team', href: '/about' },
  { label: 'Careers', href: '/careers' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/contact' },
];

const serviceLinks = [
  { label: 'All Services', href: '/services' },
  { label: 'Projects', href: '/projects' },
];

function UpworkIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M17.6 6.2c-2.1 0-3.6 1.4-4.5 3.5a31 31 0 0 1-1.5-3.1H8.8v6.2c0 1.6-.7 2.6-2 2.6s-2-1-2-2.6V6.6H2v6.3c0 3.2 1.8 5.1 4.8 5.1s4.8-1.9 4.8-5.1v-1.1c.3.7.7 1.5 1.2 2.2l-2.1 6.5h2.9l1.4-4.4c.8.5 1.7.8 2.7.8 3.1 0 5.3-2.3 5.3-5.4s-2.2-5.3-5.4-5.3Zm.1 8c-.7 0-1.4-.2-2-.7l.4-1.1c.5-1.6 1.1-3.5 2.4-3.5 1.1 0 1.8 1 1.8 2.5 0 1.7-1 2.8-2.6 2.8Z" />
    </svg>
  );
}

const socialLinks: Array<{ href: string; icon: LucideIcon | typeof UpworkIcon; label: string }> = [
  { href: 'https://www.linkedin.com/company/softechinc-ai', icon: Linkedin, label: 'LinkedIn' },
  { href: 'https://www.upwork.com/agencies/softechinc/', icon: UpworkIcon, label: 'Upwork' },
];

function firstLine(value?: string | null) {
  return (value || '')
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .find(Boolean) || '';
}

function telHref(phone?: string | null) {
  const sanitized = firstLine(phone).replace(/[^\d+]/g, '');
  return sanitized ? `tel:${sanitized}` : '#';
}

function waHref(phone?: string | null) {
  const sanitized = firstLine(phone).replace(/[^\d]/g, '');
  return sanitized ? `https://wa.me/${sanitized}` : '#';
}

export default function Footer() {
  const { data: settings } = useQuery({ queryKey: ['settings'], queryFn: fetchSettings });
  const contactSettings = settings?.contact || {};
  const businessSettings = settings?.business || {};
  const generalSettings = settings?.general || {};

  const companyName = businessSettings.company_name || 'Softech Inc';
  const companyTagline = businessSettings.company_tagline || 'Crafting next-gen digital products with precision engineering and bold design.';
  const contactEmail = contactSettings.contact_email || 'contact@softechinc.ai';
  const contactPhone = contactSettings.contact_phone || '(337) 541-1937';
  const whatsappNumber = contactSettings.whatsapp_number || '(+923087441727)';
  const businessAddress = businessSettings.business_address || 'Lafayette, Louisiana';
  const footerText = generalSettings.footer_text || `© ${new Date().getFullYear()} ${companyName}. All rights reserved.`;

  return (
    <footer
      style={{
        background: `rgb(var(--footer-bg))`,
        borderColor: 'var(--footer-border)',
      }}
      className="relative border-t overflow-hidden"
    >
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full blur-[180px] pointer-events-none" style={{ background: 'var(--ambient-1)' }} />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full blur-[150px] pointer-events-none" style={{ background: 'var(--ambient-2)' }} />
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.03] via-transparent to-transparent pointer-events-none" />
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent pointer-events-none" />

      <div className="relative container-custom px-5 sm:px-8 lg:px-12">
        <div className="py-20 md:py-28 text-center">
          <p className="inline-flex items-center gap-3 rounded-full border border-accent/20 bg-accent/[0.08] px-4 py-2 text-accent text-[11px] font-semibold uppercase tracking-[0.22em] mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Start a Project
          </p>
          <h2
            style={{ color: `rgb(var(--footer-text))` }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.05] mb-6"
          >
            Let's build something<br /><span className="bg-gradient-to-r from-accent via-accent-300 to-white bg-clip-text text-transparent">that actually stands out.</span>
          </h2>
          <p style={{ color: `rgb(var(--footer-muted))` }} className="mx-auto mb-10 max-w-2xl text-sm sm:text-base leading-relaxed">
            Bring the new idea, the redesign, or the messy middle of an existing product. We turn it into a polished experience with sharper positioning and cleaner execution.
          </p>
          <Link to="/contact" className="btn-primary">
            Get in Touch <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="w-full h-px" style={{ background: 'var(--footer-border)' }} />

        <div className="grid grid-cols-2 gap-10 py-16 md:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-2.5 mb-5">
              <div
                className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border p-0.5"
                style={{
                  background: 'rgb(var(--dark-950))',
                  borderColor: 'var(--footer-border)',
                  boxShadow: '0 10px 22px rgba(0,0,0,0.12)',
                }}
              >
                <img src={logoSrc} alt={`${companyName} logo`} className="h-full w-full rounded-full object-cover" />
              </div>
              <span style={{ color: `rgb(var(--footer-text))` }} className="text-base font-bold tracking-tight">{companyName}</span>
            </Link>
            <p style={{ color: `rgb(var(--footer-muted))` }} className="text-sm leading-relaxed mb-6 max-w-[240px]">
              {companyTagline}
            </p>
            <div className="flex items-center gap-2">
              {socialLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  style={{
                    borderColor: 'var(--footer-border)',
                    color: `rgb(var(--footer-muted))`,
                    background: 'linear-gradient(180deg, rgb(var(--dark-950) / 0.7) 0%, rgb(var(--dark-900) / 0.45) 100%)',
                  }}
                  className="w-9 h-9 rounded-full border flex items-center justify-center hover:border-accent hover:text-accent hover:bg-accent/10 transition-all duration-300"
                >
                  <item.icon className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 style={{ color: `rgb(var(--footer-text))` }} className="text-xs font-semibold uppercase tracking-[0.15em] mb-5">Company</h4>
            <ul className="space-y-3">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} style={{ color: `rgb(var(--footer-muted))` }} className="text-sm hover:text-accent transition-colors duration-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 style={{ color: `rgb(var(--footer-text))` }} className="text-xs font-semibold uppercase tracking-[0.15em] mb-5">Services</h4>
            <ul className="space-y-3">
              {serviceLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} style={{ color: `rgb(var(--footer-muted))` }} className="text-sm hover:text-accent transition-colors duration-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 style={{ color: `rgb(var(--footer-text))` }} className="text-xs font-semibold uppercase tracking-[0.15em] mb-5">Connect</h4>
            <ul className="space-y-3">
              <li>
                <a href={`mailto:${contactEmail}`} style={{ color: `rgb(var(--footer-muted))` }} className="text-sm hover:text-accent transition-colors duration-300 break-all">
                  {contactEmail}
                </a>
              </li>
              <li>
                <a href={telHref(contactPhone)} style={{ color: `rgb(var(--footer-muted))` }} className="text-sm hover:text-accent transition-colors duration-300">
                  {contactPhone}
                </a>
              </li>
              <li>
                <a href={waHref(whatsappNumber)} target="_blank" rel="noopener noreferrer" style={{ color: `rgb(var(--footer-muted))` }} className="text-sm hover:text-accent transition-colors duration-300">
                  WhatsApp: {whatsappNumber}
                </a>
              </li>
              <li>
                <p style={{ color: `rgb(var(--footer-muted))` }} className="text-sm whitespace-pre-line leading-relaxed">
                  {businessAddress}
                </p>
              </li>
            </ul>
          </div>
        </div>

        <div className="w-full h-px" style={{ background: 'var(--footer-border)' }} />

        <div className="py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p style={{ color: `rgb(var(--footer-muted))` }} className="text-xs tracking-wide">
            {footerText}
          </p>
          <div className="flex items-center gap-6">
            <Link to="/privacy-policy" style={{ color: `rgb(var(--footer-muted))` }} className="text-xs hover:text-accent transition-colors">Privacy Policy</Link>
            <Link to="/terms-of-service" style={{ color: `rgb(var(--footer-muted))` }} className="text-xs hover:text-accent transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
