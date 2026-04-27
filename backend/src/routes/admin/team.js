const express_1 = require("express");
const database_1 = require("../../config/database");
const api_response_1 = require("../../utils/api-response");
const json_parse_1 = require("../../utils/json-parse");
const soft_delete_1 = require("../../utils/soft-delete");
const pagination_1 = require("../../utils/pagination");
const router = express_1.Router();
const TABLE = 'team_members';
const JSON_FIELDS = ['images', 'skills', 'social_links'];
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
        const b = req.body;
        const [id] = await database_1.db(TABLE).insert({
            name: b.name,
            role: b.role,
            role_level: b.role_level || 'team',
            bio: b.bio,
            image: b.image || null,
            images: b.images ? JSON.stringify(b.images) : null,
            skills: b.skills ? JSON.stringify(b.skills) : null,
            social_links: b.social_links ? JSON.stringify(b.social_links) : null,
            is_active: b.is_active !== undefined ? b.is_active : true,
            sort_order: b.sort_order || 0,
            created_at: database_1.db.fn.now(),
            updated_at: database_1.db.fn.now(),
        });
        return api_response_1.created(res, { data: { id }, message: 'Team member created' });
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
        const fields = ['name', 'role', 'role_level', 'bio', 'image', 'is_active', 'sort_order'];
        for (const f of fields) {
            if (b[f] !== undefined)
                updates[f] = b[f];
        }
        const jsonFields = ['images', 'skills', 'social_links'];
        for (const f of jsonFields) {
            if (b[f] !== undefined)
                updates[f] = JSON.stringify(b[f]);
        }
        await database_1.db(TABLE).where('id', req.params.id).update(updates);
        return api_response_1.success(res, { message: 'Team member updated' });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.delete('/:id', async (req, res) => {
    try {
        await soft_delete_1.softDelete(database_1.db, TABLE, req.params.id);
        return api_response_1.success(res, { message: 'Team member deleted' });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
module.exports = router;
