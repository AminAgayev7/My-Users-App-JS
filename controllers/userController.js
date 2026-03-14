const User = require("../models/user");

const getAllUsers = async (req, res) => {
    try {
        const users = await User.all();
        users.map(u => u.toJSON());
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const createUser = async (req, res) => {
    try {
        const newUser = await User.create(req.body);
        res.json(newUser.toJSON());
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const signIn = async (req, res) => {
    try {
        const user = await User.filterPassword(req.body.email, req.body.password);
        if (!user) {
            return res.sendStatus(401);
        }
        req.session.userId = user.id;
        res.json(user.toJSON());
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updatePassword = async (req, res) => {
    if (!req.session.userId) {
        return res.sendStatus(401);
    }
    try {
        const updatedUser = await User.update(req.session.userId, "password", req.body.password);
        if (!updatedUser) {
            return res.sendStatus(404);
        }
        res.json(updatedUser.toJSON());
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const signOut = (req, res) => {
    if (!req.session.userId) {
        return res.sendStatus(401);
    }
    req.session.destroy(() => res.sendStatus(204));
};

const deleteUser = async (req, res) => {
    if (!req.session.userId) {
        return res.sendStatus(401);
    }
    try {
        await User.destroy(req.session.userId);
        req.session.destroy(() => res.sendStatus(204));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


module.exports = {
    getAllUsers,
    createUser,
    signIn,
    updatePassword,
    signOut,
    deleteUser
};
