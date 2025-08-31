import { Navigate } from "react-router-dom";

export default function RutaSign({ children }) {
    const ulogovan = localStorage.getItem("ulogovan");
    return ulogovan === "false" ? children : <Navigate to="/pocetna" />;
}