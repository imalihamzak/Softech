const express_1 = require("express");
const database_1 = require("../../config/database");
const api_response_1 = require("../../utils/api-response");
const soft_delete_1 = require("../../utils/soft-delete");
const pagination_1 = require("../../utils/pagination");
const router = express_1.Router();
const TABLE = 'career_applications';
router.get('/', async (req, res) => {
    try {
        const { page, pageSize, offset } = pagination_1.getPagination(req);
        let query = soft_delete_1.withoutSoftDeleted(database_1.db(TABLE));
        if (req.query.status)
            query = query.where('status', req.query.status);
        if (req.query.position)
            query = query.where('position', 'like', `%${req.query.position}%`);
        const countResult = await query.clone().count('* as total').first();
        const total = countResult?.total || 0;
        const rows = await query.clone().orderBy('created_at', 'desc').limit(pageSize).offset(offset);
        return api_response_1.success(res, pagination_1.paginatedResponse(rows, total, { page, pageSize, offset }));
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
        return api_response_1.success(res, { data: row });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.put('/:id/status', async (req, res) => {
    try {
        const { status, notes } = req.body;
        const updates = { status, updated_at: database_1.db.fn.now(), reviewed_at: database_1.db.fn.now() };
        if (notes !== undefined)
            updates.notes = notes;
        await database_1.db(TABLE).where('id', req.params.id).update(updates);
        return api_response_1.success(res, { message: 'Application status updated' });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.delete('/:id', async (req, res) => {
    try {
        await soft_delete_1.softDelete(database_1.db, TABLE, req.params.id);
        return api_response_1.success(res, { message: 'Application deleted' });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
module.exports = router;
