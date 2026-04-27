import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import AdminEditorFrame, { type AdminEditorStep } from '../components/AdminEditorFrame';
import { adminApi } from '../lib/api';
import { adminPath } from '../lib/paths';
import { getErrorMessage, splitLines, toLineText } from '../lib/editor-utils';

type ServiceFormState = {
  title: string;
  description: string;
  icon: string;
  is_active: boolean;
  sort_order: number;
  meta_title: string;
  meta_description: string;
  featuresText: string;
  pricingText: string;
};

const SERVICE_STEPS: AdminEditorStep[] = [
  { title: 'Basics' },
  { title: 'Details' },
  { title: 'SEO' },
  { title: 'Review' },
];

function createEmptyForm(): ServiceFormState {
  return {
    title: '',
    description: '',
    icon: '',
    is_active: true,
    sort_order: 0,
    meta_title: '',
    meta_description: '',
    featuresText: '',
    pricingText: '',
  };
}

export default function ServiceEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const qc = useQueryClient();
  const serviceId = id ? Number(id) : null;
  const isEditing = serviceId !== null && Number.isFinite(serviceId);
  const [form, setForm] = useState<ServiceFormState>(createEmptyForm);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [furthestStep, setFurthestStep] = useState(isEditing ? SERVICE_STEPS.length - 1 : 0);

  const serviceQuery = useQuery({
    queryKey: ['admin-service', serviceId],
    enabled: isEditing,
    queryFn: async () => {
      const response = await adminApi.getService(serviceId as number);
      return response.data.data;
    },
  });

  useEffect(() => {
    const state = location.state as { notice?: string; wizardStep?: number } | null;
    let shouldClearState = false;

    if (state?.notice) {
      setNotice(state.notice);
      shouldClearState = true;
    }

    if (typeof state?.wizardStep === 'number') {
      const nextStep = Math.max(0, Math.min(SERVICE_STEPS.length - 1, state.wizardStep));
      setActiveStep(nextStep);
      setFurthestStep((current) => Math.max(current, nextStep));
      shouldClearState = true;
    }

    if (shouldClearState) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    if (!serviceQuery.data) {
      return;
    }

    const service = serviceQuery.data as any;

    setForm({
      title: service.title || '',
      description: service.description || '',
      icon: service.icon || '',
      is_active: Boolean(service.is_active),
      sort_order: Number(service.sort_order || 0),
      meta_title: service.meta_title || '',
      meta_description: service.meta_description || '',
      featuresText: toLineText(service.features),
      pricingText: toLineText(service.pricing),
    });
    setFurthestStep(SERVICE_STEPS.length - 1);
  }, [serviceQuery.data]);

  const parsedFeatures = useMemo(() => splitLines(form.featuresText), [form.featuresText]);
  const parsedPricing = useMemo(() => splitLines(form.pricingText), [form.pricingText]);
  const isLastStep = activeStep === SERVICE_STEPS.length - 1;

  const saveMutation = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      if (isEditing && serviceId !== null) {
        return adminApi.updateService(serviceId, payload);
      }

      return adminApi.createService(payload);
    },
    onSuccess: (response) => {
      qc.invalidateQueries({ queryKey: ['admin-services'] });
      setErrorMessage(null);

      if (isEditing && serviceId !== null) {
        qc.invalidateQueries({ queryKey: ['admin-service', serviceId] });
        setNotice('Service saved successfully.');
        return;
      }

      const newId = response.data?.data?.id;

      if (typeof newId === 'number') {
        navigate(adminPath(`/services/${newId}/edit`), {
          replace: true,
          state: {
            notice: 'Service created successfully.',
            wizardStep: SERVICE_STEPS.length - 1,
          },
        });
        return;
      }

      navigate(adminPath('/services'));
    },
    onError: (error) => {
      setNotice(null);
      setErrorMessage(getErrorMessage(error));
    },
  });

  function updateField<Key extends keyof ServiceFormState>(key: Key, value: ServiceFormState[Key]) {
    setErrorMessage(null);
    setForm((current) => ({ ...current, [key]: value }));
  }

  function getStepError(stepIndex: number) {
    if (stepIndex === 0) {
      if (!form.title.trim()) {
        return 'Please add the service title before moving to the next step.';
      }

      if (!form.description.trim()) {
        return 'Please add the service description before moving to the next step.';
      }
    }

    return null;
  }

  function goToStep(stepIndex: number) {
    if (stepIndex > furthestStep) {
      return;
    }

    setErrorMessage(null);
    setActiveStep(stepIndex);
  }

  function goToNextStep() {
    const stepError = getStepError(activeStep);

    if (stepError) {
      setErrorMessage(stepError);
      return;
    }

    if (activeStep >= SERVICE_STEPS.length - 1) {
      return;
    }

    const nextStep = activeStep + 1;
    setErrorMessage(null);
    setActiveStep(nextStep);
    setFurthestStep((current) => Math.max(current, nextStep));
  }

  function goToPreviousStep() {
    if (activeStep === 0) {
      return;
    }

    setErrorMessage(null);
    setActiveStep((current) => current - 1);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isLastStep) {
      goToNextStep();
      return;
    }

    const stepError = getStepError(0);

    if (stepError) {
      setErrorMessage(stepError);
      return;
    }

    setNotice(null);
    setErrorMessage(null);

    saveMutation.mutate({
      title: form.title.trim(),
      description: form.description.trim(),
      icon: form.icon.trim() || null,
      is_active: form.is_active,
      sort_order: Number(form.sort_order || 0),
      meta_title: form.meta_title.trim() || null,
      meta_description: form.meta_description.trim() || null,
      features: parsedFeatures,
      pricing: parsedPricing,
    });
  }

  if (serviceQuery.isLoading) {
    return <div className="min-h-[40vh] flex items-center justify-center text-gray-500">Loading service...</div>;
  }

  return (
    <AdminEditorFrame
      backTo={adminPath('/services')}
      backLabel="Back to Services"
      title={isEditing ? 'Edit Service' : 'Create Service'}
      description="Build out the service details in steps so the public service pages stay complete and consistent."
      steps={SERVICE_STEPS}
      activeStep={activeStep}
      furthestStep={furthestStep}
      onStepClick={goToStep}
      notice={notice}
      errorMessage={errorMessage}
      onSubmit={handleSubmit}
      onPrevious={goToPreviousStep}
      onCancel={() => navigate(adminPath('/services'))}
      onNext={goToNextStep}
      canPrevious={activeStep > 0}
      isLastStep={isLastStep}
      isSubmitting={saveMutation.isPending}
      submitLabel={isEditing ? 'Save Service' : 'Create Service'}
    >
      {activeStep === 0 && (
        <section className="card space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Step 1: Service Basics</h2>
            <p className="mt-1 text-sm text-gray-500">Start with the core information used across listings and the service detail page.</p>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Title *</label>
            <input required value={form.title} onChange={(event) => updateField('title', event.target.value)} className="input" />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Description *</label>
            <textarea
              required
              rows={5}
              value={form.description}
              onChange={(event) => updateField('description', event.target.value)}
              className="input resize-none"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Icon Name</label>
              <input
                value={form.icon}
                onChange={(event) => updateField('icon', event.target.value)}
                className="input"
                placeholder="code, globe, briefcase"
                list="service-icon-options"
              />
              <datalist id="service-icon-options">
                <option value="code" />
                <option value="globe" />
                <option value="briefcase" />
                <option value="cpu" />
                <option value="shield" />
                <option value="smartphone" />
              </datalist>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Sort Order</label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(event) => updateField('sort_order', Number(event.target.value))}
                className="input"
              />
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(event) => updateField('is_active', event.target.checked)}
              className="rounded"
            />
            Show this service on the public site
          </label>
        </section>
      )}

      {activeStep === 1 && (
        <section className="card space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Step 2: Service Details</h2>
            <p className="mt-1 text-sm text-gray-500">Add optional supporting content for highlights and package-style positioning.</p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Key Features</label>
              <textarea
                rows={8}
                value={form.featuresText}
                onChange={(event) => updateField('featuresText', event.target.value)}
                className="input resize-none"
                placeholder="Discovery workshops&#10;Dedicated engineering team&#10;QA and launch support"
              />
              <p className="mt-2 text-xs text-gray-500">Add one feature per line.</p>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Pricing / Package Notes</label>
              <textarea
                rows={8}
                value={form.pricingText}
                onChange={(event) => updateField('pricingText', event.target.value)}
                className="input resize-none"
                placeholder="Discovery sprint&#10;Monthly retainer&#10;Fixed-scope delivery"
              />
              <p className="mt-2 text-xs text-gray-500">Add one pricing or package line per entry.</p>
            </div>
          </div>
        </section>
      )}

      {activeStep === 2 && (
        <section className="card space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Step 3: SEO</h2>
            <p className="mt-1 text-sm text-gray-500">Optional metadata for search and social sharing.</p>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Meta Title</label>
            <input value={form.meta_title} onChange={(event) => updateField('meta_title', event.target.value)} className="input" />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Meta Description</label>
            <textarea
              rows={4}
              value={form.meta_description}
              onChange={(event) => updateField('meta_description', event.target.value)}
              className="input resize-none"
            />
          </div>
        </section>
      )}

      {activeStep === 3 && (
        <section className="card space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Step 4: Review & Save</h2>
            <p className="mt-1 text-sm text-gray-500">Double-check the service details before publishing or saving.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Basics</div>
              <div className="mt-3 space-y-3 text-sm">
                <div>
                  <div className="text-gray-400">Title</div>
                  <div className="font-medium text-gray-900">{form.title || 'Not added yet'}</div>
                </div>
                <div>
                  <div className="text-gray-400">Status</div>
                  <div className="font-medium text-gray-900">{form.is_active ? 'Active' : 'Inactive'}</div>
                </div>
                <div>
                  <div className="text-gray-400">Sort Order</div>
                  <div className="font-medium text-gray-900">{form.sort_order}</div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Content Counts</div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <div className="text-gray-400">Features</div>
                  <div className="mt-1 font-semibold text-gray-900">{parsedFeatures.length}</div>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <div className="text-gray-400">Pricing Notes</div>
                  <div className="mt-1 font-semibold text-gray-900">{parsedPricing.length}</div>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <div className="text-gray-400">Meta Title</div>
                  <div className="mt-1 font-semibold text-gray-900">{form.meta_title.trim() ? 'Added' : 'Empty'}</div>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <div className="text-gray-400">Meta Description</div>
                  <div className="mt-1 font-semibold text-gray-900">{form.meta_description.trim() ? 'Added' : 'Empty'}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Description Preview</div>
            <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-600">
              {form.description || 'No description added yet.'}
            </div>
          </div>
        </section>
      )}
    </AdminEditorFrame>
  );
}
