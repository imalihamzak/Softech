import { motion } from 'framer-motion';

interface SectionHeadingProps {
  label?: string;
  title: string;
  description?: string;
  align?: 'center' | 'left';
}

export default function SectionHeading({ label, title, description, align = 'center' }: SectionHeadingProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className={`mb-16 md:mb-20 ${align === 'center' ? 'text-center' : ''}`}
    >
      {label && (
        <span className="inline-flex items-center gap-3 rounded-full border border-accent/20 bg-accent/[0.08] px-4 py-2 text-accent text-[11px] font-semibold uppercase tracking-[0.24em] mb-5">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          {label}
        </span>
      )}
      <h2 className={`text-3xl md:text-4xl lg:text-5xl font-bold text-white leading-[1.08] ${align === 'center' ? 'max-w-4xl mx-auto' : 'max-w-3xl'}`}>
        {title}
      </h2>
      {description && (
        <p className={`text-dark-200 text-base md:text-lg mt-5 leading-relaxed ${align === 'center' ? 'max-w-2xl mx-auto' : 'max-w-xl'}`}>
          {description}
        </p>
      )}
      <div className={`mt-7 h-px w-24 bg-gradient-to-r from-accent via-accent/50 to-transparent ${align === 'center' ? 'mx-auto' : ''}`} />
    </motion.div>
  );
}
