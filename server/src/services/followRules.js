function businessMatchesSearch(business, searchTerm) {
    const term = (searchTerm || '').trim().toLowerCase();
    if (term === '') {
        return true;
    }

    return [business.name, business.type, business.location]
        .some(value => (value || '').toLowerCase().includes(term));
}

module.exports = { businessMatchesSearch };