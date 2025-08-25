import client from '../config/db.js';

const hasPlayedToday = (lastPlayedDate) => {
    if (!lastPlayedDate) return false;
    const now = new Date();
    const offset = 5.5 * 60 * 60 * 1000;
    const istNow = new Date(now.getTime() + offset);
    const istLastPlayed = new Date(new Date(lastPlayedDate).getTime() + offset);
    return istNow.toISOString().split('T')[0] === istLastPlayed.toISOString().split('T')[0];
};

export const getStats = async (req, res) => {
    res.json({
        gamesPlayed: req.user.stats.gamesPlayed,
        gamesWon: req.user.stats.gamesWon,
    });
};

const updateStats = async (req, res, isWin) => {
    try {
        const user = req.user;

        if (hasPlayedToday(user.stats.lastPlayed)) {
            return res.status(400).json({ message: 'Stats already updated for today.' });
        }

        user.stats.gamesPlayed += 1;
        if (isWin) {
            user.stats.gamesWon += 1;
        }
        user.stats.lastPlayed = new Date().toISOString();

        await client.putDocument({
            db: 'users',
            docId: user._id,
            document: user,
        });

        res.json({ message: 'Stats updated successfully.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

export const recordWin = (req, res) => updateStats(req, res, true);
export const recordLoss = (req, res) => updateStats(req, res, false);