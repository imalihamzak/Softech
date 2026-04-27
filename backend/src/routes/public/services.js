const express_1 = require("express");
const database_1 = require("../../config/database");
const api_response_1 = require("../../utils/api-response");
const json_parse_1 = require("../../utils/json-parse");
const soft_delete_1 = require("../../utils/soft-delete");
const router = express_1.Router();
const JSON_FIELDS = ['features', 'pricing'];
router.get('/', async (_req, res) => {
    try {
        const rows = await soft_delete_1.withoutSoftDeleted(database_1.db('services').where('is_active', true)).orderBy('sort_order');
        const data = rows.map((r) => json_parse_1.parseJsonFields(r, JSON_FIELDS));
        return api_response_1.success(res, { data });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.get('/:slug', async (req, res) => {
    try {
        const row = await soft_delete_1.withoutSoftDeleted(database_1.db('services').where('slug', req.params.slug).where('is_active', true)).first();
        if (!row)
            return api_response_1.notFound(res, 'Service not found');
        return api_response_1.success(res, { data: json_parse_1.parseJsonFields(row, JSON_FIELDS) });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
module.exports = router;
