const User = require('../models/user');

// Registration only creates customers, so the first administrator comes from
// the .env file. This runs when the server starts and does nothing once the
// database has an administrator.
const ensureAdmin = async () => {
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
    try {
        if (await User.exists({ role: 'admin' })) {
            return;
        }
        if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
            console.log('No administrator exists. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env');
            return;
        }
        const email = ADMIN_EMAIL.trim().toLowerCase();
        const admin = await User.findOne({ email }).exec() || new User({ email });
        admin.name = ADMIN_NAME || 'Travlr Admin';
        admin.role = 'admin';
        admin.setPassword(ADMIN_PASSWORD);
        await admin.save();
        console.log(`Administrator ${email} is ready`);
    } catch (err) {
        console.log('Could not create the administrator: ', err.message);
    }
};

module.exports = ensureAdmin;
