import { Navigate, useLocation } from "react-router-dom";

export default function PrivatnaRuta({ children }) {
    const location = useLocation();
    const ulogovan = localStorage.getItem("ulogovan") === "true";

    // Non-authenticated users go to home
    if (!ulogovan) return <Navigate to="/" />;

    // Organizer-only routes (add variants you actually use)
    const path = location.pathname || "";
    const organizerOnly = [
        "/vasi-dogadjaji",
        "/kreiraj-resurs",
        "/kreiraj-dogadjaj",
        "/kreiraj-uslugu",
        "/novi-dogadjaj",
        "/usluga/kreiraj",
        "/usluge/kreiraj",
        "/usluge",
        '/dogadjaj/:id/mapa',
        "/kreiraj-dogadjaj",
        "/kreiraj-dogadjaj-mediji",
        "/kreiraj-dogadjaj-karte",
        "/kreiraj-dogadjaj-pregled",
        '/mediji',
        '/cene-usluge',
        '/pregled-usluge',
        
        "/kreiraj-dogadjaj-resursi",
        '/pregled-usluge',
        '/dogadjaj-uredjivanje/:id',
    ];
    const isOrganizerRoute = organizerOnly.some((p) => path.startsWith(p));

    if (isOrganizerRoute) {
        const token = localStorage.getItem("token");

        const parseJwt = (t) => {
            try {
                const base64Url = t.split(".")[1];
                const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
                const jsonPayload = decodeURIComponent(
                    atob(base64)
                        .split("")
                        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
                        .join("")
                );
                return JSON.parse(jsonPayload);
            } catch {
                return null;
            }
        };

        let isOrganizator = false;
        if (token) {
            const payload = parseJwt(token);
            if (payload) {
                const roleKeys = [
                    "http://schemas.microsoft.com/ws/2008/06/identity/claims/role",
                    "role",
                    "roles",
                ];
                for (const k of roleKeys) {
                    const v = payload[k];
                    if (!v) continue;
                    if (Array.isArray(v)) isOrganizator = v.includes("Organizator");
                    else if (typeof v === "string") isOrganizator = v === "Organizator";
                    if (isOrganizator) break;
                }
            }
        }

        // Ordinary user trying to access organizer-only route → redirect to /pocetna
        if (!isOrganizator) return <Navigate to="/pocetna" />;
    }

    return children;
}