import { useState } from 'react';
import { claimSpot, reviewClaim, cancelClaim } from '../services/api';
import { formatTime, getDateParts } from '../utils/format';

const SPOT_HOLDING_STATUSES = ['pending', 'approved'];

const MY_CLAIM_MESSAGES = {
    pending: 'You have a spot. Waiting for the owner to approve.',
    approved: "You're approved for this job.",
    declined: 'The owner chose someone else for this job.',
};

function JobCard({ job, user, onChange }) {
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);
    const [isWorking, setIsWorking] = useState(false);

    const isOwner = user.role === 'owner';
    const claims = job.claims || [];
    const spotHolders = claims.filter(claim => SPOT_HOLDING_STATUSES.includes(claim.status));
    const waitlist = claims.filter(claim => claim.status === 'waitlisted');
    const isFull = spotHolders.length >= job.spotsNeeded;
    const isFilled = job.status === 'Filled';
    const summary = job.summary || { approved: 0, pending: 0, open: job.spotsNeeded, waitlisted: 0 };
    const statusClass = job.status.toLowerCase().replace(' ', '-');
    const myClaim = isOwner ? null : claims.find(claim => claim.workerId === user.id && claim.status !== 'cancelled');
    const { weekday, day, month } = getDateParts(job.date);

    // One square per spot: approved first, then pending, then open
    const slots = [
        ...Array(summary.approved).fill('approved'),
        ...Array(summary.pending).fill('pending'),
        ...Array(summary.open).fill('open'),
    ];

    async function handleClaim() {
        setMessage('');
        setIsWorking(true);

        try {
            const result = await claimSpot(job.id);
            setIsError(false);
            setMessage(result.waitlistPosition
                ? `The job is full. You're #${result.waitlistPosition} on the waitlist.`
                : 'Spot claimed! The owner will review your claim.');
        } catch (error) {
            setIsError(true);
            setMessage(error.message);
        } finally {
            setIsWorking(false);
            onChange();
        }
    }

    async function handleReview(claim, action) {
        setMessage('');
        setIsWorking(true);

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
            setIsWorking(false);
            onChange();
        }
    }

    async function handleCancel() {
        const label = myClaim.status === 'waitlisted' ? 'leave the waitlist for' : 'cancel your spot on';
        if (!window.confirm(`Are you sure you want to ${label} ${job.title}?`)) {
            return;
        }

        setMessage('');
        setIsWorking(true);

        try {
            await cancelClaim(myClaim.id);
            setIsError(false);
            setMessage(myClaim.status === 'waitlisted' ? 'You left the waitlist.' : 'You cancelled your spot.');
        } catch (error) {
            setIsError(true);
            setMessage(error.message);
        } finally {
            setIsWorking(false);
            onChange();
        }
    }

    function getMyClaimMessage() {
        if (myClaim.status === 'waitlisted') {
            const place = waitlist.findIndex(claim => claim.id === myClaim.id) + 1;
            return `You're #${place} on the waitlist.`;
        }
        return MY_CLAIM_MESSAGES[myClaim.status];
    }

    return (
        <li className={`job-ticket status-${statusClass}`}>
            <div className="ticket-stub">
                <span className="stub-weekday">{weekday}</span>
                <span className="stub-day">{day}</span>
                <span className="stub-month">{month}</span>
            </div>

            <div className="ticket-body">
                <header className="ticket-header">
                    <div>
                        <h3 className="ticket-title">{job.title}</h3>
                        <p className="ticket-business">{job.businessName}</p>
                    </div>
                    <span className={`job-status ${statusClass}`}>{job.status}</span>
                </header>

                <dl className="ticket-details">
                    <div>
                        <dt>Starts</dt>
                        <dd>{formatTime(job.startTime)}</dd>
                    </div>
                    <div>
                        <dt>Length</dt>
                        <dd>{job.hours} hr</dd>
                    </div>
                    <div>
                        <dt>Pay</dt>
                        <dd>${job.payPerHour}/hr</dd>
                    </div>
                    <div>
                        <dt>Where</dt>
                        <dd>{job.location}</dd>
                    </div>
                </dl>

                {job.description && <p className="ticket-description">{job.description}</p>}

                <div className="crew-slots">
                    {slots.map((slot, index) => (
                        <span key={index} className={`slot ${slot}`} aria-hidden="true" />
                    ))}
                    <span className="slot-summary">
                        {summary.approved + summary.pending} of {job.spotsNeeded} spots taken
                        {summary.waitlisted > 0 && `, ${summary.waitlisted} waiting`}
                    </span>
                </div>

                {spotHolders.length > 0 && (
                    <ul className="spot-holders">
                        {spotHolders.map(claim => (
                            <li key={claim.id} className="spot-holder">
                                <span className="worker">{claim.workerName}</span>

                                <span className={`claim-status ${claim.status}`}>
                                    {claim.status === 'approved' ? 'Approved' : 'Pending approval'}
                                </span>

                                {isOwner && claim.worker?.phone && (
                                    <a className="worker-phone" href={`tel:${claim.worker.phone}`}>
                                        {claim.worker.phone}
                                    </a>
                                )}

                                {isOwner && claim.status === 'pending' && (
                                    <span className="review-buttons">
                                        <button className="approve-btn" onClick={() => handleReview(claim, 'approve')} disabled={isWorking}>
                                            Approve
                                        </button>
                                        <button className="decline-btn" onClick={() => handleReview(claim, 'decline')} disabled={isWorking}>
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
                        Waitlist: {waitlist.map((claim, index) => `#${index + 1} ${claim.workerName}`).join(', ')}
                    </p>
                )}

                {!isOwner && (
                    <div className="ticket-actions">
                        {myClaim && <span className="my-claim">{getMyClaimMessage()}</span>}

                        {myClaim && myClaim.status !== 'declined' && (
                            <button className="cancel-btn" onClick={handleCancel} disabled={isWorking}>
                                {myClaim.status === 'waitlisted' ? 'Leave waitlist' : 'Cancel'}
                            </button>
                        )}

                        {!myClaim && !isFilled && (
                            <button className={isFull ? 'waitlist-btn' : 'claim-btn'} onClick={handleClaim} disabled={isWorking}>
                                {isFull ? 'Join waitlist' : 'Claim spot'}
                            </button>
                        )}

                        {!myClaim && isFilled && <span className="job-filled-note">This job is filled.</span>}
                    </div>
                )}

                {message && (
                    <p className={isError ? 'error-message' : 'success-message'}>{message}</p>
                )}
            </div>
        </li>
    );
}

export default JobCard;