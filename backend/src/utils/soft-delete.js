exports.withoutSoftDeleted = withoutSoftDeleted;
exports.softDelete = softDelete;
function withoutSoftDeleted(query) {
    return query.whereNull('deleted_at');
}
function softDelete(db, table, id) {
    return db(table).where('id', id).update({ deleted_at: db.fn.now() });
}
