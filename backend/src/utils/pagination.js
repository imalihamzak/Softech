exports.getPagination = getPagination;
exports.paginatedResponse = paginatedResponse;
function getPagination(req, defaultPageSize = 12) {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(req.query.pageSize) || defaultPageSize));
    const offset = (page - 1) * pageSize;
    return { page, pageSize, offset };
}
function paginatedResponse(data, total, params) {
    return {
        data,
        pagination: {
            page: params.page,
            pageSize: params.pageSize,
            total,
            totalPages: Math.ceil(total / params.pageSize),
        },
    };
}
