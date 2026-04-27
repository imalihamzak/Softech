const express_1 = require("express");
const database_1 = require("../../config/database");
const api_response_1 = require("../../utils/api-response");
const soft_delete_1 = require("../../utils/soft-delete");
const router = express_1.Router();
router.get('/', async (_req, res) => {
    try {
        const rows = await soft_delete_1.withoutSoftDeleted(database_1.db('testimonials').where('is_active', true)).orderBy('sort_order');
        return api_response_1.success(res, { data: rows });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
module.exports = router;
