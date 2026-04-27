exports.getSettingsMap = getSettingsMap;
exports.splitEmailList = splitEmailList;
exports.toBoolean = toBoolean;
exports.fillTemplate = fillTemplate;
const database_1 = require("../config/database");
async function getSettingsMap(keys) {
    let query = database_1.db('site_settings').where('is_active', true);
    if (keys && keys.length > 0) {
        query = query.whereIn('key', keys);
    }
    const rows = await query.select('key', 'value');
    return rows.reduce((acc, row) => {
        acc[row.key] = row.value;
        return acc;
    }, {});
}
function splitEmailList(value) {
    return (value || '')
        .split(/[\n,;]+/)
        .map((item) => item.trim())
        .filter(Boolean);
}
function toBoolean(value, fallback = false) {
    if (value == null)
        return fallback;
    return ['1', 'true', 'yes', 'on'].includes(String(value).trim().toLowerCase());
}
function fillTemplate(template, values) {
    let output = template || '';
    for (const [key, value] of Object.entries(values)) {
        output = output.replaceAll(`{{${key}}}`, value);
    }
    return output;
}
