// Shared fields for every user. Permissions default to false,
// so each user type only turns on what it's allowed to do.
class BaseUser {
    constructor(data, role) {
        this.id = data.id;
        this.name = data.name;
        this.email = data.email;
        this.phone = data.phone;
        this.role = role;
    }

    canClaimJobs() { return false; }
    canPostJobs() { return false; }
    canReviewClaims() { return false; }
    canFollowBusinesses() { return false; }
}

class WorkerUser extends BaseUser {
    constructor(data) {
        super(data, 'worker');
        this.experience = data.experience || '';
        this.skills = data.skills || '';
        this.availability = data.availability || '';
    }

    canClaimJobs() { return true; }
    canFollowBusinesses() { return true; }
}

class OwnerUser extends BaseUser {
    constructor(data) {
        super(data, 'owner');
        this.businessName = data.businessName;
        this.businessType = data.businessType || '';
        this.location = data.location || '';
        this.description = data.description || '';
    }

    canPostJobs() { return true; }
    canReviewClaims() { return true; }
}

// Factory pattern: creates the right kind of user (worker or owner)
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