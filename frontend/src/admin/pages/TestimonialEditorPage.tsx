import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ImagePlus, Loader2, Star } from 'lucide-react';
import AdminEditorFrame, { type AdminEditorStep } from '../components/AdminEditorFrame';
import { adminApi } from '../lib/api';
import { adminPath } from '../lib/paths';
import { getErrorMessage } from '../lib/editor-utils';

type TestimonialFormState = {
  name: string;
  title: string;
  company: string;
  image: string;
  text: string;
  rating: number;
  is_active: boolean;
  sort_order: number;
};

const TESTIMONIAL_STEPS: AdminEditorStep[] = [
  { title: 'Person' },
  { title: 'Quote' },
  { title: 'Media' },
  { title: 'Review' },
];

function createEmptyForm(): TestimonialFormState {
  return {
    name: '',
    title: '',
    company: '',
    image: '',
    text: '',
    rating: 5,
    is_active: true,
    sort_order: 0,
  };
}

export default function TestimonialEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const qc = useQueryClient();
  const testimonialId = id ? Number(id) : null;
  const isEditing = testimonialId !== null && Number.isFinite(testimonialId);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const [form, setForm] = useState<TestimonialFormState>(createEmptyForm);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [furthestStep, setFurthestStep] = useState(isEditing ? TESTIMONIAL_STEPS.length - 1 : 0);

  const testimonialQuery = useQuery({
    queryKey: ['admin-testimonial', testimonialId],
    enabled: isEditing,
    queryFn: async () => {
      const response = await adminApi.getTestimonial(testimonialId as number);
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
      const nextStep = Math.max(0, Math.min(TESTIMONIAL_STEPS.length - 1, state.wizardStep));
      setActiveStep(nextStep);
      setFurthestStep((current) => Math.max(current, nextStep));
      shouldClearState = true;
    }

    if (shouldClearState) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    if (!testimonialQuery.data) {
      return;
    }

    const testimonial = testimonialQuery.data as any;

    setForm({
      name: testimonial.name || '',
      title: testimonial.title || '',
      company: testimonial.company || '',
      image: testimonial.image || '',
      text: testimonial.text || '',
      rating: Number(testimonial.rating || 5),
      is_active: Boolean(testimonial.is_active),
      sort_order: Number(testimonial.sort_order || 0),
    });
    setFurthestStep(TESTIMONIAL_STEPS.length - 1);
  }, [testimonialQuery.data]);

  const isLastStep = activeStep === TESTIMONIAL_STEPS.length - 1;

  const saveMutation = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      if (isEditing && testimonialId !== null) {
        return adminApi.updateTestimonial(testimonialId, payload);
      }

      return adminApi.createTestimonial(payload);
    },
    onSuccess: (response) => {
      qc.invalidateQueries({ queryKey: ['admin-testimonials'] });
      setErrorMessage(null);

      if (isEditing && testimonialId !== null) {
        qc.invalidateQueries({ queryKey: ['admin-testimonial', testimonialId] });
        setNotice('Testimonial saved successfully.');
        return;
      }

      const newId = response.data?.data?.id;

      if (typeof newId === 'number') {
        navigate(adminPath(`/testimonials/${newId}/edit`), {
          replace: true,
          state: {
            notice: 'Testimonial created successfully.',
            wizardStep: TESTIMONIAL_STEPS.length - 1,
          },
        });
        return;
      }

      navigate(adminPath('/testimonials'));
    },
    onError: (error) => {
      setNotice(null);
      setErrorMessage(getErrorMessage(error));
    },
  });

  function updateField<Key extends keyof TestimonialFormState>(key: Key, value: TestimonialFormState[Key]) {
    setErrorMessage(null);
    setForm((current) => ({ ...current, [key]: value }));
  }

  function getStepError(stepIndex: number) {
    if (stepIndex === 0) {
      if (!form.name.trim()) {
        return 'Please add the client name before moving to the next step.';
      }

      if (!form.title.trim()) {
        return 'Please add the client title before moving to the next step.';
      }
    }

    if (stepIndex === 1 && !form.text.trim()) {
      return 'Please add the testimonial quote before moving to the next step.';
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

    if (activeStep >= TESTIMONIAL_STEPS.length - 1) {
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

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) {
      return;
    }

    setIsUploadingImage(true);
    setNotice(null);
    setErrorMessage(null);

    try {
      const response = await adminApi.uploadImage(file);
      const uploadedUrl = response.data?.data?.url;

      if (typeof uploadedUrl !== 'string' || !uploadedUrl.trim()) {
        throw new Error('The uploaded image could not be processed.');
      }

      updateField('image', uploadedUrl);
      setNotice('Client image uploaded successfully.');
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsUploadingImage(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isLastStep) {
      goToNextStep();
      return;
    }

    const stepError = getStepError(0) || getStepError(1);

    if (stepError) {
      setErrorMessage(stepError);
      return;
    }

    setNotice(null);
    setErrorMessage(null);

    saveMutation.mutate({
      name: form.name.trim(),
      title: form.title.trim(),
      company: form.company.trim() || null,
      image: form.image.trim() || null,
      text: form.text.trim(),
      rating: Math.min(5, Math.max(1, Number(form.rating || 5))),
      is_active: form.is_active,
      sort_order: Number(form.sort_order || 0),
    });
  }

  if (testimonialQuery.isLoading) {
    return <div className="min-h-[40vh] flex items-center justify-center text-gray-500">Loading testimonial...</div>;
  }

  return (
    <AdminEditorFrame
      backTo={adminPath('/testimonials')}
      backLabel="Back to Testimonials"
      title={isEditing ? 'Edit Testimonial' : 'Create Testimonial'}
      description="Capture the client details, quote, and presentation settings in a cleaner editing flow."
      steps={TESTIMONIAL_STEPS}
      activeStep={activeStep}
      furthestStep={furthestStep}
      onStepClick={goToStep}
      notice={notice}
      errorMessage={errorMessage}
      onSubmit={handleSubmit}
      onPrevious={goToPreviousStep}
      onCancel={() => navigate(adminPath('/testimonials'))}
      onNext={goToNextStep}
      canPrevious={activeStep > 0}
      isLastStep={isLastStep}
      isSubmitting={saveMutation.isPending}
      submitLabel={isEditing ? 'Save Testimonial' : 'Create Testimonial'}
    >
      <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />

      {activeStep === 0 && (
        <section className="card space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Step 1: Client Details</h2>
            <p className="mt-1 text-sm text-gray-500">Start with the person information shown below each quote.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Name *</label>
              <input required value={form.name} onChange={(event) => updateField('name', event.target.value)} className="input" />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Title *</label>
              <input required value={form.title} onChange={(event) => updateField('title', event.target.value)} className="input" />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Company</label>
              <input value={form.company} onChange={(event) => updateField('company', event.target.value)} className="input" />
            </div>
          </div>
        </section>
      )}

      {activeStep === 1 && (
        <section className="card space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Step 2: Quote & Rating</h2>
            <p className="mt-1 text-sm text-gray-500">Write the testimonial and choose the client rating.</p>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Testimonial Quote *</label>
            <textarea required rows={6} value={form.text} onChange={(event) => updateField('text', event.target.value)} className="input resize-none" />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Rating</label>
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 5 }, (_, index) => {
                const value = index + 1;
                const isSelected = value <= form.rating;

                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => updateField('rating', value)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                      isSelected ? 'border-amber-300 bg-amber-50 text-amber-700' : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
                    }`}
                  >
                    <Star className={`h-4 w-4 ${isSelected ? 'fill-current' : ''}`} />
                    {value}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {activeStep === 2 && (
        <section className="card space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Step 3: Image & Visibility</h2>
            <p className="mt-1 text-sm text-gray-500">Add the optional client image and the publishing controls.</p>
          </div>

          <div className="space-y-4">
            <div className="text-sm font-medium text-gray-900">Client Image</div>

            {form.image ? (
              <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <div className="flex items-center gap-5 px-5 py-5">
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-gray-200 bg-gray-100">
                    <img src={form.image} alt={form.name || 'Client'} className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-gray-900">{form.name || 'Client image'}</div>
                    <div className="mt-1 text-sm text-gray-500">This image is optional and appears with the testimonial card.</div>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <button type="button" onClick={() => imageInputRef.current?.click()} className="btn-secondary px-3 py-2 text-sm">
                        Replace Image
                      </button>
                      <button type="button" onClick={() => updateField('image', '')} className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100">
                        Remove Image
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                disabled={isUploadingImage}
                className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center transition hover:border-accent-300 hover:bg-accent-50/40 disabled:opacity-60"
              >
                {isUploadingImage ? <Loader2 className="h-8 w-8 animate-spin text-accent" /> : <ImagePlus className="h-8 w-8 text-gray-400" />}
                <span className="mt-4 text-lg font-semibold text-gray-900">{isUploadingImage ? 'Uploading image...' : 'Upload client image'}</span>
                <span className="mt-1 text-sm text-gray-500">PNG, JPG, WEBP</span>
              </button>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Sort Order</label>
              <input type="number" value={form.sort_order} onChange={(event) => updateField('sort_order', Number(event.target.value))} className="input" />
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 pt-8 text-sm text-gray-600">
              <input type="checkbox" checked={form.is_active} onChange={(event) => updateField('is_active', event.target.checked)} className="rounded" />
              Show this testimonial on the public site
            </label>
          </div>
        </section>
      )}

      {activeStep === 3 && (
        <section className="card space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Step 4: Review & Save</h2>
            <p className="mt-1 text-sm text-gray-500">Review the testimonial before saving.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Client</div>
              <div className="mt-3 space-y-3 text-sm">
                <div>
                  <div className="text-gray-400">Name</div>
                  <div className="font-medium text-gray-900">{form.name || 'Not added yet'}</div>
                </div>
                <div>
                  <div className="text-gray-400">Title</div>
                  <div className="font-medium text-gray-900">{form.title || 'Not added yet'}</div>
                </div>
                <div>
                  <div className="text-gray-400">Company</div>
                  <div className="font-medium text-gray-900">{form.company || 'Not added yet'}</div>
                </div>
                <div>
                  <div className="text-gray-400">Rating</div>
                  <div className="font-medium text-gray-900">{form.rating}/5</div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Presentation</div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <div className="text-gray-400">Image</div>
                  <div className="mt-1 font-semibold text-gray-900">{form.image ? 'Added' : 'Not added'}</div>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <div className="text-gray-400">Visibility</div>
                  <div className="mt-1 font-semibold text-gray-900">{form.is_active ? 'Visible' : 'Hidden'}</div>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <div className="text-gray-400">Sort Order</div>
                  <div className="mt-1 font-semibold text-gray-900">{form.sort_order}</div>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <div className="text-gray-400">Quote Length</div>
                  <div className="mt-1 font-semibold text-gray-900">{form.text.trim().length} chars</div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Quote Preview</div>
            <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-600">{form.text || 'No testimonial added yet.'}</div>
          </div>
        </section>
      )}
    </AdminEditorFrame>
  );
}
