function readId(req) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        throw Object.assign(new Error('Invalid ID.'), { status: 400 });
    }
    return id;
}

module.exports = { readId };