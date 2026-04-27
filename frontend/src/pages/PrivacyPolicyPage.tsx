import { SEO } from '../components/seo/SEO';
import { breadcrumbSchema } from '../lib/seo-data';

const sections = [
  {
    title: 'Information We Collect',
    body:
      'We may collect the information you share through contact forms, career applications, and direct conversations with our team. That can include names, email addresses, phone numbers, company details, resumes, and project requirements.',
  },
  {
    title: 'How We Use Information',
    body:
      'We use submitted information to respond to enquiries, review applications, communicate about projects, improve our services, and manage business operations. We do not collect more information than needed for those purposes.',
  },
  {
    title: 'Data Protection',
    body:
      'We take reasonable technical and operational steps to protect your information from unauthorized access, misuse, or disclosure. Access is limited to team members who need it for legitimate business reasons.',
  },
  {
    title: 'Third-Party Services',
    body:
      'Our site and systems may rely on third-party tools for hosting, analytics, communication, and file handling. Those providers may process data as part of delivering their services to us.',
  },
  {
    title: 'Your Choices',
    body:
      'If you want to update or remove personal information you previously shared with us, contact our team and we will review the request based on the data involved and any legal or operational obligations.',
  },
];

export default function PrivacyPolicyPage() {
  return (
    <>
      <SEO
        title="Privacy Policy"
        description="Learn how Softech Inc collects, uses, and protects information shared through the SoftechInc.ai website, contact forms, and career applications."
        path="/privacy-policy"
        structuredData={breadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Privacy Policy', path: '/privacy-policy' },
        ])}
      />

      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 grid-bg" />
        <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-accent/[0.04] rounded-full blur-[128px]" />
        <div className="relative container-custom px-4 sm:px-6 lg:px-8">
          <span className="text-accent text-xs font-semibold uppercase tracking-[0.2em] mb-4 block">Legal</span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">Privacy Policy</h1>
          <p className="text-dark-200 text-lg max-w-3xl leading-relaxed">
            This page explains, in plain language, how information shared through the Softech Inc website is handled.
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
