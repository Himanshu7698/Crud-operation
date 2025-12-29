import { BrowserRouter, Route, Routes } from "react-router-dom"
import UserLogged from "./middleware/UserLogged"
import Login from "./pages/Login"
import UserProtectedRoute from "./middleware/UserProtectedRoute"
import Job from "./pages/Dashboard/job"
import Register from "./pages/Registration"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<UserLogged />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
        <Route element={<UserProtectedRoute />}>
          <Route path="/" element={<Job />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

