import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ImagePlus, Loader2, X } from 'lucide-react';
import AdminEditorFrame, { type AdminEditorStep } from '../components/AdminEditorFrame';
import { adminApi } from '../lib/api';
import { adminPath } from '../lib/paths';
import { getErrorMessage, normalizeStringList } from '../lib/editor-utils';

type BlogFormState = {
  title: string;
  excerpt: string;
  content: string;
  author: string;
  category: string;
  featured_image: string;
  read_time: string;
  is_featured: boolean;
  status: 'draft' | 'published' | 'archived';
  meta_title: string;
  meta_description: string;
  tags: string[];
};

const BLOG_STEPS: AdminEditorStep[] = [
  { title: 'Basics' },
  { title: 'Media' },
  { title: 'Content' },
  { title: 'Review' },
];

const BLOG_CATEGORY_OPTIONS = [
  'Product',
  'Engineering',
  'AI',
  'Design',
  'Strategy',
  'Growth',
  'Case Study',
];

function createEmptyForm(): BlogFormState {
  return {
    title: '',
    excerpt: '',
    content: '',
    author: '',
    category: '',
    featured_image: '',
    read_time: '5 min read',
    is_featured: false,
    status: 'draft',
    meta_title: '',
    meta_description: '',
    tags: [],
  };
}

export default function BlogEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const qc = useQueryClient();
  const blogId = id ? Number(id) : null;
  const isEditing = blogId !== null && Number.isFinite(blogId);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const [form, setForm] = useState<BlogFormState>(createEmptyForm);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [furthestStep, setFurthestStep] = useState(isEditing ? BLOG_STEPS.length - 1 : 0);
  const [tagInput, setTagInput] = useState('');

  const blogQuery = useQuery({
    queryKey: ['admin-blog', blogId],
    enabled: isEditing,
    queryFn: async () => {
      const response = await adminApi.getBlog(blogId as number);
      return response.data.data;
    },
  });

  const blogCategoriesQuery = useQuery({
    queryKey: ['admin-blog-categories'],
    queryFn: async () => {
      const response = await adminApi.getBlogs({ pageSize: '100' });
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
      const nextStep = Math.max(0, Math.min(BLOG_STEPS.length - 1, state.wizardStep));
      setActiveStep(nextStep);
      setFurthestStep((current) => Math.max(current, nextStep));
      shouldClearState = true;
    }

    if (shouldClearState) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    if (!blogQuery.data) {
      return;
    }

    const blog = blogQuery.data as any;

    setForm({
      title: blog.title || '',
      excerpt: blog.excerpt || '',
      content: blog.content || '',
      author: blog.author || '',
      category: blog.category || '',
      featured_image: blog.featured_image || '',
      read_time: blog.read_time || '5 min read',
      is_featured: Boolean(blog.is_featured),
      status: blog.status || 'draft',
      meta_title: blog.meta_title || '',
      meta_description: blog.meta_description || '',
      tags: normalizeStringList(blog.tags),
    });
    setFurthestStep(BLOG_STEPS.length - 1);
    setTagInput('');
  }, [blogQuery.data]);

  const categoryOptions = useMemo(() => {
    const existingCategories = (blogCategoriesQuery.data ?? [])
      .map((item) => item.category?.trim())
      .filter((value): value is string => Boolean(value));

    return Array.from(new Set([...BLOG_CATEGORY_OPTIONS, ...existingCategories, ...(form.category ? [form.category] : [])]));
  }, [blogCategoriesQuery.data, form.category]);

  const isLastStep = activeStep === BLOG_STEPS.length - 1;

  const saveMutation = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      if (isEditing && blogId !== null) {
        return adminApi.updateBlog(blogId, payload);
      }

      return adminApi.createBlog(payload);
    },
    onSuccess: (response) => {
      qc.invalidateQueries({ queryKey: ['admin-blogs'] });
      setErrorMessage(null);

      if (isEditing && blogId !== null) {
        qc.invalidateQueries({ queryKey: ['admin-blog', blogId] });
        setNotice('Blog post saved successfully.');
        return;
      }

      const newId = response.data?.data?.id;

      if (typeof newId === 'number') {
        navigate(adminPath(`/blogs/${newId}/edit`), {
          replace: true,
          state: {
            notice: 'Blog post created successfully.',
            wizardStep: BLOG_STEPS.length - 1,
          },
        });
        return;
      }

      navigate(adminPath('/blogs'));
    },
    onError: (error) => {
      setNotice(null);
      setErrorMessage(getErrorMessage(error));
    },
  });

  function updateField<Key extends keyof BlogFormState>(key: Key, value: BlogFormState[Key]) {
    setErrorMessage(null);
    setForm((current) => ({ ...current, [key]: value }));
  }

  function addTag(rawValue: string) {
    const nextValues = rawValue
      .split(/[,\n]/)
      .map((value) => value.trim())
      .filter(Boolean);

    if (nextValues.length === 0) {
      return false;
    }

    setErrorMessage(null);
    setForm((current) => {
      const existing = new Map(current.tags.map((value) => [value.toLowerCase(), value]));

      nextValues.forEach((value) => {
        if (!existing.has(value.toLowerCase())) {
          existing.set(value.toLowerCase(), value);
        }
      });

      return {
        ...current,
        tags: Array.from(existing.values()),
      };
    });

    return true;
  }

  function removeTag(valueToRemove: string) {
    setErrorMessage(null);
    setForm((current) => ({
      ...current,
      tags: current.tags.filter((value) => value !== valueToRemove),
    }));
  }

  function getStepError(stepIndex: number) {
    if (stepIndex === 0) {
      if (!form.title.trim()) {
        return 'Please add the blog title before moving to the next step.';
      }

      if (!form.author.trim()) {
        return 'Please add the author name before moving to the next step.';
      }

      if (!form.category.trim()) {
        return 'Please choose a category before moving to the next step.';
      }
    }

    if (stepIndex === 1 && !form.excerpt.trim()) {
      return 'Please add the excerpt before moving to the next step.';
    }

    if (stepIndex === 2 && !form.content.trim()) {
      return 'Please add the main blog content before moving to the next step.';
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

    if (activeStep >= BLOG_STEPS.length - 1) {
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

      updateField('featured_image', uploadedUrl);
      setNotice('Featured image uploaded successfully.');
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

    const stepError = getStepError(0) || getStepError(1) || getStepError(2);

    if (stepError) {
      setErrorMessage(stepError);
      return;
    }

    setNotice(null);
    setErrorMessage(null);

    saveMutation.mutate({
      title: form.title.trim(),
      excerpt: form.excerpt.trim(),
      content: form.content.trim(),
      author: form.author.trim(),
      category: form.category.trim(),
      featured_image: form.featured_image.trim() || null,
      read_time: form.read_time.trim() || '5 min read',
      is_featured: form.is_featured,
      status: form.status,
      meta_title: form.meta_title.trim() || null,
      meta_description: form.meta_description.trim() || null,
      tags: form.tags,
    });
  }

  if (blogQuery.isLoading) {
    return <div className="min-h-[40vh] flex items-center justify-center text-gray-500">Loading blog post...</div>;
  }

  return (
    <AdminEditorFrame
      backTo={adminPath('/blogs')}
      backLabel="Back to Blogs"
      title={isEditing ? 'Edit Blog Post' : 'Create Blog Post'}
      description="Build the article in steps so publishing details, media, and SEO stay organized."
      steps={BLOG_STEPS}
      activeStep={activeStep}
      furthestStep={furthestStep}
      onStepClick={goToStep}
      notice={notice}
      errorMessage={errorMessage}
      onSubmit={handleSubmit}
      onPrevious={goToPreviousStep}
      onCancel={() => navigate(adminPath('/blogs'))}
      onNext={goToNextStep}
      canPrevious={activeStep > 0}
      isLastStep={isLastStep}
      isSubmitting={saveMutation.isPending}
      submitLabel={isEditing ? 'Save Blog Post' : 'Create Blog Post'}
    >
      <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />

      {activeStep === 0 && (
        <section className="card space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Step 1: Blog Basics</h2>
            <p className="mt-1 text-sm text-gray-500">Start with the public-facing publishing details.</p>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Title *</label>
            <input required value={form.title} onChange={(event) => updateField('title', event.target.value)} className="input" />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Author *</label>
              <input required value={form.author} onChange={(event) => updateField('author', event.target.value)} className="input" />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Category *</label>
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
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Status</label>
              <select value={form.status} onChange={(event) => updateField('status', event.target.value as BlogFormState['status'])} className="input">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Read Time</label>
              <input value={form.read_time} onChange={(event) => updateField('read_time', event.target.value)} className="input" />
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-600">
            <input type="checkbox" checked={form.is_featured} onChange={(event) => updateField('is_featured', event.target.checked)} className="rounded" />
            Featured article
          </label>
        </section>
      )}

      {activeStep === 1 && (
        <section className="card space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Step 2: Cover Media & Summary</h2>
            <p className="mt-1 text-sm text-gray-500">Upload the blog cover image and write the excerpt shown across listing pages.</p>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Excerpt *</label>
            <textarea
              required
              rows={4}
              value={form.excerpt}
              onChange={(event) => updateField('excerpt', event.target.value)}
              className="input resize-none"
            />
          </div>

          <div className="space-y-4">
            <div className="text-sm font-medium text-gray-900">Featured Image</div>

            {form.featured_image ? (
              <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <div className="aspect-[16/8] bg-gray-100">
                  <img src={form.featured_image} alt="Featured blog cover" className="h-full w-full object-cover" />
                </div>
                <div className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <button type="button" onClick={() => imageInputRef.current?.click()} className="btn-secondary px-3 py-2 text-sm">
                    Replace Image
                  </button>
                  <button type="button" onClick={() => updateField('featured_image', '')} className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100">
                    Remove Image
                  </button>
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
                <span className="mt-4 text-lg font-semibold text-gray-900">{isUploadingImage ? 'Uploading image...' : 'Upload featured image'}</span>
                <span className="mt-1 text-sm text-gray-500">PNG, JPG, WEBP</span>
              </button>
            )}
          </div>
        </section>
      )}

      {activeStep === 2 && (
        <section className="card space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Step 3: Content & SEO</h2>
            <p className="mt-1 text-sm text-gray-500">Add the main article body, tags, and optional metadata.</p>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Content *</label>
            <textarea
              required
              rows={14}
              value={form.content}
              onChange={(event) => updateField('content', event.target.value)}
              className="input resize-y font-mono text-xs"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Tags</label>
            <div className="rounded-xl border border-gray-300 bg-white px-3 py-3 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent/30">
              <div className="flex flex-wrap gap-2">
                {form.tags.map((tag) => (
                  <span key={tag} className="inline-flex items-center gap-2 rounded-full bg-accent-50 px-3 py-1 text-xs font-medium text-accent-800">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)} className="rounded-full text-accent-700 hover:text-accent-900">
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
                      if (addTag(tagInput)) {
                        setTagInput('');
                      }
                    }
                  }}
                  onBlur={() => {
                    if (addTag(tagInput)) {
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

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Meta Title</label>
              <input value={form.meta_title} onChange={(event) => updateField('meta_title', event.target.value)} className="input" />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Meta Description</label>
              <input value={form.meta_description} onChange={(event) => updateField('meta_description', event.target.value)} className="input" />
            </div>
          </div>
        </section>
      )}

      {activeStep === 3 && (
        <section className="card space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Step 4: Review & Save</h2>
            <p className="mt-1 text-sm text-gray-500">Review the blog post before publishing or saving.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Publishing</div>
              <div className="mt-3 space-y-3 text-sm">
                <div>
                  <div className="text-gray-400">Title</div>
                  <div className="font-medium text-gray-900">{form.title || 'Not added yet'}</div>
                </div>
                <div>
                  <div className="text-gray-400">Author</div>
                  <div className="font-medium text-gray-900">{form.author || 'Not added yet'}</div>
                </div>
                <div>
                  <div className="text-gray-400">Category</div>
                  <div className="font-medium text-gray-900">{form.category || 'Not added yet'}</div>
                </div>
                <div>
                  <div className="text-gray-400">Status</div>
                  <div className="font-medium text-gray-900">{form.status}</div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Content Summary</div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <div className="text-gray-400">Tags</div>
                  <div className="mt-1 font-semibold text-gray-900">{form.tags.length}</div>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <div className="text-gray-400">Cover Image</div>
                  <div className="mt-1 font-semibold text-gray-900">{form.featured_image ? 'Added' : 'Not added'}</div>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <div className="text-gray-400">Meta Title</div>
                  <div className="mt-1 font-semibold text-gray-900">{form.meta_title.trim() ? 'Added' : 'Empty'}</div>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <div className="text-gray-400">Content Length</div>
                  <div className="mt-1 font-semibold text-gray-900">{form.content.trim().length} chars</div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Excerpt Preview</div>
            <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-600">
              {form.excerpt || 'No excerpt added yet.'}
            </div>
          </div>
        </section>
      )}
    </AdminEditorFrame>
  );
}
