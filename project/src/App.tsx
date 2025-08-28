import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { HostelProvider } from './contexts/HostelContext';
import { LoginForm } from './components/Auth/LoginForm';
import { RegisterForm } from './components/Auth/RegisterForm';
import { Dashboard } from './components/Dashboard/Dashboard';

const AppContent: React.FC = () => {
  const { currentStudent } = useAuth();
  const [showLogin, setShowLogin] = useState(true);

  if (currentStudent) {
    return <Dashboard />;
  }

  return showLogin ? (
    <LoginForm onSwitchToRegister={() => setShowLogin(false)} />
  ) : (
    <RegisterForm onSwitchToLogin={() => setShowLogin(true)} />
  );
};

function App() {
  return (
    <AuthProvider>
      <HostelProvider>
        <AppContent />
      </HostelProvider>
    </AuthProvider>
  );
}

export default App;