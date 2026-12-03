import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Login from "../pages/Login";
import Register from "../pages/Register";
import PatientDashboard from "../pages/PatientDashboard";
import ClinicianDashboard from "../pages/ClinicianDashboard";
import PatientDetails from "../pages/PatientDetails";
import ExerciseLibrary from "../pages/ExerciseLibrary";
import ExerciseDetail from "../pages/ExerciseDetail";
import ExerciseSession from "../pages/ExerciseSession";
import SessionSummary from "../pages/SessionSummary";
import SessionHistoryPage from "../pages/SessionHistoryPage";
import Progress from "../pages/Progress";
import PatientLayout from "../layouts/PatientLayout";
import ClinicianLayout from "../layouts/ClinicianLayout";

function RequireAuth({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === "clinician" ? "/clinician" : "/dashboard"} replace />;
  }
  return children;
}

export default function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={user.role === "clinician" ? "/clinician" : "/dashboard"} replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to={user.role === "clinician" ? "/clinician" : "/dashboard"} replace /> : <Register />} />

      <Route path="/dashboard" element={
        <RequireAuth role="patient">
          <PatientLayout><PatientDashboard /></PatientLayout>
        </RequireAuth>
      } />

      <Route path="/exercises" element={
        <RequireAuth role="patient">
          <PatientLayout><ExerciseLibrary /></PatientLayout>
        </RequireAuth>
      } />

      <Route path="/exercises/:id" element={
        <RequireAuth role="patient">
          <PatientLayout><ExerciseDetail /></PatientLayout>
        </RequireAuth>
      } />

      <Route path="/session-summary" element={
        <RequireAuth role="patient">
          <PatientLayout><SessionSummary /></PatientLayout>
        </RequireAuth>
      } />

      <Route path="/session/:id" element={
        <RequireAuth role="patient">
          <PatientLayout><ExerciseSession /></PatientLayout>
        </RequireAuth>
      } />

      <Route path="/sessions" element={
        <RequireAuth role="patient">
          <PatientLayout><SessionHistoryPage /></PatientLayout>
        </RequireAuth>
      } />

      <Route path="/progress" element={
        <RequireAuth role="patient">
          <PatientLayout><Progress /></PatientLayout>
        </RequireAuth>
      } />

      <Route path="/clinician" element={
        <RequireAuth role="clinician">
          <ClinicianLayout><ClinicianDashboard /></ClinicianLayout>
        </RequireAuth>
      } />

      <Route path="/clinician/patients/:id" element={
        <RequireAuth role="clinician">
          <ClinicianLayout><PatientDetails /></ClinicianLayout>
        </RequireAuth>
      } />

      <Route path="*" element={
        user
          ? <Navigate to={user.role === "clinician" ? "/clinician" : "/dashboard"} replace />
          : <Navigate to="/login" replace />
      } />
    </Routes>
  );
}
