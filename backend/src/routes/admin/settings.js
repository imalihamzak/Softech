const express_1 = require("express");
const database_1 = require("../../config/database");
const api_response_1 = require("../../utils/api-response");
const router = express_1.Router();
const TABLE = 'site_settings';
router.get('/', async (req, res) => {
    try {
        let query = database_1.db(TABLE);
        if (req.query.group)
            query = query.where('group', req.query.group);
        const rows = await query.orderBy('group').orderBy('sort_order');
        return api_response_1.success(res, { data: rows });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.put('/batch', async (req, res) => {
    try {
        const { settings } = req.body;
        if (!Array.isArray(settings)) {
            return res.status(400).json({ success: false, message: 'settings must be an array' });
        }
        for (const s of settings) {
            let query = database_1.db(TABLE);
            if (s.id !== undefined && s.id !== null) {
                query = query.where('id', s.id);
            }
            else if (s.key) {
                query = query.where('key', s.key);
            }
            else {
                return res.status(400).json({ success: false, message: 'Each setting must include an id or key' });
            }
            await query.update({ value: s.value ?? null, updated_at: database_1.db.fn.now() });
        }
        return api_response_1.success(res, { message: 'Settings updated' });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.put('/:id', async (req, res) => {
    try {
        const { value, label, description } = req.body;
        const updates = { updated_at: database_1.db.fn.now() };
        if (value !== undefined)
            updates.value = value;
        if (label !== undefined)
            updates.label = label;
        if (description !== undefined)
            updates.description = description;
        await database_1.db(TABLE).where('id', req.params.id).update(updates);
        return api_response_1.success(res, { message: 'Setting updated' });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
module.exports = router;
