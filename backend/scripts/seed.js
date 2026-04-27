const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const slugify = require("slugify");

const backendRoot = path.resolve(__dirname, "..");
dotenv.config({ path: path.join(backendRoot, ".env") });

const { db } = require("../src/config/database");

const PASSWORD = "Admin@12345";
const uploadDir = path.resolve(backendRoot, process.env.UPLOAD_DIR || "./uploads");
const resumesDir = path.join(uploadDir, "resumes");

const j = (value) => (value == null ? null : JSON.stringify(value));
const slug = (value) => slugify(value, { lower: true, strict: true });

const seed = {
  users: [
    { name: "Softech Admin", email: "admin@softechinc.ai" },
    { name: "Operations Admin", email: "manager@softechinc.ai" },
  ],
  services: [
    {
      title: "AI Automation & Integrations",
      description: "AI workflows, internal copilots, and business automations that remove repetitive work.",
      icon: "bot",
      features: ["Workflow automation", "AI assistants", "CRM integrations", "Reporting syncs"],
      pricing: ["Discovery sprint", "Implementation", "Support"],
      sort_order: 1,
    },
    {
      title: "Custom Web Platform Development",
      description: "Secure client portals, dashboards, and internal systems tailored to real workflows.",
      icon: "monitor",
      features: ["Full-stack architecture", "Admin dashboards", "API integrations", "Scalable delivery"],
      pricing: ["Planning", "Development", "Launch support"],
      sort_order: 2,
    },
  ],
  projects: [
    {
      title: "Client Portal Modernization",
      short_description: "A secure client workspace with approvals, updates, and file sharing.",
      description: "<p>We rebuilt a fragmented client experience into a single portal for status tracking and collaboration.</p>",
      tags: ["React", "Node.js", "Portal"],
      category: "Web Platform",
      status: "completed",
      key_features: ["Client dashboard", "Approvals", "Notifications", "Activity history"],
      technologies: ["React", "Express", "MySQL", "Tailwind CSS"],
      challenges: ["Manual follow-up", "Scattered updates"],
      results: ["Cleaner delivery flow", "Better visibility", "Less manual work"],
      is_featured: true,
      sort_order: 1,
    },
    {
      title: "Sales Intelligence Dashboard",
      short_description: "A reporting dashboard for pipeline, campaign performance, and forecasting.",
      description: "<p>This dashboard unified sales and marketing reporting into one executive-friendly view.</p>",
      tags: ["Analytics", "Dashboard", "CRM"],
      category: "Business Intelligence",
      status: "completed",
      key_features: ["Live KPIs", "Attribution", "Forecasting", "Exports"],
      technologies: ["React", "Chart.js", "Node.js", "MySQL"],
      challenges: ["Spreadsheet reporting", "No shared source of truth"],
      results: ["Faster reviews", "Clearer forecasting", "Stronger visibility"],
      is_featured: false,
      sort_order: 2,
    },
  ],
  blogs: [
    {
      title: "How AI Automation Reduces Manual Work in Growing Teams",
      excerpt: "Where automation helps most and how to scale operations without adding friction.",
      content: "<p>AI automation works best when it removes repetitive work from busy teams.</p><p>Start small, measure results, and scale what proves useful.</p>",
      author: "Softech Editorial Team",
      category: "AI",
      tags: ["AI", "Automation", "Operations"],
      read_time: "6 min read",
      is_featured: true,
    },
    {
      title: "What to Fix Before Scaling a Custom Web App",
      excerpt: "Improve reliability, deployment flow, and data consistency before scaling traffic or scope.",
      content: "<p>Scaling is easier when release workflows, APIs, and admin tooling are stable.</p><p>Reliability first, optimization second.</p>",
      author: "Softech Engineering",
      category: "Engineering",
      tags: ["Web Apps", "Architecture", "Scalability"],
      read_time: "5 min read",
      is_featured: false,
    },
  ],
  team_members: [
    {
      name: "Muhammad Wahab",
      role: "Founder & CEO",
      role_level: "top_management",
      bio: "Leads Softech strategy, delivery, and client partnerships.",
      skills: ["Strategy", "Delivery Leadership", "Client Success"],
      social_links: { LinkedIn: "https://www.linkedin.com/company/softechinc-ai" },
      sort_order: 1,
    },
    {
      name: "Areeba Khan",
      role: "Project Delivery Manager",
      role_level: "manager",
      bio: "Coordinates delivery timelines and cross-functional execution.",
      skills: ["Project Management", "Operations", "Communication"],
      social_links: { LinkedIn: "https://www.linkedin.com/company/softechinc-ai" },
      sort_order: 2,
    },
  ],
  testimonials: [
    {
      name: "Sarah Coleman",
      title: "Director of Operations",
      company: "NorthPeak Consulting",
      text: "Softech replaced messy manual workflows with a clean platform our team enjoys using.",
      rating: 5,
      sort_order: 1,
    },
    {
      name: "Imran Siddiqui",
      title: "Head of Growth",
      company: "LaunchBridge",
      text: "Their team moved fast and delivered a dashboard that gave leadership real visibility.",
      rating: 5,
      sort_order: 2,
    },
  ],
  job_positions: [
    {
      title: "Senior Full Stack Engineer",
      description: "Build client-facing platforms and internal systems using modern JavaScript.",
      requirements: ["React and Node.js experience", "REST APIs and SQL", "Own features end to end"],
      responsibilities: ["Ship features", "Collaborate with design", "Improve maintainability"],
      location: "Remote",
      employment_type: "full-time",
      experience_level: "Senior",
      department: "Engineering",
      salary_min: 250000,
      salary_max: 350000,
      salary_currency: "PKR",
      is_featured: true,
      sort_order: 1,
      skills: ["React", "Node.js", "SQL", "System Design"],
      benefits: ["Remote-first team", "Growth-focused projects", "Flexible work schedule"],
      application_instructions: "Send your resume and portfolio.",
    },
    {
      title: "AI Solutions Engineer",
      description: "Design automation workflows and internal AI tools connected to business operations.",
      requirements: ["Backend development", "Automation workflows", "Translate business needs"],
      responsibilities: ["Build AI workflows", "Integrate services", "Iterate with operations teams"],
      location: "Remote",
      employment_type: "full-time",
      experience_level: "Mid to Senior",
      department: "AI Solutions",
      salary_min: 220000,
      salary_max: 320000,
      salary_currency: "PKR",
      is_featured: false,
      sort_order: 2,
      skills: ["Automation", "APIs", "Node.js", "Prompt Design"],
      benefits: ["Hands-on AI projects", "Flexible work setup", "Collaborative culture"],
      application_instructions: "Share relevant automation experience with your application.",
    },
  ],
  open_positions: [
    {
      title: "Frontend Developer",
      department: "Engineering",
      employment_type: "full-time",
      location_type: "remote",
      location: "Remote",
      description: "Create polished, responsive interfaces for the public site and admin app.",
      requirements: ["React and TypeScript", "CSS or Tailwind", "Strong UI quality"],
      responsibilities: ["Implement frontend features", "Integrate APIs", "Maintain responsive behavior"],
      benefits: ["Remote-first environment", "Product ownership", "Design system work"],
      experience_level: "Mid Level",
      salary_range: "PKR 180,000 - 260,000",
      is_featured: true,
      sort_order: 1,
      application_deadline: "2026-06-30",
    },
    {
      title: "QA Automation Engineer",
      department: "Quality Assurance",
      employment_type: "full-time",
      location_type: "hybrid",
      location: "Lahore",
      description: "Expand test coverage and improve release confidence with automation.",
      requirements: ["Automated UI or API testing", "Web debugging", "Work closely with developers"],
      responsibilities: ["Maintain test suites", "Report defects clearly", "Improve regression confidence"],
      benefits: ["Team support", "Structured delivery", "Tooling improvements"],
      experience_level: "Mid Level",
      salary_range: "PKR 160,000 - 220,000",
      is_featured: false,
      sort_order: 2,
      application_deadline: "2026-07-15",
    },
  ],
  contacts: [
    {
      first_name: "Ahmed",
      last_name: "Raza",
      email: "ahmed.raza@example.com",
      company: "BluePeak Logistics",
      service: "Custom Web Platform Development",
      budget: "$10,000 - $25,000",
      message: "We need a dashboard to manage deliveries, reporting, and internal workflows.",
      status: "unread",
      notes: "Seeded sample contact.",
    },
    {
      first_name: "Mariam",
      last_name: "Hassan",
      email: "mariam.hassan@example.com",
      company: "Nova Health Partners",
      service: "AI Automation & Integrations",
      budget: "$5,000 - $15,000",
      message: "We want to automate intake, enquiry routing, and follow-ups for our operations team.",
      status: "read",
      notes: "Seeded sample contact.",
    },
  ],
  career_applications: [
    {
      full_name: "John Doe",
      email: "john.doe@example.com",
      phone: "+1 337 555 0112",
      position: "Senior Full Stack Engineer",
      experience: "6 years",
      linkedin: "https://www.linkedin.com/in/johndoe",
      portfolio: "https://portfolio.example.com/johndoe",
      cover_letter: "I enjoy building reliable products across frontend and backend stacks.",
      resume_filename: "john-doe-resume.txt",
      status: "unread",
      notes: "Seeded application record.",
    },
    {
      full_name: "Hina Ali",
      email: "hina.ali@example.com",
      phone: "+92 300 1234567",
      position: "Frontend Developer",
      experience: "4 years",
      linkedin: "https://www.linkedin.com/in/hinaali",
      portfolio: "https://portfolio.example.com/hinaali",
      cover_letter: "My focus is crafting thoughtful React interfaces with strong UX.",
      resume_filename: "hina-ali-resume.txt",
      status: "reviewing",
      notes: "Seeded application record.",
    },
  ],
  site_settings: [
    { key: "company_name", value: "Softech Inc", type: "text", group: "business", label: "Company Name", description: "Primary company name.", sort_order: 1 },
    { key: "company_tagline", value: "Smart software, AI systems, and digital products built for growth.", type: "textarea", group: "business", label: "Company Tagline", description: "Short brand statement.", sort_order: 2 },
    { key: "business_address", value: "Lafayette, Louisiana", type: "textarea", group: "business", label: "Business Address", description: "Primary business address.", sort_order: 3 },
    { key: "contact_email", value: "contact@softechinc.ai", type: "text", group: "contact", label: "Contact Email", description: "Public contact email.", sort_order: 1 },
    { key: "contact_phone", value: "(337) 541-1937", type: "text", group: "contact", label: "Contact Phone", description: "Public phone number.", sort_order: 2 },
    { key: "whatsapp_number", value: "(+923087441727)", type: "text", group: "contact", label: "WhatsApp Number", description: "WhatsApp number.", sort_order: 3 },
    { key: "github_url", value: "https://github.com/softechinc-ai", type: "text", group: "social", label: "GitHub URL", description: "GitHub profile link.", sort_order: 1 },
    { key: "linkedin_url", value: "https://www.linkedin.com/company/softechinc-ai", type: "text", group: "social", label: "LinkedIn URL", description: "LinkedIn profile link.", sort_order: 2 },
    { key: "twitter_url", value: "https://x.com/softechinc_ai", type: "text", group: "social", label: "X / Twitter URL", description: "X or Twitter profile link.", sort_order: 3 },
    { key: "footer_text", value: "Copyright 2026 Softech Inc. All rights reserved.", type: "text", group: "general", label: "Footer Text", description: "Footer supporting text.", sort_order: 1 },
    { key: "career_notification_emails", value: "careers@softechinc.ai,admin@softechinc.ai", type: "textarea", group: "career", label: "Career Notification Emails", description: "Recipient emails for new applications.", sort_order: 1 },
    { key: "career_from_email", value: "careers@softechinc.ai", type: "text", group: "career", label: "Career From Email", description: "From email for career replies.", sort_order: 2 },
    { key: "career_from_name", value: "Softech Careers", type: "text", group: "career", label: "Career From Name", description: "Sender name for career emails.", sort_order: 3 },
    { key: "career_auto_reply_enabled", value: "1", type: "boolean", group: "career", label: "Career Auto Reply Enabled", description: "Enable confirmation emails.", sort_order: 4 },
    { key: "career_auto_reply_subject", value: "Thank you for your application - Softech Inc", type: "text", group: "career", label: "Career Auto Reply Subject", description: "Applicant confirmation subject.", sort_order: 5 },
    { key: "career_auto_reply_message", value: "Dear {{name}},\n\nThank you for applying for the {{position}} role at {{company}}. Our team will review your application and get back to you soon.\n\nBest regards,\n{{company}}", type: "textarea", group: "career", label: "Career Auto Reply Message", description: "Applicant confirmation message.", sort_order: 6 },
  ],
};

function ensureResumeFile(filename, applicant, role) {
  if (!fs.existsSync(resumesDir)) {
    fs.mkdirSync(resumesDir, { recursive: true });
  }

  const fullPath = path.join(resumesDir, filename);
  if (!fs.existsSync(fullPath)) {
    fs.writeFileSync(
      fullPath,
      [`Sample Resume`, ``, `Candidate: ${applicant}`, `Role Applied: ${role}`, ``, `Seeded placeholder file for local development.`].join("\n"),
      "utf8"
    );
  }

  return {
    path: `uploads/resumes/${filename}`.replace(/\\/g, "/"),
    size: fs.statSync(fullPath).size,
  };
}

async function insertIfMissing(trx, table, where, payload, counters) {
  const existing = await trx(table).where(where).first();
  if (existing) {
    counters[table].skipped += 1;
    return existing.id;
  }

  const [id] = await trx(table).insert(payload);
  counters[table].inserted += 1;
  return id;
}

async function upsertUser(trx, user, password, counters) {
  const existing = await trx("users")
    .where("email", user.email)
    .orWhere("name", user.name)
    .first();

  if (existing) {
    await trx("users")
      .where("id", existing.id)
      .update({
        name: user.name,
        email: user.email,
        email_verified_at: existing.email_verified_at || trx.fn.now(),
        two_factor_enabled: false,
        password,
        updated_at: trx.fn.now(),
      });

    counters.users.updated = (counters.users.updated || 0) + 1;
    return existing.id;
  }

  const [id] = await trx("users").insert({
    name: user.name,
    email: user.email,
    email_verified_at: trx.fn.now(),
    two_factor_enabled: false,
    password,
    created_at: trx.fn.now(),
    updated_at: trx.fn.now(),
  });

  counters.users.inserted += 1;
  return id;
}

async function run() {
  const counters = {
    users: { inserted: 0, skipped: 0 },
    services: { inserted: 0, skipped: 0 },
    projects: { inserted: 0, skipped: 0 },
    blogs: { inserted: 0, skipped: 0 },
    team_members: { inserted: 0, skipped: 0 },
    testimonials: { inserted: 0, skipped: 0 },
    job_positions: { inserted: 0, skipped: 0 },
    open_positions: { inserted: 0, skipped: 0 },
    contacts: { inserted: 0, skipped: 0 },
    career_applications: { inserted: 0, skipped: 0 },
    site_settings: { inserted: 0, skipped: 0 },
  };

  const password = await bcrypt.hash(PASSWORD, 12);

  await db.transaction(async (trx) => {
    for (const user of seed.users) {
      await upsertUser(trx, user, password, counters);
    }

    for (const service of seed.services) {
      await insertIfMissing(trx, "services", { slug: slug(service.title) }, {
        title: service.title,
        slug: slug(service.title),
        description: service.description,
        icon: service.icon,
        features: j(service.features),
        pricing: j(service.pricing),
        is_active: true,
        sort_order: service.sort_order,
        meta_title: service.title,
        meta_description: service.description,
        created_at: trx.fn.now(),
        updated_at: trx.fn.now(),
      }, counters);
    }

    for (const project of seed.projects) {
      await insertIfMissing(trx, "projects", { slug: slug(project.title) }, {
        title: project.title,
        slug: slug(project.title),
        short_description: project.short_description,
        description: project.description,
        main_image: null,
        images: j([]),
        tags: j(project.tags),
        category: project.category,
        status: project.status,
        key_features: j(project.key_features),
        technologies: j(project.technologies),
        challenges: j(project.challenges),
        results: j(project.results),
        is_featured: project.is_featured,
        sort_order: project.sort_order,
        created_at: trx.fn.now(),
        updated_at: trx.fn.now(),
      }, counters);
    }

    for (const blog of seed.blogs) {
      await insertIfMissing(trx, "blogs", { slug: slug(blog.title) }, {
        title: blog.title,
        slug: slug(blog.title),
        excerpt: blog.excerpt,
        content: blog.content,
        featured_image: null,
        author: blog.author,
        category: blog.category,
        tags: j(blog.tags),
        read_time: blog.read_time,
        is_featured: blog.is_featured,
        status: "published",
        meta_title: blog.title,
        meta_description: blog.excerpt,
        published_at: trx.fn.now(),
        created_at: trx.fn.now(),
        updated_at: trx.fn.now(),
      }, counters);
    }

    for (const member of seed.team_members) {
      await insertIfMissing(trx, "team_members", { name: member.name }, {
        name: member.name,
        role: member.role,
        role_level: member.role_level,
        bio: member.bio,
        image: null,
        images: j([]),
        skills: j(member.skills),
        social_links: j(member.social_links),
        is_active: true,
        sort_order: member.sort_order,
        created_at: trx.fn.now(),
        updated_at: trx.fn.now(),
      }, counters);
    }

    for (const testimonial of seed.testimonials) {
      await insertIfMissing(trx, "testimonials", { name: testimonial.name }, {
        name: testimonial.name,
        title: testimonial.title,
        company: testimonial.company,
        image: null,
        text: testimonial.text,
        rating: testimonial.rating,
        is_active: true,
        sort_order: testimonial.sort_order,
        created_at: trx.fn.now(),
        updated_at: trx.fn.now(),
      }, counters);
    }

    for (const position of seed.job_positions) {
      await insertIfMissing(trx, "job_positions", { slug: slug(position.title) }, {
        title: position.title,
        slug: slug(position.title),
        description: position.description,
        requirements: j(position.requirements),
        responsibilities: j(position.responsibilities),
        location: position.location,
        employment_type: position.employment_type,
        experience_level: position.experience_level,
        department: position.department,
        salary_min: position.salary_min,
        salary_max: position.salary_max,
        salary_currency: position.salary_currency,
        is_active: true,
        is_featured: position.is_featured,
        sort_order: position.sort_order,
        posted_at: trx.fn.now(),
        expires_at: null,
        skills: j(position.skills),
        benefits: j(position.benefits),
        application_instructions: position.application_instructions,
        created_at: trx.fn.now(),
        updated_at: trx.fn.now(),
      }, counters);
    }

    for (const position of seed.open_positions) {
      await insertIfMissing(trx, "open_positions", { title: position.title }, {
        title: position.title,
        department: position.department,
        employment_type: position.employment_type,
        location_type: position.location_type,
        location: position.location,
        description: position.description,
        requirements: j(position.requirements),
        responsibilities: j(position.responsibilities),
        benefits: j(position.benefits),
        experience_level: position.experience_level,
        salary_range: position.salary_range,
        is_active: true,
        is_featured: position.is_featured,
        sort_order: position.sort_order,
        application_deadline: position.application_deadline,
        created_at: trx.fn.now(),
        updated_at: trx.fn.now(),
      }, counters);
    }

    for (const contact of seed.contacts) {
      await insertIfMissing(trx, "contacts", { email: contact.email }, {
        first_name: contact.first_name,
        last_name: contact.last_name,
        email: contact.email,
        company: contact.company,
        service: contact.service,
        budget: contact.budget,
        message: contact.message,
        status: contact.status,
        notes: contact.notes,
        created_at: trx.fn.now(),
        updated_at: trx.fn.now(),
      }, counters);
    }

    for (const application of seed.career_applications) {
      const resume = ensureResumeFile(application.resume_filename, application.full_name, application.position);
      await insertIfMissing(trx, "career_applications", { email: application.email }, {
        full_name: application.full_name,
        email: application.email,
        phone: application.phone,
        position: application.position,
        experience: application.experience,
        linkedin: application.linkedin,
        portfolio: application.portfolio,
        cover_letter: application.cover_letter,
        resume_path: resume.path,
        resume_original_name: application.resume_filename,
        resume_size: resume.size,
        resume_mime_type: "text/plain",
        status: application.status,
        notes: application.notes,
        reviewed_at: application.status === "unread" ? null : trx.fn.now(),
        created_at: trx.fn.now(),
        updated_at: trx.fn.now(),
      }, counters);
    }

    for (const setting of seed.site_settings) {
      await insertIfMissing(trx, "site_settings", { key: setting.key }, {
        key: setting.key,
        value: setting.value,
        type: setting.type,
        group: setting.group,
        label: setting.label,
        description: setting.description,
        sort_order: setting.sort_order,
        is_active: true,
        created_at: trx.fn.now(),
        updated_at: trx.fn.now(),
      }, counters);
    }
  });

  console.log("Seed completed successfully.");
  Object.entries(counters).forEach(([table, value]) => {
    const updated = value.updated ? `, updated=${value.updated}` : "";
    console.log(`${table}: inserted=${value.inserted}, skipped=${value.skipped}${updated}`);
  });
  console.log(`admin@softechinc.ai / ${PASSWORD}`);
  console.log(`manager@softechinc.ai / ${PASSWORD}`);
}

run()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.destroy();
  });
