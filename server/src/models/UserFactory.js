// Factory pattern: creates the right kind of user (worker or owner)
// without the rest of the app needing to know how each one is built.
class UserFactory {
    static createUser(type, data) {
    }
}

module.exports = { UserFactory };