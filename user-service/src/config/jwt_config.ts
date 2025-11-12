

// ---------- JWT CONFIGURATION FILE FOR AUTHENTICATION ----------
export const jwtConfig = () => ({
secret: process.env.JWT_SECRET || 'local_secret_key',
signOptions: { expiresIn: '24h' },
});