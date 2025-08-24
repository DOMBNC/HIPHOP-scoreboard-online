const { dbQuery, dbRun } = require('../config/database');

const addContestant = (name, image_path) => {
    return dbRun('INSERT OR IGNORE INTO contestants (name, image_path) VALUES (?, ?)', [name, image_path]);
}

const updateContestant = (id, name, image_path) => {
    return dbRun('UPDATE contestants SET name = ?, image_path = ? WHERE id = ?', [name, image_path, id]);
};

const deleteContestant = (id) => {
    return dbRun('DELETE FROM contestants WHERE id = ?', [id]);
};

const getAllContestants = () => {
    return dbQuery('SELECT * FROM contestants ORDER BY name');
};

module.exports = {
    addContestant,
    updateContestant,
    deleteContestant,
    getAllContestants
};