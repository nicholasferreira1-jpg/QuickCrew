import JobCard from './JobCard';

function JobList({ jobs, user, onChange }) {
    if (jobs.length === 0) {
        return <p>{user.role === 'owner' ? "You haven't posted any jobs yet." : 'No jobs posted yet.'}</p>;
    }

    return (
        <ul className="job-list">
            {jobs.map(job => (
                <JobCard key={job.id} job={job} user={user} onChange={onChange} />
            ))}
        </ul>
    );
}

export default JobList;