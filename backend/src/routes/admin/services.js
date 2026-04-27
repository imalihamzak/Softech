const express_1 = require("express");
const slugify_1 = require("slugify");
const database_1 = require("../../config/database");
const api_response_1 = require("../../utils/api-response");
const json_parse_1 = require("../../utils/json-parse");
const soft_delete_1 = require("../../utils/soft-delete");
const pagination_1 = require("../../utils/pagination");
const router = express_1.Router();
const TABLE = 'services';
const JSON_FIELDS = ['features', 'pricing'];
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
        const { title, description, icon, features, pricing, is_active, sort_order, meta_title, meta_description } = req.body;
        const slug = slugify_1(title, { lower: true, strict: true });
        const [id] = await database_1.db(TABLE).insert({
            title,
            slug,
            description,
            icon: icon || null,
            features: features ? JSON.stringify(features) : null,
            pricing: pricing ? JSON.stringify(pricing) : null,
            is_active: is_active !== undefined ? is_active : true,
            sort_order: sort_order || 0,
            meta_title: meta_title || null,
            meta_description: meta_description || null,
            created_at: database_1.db.fn.now(),
            updated_at: database_1.db.fn.now(),
        });
        return api_response_1.created(res, { data: { id }, message: 'Service created' });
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
        const updates = { updated_at: database_1.db.fn.now() };
        const fields = ['title', 'description', 'icon', 'is_active', 'sort_order', 'meta_title', 'meta_description'];
        for (const f of fields) {
            if (req.body[f] !== undefined)
                updates[f] = req.body[f];
        }
        if (req.body.title)
            updates.slug = slugify_1(req.body.title, { lower: true, strict: true });
        if (req.body.features !== undefined)
            updates.features = JSON.stringify(req.body.features);
        if (req.body.pricing !== undefined)
            updates.pricing = JSON.stringify(req.body.pricing);
        await database_1.db(TABLE).where('id', req.params.id).update(updates);
        return api_response_1.success(res, { message: 'Service updated' });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.delete('/:id', async (req, res) => {
    try {
        await soft_delete_1.softDelete(database_1.db, TABLE, req.params.id);
        return api_response_1.success(res, { message: 'Service deleted' });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
module.exports = router;
