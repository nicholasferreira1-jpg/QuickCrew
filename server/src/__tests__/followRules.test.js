const { businessMatchesSearch } = require('../services/followRules');

const fastMovers = { name: 'Fast Movers', type: 'Moving', location: 'Portland, OR' };

describe('businessMatchesSearch function', () => {
    test('should match every business when the search is empty', () => {
        expect(businessMatchesSearch(fastMovers, '')).toBe(true);
    });

    test('should match by name, ignoring capital letters', () => {
        expect(businessMatchesSearch(fastMovers, 'fast')).toBe(true);
    });

    test('should match by type of business', () => {
        expect(businessMatchesSearch(fastMovers, 'moving')).toBe(true);
    });

    test('should match by location', () => {
        expect(businessMatchesSearch(fastMovers, 'portland')).toBe(true);
    });

    test('should ignore extra spaces around the search', () => {
        expect(businessMatchesSearch(fastMovers, '  movers  ')).toBe(true);
    });

    test('should not match when nothing contains the search', () => {
        expect(businessMatchesSearch(fastMovers, 'bakery')).toBe(false);
    });

    test('should handle a business with no type or location', () => {
        const business = { name: 'Quick Haul', type: null, location: null };
        expect(businessMatchesSearch(business, 'portland')).toBe(false);
    });
});
