export type ProjectMediaType = 'image' | 'video';

export interface ProjectMediaItem {
  id: string;
  type: ProjectMediaType;
  url: string;
  poster: string | null;
  filename: string | null;
  originalName: string | null;
  isCover: boolean;
  sortOrder: number;
}

function createMediaId(url: string, index: number) {
  const safeUrl = url.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase();
  return `${safeUrl || 'media'}-${index}`;
}

function normalizeMediaEntry(entry: unknown, index: number): ProjectMediaItem | null {
  if (typeof entry === 'string' && entry.trim()) {
    const url = entry.trim();
    return {
      id: createMediaId(url, index),
      type: 'image',
      url,
      poster: null,
      filename: null,
      originalName: null,
      isCover: index === 0,
      sortOrder: index,
    };
  }

  if (!entry || typeof entry !== 'object') {
    return null;
  }

  const value = entry as Record<string, unknown>;

  if (typeof value.url !== 'string' || !value.url.trim()) {
    return null;
  }

  const url = value.url.trim();

  return {
    id: typeof value.id === 'string' && value.id.trim() ? value.id.trim() : createMediaId(url, index),
    type: value.type === 'video' ? 'video' : 'image',
    url,
    poster: typeof value.poster === 'string' && value.poster.trim() ? value.poster.trim() : null,
    filename: typeof value.filename === 'string' && value.filename.trim() ? value.filename.trim() : null,
    originalName: typeof value.originalName === 'string' && value.originalName.trim() ? value.originalName.trim() : null,
    isCover: value.type === 'video' ? false : Boolean(value.isCover),
    sortOrder: Number.isFinite(Number(value.sortOrder)) ? Number(value.sortOrder) : index,
  };
}

export function normalizeProjectMedia(rawMedia: unknown, coverImage?: string | null): ProjectMediaItem[] {
  const items = Array.isArray(rawMedia)
    ? rawMedia
        .map((entry, index) => normalizeMediaEntry(entry, index))
        .filter((entry): entry is ProjectMediaItem => entry !== null)
        .sort((left, right) => left.sortOrder - right.sortOrder)
    : [];

  const normalized = items.map((item, index) => ({ ...item, sortOrder: index, isCover: false }));
  let coverIndex = -1;

  if (coverImage && coverImage.trim()) {
    const existingIndex = normalized.findIndex((item) => item.type === 'image' && item.url === coverImage.trim());

    if (existingIndex >= 0) {
      coverIndex = existingIndex;
    } else {
      normalized.unshift({
        id: createMediaId(coverImage.trim(), normalized.length),
        type: 'image',
        url: coverImage.trim(),
        poster: null,
        filename: null,
        originalName: null,
        isCover: false,
        sortOrder: 0,
      });
      coverIndex = 0;
    }
  } else {
    coverIndex = items.findIndex((item) => item.type === 'image' && item.isCover);
  }

  if (coverIndex < 0) {
    coverIndex = normalized.findIndex((item) => item.type === 'image');
  }

  return normalized.map((item, index) => ({
    ...item,
    sortOrder: index,
    isCover: item.type === 'image' && index === coverIndex,
  }));
}

export function getProjectCoverImage(mainImage: unknown, rawMedia?: unknown) {
  if (typeof mainImage === 'string' && mainImage.trim()) {
    return mainImage.trim();
  }

  const media = normalizeProjectMedia(rawMedia);
  return media.find((item) => item.isCover && item.type === 'image')?.url ?? media.find((item) => item.type === 'image')?.url ?? null;
}

export function getProjectGalleryMedia(mainImage: unknown, rawMedia: unknown) {
  const coverImage = getProjectCoverImage(mainImage, rawMedia);
  return normalizeProjectMedia(rawMedia, coverImage).filter((item) => !(item.type === 'image' && item.url === coverImage));
}

export function serializeProjectMedia(media: ProjectMediaItem[]) {
  return normalizeProjectMedia(media).map((item, index) => ({
    type: item.type,
    url: item.url,
    poster: item.poster,
    filename: item.filename,
    originalName: item.originalName,
    isCover: item.isCover,
    sortOrder: index,
  }));
}
