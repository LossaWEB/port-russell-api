// middlewares/auth.middleware.js

/**
 * Middleware pour vérifier qu'un utilisateur est connecté.
 * Si pas connecté → erreur 401 (non autorisé)
 */
function requireAuth(req, res, next) {
    if (!req.session || !req.session.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    next();
  }
  
  module.exports = { requireAuth };
  