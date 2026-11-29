import { useState } from "react";
import { claimSpot } from "../services/api";

const spotHoldingStats = ['pending', 'approved'];


function jobCard({ job, workerName, onClaimed}) {
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);
    const [isClaiming, setIsClaiming] = useState(false);

    const claims = job.claims || [];
    const spotHolders = claims.filter(claim => spotHoldingStats.includes(claim.status));
    const waitlist = claims.filter(claim => claim.status === 'waitlisted');
    const isFull = spotHolders.length >= job.spotsNeeded;

    async function handleClaim() {
        setMessage('');
        setIsClaiming(true);

        try{ 
            const result = await claimSpot(job.id, workerName);
            setIsError(false);

            if(result.waitlistSpot) {
                setMessage(`The job is full. You're #${result.waitlistPosition} on the waitlist.`);
            } else {
                setMessage('Spot claimed! The owner will review your claim.');
            }
        }  catch (error) {
            setIsError(true);
            setMessage(error.message);
        } finally {
            setIsClaiming(false);
            onClaimed();
        }
    }

    function getButtonText (){
   
        if(isClaiming) {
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
            <p>{spotHolders.length} of {job.spotsNeeded} spots filled</p>

            {spotHolders.length > 0 && (
                <p className="claimed-by">
                    Claimed by: {spotHolders.map(claim => claim.workerName).join(', ')}
                </p>
            )}

            {waitlist.length > 0 && (
                <p className="waitlist">
                    Waitlist: {waitlist.map((claim, index) => `#${index + 1} ${claim.workerName}`).join(',')}
                </p>
            )}

            <div className="job-actions">
                <span className={isFull ? 'job-status filled' : 'job-status'}>{job.status}</span>
                
                <button
                    className={isFull ? 'waitlist-btn' : ''}
                    onClick={handleClaim}
                    disabled={isClaiming}
                >
                        {getButtonText()}
                </button>
            </div>

            {message && (
                <p className={isError ? 'error-message' : 'success-message'}>{message}</p>
            )}
        </li>
    )
 }

 export default jobCard;