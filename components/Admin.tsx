
import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

const Admin: React.FC = () => {
  const { logout, addUser, users } = useAuth();
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if(!newUsername || !newPassword) {
      setError("El nombre de usuario y la contraseña no pueden estar vacíos.");
      return;
    }

    const success = await addUser(newUsername, newPassword);
    if (success) {
      setMessage(`Usuario '${newUsername}' creado exitosamente.`);
      setNewUsername('');
      setNewPassword('');
    } else {
      setError(`El usuario '${newUsername}' ya existe.`);
    }
  };

  const userList = Object.keys(users).filter(u => u !== 'admin');

  return (
    <div className="min-h-screen bg-slate-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-amber-400">Panel de Administración</h1>
          <button
            onClick={logout}
            className="px-4 py-2 text-sm font-medium rounded-md text-slate-900 bg-amber-400 hover:bg-amber-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-amber-500 transition-colors"
          >
            Cerrar Sesión
          </button>
        </header>

        <main className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Add User Form */}
          <div className="bg-slate-800 p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-semibold mb-4 text-slate-200">Añadir Nuevo Usuario</h2>
            <form onSubmit={handleAddUser} className="space-y-4">
              <div>
                <label htmlFor="new-username" className="block text-sm font-medium text-slate-400">Nombre de usuario</label>
                <input
                  id="new-username"
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-700 bg-slate-900 rounded-md shadow-sm placeholder-slate-500 focus:outline-none focus:ring-amber-500 focus:border-amber-500 sm:text-sm"
                  placeholder="ej. autor_brillante"
                />
              </div>
              <div>
                <label htmlFor="new-password" className="block text-sm font-medium text-slate-400">Contraseña</label>
                <input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-700 bg-slate-900 rounded-md shadow-sm placeholder-slate-500 focus:outline-none focus:ring-amber-500 focus:border-amber-500 sm:text-sm"
                  placeholder="contraseña segura"
                />
              </div>
              <button
                type="submit"
                className="w-full justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-indigo-500"
              >
                Añadir Usuario
              </button>
            </form>
            {message && <p className="mt-4 text-sm text-green-400">{message}</p>}
            {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
          </div>

          {/* User List */}
          <div className="bg-slate-800 p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-semibold mb-4 text-slate-200">Usuarios Registrados</h2>
            {userList.length > 0 ? (
              <ul className="space-y-2 max-h-96 overflow-y-auto">
                {userList.map(username => (
                  <li key={username} className="px-4 py-2 bg-slate-700 rounded-md text-slate-300">
                    {username}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-slate-400">No hay usuarios registrados.</p>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Admin;
