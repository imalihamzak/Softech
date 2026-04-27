const express_1 = require("express");
const database_1 = require("../../config/database");
const api_response_1 = require("../../utils/api-response");
const json_parse_1 = require("../../utils/json-parse");
const soft_delete_1 = require("../../utils/soft-delete");
const router = express_1.Router();
const JSON_FIELDS = ['images', 'skills', 'social_links'];
router.get('/', async (_req, res) => {
    try {
        const rows = await soft_delete_1.withoutSoftDeleted(database_1.db('team_members').where('is_active', true)).orderBy('sort_order');
        const data = rows.map((r) => json_parse_1.parseJsonFields(r, JSON_FIELDS));
        return api_response_1.success(res, { data });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.get('/by-level', async (_req, res) => {
    try {
        const rows = await soft_delete_1.withoutSoftDeleted(database_1.db('team_members').where('is_active', true)).orderBy('sort_order');
        const grouped = {
            top_management: [],
            manager: [],
            team: [],
        };
        for (const row of rows) {
            const parsed = json_parse_1.parseJsonFields(row, JSON_FIELDS);
            const level = row.role_level;
            if (grouped[level])
                grouped[level].push(parsed);
            else
                grouped.team.push(parsed);
        }
        return api_response_1.success(res, { data: grouped });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
module.exports = router;
