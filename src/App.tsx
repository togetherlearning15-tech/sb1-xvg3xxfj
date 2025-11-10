import { CarePlannerAuthProvider, useCarePlannerAuth } from './contexts/CarePlannerAuth';
import { LoginPage } from './components/care/LoginPage';
import { MainDashboard } from './components/care/MainDashboard';

function AppContent() {
  const { user, loading } = useCarePlannerAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-teal-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-4 border-teal-600"></div>
          <p className="mt-4 text-gray-700 font-medium">Loading CarePlanner+...</p>
        </div>
      </div>
    );
  }

  return user ? <MainDashboard /> : <LoginPage />;
}

function App() {
  return (
    <CarePlannerAuthProvider>
      <AppContent />
    </CarePlannerAuthProvider>
  );
}

export default App;
