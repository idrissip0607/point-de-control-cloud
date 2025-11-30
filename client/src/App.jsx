import { useState, useEffect } from 'react'
import './App.css'

// URL de l'API (en local ou en prod via le proxy/rewrite)
const API_BASE = '/api/todos';

function App() {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState("");

  // 1. READ : Charger les tâches au démarrage
  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    const res = await fetch(API_BASE);
    const data = await res.json();
    setTodos(data);
  }

  // 2. CREATE : Ajouter une tâche
  const addTodo = async () => {
    if (!newTodo) return;
    const res = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: newTodo })
    });
    const data = await res.json();
    setTodos([...todos, data]); // On ajoute la nouvelle tâche à la liste locale
    setNewTodo("");
  }

  // 3. UPDATE : Marquer comme terminé
  const toggleTodo = async (id) => {
    const res = await fetch(`${API_BASE}/${id}`, { method: "PUT" });
    const data = await res.json();
    
    setTodos(todos.map(todo => {
      if (todo._id === id) {
        return data; // On remplace par la version mise à jour
      }
      return todo;
    }));
  }

  // 4. DELETE : Supprimer une tâche
  const deleteTodo = async (id) => {
    await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
    
    setTodos(todos.filter(todo => todo._id !== id)); // On retire de la liste locale
  }

  return (
    <div className="app">
      <h1>Ma Todo List MERN</h1>
      
      <div className="add-todo">
        <input 
          type="text" 
          placeholder="Ajouter une tâche..." 
          value={newTodo}
          onChange={e => setNewTodo(e.target.value)}
          onKeyDown={e => e.key === 'Enter' ? addTodo() : ''}
        />
        <button onClick={addTodo}>Ajouter</button>
      </div>

      <div className="todo-list">
        {todos.length === 0 ? <p>Aucune tâche pour le moment !</p> : null}
        
        {todos.map(todo => (
          <div key={todo._id} className={`todo-item ${todo.completed ? 'is-complete' : ''}`}>
            <div className="checkbox" onClick={() => toggleTodo(todo._id)}>
              {todo.completed ? '✅' : '⬜'}
            </div>
            <div className="text">{todo.text}</div>
            <div className="delete" onClick={() => deleteTodo(todo._id)}>🗑️</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App
