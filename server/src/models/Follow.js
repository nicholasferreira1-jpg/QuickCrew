const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Follow = sequelize.define('Follow', {
    workerId: { type: DataTypes.INTEGER, allowNull: false },
    businessId: { type: DataTypes.INTEGER, allowNull: false },
}, {
    // The database itself refuses a second follow of the same business, even if two requests arrive at once
    indexes: [{ unique: true, fields: ['workerId', 'businessId'] }],
});

module.exports = Follow;