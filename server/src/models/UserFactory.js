// Factory pattern: creates the right kind of user (worker or owner)


class WorkerUser {
    constructor(data) {
        this.name = data.name;
        this.email = data.email;
        this.phone = data.phone;
        this.role = 'worker';
        this.experience = data.experience || '';
        this.skills = data.skills || '';
        this.availability = data.availability || '';
    }

    canClaimJobs() { return true; }
    canPostJobs() { return false; }
    canReviewClaims() { return false; }
}

class OwnerUser {
    constructor(data) {
        this.name = data.name;
        this.email = data.email;
        this.phone = data.phone;
        this.role = 'owner';
        this.businessName = data.businessName;
        this.businessType = data.businessType || '';
        this.location = data.location || '';
        this.description = data.description || '';
    }

    canClaimJobs() { return false; }
    canPostJobs() { return true; }
    canReviewClaims() { return true; }
}

class UserFactory {
    static createUser(type, data) {
        switch (type) {
            case 'worker':
                return new WorkerUser(data);
            case 'owner':
                return new OwnerUser(data);
            default:
                throw new Error('Unknown user type');
        }
    }
}

module.exports = { UserFactory, WorkerUser, OwnerUser };