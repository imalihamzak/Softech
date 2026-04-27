const express_1 = require("express");
const database_1 = require("../../config/database");
const api_response_1 = require("../../utils/api-response");
const json_parse_1 = require("../../utils/json-parse");
const soft_delete_1 = require("../../utils/soft-delete");
const pagination_1 = require("../../utils/pagination");
const router = express_1.Router();
const JSON_FIELDS = ['images', 'tags', 'key_features', 'technologies', 'challenges', 'results'];
router.get('/', async (req, res) => {
    try {
        const { page, pageSize, offset } = pagination_1.getPagination(req);
        let query = soft_delete_1.withoutSoftDeleted(database_1.db('projects'));
        if (req.query.category)
            query = query.where('category', req.query.category);
        if (req.query.status)
            query = query.where('status', req.query.status);
        if (req.query.featured === 'true')
            query = query.where('is_featured', true);
        const countResult = await query.clone().count('* as total').first();
        const total = countResult?.total || 0;
        const rows = await query.orderBy('sort_order').orderBy('created_at', 'desc').limit(pageSize).offset(offset);
        const data = rows.map((r) => json_parse_1.parseJsonFields(r, JSON_FIELDS));
        return api_response_1.success(res, pagination_1.paginatedResponse(data, total, { page, pageSize, offset }));
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.get('/featured', async (_req, res) => {
    try {
        const rows = await soft_delete_1.withoutSoftDeleted(database_1.db('projects').where('is_featured', true)).orderBy('sort_order').limit(6);
        const data = rows.map((r) => json_parse_1.parseJsonFields(r, JSON_FIELDS));
        return api_response_1.success(res, { data });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.get('/:slug', async (req, res) => {
    try {
        const row = await soft_delete_1.withoutSoftDeleted(database_1.db('projects').where('slug', req.params.slug)).first();
        if (!row)
            return api_response_1.notFound(res, 'Project not found');
        return api_response_1.success(res, { data: json_parse_1.parseJsonFields(row, JSON_FIELDS) });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
module.exports = router;
