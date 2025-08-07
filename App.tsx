
import React from 'react';
import { useAuth } from './hooks/useAuth';
import Login from './components/Login';
import Admin from './components/Admin';
import Mentor from './components/Mentor';

const App: React.FC = () => {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-900">
        <div className="text-xl text-slate-300">Cargando...</div>
      </div>
    );
  }

  const renderContent = () => {
    if (!currentUser) {
      return <Login />;
    }
    if (currentUser.username === 'admin') {
      return <Admin />;
    }
    return <Mentor />;
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200">
      {renderContent()}
    </div>
  );
};

export default App;
