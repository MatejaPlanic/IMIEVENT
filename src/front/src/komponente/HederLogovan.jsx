import { Link, useNavigate, useLocation } from "react-router-dom";
import "./HederLogovan.css";
import logo from "./logo.png";
import {
  MdOutlineShoppingCart,
  MdOutlineAccountCircle,
  MdOutlineNotifications,
} from "react-icons/md";
import { useEffect, useState, useRef } from "react";
import { FaBars, FaChevronDown, FaTimes } from "react-icons/fa";
import { LuStar } from "react-icons/lu";

function HederLogovan() {
  const navigate = useNavigate();
  const location = useLocation();

  // helper: da proveri koja je ruta aktivna
  const isActive = (path) => location.pathname === path;

  const funkcijaDogadjaj = () => {
    navigate("/novi-dogadjaj");
  };

  const [isOpen, setIsOpen] = useState(false);
  const [mobileProfileOpen, setMobileProfileOpen] = useState(false);
  const [isNalogHovered, setIsNalogHovered] = useState(false);
  const timeoutRef = useRef(null);
  const [isOrganizator, setIsOrganizator] = useState(false);

  const toggleMenu = () => setIsOpen((v) => !v);

  // Close drawer on route change or resize to desktop; lock body scroll when open
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setIsOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Parse JWT from localStorage and derive role
  useEffect(() => {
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
    let org = false;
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
          if (Array.isArray(v)) {
            org = v.includes("Organizator");
          } else if (typeof v === "string") {
            org = v === "Organizator";
          }
          if (org) break;
        }
      }
    }
    setIsOrganizator(org);
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.setItem("ulogovan", "false");
    localStorage.setItem("token", "");
    navigate("/");
  };

  const handleMouseEnter = () => {
    clearTimeout(timeoutRef.current);
    setIsNalogHovered(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsNalogHovered(false);
    }, 500);
  };

  return (
    <header className={`HederLogovan-header ${isOpen ? "nav-open" : ""}`}>
      <div className="HederLogovan-container">
        <nav className="HederLogovan-nav">
          <div className="HederLogovan-logo">
            <Link to="/pocetna">
              <img src={logo} alt="" />
            </Link>
            <h2>
              IMI
              <br />
              Event
            </h2>
          </div>

          <ul className={isOpen ? "HederLogovan-links active" : "HederLogovan-links"}>
            {isOpen && (
              <li className="HederLogovan-drawerHeader">
                <div className="HederLogovan-drawerBrand">
                  <img src={logo} alt="IMI Event" className="HederLogovan-drawerLogo" />
                  <span className="HederLogovan-drawerTitle">Meni</span>
                </div>
                <button
                  className="HederLogovan-drawerClose"
                  aria-label="Zatvori meni"
                  onClick={() => setIsOpen(false)}
                >
                  <FaTimes />
                </button>
              </li>
            )}
            <li>
              <Link
                to="/pocetna"
                className={isActive("/pocetna") ? "active-link-levo" : ""}
                onClick={() => setIsOpen(false)}
              >
                <b>Početna</b>
              </Link>
            </li>
            <li>
              <Link
                to="/kalendar"
                className={isActive("/kalendar") ? "active-link-levo" : ""}
                onClick={() => setIsOpen(false)}
              >
                <b>Kalendar</b>
              </Link>
            </li>
            <li>
              <Link
                to="/dogadjaji"
                className={isActive("/dogadjaji") ? "active-link-levo" : ""}
                onClick={() => setIsOpen(false)}
              >
                <b>Događaji</b>
              </Link>
            </li>
            <li>
              <Link
                to="/sve-usluge"
                className={isActive("/sve-usluge") ? "active-link-levo" : ""}
                onClick={() => setIsOpen(false)}
              >
                <b>Usluge</b>
              </Link>
            </li>
            {isOpen && (
              <li className="HederLogovan-mobileOnly">
                <div className="HederLogovan-mobileStack">
                  {isOrganizator && (
                    <>
                      <Link 
                        to="/vasi-dogadjaji" 
                        className={`HederLogovan-mobileLink ${isActive('/vasi-dogadjaji') ? 'active' : ''}`}
                        onClick={() => setIsOpen(false)}
                      >
                        Vaši Događaji
                      </Link>
                      <button 
                        onClick={() => { setIsOpen(false); funkcijaDogadjaj(); }} 
                        className="HederLogovan-mobileLink button"
                      >
                        Kreiraj Resurs
                      </button>
                    </>
                  )}
                  <Link 
                    to="/omiljeni-dogadjaji" 
                    className={`HederLogovan-mobileLink ${isActive('/omiljeni-dogadjaji') ? 'active' : ''}`}
                    onClick={() => setIsOpen(false)}
                  >
                    Omiljeno
                  </Link>
                  <Link 
                    to="/notifikacije" 
                    className={`HederLogovan-mobileLink ${isActive('/notifikacije') ? 'active' : ''}`}
                    onClick={() => setIsOpen(false)}
                  >
                    Notifikacije
                  </Link>
                  <button 
                    className="HederLogovan-mobileLink dropdown" 
                    onClick={(e) => { e.stopPropagation(); setMobileProfileOpen(v => !v); }}
                    aria-expanded={mobileProfileOpen}
                  >
                    <span>Profil</span>
                    <FaChevronDown size={14} className={`HederLogovan-caret ${mobileProfileOpen ? 'open' : ''}`} />
                  </button>
                  {mobileProfileOpen && (
                    <div className="HederLogovan-mobileSubLinks">
                      <Link 
                        to="/profil" 
                        className={`HederLogovan-mobileLink sub ${isActive('/profil') ? 'active' : ''}`}
                        onClick={() => setIsOpen(false)}
                      >
                        Profil
                      </Link>
                      <Link 
                        to="/karte" 
                        className={`HederLogovan-mobileLink sub ${isActive('/karte') ? 'active' : ''}`}
                        onClick={() => setIsOpen(false)}
                      >
                        Moje karte
                      </Link>
                      <Link 
                        to="/interesovanja" 
                        className={`HederLogovan-mobileLink sub ${isActive('/interesovanja') ? 'active' : ''}`}
                        onClick={() => setIsOpen(false)}
                      >
                        Interesovanja
                      </Link>
                      <button 
                        onClick={() => { handleLogout(); setIsOpen(false); }}
                        className="HederLogovan-mobileLink sub"
                      >
                        Odjavi se
                      </button>
                    </div>
                  )}
                </div>
              </li>
            )}
          </ul>

          <div className="HederLogovan-right">
            {isOrganizator && (
              <div className="HederLogovan-buttons">
                <button onClick={() => navigate("/vasi-dogadjaji")}>
                  <b>Vaši Događaji</b>
                </button>
                <button onClick={funkcijaDogadjaj}>
                  <b>Kreiraj Resurs</b>
                </button>
              </div>
            )}
            <div className="HederLogovan-icons">
              <Link
                to="/omiljeni-dogadjaji"
                className={isActive("/omiljeni-dogadjaji") ? "active-link" : ""}
              >
                <LuStar size={32} style={{ marginBottom: "5px" }} />
                <b>Omiljeno</b>
              </Link>
              <Link
                to="/notifikacije"
                className={isActive("/notifikacije") ? "active-link" : ""}
              >
                <MdOutlineNotifications
                  size={32}
                  style={{ marginBottom: "5px" }}
                />
                <b>Notifikacije</b>
              </Link>
              <div
                className="HederLogovan-account"
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
              >
                <div
                  className={`HederLogovan-accountToggle ${
                    isActive("/profil") ||
                    isActive("/karte") ||
                    isActive("/interesovanja")
                      ? "active-link"
                      : ""
                  }`}
                >
                  <a href="#">
                    <MdOutlineAccountCircle
                      size={32}
                      style={{ marginBottom: "5px" }}
                    />
                    <b>Nalog</b>
                  </a>
                  <FaChevronDown size={14} className="HederLogovan-caret" />
                </div>
                <div
                  className={`HederLogovan-accountMenu ${isNalogHovered ? "visible" : ""}`}
                >
                  <Link
                    to="/profil"
                    className={isActive("/profil") ? "active-link" : ""}
                  >
                    Profil
                  </Link>
                  <Link
                    to="/karte"
                    className={isActive("/karte") ? "active-link" : ""}
                  >
                    Moje karte
                  </Link>
                  <Link
                    to="/interesovanja"
                    className={isActive("/interesovanja") ? "active-link" : ""}
                  >
                    Interesovanja
                  </Link>
                  <button onClick={handleLogout}>Odjavi se</button>
                </div>
              </div>
            </div>
          </div>

          <button className="HederLogovan-hamburger" aria-label="Otvori meni" aria-expanded={isOpen} onClick={toggleMenu}>
            <FaBars />
          </button>
        </nav>
        {isOpen && <div className="HederLogovan-backdrop" onClick={() => setIsOpen(false)} />}
      </div>
    </header>
  );
}
export default HederLogovan;
