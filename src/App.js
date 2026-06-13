import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import NexusSupport from "./pages/NexusSupport";
import ClientLogin from "./pages/client/ClientLogin";
import ClientDashboard from "./pages/client/ClientDashboard";
import TechnicianLogin from "./pages/technicien/TechnicianLogin";
import TechnicianDashboard from "./pages/technicien/TechnicianDashboard"
import Home from "./pages/Home";


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/nexus/*" element={<NexusSupport />} />
        <Route path="/dashboard" element={<NexusSupport initialView="dashboard" />} />
        <Route path="/client/login" element={<ClientLogin />} />
        <Route path="/client/dashboard" element={<ClientDashboard />} />
        <Route path="/technicien/login" element={<TechnicianLogin />} />
        <Route path="/technicien/dashboard" element={<TechnicianDashboard />} />
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;