import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import client from '../config/db.js';

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

export const signup = async (req, res) => {
    const { username, email, password } = req.body;

    try {
        // Check if user exists
        const findResponse = await client.postFind({
            db: 'users',
            selector: { email: { '$eq': email } },
        });

        if (findResponse.result.docs.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user document
        const userDoc = {
            username,
            email,
            hashedPassword, // <-- store hashed password with clear name
            stats: { gamesPlayed: 0, gamesWon: 0, lastPlayed: null },
            createdAt: new Date().toISOString(),
        };

        const createResponse = await client.postDocument({
            db: 'users',
            document: userDoc,
        });

        if (createResponse.result.ok) {
            res.status(201).json({
                _id: createResponse.result.id,
                username: userDoc.username,
                email: userDoc.email,
                token: generateToken(createResponse.result.id),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

export const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const findResponse = await client.postFind({
            db: 'users',
            selector: { email: { '$eq': email } },
        });

        const user = findResponse.result.docs[0];

        if (!user || !user.hashedPassword) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const isMatch = await bcrypt.compare(password, user.hashedPassword);

        if (isMatch) {
            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

export const getMe = async (req, res) => {
    res.status(200).json({ user: req.user });
};
