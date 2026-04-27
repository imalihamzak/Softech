import { FormEvent, ReactNode, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Loader2, Save } from 'lucide-react';

export type AdminEditorStep = {
  title: string;
  description?: string;
};

type AdminEditorFrameProps = {
  backTo: string;
  backLabel: string;
  title: string;
  description: string;
  steps: AdminEditorStep[];
  activeStep: number;
  furthestStep: number;
  onStepClick: (stepIndex: number) => void;
  notice?: string | null;
  errorMessage?: string | null;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
  onPrevious: () => void;
  onCancel: () => void;
  onNext: () => void;
  canPrevious: boolean;
  isLastStep: boolean;
  isSubmitting?: boolean;
  submitLabel: string;
  nextLabel?: string;
  previousLabel?: string;
  cancelLabel?: string;
};

export default function AdminEditorFrame({
  backTo,
  backLabel,
  title,
  description,
  steps,
  activeStep,
  furthestStep,
  onStepClick,
  notice,
  errorMessage,
  onSubmit,
  children,
  onPrevious,
  onCancel,
  onNext,
  canPrevious,
  isLastStep,
  isSubmitting = false,
  submitLabel,
  nextLabel = 'Next Step',
  previousLabel = 'Previous Step',
  cancelLabel = 'Cancel',
}: AdminEditorFrameProps) {
  const stepContentRef = useRef<HTMLDivElement | null>(null);
  const hasMountedStepRef = useRef(false);

  useEffect(() => {
    if (!hasMountedStepRef.current) {
      hasMountedStepRef.current = true;
      return;
    }

    const frameId = window.requestAnimationFrame(() => {
      stepContentRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [activeStep]);

  return (
    <div className="space-y-6">
      <div>
        <Link to={backTo} className="inline-flex items-center gap-2 text-sm text-gray-500 transition-colors hover:text-gray-900">
          <ArrowLeft className="h-4 w-4" />
          {backLabel}
        </Link>
        <h1 className="mt-3 text-2xl font-bold text-gray-900">{title}</h1>
        <p className="mt-1 text-sm text-gray-500">{description}</p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white px-4 py-6">
        <div className={`grid gap-2 sm:gap-4 ${steps.length === 3 ? 'grid-cols-3' : 'grid-cols-4'}`}>
          {steps.map((step, index) => {
            const isActive = index === activeStep;
            const isComplete = index < activeStep;
            const isReachable = index <= furthestStep;

            return (
              <button
                key={step.title}
                type="button"
                onClick={() => onStepClick(index)}
                disabled={!isReachable}
                className={`relative flex flex-col items-center text-center transition-all ${!isReachable ? 'cursor-not-allowed opacity-50' : ''}`}
              >
                {index < steps.length - 1 && (
                  <span
                    className={`absolute left-1/2 top-4 hidden h-[2px] w-full -translate-y-1/2 sm:block ${
                      index < activeStep ? 'bg-green-500' : 'bg-gray-200'
                    }`}
                  />
                )}

                <span
                  className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                    isActive || isComplete ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-700'
                  }`}
                >
                  {index + 1}
                </span>
                <span className="mt-2 text-xs font-medium text-gray-700 sm:text-sm">{step.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {notice}
        </div>
      )}

      {errorMessage && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-6">
        <div ref={stepContentRef} className="scroll-mt-24">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeStep}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="space-y-6"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>

        <section className="card">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Navigation</h2>
              <p className="mt-1 text-sm text-gray-500">
                Step {activeStep + 1} of {steps.length}: {steps[activeStep]?.title}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={onPrevious}
                disabled={!canPrevious}
                className="btn-secondary inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <ArrowLeft className="h-4 w-4" />
                {previousLabel}
              </button>

              <button type="button" onClick={onCancel} className="btn-secondary">
                {cancelLabel}
              </button>

              {isLastStep ? (
                <button type="submit" disabled={isSubmitting} className="btn-primary inline-flex items-center justify-center gap-2">
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {submitLabel}
                </button>
              ) : (
                <button type="button" onClick={onNext} className="btn-primary inline-flex items-center justify-center gap-2">
                  {nextLabel}
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </section>
      </form>
    </div>
  );
}
