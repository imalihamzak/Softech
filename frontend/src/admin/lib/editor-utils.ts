export type SocialLinkEntry = {
  id: string;
  platform: string;
  url: string;
};

export function getErrorMessage(error: unknown) {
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

export function splitLines(value: string) {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export function toLineText(value: unknown) {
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

export function normalizeStringList(value: unknown) {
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

export function createEntryId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function normalizeSocialLinks(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return [];
  }

  return Object.entries(value as Record<string, unknown>)
    .map(([platform, url]) => ({
      id: createEntryId('social-link'),
      platform: platform.trim(),
      url: typeof url === 'string' ? url.trim() : String(url ?? '').trim(),
    }))
    .filter((entry) => entry.platform && entry.url);
}

export function socialLinksToRecord(entries: SocialLinkEntry[]) {
  return entries.reduce<Record<string, string>>((accumulator, entry) => {
    const platform = entry.platform.trim();
    const url = entry.url.trim();

    if (platform && url) {
      accumulator[platform] = url;
    }

    return accumulator;
  }, {});
}
