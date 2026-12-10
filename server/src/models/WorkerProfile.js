const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const WorkerProfile = sequelize.define('WorkerProfile', {
    userId: { type: DataTypes.INTEGER, allowNull: false },
    experience: { type: DataTypes.TEXT },
    skills: { type: DataTypes.STRING },
    availability: { type: DataTypes.STRING },
});

module.exports = WorkerProfile;