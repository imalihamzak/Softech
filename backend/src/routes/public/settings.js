const express_1 = require("express");
const database_1 = require("../../config/database");
const api_response_1 = require("../../utils/api-response");
const router = express_1.Router();
router.get('/', async (_req, res) => {
    try {
        const rows = await database_1.db('site_settings').where('is_active', true).orderBy('sort_order');
        const grouped = {};
        for (const row of rows) {
            if (!grouped[row.group])
                grouped[row.group] = {};
            grouped[row.group][row.key] = row.value;
        }
        return api_response_1.success(res, { data: grouped });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
module.exports = router;
