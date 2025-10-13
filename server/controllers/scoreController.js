const path = require('path');
const scoreModel = require('../models/scoreModel');
const contestantModel = require('../models/contestantModel');

const getScoresForDisplay = async (req, res) => {
    try {
        const data = await scoreModel.getScoresData();
        res.json(data);
    } catch (err) {
        console.error('Error fetching scores:', err);
        res.status(500).json({ message: 'Failed to retrieve scores.' });
    }
};

const getSubmittedRounds = async (req, res) => {
    const { judgeName } = req.query;
    if (!judgeName) {
        return res.status(400).json({ message: 'Missing judgeName parameter' });
    }
    try {
        const rows = await scoreModel.getSubmittedRounds(judgeName);
        const rounds = rows.map(row => row.round);
        res.json(rounds);
    } catch (err) {
        res.status(500).json({ message: `Error retrieving rounds: ${err.message}` });
    }
};

const submitScore = async (req, res) => {
    const { judgeName, color, round } = req.body;
    const validColors = ['red', 'blue', 'white'];

    if (!color || !validColors.includes(color.toLowerCase())) {
        return res.status(400).json({ message: 'Please select a valid result' });
    }

    try {
        const existingScore = await scoreModel.findScore(judgeName, round);
        if (existingScore) {
            if (existingScore.color && validColors.includes(existingScore.color.toLowerCase())) {
                return res.status(400).json({ message: 'You have already submitted.' });
            }
            await scoreModel.updateScore(color.toLowerCase(), judgeName, round);
            return res.status(200).json({ message: 'Score updated successfully.' });
        } else {
            await scoreModel.insertScore(judgeName, color.toLowerCase(), parseInt(round));
            return res.status(200).json({ message: 'Score submitted successfully.' });
        }
    } catch (err) {
        return res.status(500).json({ message: `Database error: ${err.message}` });
    }
};

const resetScores = async (req, res) => {
    try {
        await scoreModel.resetAllScores();
        res.status(200).json({ message: 'Scores reset successfully.' });
    } catch (err) {
        res.status(500).json({ message: 'Failed to reset scores.' });
    }
};

const resetColors = async (req, res) => {
    const { round } = req.body;
    try {
        if (round !== undefined && round !== null) {
            await scoreModel.resetRoundColors(parseInt(round));
            res.status(200).json({ message: `Colors reset successfully for round ${round}.` });
        } else {
            await scoreModel.resetAllColors();
            res.status(200).json({ message: 'Colors reset successfully for all rounds.' });
        }
    } catch (err) {
        res.status(500).json({ message: `Failed to reset colors: ${err.message}` });
    }
};

const getAllContestants = async (req, res) => {
    try {
        const contestants = await contestantModel.getAllContestants();
        res.json(contestants);
    } catch (error) {
        console.error('Error fetching contestants:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

const addContestant = async (req, res) => {
    const { name } = req.body;
    const imageFile = req.file;
    if (!name) {
        return res.status(400).json({ message: 'Name is required' });
    }
    const imagePath = `/uploads/${imageFile.filename}`;
    console.log('Adding contestant:', { name, imagePath });

    try {
        await contestantModel.addContestant(name, imagePath);
        res.status(201).json({ message: 'Contestant added successfully' });
    } catch (error) {
        console.error('Error adding contestant:', error);
        res.status(500).json({ message: 'Failed to add contestant' });
    }
};

const updateContestant = async (req, res) => {
    const { id, name } = req.body;
    if (!id || !name) {
        return res.status(400).json({ message: 'ID and name are required' });
    }
    try {
        await contestantModel.updateContestant(id, name);
        res.status(200).json({ message: 'Contestant updated successfully' });
    } catch (error) {
        console.error('Error updating contestant:', error);
        res.status(500).json({ message: 'Failed to update contestant' });
    }
};

const deleteContestant = async (req, res) => {
    const name = req.params.name;

    if (!name) {
        return res.status(400).json({ message: 'Name is required' });
    }
    try {
        await contestantModel.deleteContestant(name);
        res.status(200).json({ message: 'Contestant deleted successfully' });
    } catch (error) {
        console.error('Error deleting contestant:', error);
        res.status(500).json({ message: 'Failed to delete contestant' });
    }
};

module.exports = {
    getScoresForDisplay,
    getSubmittedRounds,
    submitScore,
    resetScores,
    resetColors,
    getAllContestants,
    addContestant,
    updateContestant,
    deleteContestant
};