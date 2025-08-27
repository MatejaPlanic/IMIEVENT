import { Link, useNavigate, useLocation } from "react-router-dom";
import "./HederLogovan.css";
import logo from "./logo.png";
import {
  MdOutlineShoppingCart,
  MdOutlineAccountCircle,
  MdOutlineNotifications,
} from "react-icons/md";
import { useState, useRef } from "react";
import { FaBars, FaChevronDown } from "react-icons/fa";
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
  const [isNalogHovered, setIsNalogHovered] = useState(false);
  const timeoutRef = useRef(null);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleLogout = () => {
    sessionStorage.setItem("ulogovan", "false");
    sessionStorage.setItem("token", "");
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
    <header>
      <div className="containeri">
        <nav>
          <div className="logo">
            <Link to="/pocetna">
              <img src={logo} alt="" />
            </Link>
            <h2>
              IMI
              <br />
              Event
            </h2>
          </div>

          <ul className={isOpen ? "linkovi active" : "linkovi"}>
            <li>
              <Link
                to="/kalendar"
                className={isActive("/kalendar") ? "active-link-levo" : ""}
              >
                <b>Kalendar</b>
              </Link>
            </li>
            <li>
              <Link
                to="/dogadjaji"
                className={isActive("/dogadjaji") ? "active-link-levo" : ""}
              >
                <b>Događaji</b>
              </Link>
            </li>
            <li>
              <Link
                to="/sve-usluge"
                className={isActive("/sve-usluge") ? "active-link-levo" : ""}
              >
                <b>Usluge</b>
              </Link>
            </li>
          </ul>

          <div className="desno">
            <div className="dugmad">
              <button onClick={() => navigate("/vasi-dogadjaji")}>
                <b>Vaši Događaji</b>
              </button>
              <button onClick={funkcijaDogadjaj}>
                <b>Kreiraj Resurs</b>
              </button>
            </div>
            <div className="ikonice">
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
                className="nalog-dropdown"
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
              >
                <div
                  className={`nalog-ikonica ${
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
                  <FaChevronDown size={14} className="strelica" />
                </div>
                <div
                  className={`nalog-meni ${isNalogHovered ? "visible" : ""}`}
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

          <div className="icon" onClick={toggleMenu}>
            <FaBars />
          </div>
        </nav>
      </div>
    </header>
  );
}
export default HederLogovan;
