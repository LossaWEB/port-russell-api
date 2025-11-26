// swagger.js
const swaggerDocument = {
    openapi: '3.0.0',
    info: {
      title: 'Port de Plaisance Russell - API',
      version: '1.0.0',
      description:
        'API REST de gestion des catways, des réservations et des utilisateurs pour le Port de Plaisance Russell.',
    },
    servers: [
      {
        url: 'http://localhost:3000/api',
        description: 'Serveur local (API sous /api)',
      },
    ],
    components: {
      schemas: {
        Catway: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            catwayNumber: { type: 'integer', example: 3 },
            catwayType: { type: 'string', example: 'long' },
            catwayState: { type: 'string', example: 'Disponible' },
          },
        },
        Reservation: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            catwayNumber: { type: 'integer', example: 3 },
            clientName: { type: 'string', example: 'Jean Dupont' },
            boatName: { type: 'string', example: 'La Mouette' },
            startDate: { type: 'string', format: 'date', example: '2025-06-12' },
            endDate: { type: 'string', format: 'date', example: '2025-06-18' },
          },
        },
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            username: { type: 'string', example: 'Capitaine Russell' },
            email: { type: 'string', example: 'demo@plaisance-russell.local' },
          },
        },
        LoginRequest: {
          type: 'object',
          properties: {
            email: { type: 'string', example: 'demo@plaisance-russell.local' },
            password: { type: 'string', example: 'motdepasse' },
          },
        },
      },
    },
    paths: {
      '/login': {
        post: {
          tags: ['Authentification'],
          summary: 'Connexion (version API)',
          description:
            "Permet de se connecter et de récupérer les informations de l'utilisateur.",
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/LoginRequest' },
              },
            },
          },
          responses: {
            200: {
              description: 'Connexion réussie',
            },
            401: {
              description: 'Identifiants invalides',
            },
          },
        },
      },
  
      '/catways': {
        get: {
          tags: ['Catways'],
          summary: 'Lister tous les catways',
          responses: {
            200: {
              description: 'Liste des catways',
              content: {
                'application/json': {
                  schema: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/Catway' },
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ['Catways'],
          summary: 'Créer un catway',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Catway' },
              },
            },
          },
          responses: {
            201: { description: 'Catway créé' },
          },
        },
      },
  
      '/catways/{id}': {
        get: {
          tags: ['Catways'],
          summary: 'Récupérer un catway par son numéro',
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'integer' },
            },
          ],
          responses: {
            200: {
              description: 'Catway trouvé',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Catway' },
                },
              },
            },
            404: { description: 'Catway non trouvé' },
          },
        },
        put: {
          tags: ['Catways'],
          summary: 'Mettre à jour un catway',
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'integer' },
            },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Catway' },
              },
            },
          },
          responses: {
            200: { description: 'Catway mis à jour' },
          },
        },
        delete: {
          tags: ['Catways'],
          summary: 'Supprimer un catway',
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'integer' },
            },
          ],
          responses: {
            204: { description: 'Catway supprimé' },
          },
        },
      },
  
      '/catways/{id}/reservations': {
        get: {
          tags: ['Réservations'],
          summary: 'Lister les réservations pour un catway',
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'integer' },
            },
          ],
          responses: {
            200: {
              description: 'Liste des réservations pour ce catway',
              content: {
                'application/json': {
                  schema: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/Reservation' },
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ['Réservations'],
          summary: 'Créer une réservation pour un catway',
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'integer' },
            },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Reservation' },
              },
            },
          },
          responses: {
            201: { description: 'Réservation créée' },
          },
        },
      },
  
      '/catways/{id}/reservations/{reservationId}': {
        get: {
          tags: ['Réservations'],
          summary: 'Récupérer une réservation précise',
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
            { name: 'reservationId', in: 'path', required: true, schema: { type: 'string' } },
          ],
          responses: {
            200: {
              description: 'Réservation trouvée',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Reservation' },
                },
              },
            },
            404: { description: 'Réservation non trouvée' },
          },
        },
        put: {
          tags: ['Réservations'],
          summary: 'Mettre à jour une réservation',
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
            { name: 'reservationId', in: 'path', required: true, schema: { type: 'string' } },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Reservation' },
              },
            },
          },
          responses: {
            200: { description: 'Réservation mise à jour' },
          },
        },
        delete: {
          tags: ['Réservations'],
          summary: 'Supprimer une réservation',
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
            { name: 'reservationId', in: 'path', required: true, schema: { type: 'string' } },
          ],
          responses: {
            204: { description: 'Réservation supprimée' },
          },
        },
      },
  
      '/users': {
        get: {
          tags: ['Utilisateurs'],
          summary: 'Lister les utilisateurs',
          responses: {
            200: {
              description: 'Liste des utilisateurs',
              content: {
                'application/json': {
                  schema: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/User' },
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ['Utilisateurs'],
          summary: 'Créer un utilisateur',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/User' },
              },
            },
          },
          responses: {
            201: { description: 'Utilisateur créé' },
          },
        },
      },
  
      '/users/email': {
        get: {
          tags: ['Utilisateurs'],
          summary: 'Récupérer un utilisateur par e-mail',
          parameters: [
            {
              name: 'email',
              in: 'query',
              required: true,
              schema: { type: 'string' },
            },
          ],
          responses: {
            200: {
              description: 'Utilisateur trouvé',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/User' },
                },
              },
            },
            404: { description: 'Utilisateur non trouvé' },
          },
        },
        put: {
          tags: ['Utilisateurs'],
          summary: 'Mettre à jour un utilisateur via son e-mail',
          parameters: [
            {
              name: 'email',
              in: 'query',
              required: true,
              schema: { type: 'string' },
            },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/User' },
              },
            },
          },
          responses: {
            200: { description: 'Utilisateur mis à jour' },
          },
        },
        delete: {
          tags: ['Utilisateurs'],
          summary: 'Supprimer un utilisateur via son e-mail',
          parameters: [
            {
              name: 'email',
              in: 'query',
              required: true,
              schema: { type: 'string' },
            },
          ],
          responses: {
            204: { description: 'Utilisateur supprimé' },
          },
        },
      },
    },
  };
  
  module.exports = swaggerDocument;
  