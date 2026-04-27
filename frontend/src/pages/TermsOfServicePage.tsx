import { SEO } from '../components/seo/SEO';
import { breadcrumbSchema } from '../lib/seo-data';

const sections = [
  {
    title: 'Use of the Website',
    body:
      'You may use this website to learn about Softech Inc, review public information, send enquiries, and apply for open roles. You agree not to misuse the site, attempt unauthorized access, or interfere with its operation.',
  },
  {
    title: 'Project Discussions',
    body:
      'Information shared through the website does not by itself create a formal client relationship. Project work, timelines, pricing, and deliverables are finalized separately through direct agreement.',
  },
  {
    title: 'Career Applications',
    body:
      'Submitting an application expresses interest in a role but does not guarantee review, interview, offer, or employment. Hiring decisions remain subject to our internal review process.',
  },
  {
    title: 'Content and Intellectual Property',
    body:
      'Unless stated otherwise, the website design, text, branding, and related materials belong to Softech Inc or are used with permission. They may not be copied or reused in a misleading or unauthorized way.',
  },
  {
    title: 'Changes',
    body:
      'We may update website content, offerings, or these terms over time. Continued use of the site after updates means you accept the latest version published here.',
  },
];

export default function TermsOfServicePage() {
  return (
    <>
      <SEO
        title="Terms of Service"
        description="Review the terms that apply to using the Softech Inc website, public information, enquiries, and career application forms."
        path="/terms-of-service"
        structuredData={breadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Terms of Service', path: '/terms-of-service' },
        ])}
      />

      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 grid-bg" />
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-accent/[0.04] rounded-full blur-[128px]" />
        <div className="relative container-custom px-4 sm:px-6 lg:px-8">
          <span className="text-accent text-xs font-semibold uppercase tracking-[0.2em] mb-4 block">Legal</span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">Terms of Service</h1>
          <p className="text-dark-200 text-lg max-w-3xl leading-relaxed">
            These terms describe the basic rules and expectations for using the public Softech Inc website.
          </p>
        </div>
      </section>

      <section className="pb-24">
        <div className="container-custom px-4 sm:px-6 lg:px-8 max-w-4xl space-y-6">
          {sections.map((section) => (
            <div key={section.title} className="card-outline">
              <h2 className="text-xl font-semibold text-white mb-3">{section.title}</h2>
              <p className="text-dark-200 leading-relaxed">{section.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
