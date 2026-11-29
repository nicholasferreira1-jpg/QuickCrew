import { useState } from "react";
import { claimSpot, reviewClaim } from "../services/api";

const spotHoldingStats = ['pending', 'approved'];


function jobCard({ job, role, workerName, onClaimed }) {
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);
    const [isClaiming, setIsClaiming] = useState(false);
    const [reviewingId, setReviewingId] = useState(null);


    const claims = job.claims || [];
    const spotHolders = claims.filter(claim => spotHoldingStats.includes(claim.status));
    const waitlist = claims.filter(claim => claim.status === 'waitlisted');
    const isFull = spotHolders.length >= job.spotsNeeded;
    const summary = job.sumamry || { approved: 0, pending: 0, open: job.spotsNeeded, waitlisted: 0 }
    const isFilled = job.status === 'Filled';
    const statusClass = job.status.toLowerCase().replace('','-')

    async function handleClaim() {
        setMessage('');
        setIsClaiming(true);

        try {
            const result = await claimSpot(job.id, workerName);
            setIsError(false);

            if (result.waitlistSpot) {
                setMessage(`The job is full. You're #${result.waitlistPosition} on the waitlist.`);
            } else {
                setMessage('Spot claimed! The owner will review your claim.');
            }
        } catch (error) {
            setIsError(true);
            setMessage(error.message);
        } finally {
            setIsClaiming(false);
            onClaimed();
        }
    }

    // Owner: approve or decline a worker holding a spot

    async function handleReview(claim, action) {
        setMessage('');
        setReviewingId(claim.id);

        try {
            const result = await reviewClaim(claim.id, action);
            setIsError(false);

            if (action === 'approve') {
                setMessage(`${claim.workerName} was approved.`);
            } else if (result.promotedClaim) {
                setMessage(`${claim.workerName} was declined. ${result.promotedClaim.workerName} moved up from the waitlist.`);
            } else {
                setMessage(`${claim.workerName} was declined. The spot is open again.`);
            }
        } catch (error) {
            setIsError(true);
            setMessage(error.message);
        } finally {
            setReviewingId(null);
            onClaimed();
        }

    }
    function getButtonText() {

        if (isClaiming) {
            return isFull ? 'Joining...' : ' Claiming...';
        }
        return isFull ? 'Join Waitlist' : 'Claim Spot';
    }

    return (
        <li className="job-item">
            <h3>{job.title}</h3>
            <p>{job.businessName}</p>
            <p>{job.date} at {job.startTime}</p>
            <p>${job.payPerHour}/hour - {job.hours} hours - {job.location}</p>
            <p className="job-summary">
                {summary.approved} approved · {summary.pending} pending · {summary.open} open
                {summary.waitlisted > 0 && ` · ${summary.waitlisted} waiting`}
            </p>
            
            {spotHolders.length > 0 && (
                <ul className="spot-holders">
                    {spotHolders.map(claim => (
                        <li key={claim.id} className="spot-holder">
                            <span className="worker">{claim.workerName}</span>

                            <span className={`claim-status ${claim.status}`}>
                                {claim.status === 'approved' ? 'Approved' : 'Pending approval'}
                            </span>

                            {/* Only owners can approve or decline */}
                            {role === 'owner' && claim.status === 'pending' && (
                                <span className="review-buttons">
                                    <button
                                        className="approve-btn"
                                        onClick={() => handleReview(claim, 'approve')}
                                        disabled={reviewingId === claim.id}
                                    >
                                        Approve
                                    </button>
                                    <button
                                        className="decline-btn"
                                        onClick={() => handleReview(claim, 'decline')}
                                        disabled={reviewingId === claim.id}
                                    >
                                        Decline
                                    </button>
                                </span>
                            )}
                        </li>
                    ))}
                </ul>
            )}

            {waitlist.length > 0 && (
                <p className="waitlist">
                    Waitlist: {waitlist.map((claim, index) => `#${index + 1} ${claim.workerName}`).join(',')}
                </p>
            )}

            <div className="job-actions">
                <span className={`job-status ${statusClass}`}>{job.status}</span>

                {role === 'worker' && !isFilled && (
                    <button
                        className={isFull ? 'waitlist-btn' : ''}
                        onClick={handleClaim}
                        disabled={isClaiming}
                    >
                        {getButtonText()}
                    </button>
                )}

                {role === 'worker' && isFilled && (
                    <span className="job-filled-note">This job is filled.</span>
                )}
            </div>

            {message && (
                <p className={isError ? 'error-message' : 'success-message'}>{message}</p>
            )}
        </li>
    )
}

export default jobCard;