import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Film,
  ImagePlus,
  Loader2,
  Save,
  Star,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { adminApi } from '../lib/api';
import { adminPath } from '../lib/paths';
import { getProjectCoverImage, normalizeProjectMedia, serializeProjectMedia, type ProjectMediaItem, type ProjectMediaType } from '../../lib/project-media';

type ProjectFormState = {
  title: string;
  short_description: string;
  description: string;
  category: string;
  status: 'completed' | 'ongoing' | 'on-hold';
  sort_order: number;
  is_featured: boolean;
  tags: string[];
  technologies: string[];
  keyFeaturesText: string;
  challengesText: string;
  resultsText: string;
};

type WizardStep = {
  title: string;
  description: string;
};

const PROJECT_WIZARD_STEPS: WizardStep[] = [
  {
    title: 'Basics',
    description: 'Project title, summary, description, status, and category.',
  },
  {
    title: 'Media',
    description: 'Upload images and video, choose the cover photo, and arrange the order.',
  },
  {
    title: 'Content',
    description: 'Add tags, technologies, key features, challenges, and results.',
  },
  {
    title: 'Review',
    description: 'Confirm the full project setup and create or save it.',
  },
];

const PROJECT_CATEGORY_OPTIONS = [
  'Web Platform',
  'Business Intelligence',
  'SaaS Product',
  'Dashboard',
  'AI Automation',
  'Mobile App',
  'E-commerce',
  'Internal System',
  'Enterprise Software',
];

function createEmptyForm(): ProjectFormState {
  return {
    title: '',
    short_description: '',
    description: '',
    category: '',
    status: 'completed',
    sort_order: 0,
    is_featured: false,
    tags: [],
    technologies: [],
    keyFeaturesText: '',
    challengesText: '',
    resultsText: '',
  };
}

function normalizeStringList(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  const unique = new Map<string, string>();

  value.forEach((item) => {
    const normalized = typeof item === 'string' ? item.trim() : String(item ?? '').trim();

    if (!normalized) {
      return;
    }

    const key = normalized.toLowerCase();

    if (!unique.has(key)) {
      unique.set(key, normalized);
    }
  });

  return Array.from(unique.values());
}

function toLineText(value: unknown) {
  if (!Array.isArray(value)) {
    return '';
  }

  return value
    .map((item) => {
      if (typeof item === 'string') {
        return item;
      }

      return JSON.stringify(item);
    })
    .join('\n');
}

function splitLines(value: string) {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function createUploadId(type: ProjectMediaType, url: string, index: number) {
  const safeUrl = url.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase();
  return `${type}-${safeUrl || 'media'}-${Date.now()}-${index}`;
}

function createUploadedMediaItem(item: any, type: ProjectMediaType, index: number): ProjectMediaItem | null {
  if (!item || typeof item.url !== 'string' || !item.url.trim()) {
    return null;
  }

  return {
    id: createUploadId(type, item.url, index),
    type,
    url: item.url,
    poster: null,
    filename: typeof item.filename === 'string' ? item.filename : null,
    originalName: typeof item.originalName === 'string' ? item.originalName : null,
    isCover: false,
    sortOrder: index,
  };
}

function getErrorMessage(error: unknown) {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) {
      return response.data.message;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'Something went wrong. Please try again.';
}

export default function ProjectEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const qc = useQueryClient();
  const projectId = id ? Number(id) : null;
  const isEditing = projectId !== null && Number.isFinite(projectId);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const stepContentRef = useRef<HTMLDivElement | null>(null);
  const hasMountedStepRef = useRef(false);
  const [form, setForm] = useState<ProjectFormState>(createEmptyForm);
  const [media, setMedia] = useState<ProjectMediaItem[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [furthestStep, setFurthestStep] = useState(isEditing ? PROJECT_WIZARD_STEPS.length - 1 : 0);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState('');
  const [technologyInput, setTechnologyInput] = useState('');

  const projectQuery = useQuery({
    queryKey: ['admin-project', projectId],
    enabled: isEditing,
    queryFn: async () => {
      const response = await adminApi.getProject(projectId as number);
      return response.data.data;
    },
  });

  const projectCategoriesQuery = useQuery({
    queryKey: ['admin-project-categories'],
    queryFn: async () => {
      const response = await adminApi.getProjects({ pageSize: '100' });
      return response.data.data as Array<{ category?: string }>;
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
      const nextStep = Math.max(0, Math.min(PROJECT_WIZARD_STEPS.length - 1, state.wizardStep));
      setActiveStep(nextStep);
      setFurthestStep((current) => Math.max(current, nextStep));
      shouldClearState = true;
    }

    if (shouldClearState) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    if (!projectQuery.data) {
      return;
    }

    const project = projectQuery.data as any;

    setForm({
      title: project.title || '',
      short_description: project.short_description || '',
      description: project.description || '',
      category: project.category || '',
      status: project.status || 'completed',
      sort_order: Number(project.sort_order || 0),
      is_featured: Boolean(project.is_featured),
      tags: normalizeStringList(project.tags),
      technologies: normalizeStringList(project.technologies),
      keyFeaturesText: toLineText(project.key_features),
      challengesText: toLineText(project.challenges),
      resultsText: toLineText(project.results),
    });
    setMedia(normalizeProjectMedia(project.images, project.main_image));
    setFurthestStep(PROJECT_WIZARD_STEPS.length - 1);
    setTagInput('');
    setTechnologyInput('');
  }, [projectQuery.data]);

  useEffect(() => {
    if (selectedImageId && !media.some((item) => item.id === selectedImageId)) {
      setSelectedImageId(null);
    }
  }, [media, selectedImageId]);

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

  const coverImage = useMemo(() => getProjectCoverImage(null, media), [media]);
  const imageMedia = useMemo(() => media.filter((item) => item.type === 'image'), [media]);
  const videoMedia = useMemo(() => media.filter((item) => item.type === 'video'), [media]);
  const imageCount = imageMedia.length;
  const videoCount = videoMedia.length;
  const selectedImage = useMemo(() => imageMedia.find((item) => item.id === selectedImageId) ?? null, [imageMedia, selectedImageId]);
  const parsedKeyFeatures = useMemo(() => splitLines(form.keyFeaturesText), [form.keyFeaturesText]);
  const parsedChallenges = useMemo(() => splitLines(form.challengesText), [form.challengesText]);
  const parsedResults = useMemo(() => splitLines(form.resultsText), [form.resultsText]);
  const isLastStep = activeStep === PROJECT_WIZARD_STEPS.length - 1;
  const categoryOptions = useMemo(() => {
    const existingCategories = (projectCategoriesQuery.data ?? [])
      .map((item) => item.category?.trim())
      .filter((value): value is string => Boolean(value));

    return Array.from(new Set([...PROJECT_CATEGORY_OPTIONS, ...existingCategories, ...(form.category ? [form.category] : [])]));
  }, [form.category, projectCategoriesQuery.data]);

  const saveMutation = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      if (isEditing && projectId !== null) {
        return adminApi.updateProject(projectId, payload);
      }

      return adminApi.createProject(payload);
    },
    onSuccess: (response) => {
      qc.invalidateQueries({ queryKey: ['admin-projects'] });
      setErrorMessage(null);

      if (isEditing && projectId !== null) {
        qc.invalidateQueries({ queryKey: ['admin-project', projectId] });
        setNotice('Project saved successfully.');
        return;
      }

      const newId = response.data?.data?.id;

      if (typeof newId === 'number') {
        navigate(adminPath(`/projects/${newId}/edit`), {
          replace: true,
          state: {
            notice: 'Project created successfully.',
            wizardStep: PROJECT_WIZARD_STEPS.length - 1,
          },
        });
        return;
      }

      navigate(adminPath('/projects'));
    },
    onError: (error) => {
      setNotice(null);
      setErrorMessage(getErrorMessage(error));
    },
  });

  function updateField<Key extends keyof ProjectFormState>(key: Key, value: ProjectFormState[Key]) {
    setErrorMessage(null);
    setForm((current) => ({ ...current, [key]: value }));
  }

  function addListItem(field: 'tags' | 'technologies', rawValue: string) {
    const nextValues = rawValue
      .split(/[,\n]/)
      .map((value) => value.trim())
      .filter(Boolean);

    if (nextValues.length === 0) {
      return false;
    }

    setErrorMessage(null);
    setForm((current) => {
      const existing = new Map(current[field].map((value) => [value.toLowerCase(), value]));

      nextValues.forEach((value) => {
        if (!existing.has(value.toLowerCase())) {
          existing.set(value.toLowerCase(), value);
        }
      });

      return {
        ...current,
        [field]: Array.from(existing.values()),
      };
    });

    return true;
  }

  function removeListItem(field: 'tags' | 'technologies', valueToRemove: string) {
    setErrorMessage(null);
    setForm((current) => ({
      ...current,
      [field]: current[field].filter((value) => value !== valueToRemove),
    }));
  }

  function applyMedia(nextMedia: ProjectMediaItem[], preferredCover?: string | null) {
    setErrorMessage(null);
    setMedia(normalizeProjectMedia(nextMedia, preferredCover));
  }

  function setCover(url: string) {
    applyMedia(media, url);
  }

  function selectImageForPlacement(imageId: string) {
    setErrorMessage(null);
    setSelectedImageId((current) => (current === imageId ? null : imageId));
  }

  function placeSelectedImage(targetImageId: string, placement: 'before' | 'after') {
    if (!selectedImageId || selectedImageId === targetImageId) {
      return;
    }

    setErrorMessage(null);
    setMedia((current) => {
      const currentImages = current.filter((item) => item.type === 'image');
      const currentVideos = current.filter((item) => item.type === 'video');
      const sourceIndex = currentImages.findIndex((item) => item.id === selectedImageId);
      const targetIndex = currentImages.findIndex((item) => item.id === targetImageId);

      if (sourceIndex < 0 || targetIndex < 0) {
        return current;
      }

      const nextImages = [...currentImages];
      const [movedImage] = nextImages.splice(sourceIndex, 1);
      let insertIndex = placement === 'before' ? targetIndex : targetIndex + 1;

      if (sourceIndex < targetIndex) {
        insertIndex -= 1;
      }

      nextImages.splice(insertIndex, 0, movedImage);
      return normalizeProjectMedia([...nextImages, ...currentVideos], getProjectCoverImage(null, current));
    });
    setSelectedImageId(null);
  }

  function removeMedia(itemId: string) {
    setErrorMessage(null);
    if (selectedImageId === itemId) {
      setSelectedImageId(null);
    }
    setMedia((current) => {
      const next = current.filter((item) => item.id !== itemId);
      return normalizeProjectMedia(next, getProjectCoverImage(null, next));
    });
  }

  function getStepError(stepIndex: number) {
    if (stepIndex === 0) {
      if (!form.title.trim()) {
        return 'Please add the project title before moving to the next step.';
      }

      if (!form.short_description.trim()) {
        return 'Please add the short description before moving to the next step.';
      }

      if (!form.description.trim()) {
        return 'Please add the full project description before moving to the next step.';
      }

      if (!form.category.trim()) {
        return 'Please add the project category before moving to the next step.';
      }
    }

    if (stepIndex === 1 && imageCount === 0) {
      return 'Upload at least one project image so you can set a cover photo for the public site.';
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

    if (activeStep >= PROJECT_WIZARD_STEPS.length - 1) {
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
    const files = Array.from(event.target.files || []);
    event.target.value = '';

    if (files.length === 0) {
      return;
    }

    setIsUploadingImages(true);
    setNotice(null);
    setErrorMessage(null);

    try {
      const response = await adminApi.uploadImages(files);
      const uploaded = Array.isArray(response.data?.data)
        ? response.data.data
            .map((item: any, index: number) => createUploadedMediaItem(item, 'image', index))
            .filter((item: ProjectMediaItem | null): item is ProjectMediaItem => item !== null)
        : [];

      setMedia((current) => {
        const next = [...current, ...uploaded];
        const preferredCover = getProjectCoverImage(null, current) ?? uploaded[0]?.url ?? null;
        return normalizeProjectMedia(next, preferredCover);
      });
      setNotice(`${uploaded.length} image${uploaded.length === 1 ? '' : 's'} uploaded.`);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsUploadingImages(false);
    }
  }

  async function handleVideoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) {
      return;
    }

    setIsUploadingVideo(true);
    setNotice(null);
    setErrorMessage(null);

    try {
      const response = await adminApi.uploadVideo(file);
      const uploaded = createUploadedMediaItem(response.data?.data, 'video', media.length);

      if (!uploaded) {
        throw new Error('The uploaded video could not be processed.');
      }

      setMedia((current) => normalizeProjectMedia([...current, uploaded], getProjectCoverImage(null, current)));
      setNotice('Video uploaded successfully.');
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsUploadingVideo(false);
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

    const payload = {
      title: form.title.trim(),
      short_description: form.short_description.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      status: form.status,
      sort_order: Number(form.sort_order || 0),
      is_featured: form.is_featured,
      main_image: coverImage,
      images: serializeProjectMedia(media),
      tags: form.tags,
      technologies: form.technologies,
      key_features: parsedKeyFeatures,
      challenges: parsedChallenges,
      results: parsedResults,
    };

    saveMutation.mutate(payload);
  }

  if (projectQuery.isLoading) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center">
        <div className="flex items-center gap-3 text-gray-500">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading project...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link to={adminPath('/projects')} className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>
        <h1 className="mt-3 text-2xl font-bold text-gray-900">{isEditing ? 'Edit Project' : 'Create Project'}</h1>
        <p className="mt-1 text-sm text-gray-500">
          This editor is split into four steps so the project details, media, and supporting content stay organized and easy to manage.
        </p>
      </div>

      <input ref={imageInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} />
      <input ref={videoInputRef} type="file" accept="video/mp4,video/webm,video/ogg,video/quicktime" className="hidden" onChange={handleVideoUpload} />

      <div className="rounded-2xl border border-gray-200 bg-white px-4 py-6">
        <div className="grid grid-cols-4 gap-2 sm:gap-4">
        {PROJECT_WIZARD_STEPS.map((step, index) => {
          const isActive = index === activeStep;
          const isComplete = index < activeStep;
          const isReachable = index <= furthestStep;

          return (
            <button
              key={step.title}
              type="button"
              onClick={() => goToStep(index)}
              disabled={!isReachable}
              className={`relative flex flex-col items-center text-center transition-all ${!isReachable ? 'cursor-not-allowed opacity-50' : ''}`}
            >
              {index < PROJECT_WIZARD_STEPS.length - 1 && (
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

      <form onSubmit={handleSubmit} className="space-y-6">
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
              {activeStep === 0 && (
                <section className="card space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Step 1: Project Basics</h2>
                <p className="mt-1 text-sm text-gray-500">Start with the public-facing details that define the project.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Title *</label>
                <input required value={form.title} onChange={(event) => updateField('title', event.target.value)} className="input" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Short Description *</label>
                <textarea
                  required
                  rows={3}
                  value={form.short_description}
                  onChange={(event) => updateField('short_description', event.target.value)}
                  className="input resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description *</label>
                <textarea
                  required
                  rows={10}
                  value={form.description}
                  onChange={(event) => updateField('description', event.target.value)}
                  className="input resize-y"
                  placeholder="You can use HTML here if you want formatted public project detail content."
                />
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Category *</label>
                  <select required value={form.category} onChange={(event) => updateField('category', event.target.value)} className="input">
                    <option value="">Select category</option>
                    {categoryOptions.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
                  <select value={form.status} onChange={(event) => updateField('status', event.target.value as ProjectFormState['status'])} className="input">
                    <option value="completed">Completed</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="on-hold">On Hold</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Sort Order</label>
                  <input type="number" value={form.sort_order} onChange={(event) => updateField('sort_order', Number(event.target.value))} className="input" />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                <input type="checkbox" checked={form.is_featured} onChange={(event) => updateField('is_featured', event.target.checked)} className="rounded" />
                Featured project
              </label>
            </section>
          )}

              {activeStep === 1 && (
                <section className="card space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Step 2: Project Media</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Upload project images and optional video, then pick the cover photo used across the public site.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                <span className="font-medium text-gray-900">
                  {imageCount} {imageCount === 1 ? 'photo' : 'photos'} uploaded
                </span>
                <span className={imageCount > 0 ? 'font-medium text-green-600' : 'font-medium text-amber-600'}>
                  {imageCount > 0 ? '✓ Minimum requirement met' : 'Minimum 1 photo required'}
                </span>
              </div>

              {selectedImage && (
                <div className="rounded-2xl border border-accent-200 bg-accent-50 px-4 py-3 text-sm text-accent-900">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <span className="font-semibold">Selected for placement:</span> {selectedImage.originalName || 'Selected image'}
                    </div>
                    <button type="button" onClick={() => setSelectedImageId(null)} className="btn-secondary px-3 py-2 text-xs">
                      Cancel Move
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-accent-800">Click “Place before” or “Place after” on any other image to move it exactly where you want.</p>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {imageMedia.map((item) => (
                  <div
                    key={item.id}
                    className={`group relative overflow-hidden rounded-2xl border bg-white shadow-sm transition-all ${
                      selectedImageId === item.id ? 'border-accent-300 ring-2 ring-accent-200' : 'border-gray-200'
                    }`}
                  >
                    <div className="aspect-[4/5] bg-gray-100">
                      <img src={item.url} alt={item.originalName || 'Project image'} className="h-full w-full object-cover" />
                    </div>

                    {item.isCover && (
                      <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white shadow-sm">
                        <Star className="h-3 w-3 fill-current" />
                        Cover
                      </span>
                    )}

                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent p-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setCover(item.url)}
                          className="rounded-xl bg-white px-3 py-2 text-xs font-semibold text-gray-900 shadow-sm transition hover:bg-gray-100"
                        >
                          {item.isCover ? 'Cover selected' : 'Set cover'}
                        </button>
                        <button
                          type="button"
                          onClick={() => selectImageForPlacement(item.id)}
                          className={`rounded-xl px-3 py-2 text-xs font-semibold shadow-sm transition ${
                            selectedImageId === item.id
                              ? 'bg-accent text-white'
                              : 'bg-white/95 text-gray-900 hover:bg-gray-100'
                          }`}
                        >
                          {selectedImageId === item.id ? 'Selected' : 'Select image'}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeMedia(item.id)}
                          className="rounded-xl bg-red-500 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-red-600"
                        >
                          Remove
                        </button>
                      </div>

                      {selectedImageId && selectedImageId !== item.id && (
                        <div className="mt-2 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => placeSelectedImage(item.id, 'before')}
                            className="rounded-xl bg-white/95 px-3 py-2 text-xs font-semibold text-gray-900 shadow-sm transition hover:bg-gray-100"
                          >
                            Place before
                          </button>
                          <button
                            type="button"
                            onClick={() => placeSelectedImage(item.id, 'after')}
                            className="rounded-xl bg-white/95 px-3 py-2 text-xs font-semibold text-gray-900 shadow-sm transition hover:bg-gray-100"
                          >
                            Place after
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  disabled={isUploadingImages}
                  className="flex aspect-[4/5] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 text-center transition hover:border-accent-300 hover:bg-accent-50/40 disabled:opacity-60"
                >
                  {isUploadingImages ? <Loader2 className="h-8 w-8 animate-spin text-accent" /> : <UploadCloud className="h-8 w-8 text-gray-400" />}
                  <span className="mt-4 text-sm font-semibold text-gray-900">{isUploadingImages ? 'Uploading images...' : 'Upload images'}</span>
                  <span className="mt-1 text-xs text-gray-500">PNG, JPG, WEBP</span>
                </button>
              </div>

              <div className="border-t border-gray-200 pt-6">
                <div className="text-sm font-medium text-gray-900">
                  Video <span className="text-gray-400">(Optional)</span>
                </div>
                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  disabled={isUploadingVideo}
                  className="mt-4 flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center transition hover:border-accent-300 hover:bg-accent-50/40 disabled:opacity-60"
                >
                  {isUploadingVideo ? <Loader2 className="h-8 w-8 animate-spin text-accent" /> : <Film className="h-8 w-8 text-gray-400" />}
                  <span className="mt-4 text-lg font-semibold text-gray-900">{isUploadingVideo ? 'Uploading video...' : 'Upload video'}</span>
                  <span className="mt-1 text-sm text-gray-500">MP4 up to 100MB</span>
                </button>

                {videoMedia.length > 0 && (
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    {videoMedia.map((item) => (
                      <div key={item.id} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                        <video src={item.url} controls className="h-56 w-full bg-gray-900 object-cover" />
                        <div className="flex items-center justify-between gap-3 px-4 py-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-gray-900">{item.originalName || 'Project video'}</p>
                            <p className="truncate text-xs text-gray-500">{item.url}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeMedia(item.id)}
                            className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

              {activeStep === 2 && (
                <section className="card space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Step 3: Supporting Content</h2>
                <p className="mt-1 text-sm text-gray-500">Add one item per line for the detail page sections and supporting metadata.</p>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Tags</label>
                  <div className="rounded-xl border border-gray-300 bg-white px-3 py-3 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent/30">
                    <div className="flex flex-wrap gap-2">
                      {form.tags.map((tag) => (
                        <span key={tag} className="inline-flex items-center gap-2 rounded-full bg-accent-50 px-3 py-1 text-xs font-medium text-accent-800">
                          {tag}
                          <button type="button" onClick={() => removeListItem('tags', tag)} className="rounded-full text-accent-700 hover:text-accent-900">
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                      <input
                        value={tagInput}
                        onChange={(event) => setTagInput(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ',') {
                            event.preventDefault();
                            if (addListItem('tags', tagInput)) {
                              setTagInput('');
                            }
                          }
                        }}
                        onBlur={() => {
                          if (addListItem('tags', tagInput)) {
                            setTagInput('');
                          }
                        }}
                        className="min-w-[160px] flex-1 border-0 bg-transparent px-1 py-1 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                        placeholder={form.tags.length === 0 ? 'Type a tag and press Enter' : 'Add another tag'}
                      />
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-gray-500">Press Enter or comma after each tag.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Technologies</label>
                  <div className="rounded-xl border border-gray-300 bg-white px-3 py-3 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent/30">
                    <div className="flex flex-wrap gap-2">
                      {form.technologies.map((technology) => (
                        <span key={technology} className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-800">
                          {technology}
                          <button type="button" onClick={() => removeListItem('technologies', technology)} className="rounded-full text-gray-500 hover:text-gray-800">
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                      <input
                        value={technologyInput}
                        onChange={(event) => setTechnologyInput(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ',') {
                            event.preventDefault();
                            if (addListItem('technologies', technologyInput)) {
                              setTechnologyInput('');
                            }
                          }
                        }}
                        onBlur={() => {
                          if (addListItem('technologies', technologyInput)) {
                            setTechnologyInput('');
                          }
                        }}
                        className="min-w-[160px] flex-1 border-0 bg-transparent px-1 py-1 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                        placeholder={form.technologies.length === 0 ? 'Type a technology and press Enter' : 'Add another technology'}
                      />
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-gray-500">Press Enter or comma after each technology.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Key Features</label>
                  <textarea rows={5} value={form.keyFeaturesText} onChange={(event) => updateField('keyFeaturesText', event.target.value)} className="input resize-none" placeholder="Client dashboard&#10;Approval workflows&#10;Automated notifications" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Challenges</label>
                  <textarea rows={5} value={form.challengesText} onChange={(event) => updateField('challengesText', event.target.value)} className="input resize-none" placeholder="Manual handoffs&#10;Visibility gaps" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Results</label>
                <textarea rows={5} value={form.resultsText} onChange={(event) => updateField('resultsText', event.target.value)} className="input resize-none" placeholder="Faster delivery reviews&#10;Cleaner communication&#10;Higher client confidence" />
              </div>
            </section>
          )}

              {activeStep === 3 && (
                <section className="card space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Step 4: Review & Save</h2>
                <p className="mt-1 text-sm text-gray-500">Review everything before creating the project or saving your changes.</p>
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
                      <div className="text-gray-400">Category</div>
                      <div className="font-medium text-gray-900">{form.category || 'Not added yet'}</div>
                    </div>
                    <div>
                      <div className="text-gray-400">Status</div>
                      <div className="font-medium text-gray-900">{form.status}</div>
                    </div>
                    <div>
                      <div className="text-gray-400">Featured</div>
                      <div className="font-medium text-gray-900">{form.is_featured ? 'Yes' : 'No'}</div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
                  <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Media</div>
                  <div className="mt-3 space-y-3 text-sm">
                    <div>
                      <div className="text-gray-400">Cover Photo</div>
                      <div className="font-medium text-gray-900">{coverImage ? 'Selected' : 'Missing'}</div>
                    </div>
                    <div>
                      <div className="text-gray-400">Images</div>
                      <div className="font-medium text-gray-900">{imageCount}</div>
                    </div>
                    <div>
                      <div className="text-gray-400">Videos</div>
                      <div className="font-medium text-gray-900">{videoCount}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
                  <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Content Counts</div>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                      <div className="text-gray-400">Tags</div>
                      <div className="mt-1 font-semibold text-gray-900">{form.tags.length}</div>
                    </div>
                    <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                      <div className="text-gray-400">Technologies</div>
                      <div className="mt-1 font-semibold text-gray-900">{form.technologies.length}</div>
                    </div>
                    <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                      <div className="text-gray-400">Key Features</div>
                      <div className="mt-1 font-semibold text-gray-900">{parsedKeyFeatures.length}</div>
                    </div>
                    <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                      <div className="text-gray-400">Results</div>
                      <div className="mt-1 font-semibold text-gray-900">{parsedResults.length}</div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
                  <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Description Preview</div>
                  <div className="mt-3 text-sm text-gray-600 leading-relaxed">
                    {form.short_description || 'No short description added yet.'}
                  </div>
                  <div className="mt-4 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-500">
                    Full description length: <span className="font-semibold text-gray-900">{form.description.trim().length}</span> characters
                  </div>
                </div>
              </div>

              {coverImage ? (
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
                  <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Cover Preview</div>
                  <img src={coverImage} alt="Project cover preview" className="mt-4 h-56 w-full rounded-2xl object-cover" />
                </div>
              ) : (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
                  A cover image is still missing. Go back to the media step and upload at least one image before saving this project.
                </div>
              )}
            </section>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <section className="card">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Navigation</h2>
              <p className="mt-1 text-sm text-gray-500">
                Step {activeStep + 1} of {PROJECT_WIZARD_STEPS.length}: {PROJECT_WIZARD_STEPS[activeStep].title}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={goToPreviousStep} disabled={activeStep === 0} className="btn-secondary inline-flex items-center justify-center gap-2 disabled:opacity-50">
                <ArrowLeft className="h-4 w-4" />
                Previous Step
              </button>

              <button type="button" onClick={() => navigate(adminPath('/projects'))} className="btn-secondary">
                Cancel
              </button>

              {isLastStep ? (
                <button type="submit" disabled={saveMutation.isPending} className="btn-primary inline-flex items-center justify-center gap-2">
                  {saveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {isEditing ? 'Save Changes' : 'Create Project'}
                </button>
              ) : (
                <button type="button" onClick={goToNextStep} className="btn-primary inline-flex items-center justify-center gap-2">
                  Next Step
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
