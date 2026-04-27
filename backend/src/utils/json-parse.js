exports.safeJsonParse = safeJsonParse;
exports.parseJsonFields = parseJsonFields;
function safeJsonParse(value, fallback = null) {
    if (value === null || value === undefined)
        return fallback;
    if (typeof value === 'object')
        return value;
    try {
        return JSON.parse(value);
    }
    catch {
        return fallback;
    }
}
function parseJsonFields(row, fields) {
    if (!row)
        return row;
    const result = { ...row };
    for (const field of fields) {
        if (field in result) {
            result[field] = safeJsonParse(result[field], field.endsWith('s') ? [] : null);
        }
    }
    return result;
}
