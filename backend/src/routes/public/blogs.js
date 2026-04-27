const express_1 = require("express");
const database_1 = require("../../config/database");
const api_response_1 = require("../../utils/api-response");
const json_parse_1 = require("../../utils/json-parse");
const soft_delete_1 = require("../../utils/soft-delete");
const pagination_1 = require("../../utils/pagination");
const router = express_1.Router();
const JSON_FIELDS = ['tags'];
router.get('/', async (req, res) => {
    try {
        const { page, pageSize, offset } = pagination_1.getPagination(req);
        let query = soft_delete_1.withoutSoftDeleted(database_1.db('blogs').where('status', 'published'));
        if (req.query.category)
            query = query.where('category', req.query.category);
        if (req.query.search) {
            const s = `%${req.query.search}%`;
            query = query.where(function () {
                this.where('title', 'like', s).orWhere('excerpt', 'like', s);
            });
        }
        const countResult = await query.clone().count('* as total').first();
        const total = countResult?.total || 0;
        const rows = await query.orderBy('published_at', 'desc').limit(pageSize).offset(offset);
        const data = rows.map((r) => json_parse_1.parseJsonFields(r, JSON_FIELDS));
        return api_response_1.success(res, pagination_1.paginatedResponse(data, total, { page, pageSize, offset }));
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.get('/featured', async (_req, res) => {
    try {
        const rows = await soft_delete_1.withoutSoftDeleted(database_1.db('blogs').where('status', 'published').where('is_featured', true)).orderBy('published_at', 'desc').limit(3);
        const data = rows.map((r) => json_parse_1.parseJsonFields(r, JSON_FIELDS));
        return api_response_1.success(res, { data });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.get('/categories', async (_req, res) => {
    try {
        const rows = await soft_delete_1.withoutSoftDeleted(database_1.db('blogs').where('status', 'published')).distinct('category').orderBy('category');
        const data = rows.map((r) => r.category).filter(Boolean);
        return api_response_1.success(res, { data });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.get('/:slug', async (req, res) => {
    try {
        const row = await soft_delete_1.withoutSoftDeleted(database_1.db('blogs').where('slug', req.params.slug).where('status', 'published')).first();
        if (!row)
            return api_response_1.notFound(res, 'Blog post not found');
        return api_response_1.success(res, { data: json_parse_1.parseJsonFields(row, JSON_FIELDS) });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
module.exports = router;
