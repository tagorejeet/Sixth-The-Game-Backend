import mongoose from 'mongoose';

const wordSchema = new mongoose.Schema({
    word: {
        type: String,
        required: true,
        unique: true,
        length: 6,
    },
    isWordOfTheDay: {
        type: Boolean,
        default: false,
    },
});

const Word = mongoose.model('Word', wordSchema);
export default Word;