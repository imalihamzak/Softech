import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ImagePlus, Loader2, Plus, X } from 'lucide-react';
import AdminEditorFrame, { type AdminEditorStep } from '../components/AdminEditorFrame';
import { adminApi } from '../lib/api';
import { adminPath } from '../lib/paths';
import {
  createEntryId,
  getErrorMessage,
  normalizeSocialLinks,
  normalizeStringList,
  socialLinksToRecord,
  type SocialLinkEntry,
} from '../lib/editor-utils';

type TeamMemberFormState = {
  name: string;
  role: string;
  role_level: 'top_management' | 'manager' | 'team';
  bio: string;
  image: string;
  is_active: boolean;
  sort_order: number;
  skills: string[];
  socialLinks: SocialLinkEntry[];
};

const TEAM_MEMBER_STEPS: AdminEditorStep[] = [
  { title: 'Profile' },
  { title: 'Bio' },
  { title: 'Links' },
  { title: 'Review' },
];

function createEmptyForm(): TeamMemberFormState {
  return {
    name: '',
    role: '',
    role_level: 'team',
    bio: '',
    image: '',
    is_active: true,
    sort_order: 0,
    skills: [],
    socialLinks: [],
  };
}

export default function TeamMemberEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const qc = useQueryClient();
  const memberId = id ? Number(id) : null;
  const isEditing = memberId !== null && Number.isFinite(memberId);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const [form, setForm] = useState<TeamMemberFormState>(createEmptyForm);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [furthestStep, setFurthestStep] = useState(isEditing ? TEAM_MEMBER_STEPS.length - 1 : 0);
  const [skillInput, setSkillInput] = useState('');

  const memberQuery = useQuery({
    queryKey: ['admin-team-member', memberId],
    enabled: isEditing,
    queryFn: async () => {
      const response = await adminApi.getTeamMember(memberId as number);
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
      const nextStep = Math.max(0, Math.min(TEAM_MEMBER_STEPS.length - 1, state.wizardStep));
      setActiveStep(nextStep);
      setFurthestStep((current) => Math.max(current, nextStep));
      shouldClearState = true;
    }

    if (shouldClearState) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    if (!memberQuery.data) {
      return;
    }

    const member = memberQuery.data as any;

    setForm({
      name: member.name || '',
      role: member.role || '',
      role_level: member.role_level || 'team',
      bio: member.bio || '',
      image: member.image || '',
      is_active: Boolean(member.is_active),
      sort_order: Number(member.sort_order || 0),
      skills: normalizeStringList(member.skills),
      socialLinks: normalizeSocialLinks(member.social_links),
    });
    setFurthestStep(TEAM_MEMBER_STEPS.length - 1);
    setSkillInput('');
  }, [memberQuery.data]);

  const isLastStep = activeStep === TEAM_MEMBER_STEPS.length - 1;
  const socialLinkCount = useMemo(
    () => form.socialLinks.filter((entry) => entry.platform.trim() && entry.url.trim()).length,
    [form.socialLinks]
  );

  const saveMutation = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      if (isEditing && memberId !== null) {
        return adminApi.updateTeamMember(memberId, payload);
      }

      return adminApi.createTeamMember(payload);
    },
    onSuccess: (response) => {
      qc.invalidateQueries({ queryKey: ['admin-team'] });
      setErrorMessage(null);

      if (isEditing && memberId !== null) {
        qc.invalidateQueries({ queryKey: ['admin-team-member', memberId] });
        setNotice('Team member saved successfully.');
        return;
      }

      const newId = response.data?.data?.id;

      if (typeof newId === 'number') {
        navigate(adminPath(`/team/${newId}/edit`), {
          replace: true,
          state: {
            notice: 'Team member created successfully.',
            wizardStep: TEAM_MEMBER_STEPS.length - 1,
          },
        });
        return;
      }

      navigate(adminPath('/team'));
    },
    onError: (error) => {
      setNotice(null);
      setErrorMessage(getErrorMessage(error));
    },
  });

  function updateField<Key extends keyof TeamMemberFormState>(key: Key, value: TeamMemberFormState[Key]) {
    setErrorMessage(null);
    setForm((current) => ({ ...current, [key]: value }));
  }

  function addSkill(rawValue: string) {
    const nextValues = rawValue
      .split(/[,\n]/)
      .map((value) => value.trim())
      .filter(Boolean);

    if (nextValues.length === 0) {
      return false;
    }

    setErrorMessage(null);
    setForm((current) => {
      const existing = new Map(current.skills.map((value) => [value.toLowerCase(), value]));

      nextValues.forEach((value) => {
        if (!existing.has(value.toLowerCase())) {
          existing.set(value.toLowerCase(), value);
        }
      });

      return {
        ...current,
        skills: Array.from(existing.values()),
      };
    });

    return true;
  }

  function removeSkill(valueToRemove: string) {
    setErrorMessage(null);
    setForm((current) => ({
      ...current,
      skills: current.skills.filter((value) => value !== valueToRemove),
    }));
  }

  function addSocialLink() {
    setForm((current) => ({
      ...current,
      socialLinks: [...current.socialLinks, { id: createEntryId('social-link'), platform: '', url: '' }],
    }));
  }

  function updateSocialLink(idToUpdate: string, key: 'platform' | 'url', value: string) {
    setErrorMessage(null);
    setForm((current) => ({
      ...current,
      socialLinks: current.socialLinks.map((entry) => (entry.id === idToUpdate ? { ...entry, [key]: value } : entry)),
    }));
  }

  function removeSocialLink(idToRemove: string) {
    setErrorMessage(null);
    setForm((current) => ({
      ...current,
      socialLinks: current.socialLinks.filter((entry) => entry.id !== idToRemove),
    }));
  }

  function getStepError(stepIndex: number) {
    if (stepIndex === 0) {
      if (!form.name.trim()) {
        return 'Please add the team member name before moving to the next step.';
      }

      if (!form.role.trim()) {
        return 'Please add the team member role before moving to the next step.';
      }
    }

    if (stepIndex === 1 && !form.bio.trim()) {
      return 'Please add the team member bio before moving to the next step.';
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

    if (activeStep >= TEAM_MEMBER_STEPS.length - 1) {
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
      setNotice('Profile image uploaded successfully.');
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
      role: form.role.trim(),
      role_level: form.role_level,
      bio: form.bio.trim(),
      image: form.image.trim() || null,
      is_active: form.is_active,
      sort_order: Number(form.sort_order || 0),
      skills: form.skills,
      social_links: socialLinksToRecord(form.socialLinks),
    });
  }

  if (memberQuery.isLoading) {
    return <div className="min-h-[40vh] flex items-center justify-center text-gray-500">Loading team member...</div>;
  }

  return (
    <AdminEditorFrame
      backTo={adminPath('/team')}
      backLabel="Back to Team"
      title={isEditing ? 'Edit Team Member' : 'Create Team Member'}
      description="Organize profile details, bio, and public links in one clean editing flow."
      steps={TEAM_MEMBER_STEPS}
      activeStep={activeStep}
      furthestStep={furthestStep}
      onStepClick={goToStep}
      notice={notice}
      errorMessage={errorMessage}
      onSubmit={handleSubmit}
      onPrevious={goToPreviousStep}
      onCancel={() => navigate(adminPath('/team'))}
      onNext={goToNextStep}
      canPrevious={activeStep > 0}
      isLastStep={isLastStep}
      isSubmitting={saveMutation.isPending}
      submitLabel={isEditing ? 'Save Team Member' : 'Create Team Member'}
    >
      <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />

      {activeStep === 0 && (
        <section className="card space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Step 1: Profile Basics</h2>
            <p className="mt-1 text-sm text-gray-500">Start with the member identity and role information.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Name *</label>
              <input required value={form.name} onChange={(event) => updateField('name', event.target.value)} className="input" />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Role *</label>
              <input required value={form.role} onChange={(event) => updateField('role', event.target.value)} className="input" />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Role Level</label>
              <select value={form.role_level} onChange={(event) => updateField('role_level', event.target.value as TeamMemberFormState['role_level'])} className="input">
                <option value="top_management">Top Management</option>
                <option value="manager">Manager</option>
                <option value="team">Team</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Sort Order</label>
              <input type="number" value={form.sort_order} onChange={(event) => updateField('sort_order', Number(event.target.value))} className="input" />
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-600">
            <input type="checkbox" checked={form.is_active} onChange={(event) => updateField('is_active', event.target.checked)} className="rounded" />
            Show this member on the public site
          </label>
        </section>
      )}

      {activeStep === 1 && (
        <section className="card space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Step 2: Bio & Photo</h2>
            <p className="mt-1 text-sm text-gray-500">Add the public bio and optional profile image.</p>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Bio *</label>
            <textarea required rows={6} value={form.bio} onChange={(event) => updateField('bio', event.target.value)} className="input resize-none" />
          </div>

          <div className="space-y-4">
            <div className="text-sm font-medium text-gray-900">Profile Image</div>

            {form.image ? (
              <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <div className="flex items-center gap-5 px-5 py-5">
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-gray-200 bg-gray-100">
                    <img src={form.image} alt={form.name || 'Team member'} className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-gray-900">{form.name || 'Team member photo'}</div>
                    <div className="mt-1 text-sm text-gray-500">This image will be used in the admin card and public team section.</div>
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
                <span className="mt-4 text-lg font-semibold text-gray-900">{isUploadingImage ? 'Uploading image...' : 'Upload profile image'}</span>
                <span className="mt-1 text-sm text-gray-500">PNG, JPG, WEBP</span>
              </button>
            )}
          </div>
        </section>
      )}

      {activeStep === 2 && (
        <section className="card space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Step 3: Skills & Links</h2>
            <p className="mt-1 text-sm text-gray-500">Add optional skills and public profile links.</p>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Skills</label>
            <div className="rounded-xl border border-gray-300 bg-white px-3 py-3 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent/30">
              <div className="flex flex-wrap gap-2">
                {form.skills.map((skill) => (
                  <span key={skill} className="inline-flex items-center gap-2 rounded-full bg-accent-50 px-3 py-1 text-xs font-medium text-accent-800">
                    {skill}
                    <button type="button" onClick={() => removeSkill(skill)} className="rounded-full text-accent-700 hover:text-accent-900">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <input
                  value={skillInput}
                  onChange={(event) => setSkillInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ',') {
                      event.preventDefault();
                      if (addSkill(skillInput)) {
                        setSkillInput('');
                      }
                    }
                  }}
                  onBlur={() => {
                    if (addSkill(skillInput)) {
                      setSkillInput('');
                    }
                  }}
                  className="min-w-[160px] flex-1 border-0 bg-transparent px-1 py-1 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                  placeholder={form.skills.length === 0 ? 'Type a skill and press Enter' : 'Add another skill'}
                />
              </div>
            </div>
            <p className="mt-2 text-xs text-gray-500">Press Enter or comma after each skill.</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-gray-900">Social Links</div>
                <div className="mt-1 text-xs text-gray-500">Add platform names and URLs for public profile badges.</div>
              </div>
              <button type="button" onClick={addSocialLink} className="btn-secondary inline-flex items-center gap-2 px-3 py-2 text-sm">
                <Plus className="h-4 w-4" />
                Add Link
              </button>
            </div>

            {form.socialLinks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-4 py-6 text-sm text-gray-500">
                No social links added yet.
              </div>
            ) : (
              <div className="space-y-3">
                {form.socialLinks.map((entry) => (
                  <div key={entry.id} className="grid gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-4 md:grid-cols-[1fr_2fr_auto]">
                    <input
                      value={entry.platform}
                      onChange={(event) => updateSocialLink(entry.id, 'platform', event.target.value)}
                      className="input"
                      placeholder="LinkedIn"
                    />
                    <input
                      value={entry.url}
                      onChange={(event) => updateSocialLink(entry.id, 'url', event.target.value)}
                      className="input"
                      placeholder="https://linkedin.com/in/username"
                    />
                    <button
                      type="button"
                      onClick={() => removeSocialLink(entry.id)}
                      className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {activeStep === 3 && (
        <section className="card space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Step 4: Review & Save</h2>
            <p className="mt-1 text-sm text-gray-500">Review the profile details before saving.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Profile</div>
              <div className="mt-3 space-y-3 text-sm">
                <div>
                  <div className="text-gray-400">Name</div>
                  <div className="font-medium text-gray-900">{form.name || 'Not added yet'}</div>
                </div>
                <div>
                  <div className="text-gray-400">Role</div>
                  <div className="font-medium text-gray-900">{form.role || 'Not added yet'}</div>
                </div>
                <div>
                  <div className="text-gray-400">Role Level</div>
                  <div className="font-medium capitalize text-gray-900">{form.role_level.replace('_', ' ')}</div>
                </div>
                <div>
                  <div className="text-gray-400">Visibility</div>
                  <div className="font-medium text-gray-900">{form.is_active ? 'Visible' : 'Hidden'}</div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Content Summary</div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <div className="text-gray-400">Skills</div>
                  <div className="mt-1 font-semibold text-gray-900">{form.skills.length}</div>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <div className="text-gray-400">Links</div>
                  <div className="mt-1 font-semibold text-gray-900">{socialLinkCount}</div>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <div className="text-gray-400">Profile Image</div>
                  <div className="mt-1 font-semibold text-gray-900">{form.image ? 'Added' : 'Not added'}</div>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <div className="text-gray-400">Sort Order</div>
                  <div className="mt-1 font-semibold text-gray-900">{form.sort_order}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Bio Preview</div>
            <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-600">{form.bio || 'No bio added yet.'}</div>
          </div>
        </section>
      )}
    </AdminEditorFrame>
  );
}
