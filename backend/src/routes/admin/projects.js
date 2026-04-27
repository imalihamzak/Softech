const express_1 = require("express");
const slugify_1 = require("slugify");
const database_1 = require("../../config/database");
const api_response_1 = require("../../utils/api-response");
const json_parse_1 = require("../../utils/json-parse");
const soft_delete_1 = require("../../utils/soft-delete");
const pagination_1 = require("../../utils/pagination");
const router = express_1.Router();
const TABLE = 'projects';
const JSON_FIELDS = ['images', 'tags', 'key_features', 'technologies', 'challenges', 'results'];
function normalizeProjectMedia(media) {
    if (!Array.isArray(media)) {
        return null;
    }
    const normalized = media
        .map((entry, index) => {
        if (typeof entry === 'string' && entry.trim()) {
            return {
                type: 'image',
                url: entry.trim(),
                poster: null,
                filename: null,
                originalName: null,
                isCover: index === 0,
                sortOrder: index,
            };
        }
        if (entry && typeof entry === 'object' && typeof entry.url === 'string' && entry.url.trim()) {
            return {
                type: entry.type === 'video' ? 'video' : 'image',
                url: entry.url.trim(),
                poster: typeof entry.poster === 'string' && entry.poster.trim() ? entry.poster.trim() : null,
                filename: typeof entry.filename === 'string' && entry.filename.trim() ? entry.filename.trim() : null,
                originalName: typeof entry.originalName === 'string' && entry.originalName.trim() ? entry.originalName.trim() : null,
                isCover: entry.type === 'video' ? false : Boolean(entry.isCover),
                sortOrder: Number.isFinite(Number(entry.sortOrder)) ? Number(entry.sortOrder) : index,
            };
        }
        return null;
    })
        .filter(Boolean)
        .sort((left, right) => left.sortOrder - right.sortOrder);
    const coverIndex = normalized.findIndex((entry) => entry.type === 'image' && entry.isCover);
    const fallbackIndex = coverIndex >= 0 ? coverIndex : normalized.findIndex((entry) => entry.type === 'image');
    return normalized.map((entry, index) => ({
        ...entry,
        sortOrder: index,
        isCover: fallbackIndex >= 0 && entry.type === 'image' ? index === fallbackIndex : false,
    }));
}
function resolveMainImage(value, media) {
    if (typeof value === 'string' && value.trim()) {
        return value.trim();
    }
    const cover = media?.find((entry) => entry.type === 'image' && entry.isCover);
    if (cover) {
        return cover.url;
    }
    const firstImage = media?.find((entry) => entry.type === 'image');
    return firstImage ? firstImage.url : null;
}
router.get('/', async (req, res) => {
    try {
        const { page, pageSize, offset } = pagination_1.getPagination(req);
        const query = soft_delete_1.withoutSoftDeleted(database_1.db(TABLE));
        const countResult = await query.clone().count('* as total').first();
        const total = countResult?.total || 0;
        const rows = await query.clone().orderBy('sort_order').limit(pageSize).offset(offset);
        const data = rows.map((r) => json_parse_1.parseJsonFields(r, JSON_FIELDS));
        return api_response_1.success(res, pagination_1.paginatedResponse(data, total, { page, pageSize, offset }));
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.get('/:id', async (req, res) => {
    try {
        const row = await soft_delete_1.withoutSoftDeleted(database_1.db(TABLE).where('id', req.params.id)).first();
        if (!row)
            return api_response_1.notFound(res);
        return api_response_1.success(res, { data: json_parse_1.parseJsonFields(row, JSON_FIELDS) });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.post('/', async (req, res) => {
    try {
        const b = req.body;
        const slug = slugify_1(b.title, { lower: true, strict: true });
        const media = normalizeProjectMedia(b.images);
        const [id] = await database_1.db(TABLE).insert({
            title: b.title,
            slug,
            short_description: b.short_description,
            description: b.description,
            main_image: resolveMainImage(b.main_image, media),
            images: media ? JSON.stringify(media) : null,
            tags: b.tags ? JSON.stringify(b.tags) : null,
            category: b.category,
            status: b.status || 'completed',
            key_features: b.key_features ? JSON.stringify(b.key_features) : null,
            technologies: b.technologies ? JSON.stringify(b.technologies) : null,
            challenges: b.challenges ? JSON.stringify(b.challenges) : null,
            results: b.results ? JSON.stringify(b.results) : null,
            is_featured: b.is_featured || false,
            sort_order: b.sort_order || 0,
            created_at: database_1.db.fn.now(),
            updated_at: database_1.db.fn.now(),
        });
        return api_response_1.created(res, { data: { id }, message: 'Project created' });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.put('/:id', async (req, res) => {
    try {
        const row = await soft_delete_1.withoutSoftDeleted(database_1.db(TABLE).where('id', req.params.id)).first();
        if (!row)
            return api_response_1.notFound(res);
        const b = req.body;
        const updates = { updated_at: database_1.db.fn.now() };
        const plainFields = ['title', 'short_description', 'description', 'category', 'status', 'is_featured', 'sort_order'];
        for (const f of plainFields) {
            if (b[f] !== undefined)
                updates[f] = b[f];
        }
        if (b.title)
            updates.slug = slugify_1(b.title, { lower: true, strict: true });
        const jsonFields = ['images', 'tags', 'key_features', 'technologies', 'challenges', 'results'];
        for (const f of jsonFields) {
            if (b[f] !== undefined) {
                if (f === 'images') {
                    const media = normalizeProjectMedia(b[f]);
                    updates[f] = media ? JSON.stringify(media) : null;
                    updates.main_image = resolveMainImage(b.main_image, media);
                }
                else {
                    updates[f] = JSON.stringify(b[f]);
                }
            }
        }
        if (b.main_image !== undefined && b.images === undefined) {
            updates.main_image = resolveMainImage(b.main_image, null);
        }
        await database_1.db(TABLE).where('id', req.params.id).update(updates);
        return api_response_1.success(res, { message: 'Project updated' });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.delete('/:id', async (req, res) => {
    try {
        await soft_delete_1.softDelete(database_1.db, TABLE, req.params.id);
        return api_response_1.success(res, { message: 'Project deleted' });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
module.exports = router;
