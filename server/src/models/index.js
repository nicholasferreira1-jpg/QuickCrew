const Job = require('./Job');
const Claim = require('./Claim');
const User = require('./User');
const Business = require('./Business');
const WorkerProfile = require('./WorkerProfile');

Job.hasMany(Claim, { foreignKey: 'jobId', as: 'claims' });
Claim.belongsTo(Job, { foreignKey: 'jobId' });

User.hasOne(Business, { foreignKey: 'ownerId', as: 'business' });
Business.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

User.hasOne(WorkerProfile, { foreignKey: 'userId', as: 'workerProfile' });
WorkerProfile.belongsTo(User, { foreignKey: 'userId' });

Business.hasMany(Job, { foreignKey: 'businessId', as: 'jobs' });
Job.belongsTo(Business, { foreignKey: 'businessId', as: 'business' });

User.hasMany(Claim, { foreignKey: 'workerId', as: 'claims' });
Claim.belongsTo(User, { foreignKey: 'workerId', as: 'worker' });

module.exports = { Job, Claim, User, Business, WorkerProfile };