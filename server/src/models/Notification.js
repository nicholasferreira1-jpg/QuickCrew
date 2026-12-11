const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Notification = sequelize.define('Notification', {
    userId: { type: DataTypes.INTEGER, allowNull: false },
    type: { type: DataTypes.STRING, allowNull: false },
    message: { type: DataTypes.TEXT, allowNull: false },
    jobId: { type: DataTypes.INTEGER },
    isRead: { type: DataTypes.BOOLEAN, defaultValue: false },
});

module.exports = Notification;