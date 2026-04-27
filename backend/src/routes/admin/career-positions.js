const express_1 = require("express");
const database_1 = require("../../config/database");
const api_response_1 = require("../../utils/api-response");
const json_parse_1 = require("../../utils/json-parse");
const pagination_1 = require("../../utils/pagination");
const router = express_1.Router();
const TABLE = 'open_positions';
const JSON_FIELDS = ['requirements', 'responsibilities', 'benefits'];
function normalizeStringArray(value) {
    if (!Array.isArray(value))
        return [];
    return value
        .map((item) => String(item).trim())
        .filter(Boolean);
}
router.get('/', async (req, res) => {
    try {
        const { page, pageSize, offset } = pagination_1.getPagination(req);
        const query = database_1.db(TABLE);
        const countResult = await query.clone().count('* as total').first();
        const total = Number(countResult?.total || 0);
        const rows = await query
            .clone()
            .orderBy('sort_order')
            .orderBy('created_at', 'desc')
            .limit(pageSize)
            .offset(offset);
        const data = rows.map((row) => json_parse_1.parseJsonFields(row, JSON_FIELDS));
        return api_response_1.success(res, pagination_1.paginatedResponse(data, total, { page, pageSize, offset }));
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.get('/:id', async (req, res) => {
    try {
        const row = await database_1.db(TABLE).where('id', req.params.id).first();
        if (!row)
            return api_response_1.notFound(res, 'Career position not found');
        return api_response_1.success(res, { data: json_parse_1.parseJsonFields(row, JSON_FIELDS) });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.post('/', async (req, res) => {
    try {
        const b = req.body;
        if (!b.title || !b.description) {
            return api_response_1.error(res, 'Missing required fields: title, description');
        }
        const [id] = await database_1.db(TABLE).insert({
            title: b.title,
            department: b.department || null,
            employment_type: b.employment_type || 'full-time',
            location_type: b.location_type || 'remote',
            location: b.location || null,
            description: b.description,
            requirements: JSON.stringify(normalizeStringArray(b.requirements)),
            responsibilities: JSON.stringify(normalizeStringArray(b.responsibilities)),
            benefits: JSON.stringify(normalizeStringArray(b.benefits)),
            experience_level: b.experience_level || null,
            salary_range: b.salary_range || null,
            application_deadline: b.application_deadline || null,
            is_active: b.is_active !== undefined ? b.is_active : true,
            is_featured: b.is_featured || false,
            sort_order: b.sort_order || 0,
            created_at: database_1.db.fn.now(),
            updated_at: database_1.db.fn.now(),
        });
        return api_response_1.created(res, { data: { id }, message: 'Career position created' });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.put('/:id', async (req, res) => {
    try {
        const row = await database_1.db(TABLE).where('id', req.params.id).first();
        if (!row)
            return api_response_1.notFound(res, 'Career position not found');
        const b = req.body;
        const updates = { updated_at: database_1.db.fn.now() };
        const fields = [
            'title',
            'department',
            'employment_type',
            'location_type',
            'location',
            'description',
            'experience_level',
            'salary_range',
            'application_deadline',
            'is_active',
            'is_featured',
            'sort_order',
        ];
        for (const field of fields) {
            if (b[field] !== undefined) {
                updates[field] = b[field] === '' ? null : b[field];
            }
        }
        if (b.requirements !== undefined)
            updates.requirements = JSON.stringify(normalizeStringArray(b.requirements));
        if (b.responsibilities !== undefined)
            updates.responsibilities = JSON.stringify(normalizeStringArray(b.responsibilities));
        if (b.benefits !== undefined)
            updates.benefits = JSON.stringify(normalizeStringArray(b.benefits));
        await database_1.db(TABLE).where('id', req.params.id).update(updates);
        return api_response_1.success(res, { message: 'Career position updated' });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.delete('/:id', async (req, res) => {
    try {
        const deleted = await database_1.db(TABLE).where('id', req.params.id).del();
        if (!deleted)
            return api_response_1.notFound(res, 'Career position not found');
        return api_response_1.success(res, { message: 'Career position deleted' });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
module.exports = router;
