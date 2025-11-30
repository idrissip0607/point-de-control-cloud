const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://votre_utilisateur:votre_mot_de_passe@cluster0.mongodb.net/votre_base_de_donnees?retryWrites=true&w=majority";

mongoose.connect(MONGODB_URI, {
    dbName: "task"
})
  .then(() => console.log("✅ Connexion à MongoDB réussie !"))
  .catch((err) => console.error("❌ Erreur de connexion à MongoDB :", err));

// --- MODÈLE (Schema) ---
// C'est le plan de notre donnée "Tâche"
const TodoSchema = new mongoose.Schema({
  text: { type: String, required: true }, // Le texte de la tâche
  completed: { type: Boolean, default: false } // Est-elle finie ?
});

const Todo = mongoose.model('Todo', TodoSchema);

// --- ROUTES (API) ---

// 1. GET (Lire) : Récupérer toutes les tâches
app.get('/api/todos', async (req, res) => {
  const todos = await Todo.find();
  res.json(todos);
});

// 2. POST (Créer) : Ajouter une nouvelle tâche
app.post('/api/todos', async (req, res) => {
  const newTodo = new Todo({
    text: req.body.text
  });
  await newTodo.save();
  res.json(newTodo);
});

// 3. PUT (Mettre à jour) : Changer l'état (terminé/pas terminé)
app.put('/api/todos/:id', async (req, res) => {
  const todo = await Todo.findById(req.params.id);
  todo.completed = !todo.completed; // On inverse l'état
  await todo.save();
  res.json(todo);
});

// 4. DELETE (Supprimer) : Effacer une tâche
app.delete('/api/todos/:id', async (req, res) => {
  await Todo.findByIdAndDelete(req.params.id);
  res.json({ message: "Tâche supprimée" });
});

// Route de test racine
app.get('/', (req, res) => {
  res.send('API TodoList opérationnelle !');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});

module.exports = app;
