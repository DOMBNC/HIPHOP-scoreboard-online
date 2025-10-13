const { db, dbQuery, dbRun } = require('../config/database');

const getScoresData = async () => {
    const judgeRows = await dbQuery('SELECT DISTINCT judge_name FROM scores ORDER BY judge_name');
    const judges = judgeRows.map(row => row.judge_name);

    const roundsData = await Promise.all(
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(async (round) => {
            const scoreRows = await dbQuery('SELECT judge_name, color FROM scores WHERE round = ?', [round]);
            const roundScores = {};
            judges.forEach(judge => roundScores[judge] = ''); // Default empty
            scoreRows.forEach(row => roundScores[row.judge_name] = row.color);
            return roundScores;
        })
    );
    return { judges, rounds: roundsData };
};

const getSubmittedRounds = (judgeName) => {
    return dbQuery('SELECT round FROM scores WHERE judge_name = ? AND color != ""', [judgeName]);
};

const findScore = (judgeName, round) => {
    return new Promise((resolve, reject) => {
        db.get('SELECT * FROM scores WHERE judge_name = ? AND round = ?', [judgeName, round], (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
};

const updateScore = (color, judgeName, round) => {
    return dbRun('UPDATE scores SET color = ? WHERE judge_name = ? AND round = ?', [color, judgeName, round]);
};

const insertScore = (judgeName, color, round) => {
    return dbRun('INSERT INTO scores (judge_name, color, round) VALUES (?, ?, ?)', [judgeName, color, round]);
};

const resetAllScores = () => {
    return dbRun('DELETE FROM scores');
};

const resetRoundColors = (round) => {
    return dbRun('UPDATE scores SET color = "" WHERE round = ?', [round]);
};

const resetAllColors = () => {
    return dbRun('UPDATE scores SET color = ""');
}

module.exports = {
    getScoresData,
    getSubmittedRounds,
    findScore,
    updateScore,
    insertScore,
    resetAllScores,
    resetRoundColors,
    resetAllColors
};