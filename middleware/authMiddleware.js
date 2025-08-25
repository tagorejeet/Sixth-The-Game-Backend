import jwt from 'jsonwebtoken';
import client from '../config/db.js';

export const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Get user from Cloudant using the ID from the token
            const { result: user } = await client.getDocument({
                db: 'users',
                docId: decoded.id,
            });

            if (!user) {
                return res.status(401).json({ message: 'Not authorized, user not found' });
            }
            
            // Don't send the password back
            delete user.password;
            req.user = user;

            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};
