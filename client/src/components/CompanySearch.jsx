import { useEffect, useState } from 'react';
import { searchBusinesses, fetchFollowing, followBusiness, unfollowBusiness } from '../services/api';

function CompanySearch() {
    const [searchTerm, setSearchTerm] = useState('');
    const [businesses, setBusinesses] = useState([]);
    const [following, setFollowing] = useState([]);
    const [error, setError] = useState('');
    const [workingId, setWorkingId] = useState(null);

    async function refresh(term = searchTerm) {
        try {
            setError('');
            const [results, followed] = await Promise.all([searchBusinesses(term), fetchFollowing()]);
            setBusinesses(results);
            setFollowing(followed);
        } catch (err) {
            setError(err.message);
        }
    }

    useEffect(() => {
        refresh('');
    }, []);

    function handleSearch(event) {
        event.preventDefault();
        refresh();
    }

    async function toggleFollow(business) {
        setWorkingId(business.id);
        try {
            if (business.isFollowing) {
                await unfollowBusiness(business.id);
            } else {
                await followBusiness(business.id);
            }
            await refresh();
        } catch (err) {
            setError(err.message);
        } finally {
            setWorkingId(null);
        }
    }

    return (
        <section className="company-search">
            <h2>Find Companies</h2>

            <form className="search-bar" onSubmit={handleSearch}>
                <input
                    placeholder="Search by name, type or location"
                    value={searchTerm}
                    onChange={event => setSearchTerm(event.target.value)}
                />
                <button type="submit">Search</button>
            </form>

            {following.length > 0 && (
                <p className="following-list">
                    Following: {following.map(business => business.name).join(', ')}
                </p>
            )}

            {error && <p className="error-message">{error}</p>}

            {businesses.length === 0 ? (
                <p>No companies match your search.</p>
            ) : (
                <ul className="business-list">
                    {businesses.map(business => (
                        <li key={business.id} className="business-item">
                            <div>
                                <h3>{business.name}</h3>
                                <p>{[business.type, business.location].filter(Boolean).join(' · ')}</p>
                            </div>
                            <button
                                className={business.isFollowing ? 'unfollow-btn' : 'follow-btn'}
                                onClick={() => toggleFollow(business)}
                                disabled={workingId === business.id}
                            >
                                {business.isFollowing ? 'Unfollow' : 'Follow'}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

export default CompanySearch;