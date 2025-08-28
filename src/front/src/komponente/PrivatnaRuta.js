import { Navigate } from "react-router-dom";

export default function PrivatnaRuta({ children }) {
    const ulogovan = localStorage.getItem("ulogovan");
    return ulogovan === "true" ? children : <Navigate to="/signup" />;
}