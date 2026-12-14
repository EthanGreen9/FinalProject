module.exports = (db, DataTypes) => {
    const ReadingList = db.define('ReadingList', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        bookId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        status: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                isIn: [['want to read', 'currently reading', 'completed']]
            }
        }
    });

    return ReadingList;
};