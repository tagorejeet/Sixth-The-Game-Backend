import client from '../config/db.js';
import axios from 'axios'; // Import axios

export const getDailyWord = async (req, res) => {
    try {
        const findResponse = await client.postFind({
            db: 'words',
            selector: { isWordOfTheDay: { '$eq': true } },
            limit: 1
        });

        const dailyWord = findResponse.result.docs[0];

        if (!dailyWord) {
            return res.status(404).json({ message: "Word of the day not set." });
        }
        res.json({ word: dailyWord.word });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// --- UPDATED VALIDATION LOGIC ---
export const validateWord = async (req, res) => {
    const { word } = req.body;
    if (!word || word.length !== 6) {
        return res.status(400).json({ message: "Invalid word provided." });
    }

    try {
        // Call the free dictionary API to check if the word is real
        await axios.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
        
        // If the request is successful (it doesn't throw an error), the word is valid.
        res.json({ isValid: true });

    } catch (error) {
        // The API returns a 404 error for words that don't exist.
        if (error.response && error.response.status === 404) {
            res.json({ isValid: false });
        } else {
            // Handle other potential errors (like the API being down)
            console.error("Dictionary API error:", error.message);
            res.status(500).json({ message: 'Error validating word with external service.' });
        }
    }
};
// --- END OF UPDATED LOGIC ---

export const updateDailyWord = async () => {
    try {
        const allWordsResponse = await client.postAllDocs({ db: 'words', includeDocs: true });
        const allWords = allWordsResponse.result.rows.map(row => row.doc);

        if (allWords.length === 0) {
            console.log("No words in the database to choose from.");
            return;
        }

        const currentWordOfTheDay = allWords.find(doc => doc.isWordOfTheDay);
        if (currentWordOfTheDay) {
            currentWordOfTheDay.isWordOfTheDay = false;
            await client.putDocument({
                db: 'words',
                docId: currentWordOfTheDay._id,
                document: currentWordOfTheDay,
            });
        }

        const newWord = allWords[Math.floor(Math.random() * allWords.length)];
        newWord.isWordOfTheDay = true;
        
        await client.putDocument({
            db: 'words',
            docId: newWord._id,
            document: newWord,
        });

        console.log(`New word of the day is: ${newWord.word}`);
    } catch (error) {
        console.error('Error updating daily word:', error);
    }
};
