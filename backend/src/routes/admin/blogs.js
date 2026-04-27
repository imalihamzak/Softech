const express_1 = require("express");
const slugify_1 = require("slugify");
const database_1 = require("../../config/database");
const api_response_1 = require("../../utils/api-response");
const json_parse_1 = require("../../utils/json-parse");
const soft_delete_1 = require("../../utils/soft-delete");
const pagination_1 = require("../../utils/pagination");
const router = express_1.Router();
const TABLE = 'blogs';
const JSON_FIELDS = ['tags'];
router.get('/', async (req, res) => {
    try {
        const { page, pageSize, offset } = pagination_1.getPagination(req);
        let query = soft_delete_1.withoutSoftDeleted(database_1.db(TABLE));
        if (req.query.status)
            query = query.where('status', req.query.status);
        if (req.query.category)
            query = query.where('category', req.query.category);
        const countResult = await query.clone().count('* as total').first();
        const total = countResult?.total || 0;
        const rows = await query.clone().orderBy('created_at', 'desc').limit(pageSize).offset(offset);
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
        const [id] = await database_1.db(TABLE).insert({
            title: b.title,
            slug,
            excerpt: b.excerpt,
            content: b.content,
            featured_image: b.featured_image || null,
            author: b.author,
            category: b.category,
            tags: b.tags ? JSON.stringify(b.tags) : null,
            read_time: b.read_time || '5 min read',
            is_featured: b.is_featured || false,
            status: b.status || 'draft',
            meta_title: b.meta_title || null,
            meta_description: b.meta_description || null,
            published_at: b.status === 'published' ? database_1.db.fn.now() : null,
            created_at: database_1.db.fn.now(),
            updated_at: database_1.db.fn.now(),
        });
        return api_response_1.created(res, { data: { id }, message: 'Blog post created' });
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
        const fields = ['title', 'excerpt', 'content', 'featured_image', 'author', 'category', 'read_time', 'is_featured', 'status', 'meta_title', 'meta_description'];
        for (const f of fields) {
            if (b[f] !== undefined)
                updates[f] = b[f];
        }
        if (b.title)
            updates.slug = slugify_1(b.title, { lower: true, strict: true });
        if (b.tags !== undefined)
            updates.tags = JSON.stringify(b.tags);
        if (b.status === 'published' && !row.published_at)
            updates.published_at = database_1.db.fn.now();
        await database_1.db(TABLE).where('id', req.params.id).update(updates);
        return api_response_1.success(res, { message: 'Blog post updated' });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.delete('/:id', async (req, res) => {
    try {
        await soft_delete_1.softDelete(database_1.db, TABLE, req.params.id);
        return api_response_1.success(res, { message: 'Blog post deleted' });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
module.exports = router;
