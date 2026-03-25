const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── IN-MEMORY DATA ────────────────────────────────────────────────────────────

let users = [
  { id: 1, email: 'alice@edu.fr', password: 'test123', name: 'Alice Martin', promo: 'Bachelor 2' },
  { id: 2, email: 'bob@edu.fr',   password: 'test123', name: 'Bob Dupont',   promo: 'Bachelor 1' },
];

let announcements = [
  { id: 1, title: 'Changement de salle – Cours de Maths', content: 'Le cours de Mathématiques du jeudi est désormais en salle B204 au lieu de A101.', date: '2026-03-24', type: 'salle', author: 'Administration' },
  { id: 2, title: 'Examens de mi-semestre', content: 'Les examens de mi-semestre auront lieu du 14 au 18 avril. Consultez votre emploi du temps.', date: '2026-03-20', type: 'exam', author: 'Scolarité' },
  { id: 3, title: 'Nouveau document disponible', content: 'Le syllabus du module "Gestion de projet" est maintenant disponible dans les ressources.', date: '2026-03-18', type: 'info', author: 'Équipe pédagogique' },
];

let schedule = [
  { id: 1, day: 'Lundi',    time: '08h00 - 10h00', subject: 'Mathématiques',        room: 'A101', teacher: 'M. Bernard' },
  { id: 2, day: 'Lundi',    time: '10h00 - 12h00', subject: 'Développement Web',    room: 'Info3', teacher: 'Mme. Leclerc' },
  { id: 3, day: 'Mardi',    time: '08h00 - 10h00', subject: 'Gestion de Projet',    room: 'B204', teacher: 'M. Moreau' },
  { id: 4, day: 'Mardi',    time: '14h00 - 16h00', subject: 'Anglais Professionnel',room: 'C302', teacher: 'Mme. Smith' },
  { id: 5, day: 'Mercredi', time: '10h00 - 12h00', subject: 'Base de Données',      room: 'Info2', teacher: 'M. Petit' },
  { id: 6, day: 'Jeudi',    time: '08h00 - 10h00', subject: 'Mathématiques',        room: 'B204', teacher: 'M. Bernard' },
  { id: 7, day: 'Jeudi',    time: '14h00 - 18h00', subject: 'Projet Intégrateur',   room: 'Lab1', teacher: 'Équipe pédago' },
  { id: 8, day: 'Vendredi', time: '08h00 - 10h00', subject: 'Communication',        room: 'A205', teacher: 'Mme. Blanc' },
];

let resources = [
  { id: 1, title: 'Syllabus Gestion de Projet', category: 'cours', url: '#', size: '1.2 MB', date: '2026-03-18' },
  { id: 2, title: 'TD Mathématiques – Série 3', category: 'td', url: '#', size: '800 KB', date: '2026-03-15' },
  { id: 3, title: 'Guide Projet Intégrateur', category: 'projet', url: '#', size: '2.1 MB', date: '2026-03-10' },
  { id: 4, title: 'Formulaire demande de stage', category: 'admin', url: '#', size: '120 KB', date: '2026-03-05' },
  { id: 5, title: 'Cours Introduction Base de Données', category: 'cours', url: '#', size: '3.4 MB', date: '2026-03-01' },
];

let questions = [
  { id: 1, userId: 2, userName: 'Bob Dupont', title: 'Comment fonctionne les JOIN en SQL ?', content: 'Je ne comprends pas bien la différence entre INNER JOIN et LEFT JOIN, quelqu\'un peut expliquer ?', date: '2026-03-23', replies: [
    { userId: 1, userName: 'Alice Martin', content: 'Le INNER JOIN retourne les lignes qui ont une correspondance dans les deux tables. Le LEFT JOIN retourne toutes les lignes de la table gauche, même sans correspondance.', date: '2026-03-23' }
  ]},
  { id: 2, userId: 1, userName: 'Alice Martin', title: 'Ressources pour réviser le Dev Web ?', content: 'Avez-vous des liens ou docs supplémentaires pour réviser le cours de développement web avant les examens ?', date: '2026-03-22', replies: [] },
];

let events = [
  { id: 1, title: 'Forum des métiers du numérique', date: '2026-04-03', time: '10h00 - 17h00', location: 'Hall principal', description: 'Rencontrez des professionnels et découvrez les métiers du secteur numérique.', category: 'carrière' },
  { id: 2, title: 'Hackathon 24h – IA & Société', date: '2026-04-10', time: '09h00', location: 'Salle de conférence', description: 'Participez en équipe à 24h de développement autour de l\'intelligence artificielle.', category: 'concours' },
  { id: 3, title: 'Soirée d\'intégration Bachelor', date: '2026-04-17', time: '19h00', location: 'Foyer étudiant', description: 'Venez rencontrer les autres étudiants autour d\'activités conviviales.', category: 'social' },
];

// ─── AUTH ───────────────────────────────────────────────────────────────────────

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
  const { password: _, ...safeUser } = user;
  res.json({ user: safeUser, token: `token_${user.id}_${Date.now()}` });
});

app.post('/api/register', (req, res) => {
  const { email, password, name, promo } = req.body;
  if (users.find(u => u.email === email)) return res.status(409).json({ error: 'Email déjà utilisé' });
  const newUser = { id: users.length + 1, email, password, name, promo };
  users.push(newUser);
  const { password: _, ...safeUser } = newUser;
  res.json({ user: safeUser, token: `token_${newUser.id}_${Date.now()}` });
});

// ─── API ROUTES ──────────────────────────────────────────────────────────────────

app.get('/api/announcements', (_, res) => res.json(announcements));
app.post('/api/announcements', (req, res) => {
  const a = { id: announcements.length + 1, ...req.body, date: new Date().toISOString().split('T')[0] };
  announcements.unshift(a);
  res.json(a);
});

app.get('/api/schedule', (_, res) => res.json(schedule));

app.get('/api/resources', (_, res) => res.json(resources));

app.get('/api/questions', (_, res) => res.json(questions));
app.post('/api/questions', (req, res) => {
  const q = { id: questions.length + 1, ...req.body, date: new Date().toISOString().split('T')[0], replies: [] };
  questions.unshift(q);
  res.json(q);
});
app.post('/api/questions/:id/reply', (req, res) => {
  const q = questions.find(q => q.id === parseInt(req.params.id));
  if (!q) return res.status(404).json({ error: 'Question non trouvée' });
  const reply = { ...req.body, date: new Date().toISOString().split('T')[0] };
  q.replies.push(reply);
  res.json(q);
});

app.get('/api/events', (_, res) => res.json(events));

// SPA fallback
app.get('*', (_, res) => res.sendFile(path.join(__dirname, 'public/index.html')));

const PORT = 3000;
app.listen(PORT, () => console.log(`Student Connect running on http://localhost:${PORT}`));
