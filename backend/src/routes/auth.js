const express_1 = require("express");
const bcryptjs_1 = require("bcryptjs");
const jsonwebtoken_1 = require("jsonwebtoken");
const database_1 = require("../config/database");
const api_response_1 = require("../utils/api-response");
const auth_1 = require("../middleware/auth");
const router = express_1.Router();
const publicUserFields = ['id', 'name', 'email', 'profile_image', 'created_at'];

function buildPublicUser(user) {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        profile_image: user.profile_image || null,
        created_at: user.created_at,
    };
}

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return api_response_1.error(res, 'Email and password are required');
        }
        const user = await database_1.db('users').where('email', email).first();
        if (!user) {
            return api_response_1.error(res, 'Invalid credentials', 401);
        }
        const isValid = await bcryptjs_1.compare(password, user.password);
        if (!isValid) {
            return api_response_1.error(res, 'Invalid credentials', 401);
        }
        const token = jsonwebtoken_1.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
        return api_response_1.success(res, {
            data: {
                token,
                user: buildPublicUser(user),
            },
        });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.get('/me', auth_1.authMiddleware, async (req, res) => {
    try {
        const user = await database_1.db('users').where('id', req.userId).select(publicUserFields).first();
        if (!user)
            return api_response_1.error(res, 'User not found', 404);
        return api_response_1.success(res, { data: buildPublicUser(user) });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.put('/profile', auth_1.authMiddleware, async (req, res) => {
    try {
        const { name, email, profile_image } = req.body;
        const normalizedName = typeof name === 'string' ? name.trim() : '';
        const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
        const normalizedProfileImage = typeof profile_image === 'string' ? profile_image.trim() : '';

        if (!normalizedName || !normalizedEmail) {
            return api_response_1.error(res, 'Name and email are required');
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return api_response_1.error(res, 'Please enter a valid email address');
        }

        const existingUser = await database_1.db('users')
            .where('email', normalizedEmail)
            .whereNot('id', req.userId)
            .first();

        if (existingUser) {
            return api_response_1.error(res, 'That email is already used by another admin');
        }

        await database_1.db('users')
            .where('id', req.userId)
            .update({
            name: normalizedName,
            email: normalizedEmail,
            profile_image: normalizedProfileImage || null,
            updated_at: database_1.db.fn.now(),
        });

        const updatedUser = await database_1.db('users').where('id', req.userId).select(publicUserFields).first();
        return api_response_1.success(res, { data: buildPublicUser(updatedUser), message: 'Profile updated successfully' });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.put('/change-password', auth_1.authMiddleware, async (req, res) => {
    try {
        const { current_password, new_password } = req.body;
        if (!current_password || !new_password) {
            return api_response_1.error(res, 'Current and new password are required');
        }
        const user = await database_1.db('users').where('id', req.userId).first();
        if (!user)
            return api_response_1.error(res, 'User not found', 404);
        const isValid = await bcryptjs_1.compare(current_password, user.password);
        if (!isValid)
            return api_response_1.error(res, 'Current password is incorrect', 401);
        const hashed = await bcryptjs_1.hash(new_password, 12);
        await database_1.db('users').where('id', req.userId).update({ password: hashed, updated_at: database_1.db.fn.now() });
        return api_response_1.success(res, { message: 'Password updated successfully' });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
module.exports = router;
