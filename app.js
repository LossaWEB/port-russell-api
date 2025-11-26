// app.js
const express = require('express');
const path = require('path');
const morgan = require('morgan');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const bcrypt = require('bcryptjs');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger');
require('dotenv').config();

const connectDB = require('./config/db');
const User = require('./models/User');
const Reservation = require('./models/Reservation');
const Catway = require('./models/Catway');

// Import des routes API
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const catwayRoutes = require('./routes/catway.routes');
const reservationRoutes = require('./routes/reservation.routes');

const app = express();

// Connexion à MongoDB
connectDB();

// Middlewares globaux
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sessions (auth)
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev-secret',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/port_russell',
    }),
    cookie: { maxAge: 1000 * 60 * 60 }, // 1h
  })
);

// Fichiers statiques
app.use(express.static(path.join(__dirname, 'public')));

// Views EJS
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Swagger UI - documentation de l'API
app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument)
);

/**
 * ROUTES PAGES (front simple)
 */

// Page d'accueil : présentation + formulaire de login
app.get('/', (req, res) => {
  const error = req.query.error || null;
  res.render('index', {
    user: req.session.user || null,
    error,
  });
});

// Traitement du formulaire de connexion HTML
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.redirect('/?error=Veuillez saisir un email et un mot de passe');
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.redirect('/?error=Identifiants invalides');
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.redirect('/?error=Identifiants invalides');
    }

    // Stocke l'utilisateur en session
    req.session.user = {
      id: user._id,
      username: user.username,
      email: user.email,
    };

    res.redirect('/dashboard');
  } catch (error) {
    console.error('Error during login:', error);
    res.redirect('/?error=Une erreur est survenue, réessayez plus tard');
  }
});

// Page tableau de bord
app.get('/dashboard', async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/');
  }

  const today = new Date();
  const formattedDate = today.toLocaleDateString('fr-FR');

  try {
    const reservations = await Reservation.find().sort({ startDate: 1 });

    res.render('dashboard', {
      user: req.session.user,
      date: formattedDate,
      reservations,
    });
  } catch (error) {
    console.error('Error fetching reservations for dashboard:', error);
    res.render('dashboard', {
      user: req.session.user,
      date: formattedDate,
      reservations: [],
    });
  }
});

// Déconnexion côté pages
app.get('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      console.error('Error during logout:', err);
    }
    res.clearCookie('connect.sid');
    res.redirect('/');
  });
});

/**
 * PAGES CRUD CATWAYS
 */

app.get('/catways', async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/');
  }

  try {
    const catways = await Catway.find().sort({ catwayNumber: 1 });
    const error = req.query.error || null;
    const success = req.query.success || null;

    res.render('catways/index', {
      user: req.session.user,
      catways,
      error,
      success,
    });
  } catch (error) {
    console.error('Error fetching catways:', error);
    res.render('catways/index', {
      user: req.session.user,
      catways: [],
      error: 'Erreur lors du chargement des catways',
      success: null,
    });
  }
});

app.post('/catways/create', async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/');
  }

  try {
    const { catwayNumber, catwayType, catwayState } = req.body;

    if (!catwayNumber || !catwayType || !catwayState) {
      return res.redirect('/catways?error=' + encodeURIComponent('Tous les champs sont obligatoires.'));
    }

    const existing = await Catway.findOne({ catwayNumber: Number(catwayNumber) });
    if (existing) {
      return res.redirect('/catways?error=' + encodeURIComponent('Ce numéro de catway existe déjà.'));
    }

    const catway = new Catway({
      catwayNumber: Number(catwayNumber),
      catwayType,
      catwayState,
    });

    await catway.save();
    res.redirect('/catways?success=' + encodeURIComponent('Catway créé avec succès.'));
  } catch (error) {
    console.error('Error creating catway:', error);
    res.redirect('/catways?error=' + encodeURIComponent('Erreur lors de la création du catway.'));
  }
});

app.get('/catways/:id/edit', async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/');
  }

  try {
    const id = Number(req.params.id);
    const catway = await Catway.findOne({ catwayNumber: id });

    if (!catway) {
      return res.redirect('/catways?error=' + encodeURIComponent('Catway introuvable.'));
    }

    res.render('catways/edit', {
      user: req.session.user,
      catway,
    });
  } catch (error) {
    console.error('Error fetching catway for edit:', error);
    res.redirect('/catways?error=' + encodeURIComponent('Erreur lors du chargement du catway.'));
  }
});

app.post('/catways/:id/update', async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/');
  }

  try {
    const id = Number(req.params.id);
    const { catwayType, catwayState } = req.body;

    const catway = await Catway.findOne({ catwayNumber: id });
    if (!catway) {
      return res.redirect('/catways?error=' + encodeURIComponent('Catway introuvable.'));
    }

    if (catwayType) catway.catwayType = catwayType;
    if (catwayState) catway.catwayState = catwayState;

    await catway.save();
    res.redirect('/catways?success=' + encodeURIComponent('Catway mis à jour avec succès.'));
  } catch (error) {
    console.error('Error updating catway:', error);
    res.redirect('/catways?error=' + encodeURIComponent('Erreur lors de la mise à jour du catway.'));
  }
});

app.post('/catways/:id/delete', async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/');
  }

  try {
    const id = Number(req.params.id);
    await Catway.findOneAndDelete({ catwayNumber: id });

    res.redirect('/catways?success=' + encodeURIComponent('Catway supprimé avec succès.'));
  } catch (error) {
    console.error('Error deleting catway:', error);
    res.redirect('/catways?error=' + encodeURIComponent('Erreur lors de la suppression du catway.'));
  }
});

/**
 * PAGES CRUD RESERVATIONS
 */

app.get('/reservations', async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/');
  }

  try {
    const catways = await Catway.find().sort({ catwayNumber: 1 });
    const reservations = await Reservation.find().sort({ startDate: 1 });
    const error = req.query.error || null;
    const success = req.query.success || null;

    res.render('reservations/index', {
      user: req.session.user,
      catways,
      reservations,
      error,
      success,
    });
  } catch (error) {
    console.error('Error fetching reservations:', error);
    res.render('reservations/index', {
      user: req.session.user,
      catways: [],
      reservations: [],
      error: 'Erreur lors du chargement des réservations',
      success: null,
    });
  }
});

app.post('/reservations/create', async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/');
  }

  try {
    const { catwayNumber, clientName, boatName, startDate, endDate } = req.body;

    if (!catwayNumber || !clientName || !boatName || !startDate || !endDate) {
      return res.redirect('/reservations?error=' + encodeURIComponent('Tous les champs sont obligatoires.'));
    }

    const catway = await Catway.findOne({ catwayNumber: Number(catwayNumber) });
    if (!catway) {
      return res.redirect('/reservations?error=' + encodeURIComponent('Catway inexistant.'));
    }

    const resa = new Reservation({
      catwayNumber: Number(catwayNumber),
      clientName,
      boatName,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
    });

    await resa.save();
    res.redirect('/reservations?success=' + encodeURIComponent('Réservation créée avec succès.'));
  } catch (error) {
    console.error('Error creating reservation:', error);
    res.redirect('/reservations?error=' + encodeURIComponent('Erreur lors de la création de la réservation.'));
  }
});

app.get('/reservations/:id/edit', async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/');
  }

  try {
    const id = req.params.id;
    const reservation = await Reservation.findById(id);
    const catways = await Catway.find().sort({ catwayNumber: 1 });

    if (!reservation) {
      return res.redirect('/reservations?error=' + encodeURIComponent('Réservation introuvable.'));
    }

    res.render('reservations/edit', {
      user: req.session.user,
      reservation,
      catways,
    });
  } catch (error) {
    console.error('Error fetching reservation for edit:', error);
    res.redirect('/reservations?error=' + encodeURIComponent('Erreur lors du chargement de la réservation.'));
  }
});

app.post('/reservations/:id/update', async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/');
  }

  try {
    const id = req.params.id;
    const { catwayNumber, clientName, boatName, startDate, endDate } = req.body;

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.redirect('/reservations?error=' + encodeURIComponent('Réservation introuvable.'));
    }

    if (catwayNumber) reservation.catwayNumber = Number(catwayNumber);
    if (clientName) reservation.clientName = clientName;
    if (boatName) reservation.boatName = boatName;
    if (startDate) reservation.startDate = new Date(startDate);
    if (endDate) reservation.endDate = new Date(endDate);

    await reservation.save();
    res.redirect('/reservations?success=' + encodeURIComponent('Réservation mise à jour avec succès.'));
  } catch (error) {
    console.error('Error updating reservation:', error);
    res.redirect('/reservations?error=' + encodeURIComponent('Erreur lors de la mise à jour de la réservation.'));
  }
});

app.post('/reservations/:id/delete', async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/');
  }

  try {
    const id = req.params.id;
    await Reservation.findByIdAndDelete(id);

    res.redirect('/reservations?success=' + encodeURIComponent('Réservation supprimée avec succès.'));
  } catch (error) {
    console.error('Error deleting reservation:', error);
    res.redirect('/reservations?error=' + encodeURIComponent('Erreur lors de la suppression de la réservation.'));
  }
});

/**
 * PAGES CRUD USERS
 */

app.get('/users', async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/');
  }

  try {
    const users = await User.find().sort({ email: 1 });
    const error = req.query.error || null;
    const success = req.query.success || null;

    res.render('users/index', {
      user: req.session.user,
      users,
      error,
      success,
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.render('users/index', {
      user: req.session.user,
      users: [],
      error: 'Erreur lors du chargement des utilisateurs',
      success: null,
    });
  }
});

app.post('/users/create', async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/');
  }

  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.redirect('/users?error=' + encodeURIComponent('Tous les champs sont obligatoires.'));
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.redirect('/users?error=' + encodeURIComponent('Un utilisateur avec cet e-mail existe déjà.'));
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = new User({
      username,
      email: email.toLowerCase(),
      passwordHash,
    });

    await newUser.save();
    res.redirect('/users?success=' + encodeURIComponent('Utilisateur créé avec succès.'));
  } catch (error) {
    console.error('Error creating user:', error);
    res.redirect('/users?error=' + encodeURIComponent('Erreur lors de la création de l\'utilisateur.'));
  }
});

app.get('/users/:id/edit', async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/');
  }

  try {
    const id = req.params.id;
    const editUser = await User.findById(id);

    if (!editUser) {
      return res.redirect('/users?error=' + encodeURIComponent('Utilisateur introuvable.'));
    }

    res.render('users/edit', {
      user: req.session.user,
      editUser,
    });
  } catch (error) {
    console.error('Error fetching user for edit:', error);
    res.redirect('/users?error=' + encodeURIComponent('Erreur lors du chargement de l\'utilisateur.'));
  }
});

app.post('/users/:id/update', async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/');
  }

  try {
    const id = req.params.id;
    const { username, email, password } = req.body;

    const editUser = await User.findById(id);
    if (!editUser) {
      return res.redirect('/users?error=' + encodeURIComponent('Utilisateur introuvable.'));
    }

    if (username) editUser.username = username;
    if (email) editUser.email = email.toLowerCase();
    if (password) {
      editUser.passwordHash = await bcrypt.hash(password, 10);
    }

    await editUser.save();
    res.redirect('/users?success=' + encodeURIComponent('Utilisateur mis à jour avec succès.'));
  } catch (error) {
    console.error('Error updating user:', error);
    res.redirect('/users?error=' + encodeURIComponent('Erreur lors de la mise à jour de l\'utilisateur.'));
  }
});

app.post('/users/:id/delete', async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/');
  }

  try {
    const id = req.params.id;
    await User.findByIdAndDelete(id);

    res.redirect('/users?success=' + encodeURIComponent('Utilisateur supprimé avec succès.'));
  } catch (error) {
    console.error('Error deleting user:', error);
    res.redirect('/users?error=' + encodeURIComponent('Erreur lors de la suppression de l\'utilisateur.'));
  }
});

/**
 * ROUTES API (backend pur)
 */
app.use('/api', authRoutes);
app.use('/api', userRoutes);
app.use('/api', catwayRoutes);
app.use('/api', reservationRoutes);

// 404 API / pages
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Lancer le serveur
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
