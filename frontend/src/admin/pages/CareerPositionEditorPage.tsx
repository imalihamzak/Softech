import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import AdminEditorFrame, { type AdminEditorStep } from '../components/AdminEditorFrame';
import { adminApi } from '../lib/api';
import { adminPath } from '../lib/paths';
import { getErrorMessage, splitLines, toLineText } from '../lib/editor-utils';

type CareerPositionFormState = {
  title: string;
  department: string;
  employment_type: string;
  location_type: string;
  location: string;
  description: string;
  requirementsText: string;
  responsibilitiesText: string;
  benefitsText: string;
  experience_level: string;
  salary_range: string;
  application_deadline: string;
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
};

const CAREER_POSITION_STEPS: AdminEditorStep[] = [
  { title: 'Basics' },
  { title: 'Details' },
  { title: 'Requirements' },
  { title: 'Review' },
];

function createEmptyForm(): CareerPositionFormState {
  return {
    title: '',
    department: '',
    employment_type: 'full-time',
    location_type: 'remote',
    location: '',
    description: '',
    requirementsText: '',
    responsibilitiesText: '',
    benefitsText: '',
    experience_level: '',
    salary_range: '',
    application_deadline: '',
    is_active: true,
    is_featured: false,
    sort_order: 0,
  };
}

function normalizeDateInput(value?: string | null) {
  if (!value) {
    return '';
  }

  const rawValue = String(value).trim();

  if (!rawValue) {
    return '';
  }

  const dateOnlyMatch = rawValue.match(/^(\d{4}-\d{2}-\d{2})/);

  if (dateOnlyMatch) {
    return dateOnlyMatch[1];
  }

  const parsedDate = new Date(rawValue);

  if (Number.isNaN(parsedDate.getTime())) {
    return '';
  }

  return parsedDate.toISOString().slice(0, 10);
}

function formatDate(value?: string | null) {
  const normalizedDate = normalizeDateInput(value);

  if (!normalizedDate) {
    return 'Not set';
  }

  const [year, month, day] = normalizedDate.split('-').map(Number);
  const parsedDate = new Date(year, month - 1, day);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Not set';
  }

  return parsedDate.toLocaleDateString();
}

export default function CareerPositionEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const qc = useQueryClient();
  const positionId = id ? Number(id) : null;
  const isEditing = positionId !== null && Number.isFinite(positionId);
  const [form, setForm] = useState<CareerPositionFormState>(createEmptyForm);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [furthestStep, setFurthestStep] = useState(isEditing ? CAREER_POSITION_STEPS.length - 1 : 0);

  const positionQuery = useQuery({
    queryKey: ['admin-career-position', positionId],
    enabled: isEditing,
    queryFn: async () => {
      const response = await adminApi.getCareerPosition(positionId as number);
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
      const nextStep = Math.max(0, Math.min(CAREER_POSITION_STEPS.length - 1, state.wizardStep));
      setActiveStep(nextStep);
      setFurthestStep((current) => Math.max(current, nextStep));
      shouldClearState = true;
    }

    if (shouldClearState) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    if (!positionQuery.data) {
      return;
    }

    const position = positionQuery.data as any;

    setForm({
      title: position.title || '',
      department: position.department || '',
      employment_type: position.employment_type || 'full-time',
      location_type: position.location_type || 'remote',
      location: position.location || '',
      description: position.description || '',
      requirementsText: toLineText(position.requirements),
      responsibilitiesText: toLineText(position.responsibilities),
      benefitsText: toLineText(position.benefits),
      experience_level: position.experience_level || '',
      salary_range: position.salary_range || '',
      application_deadline: normalizeDateInput(position.application_deadline),
      is_active: Boolean(position.is_active),
      is_featured: Boolean(position.is_featured),
      sort_order: Number(position.sort_order || 0),
    });
    setFurthestStep(CAREER_POSITION_STEPS.length - 1);
  }, [positionQuery.data]);

  const requirements = useMemo(() => splitLines(form.requirementsText), [form.requirementsText]);
  const responsibilities = useMemo(() => splitLines(form.responsibilitiesText), [form.responsibilitiesText]);
  const benefits = useMemo(() => splitLines(form.benefitsText), [form.benefitsText]);
  const isLastStep = activeStep === CAREER_POSITION_STEPS.length - 1;

  const saveMutation = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      if (isEditing && positionId !== null) {
        return adminApi.updateCareerPosition(positionId, payload);
      }

      return adminApi.createCareerPosition(payload);
    },
    onSuccess: (response) => {
      qc.invalidateQueries({ queryKey: ['admin-career-positions'] });
      setErrorMessage(null);

      if (isEditing && positionId !== null) {
        qc.invalidateQueries({ queryKey: ['admin-career-position', positionId] });
        setNotice('Open position saved successfully.');
        return;
      }

      const newId = response.data?.data?.id;

      if (typeof newId === 'number') {
        navigate(adminPath(`/career-positions/${newId}/edit`), {
          replace: true,
          state: {
            notice: 'Open position created successfully.',
            wizardStep: CAREER_POSITION_STEPS.length - 1,
          },
        });
        return;
      }

      navigate(adminPath('/career-positions'));
    },
    onError: (error) => {
      setNotice(null);
      setErrorMessage(getErrorMessage(error));
    },
  });

  function updateField<Key extends keyof CareerPositionFormState>(key: Key, value: CareerPositionFormState[Key]) {
    setErrorMessage(null);
    setForm((current) => ({ ...current, [key]: value }));
  }

  function getStepError(stepIndex: number) {
    if (stepIndex === 0 && !form.title.trim()) {
      return 'Please add the position title before moving to the next step.';
    }

    if (stepIndex === 1 && !form.description.trim()) {
      return 'Please add the position description before moving to the next step.';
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

    if (activeStep >= CAREER_POSITION_STEPS.length - 1) {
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

    const stepError = getStepError(0) || getStepError(1);

    if (stepError) {
      setErrorMessage(stepError);
      return;
    }

    setNotice(null);
    setErrorMessage(null);

    saveMutation.mutate({
      title: form.title.trim(),
      department: form.department.trim() || null,
      employment_type: form.employment_type,
      location_type: form.location_type,
      location: form.location.trim() || null,
      description: form.description.trim(),
      requirements,
      responsibilities,
      benefits,
      experience_level: form.experience_level.trim() || null,
      salary_range: form.salary_range.trim() || null,
      application_deadline: normalizeDateInput(form.application_deadline) || null,
      is_active: form.is_active,
      is_featured: form.is_featured,
      sort_order: Number(form.sort_order || 0),
    });
  }

  if (positionQuery.isLoading) {
    return <div className="min-h-[40vh] flex items-center justify-center text-gray-500">Loading open position...</div>;
  }

  return (
    <AdminEditorFrame
      backTo={adminPath('/career-positions')}
      backLabel="Back to Open Positions"
      title={isEditing ? 'Edit Open Position' : 'Create Open Position'}
      description="Set up the role details in steps so the public careers page stays organized and easy to manage."
      steps={CAREER_POSITION_STEPS}
      activeStep={activeStep}
      furthestStep={furthestStep}
      onStepClick={goToStep}
      notice={notice}
      errorMessage={errorMessage}
      onSubmit={handleSubmit}
      onPrevious={goToPreviousStep}
      onCancel={() => navigate(adminPath('/career-positions'))}
      onNext={goToNextStep}
      canPrevious={activeStep > 0}
      isLastStep={isLastStep}
      isSubmitting={saveMutation.isPending}
      submitLabel={isEditing ? 'Save Position' : 'Create Position'}
    >
      {activeStep === 0 && (
        <section className="card space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Step 1: Position Basics</h2>
            <p className="mt-1 text-sm text-gray-500">Capture the core job information first.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Title *</label>
              <input required value={form.title} onChange={(event) => updateField('title', event.target.value)} className="input" />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Department</label>
              <input value={form.department} onChange={(event) => updateField('department', event.target.value)} className="input" />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Employment Type</label>
              <select value={form.employment_type} onChange={(event) => updateField('employment_type', event.target.value)} className="input">
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Location Type</label>
              <select value={form.location_type} onChange={(event) => updateField('location_type', event.target.value)} className="input">
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="on-site">On-site</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Location</label>
              <input
                value={form.location}
                onChange={(event) => updateField('location', event.target.value)}
                className="input"
                placeholder="City, Country"
              />
            </div>
          </div>
        </section>
      )}

      {activeStep === 1 && (
        <section className="card space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Step 2: Role Details</h2>
            <p className="mt-1 text-sm text-gray-500">Add the public-facing description and supporting details for applicants.</p>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Description *</label>
            <textarea
              required
              rows={8}
              value={form.description}
              onChange={(event) => updateField('description', event.target.value)}
              className="input resize-none"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Experience Level</label>
              <input
                value={form.experience_level}
                onChange={(event) => updateField('experience_level', event.target.value)}
                className="input"
                placeholder="Mid-Level (3-5 years)"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Salary Range</label>
              <input
                value={form.salary_range}
                onChange={(event) => updateField('salary_range', event.target.value)}
                className="input"
                placeholder="$2,000 - $4,000 / month"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Application Deadline</label>
              <input
                type="date"
                value={form.application_deadline}
                onChange={(event) => updateField('application_deadline', event.target.value)}
                className="input"
              />
            </div>
          </div>
        </section>
      )}

      {activeStep === 2 && (
        <section className="card space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Step 3: Requirements & Visibility</h2>
            <p className="mt-1 text-sm text-gray-500">Organize the applicant-facing lists and posting controls.</p>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Requirements</label>
              <textarea
                rows={8}
                value={form.requirementsText}
                onChange={(event) => updateField('requirementsText', event.target.value)}
                className="input resize-none"
                placeholder="One requirement per line"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Responsibilities</label>
              <textarea
                rows={8}
                value={form.responsibilitiesText}
                onChange={(event) => updateField('responsibilitiesText', event.target.value)}
                className="input resize-none"
                placeholder="One responsibility per line"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Benefits</label>
              <textarea
                rows={8}
                value={form.benefitsText}
                onChange={(event) => updateField('benefitsText', event.target.value)}
                className="input resize-none"
                placeholder="One benefit per line"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Sort Order</label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(event) => updateField('sort_order', Number(event.target.value))}
                className="input"
              />
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 pt-8 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(event) => updateField('is_active', event.target.checked)}
                className="rounded"
              />
              Visible on the careers page
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 pt-8 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(event) => updateField('is_featured', event.target.checked)}
                className="rounded"
              />
              Featured position
            </label>
          </div>
        </section>
      )}

      {activeStep === 3 && (
        <section className="card space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Step 4: Review & Save</h2>
            <p className="mt-1 text-sm text-gray-500">Confirm everything before publishing or updating this role.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Position Summary</div>
              <div className="mt-3 space-y-3 text-sm">
                <div>
                  <div className="text-gray-400">Title</div>
                  <div className="font-medium text-gray-900">{form.title || 'Not added yet'}</div>
                </div>
                <div>
                  <div className="text-gray-400">Department</div>
                  <div className="font-medium text-gray-900">{form.department || 'Not added yet'}</div>
                </div>
                <div>
                  <div className="text-gray-400">Location</div>
                  <div className="font-medium text-gray-900">
                    {form.location_type}
                    {form.location ? `, ${form.location}` : ''}
                  </div>
                </div>
                <div>
                  <div className="text-gray-400">Deadline</div>
                  <div className="font-medium text-gray-900">{formatDate(form.application_deadline)}</div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Content Counts</div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <div className="text-gray-400">Requirements</div>
                  <div className="mt-1 font-semibold text-gray-900">{requirements.length}</div>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <div className="text-gray-400">Responsibilities</div>
                  <div className="mt-1 font-semibold text-gray-900">{responsibilities.length}</div>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <div className="text-gray-400">Benefits</div>
                  <div className="mt-1 font-semibold text-gray-900">{benefits.length}</div>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <div className="text-gray-400">Visibility</div>
                  <div className="mt-1 font-semibold text-gray-900">{form.is_active ? 'Visible' : 'Hidden'}</div>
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
