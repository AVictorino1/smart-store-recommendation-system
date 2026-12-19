import { Routes, Route, Navigate } from 'react-router-dom'
import AdministrativeDashboard from './components/AdministrativeDashboard/AdministrativeDashboard.jsx'
import Login from './pages/Login/Login.jsx'
import Register from './pages/Register/Register.jsx'
import ProtectedRoute from "./components/Auth/ProtectedRoute";
import GuestRoute from "./components/Auth/GuestRoute";
import NewPassword from "./pages/NewPassword/NewPassword";
import CreateShop from "./pages/CreateShop/CreateShop";
function App() {
    return (
        <Routes>
            <Route element={<ProtectedRoute />}>
                    <Route path="/" element={<AdministrativeDashboard />}/>
                    <Route path="/create-shop" element={<CreateShop/>} />
                    
            </Route>

            <Route element={<GuestRoute></GuestRoute>}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register/>} />
            </Route>
            

            <Route path="/reset-password" element={<NewPassword />} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    )
}

export default App