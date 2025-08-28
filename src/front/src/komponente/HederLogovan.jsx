import { Link } from 'react-router-dom';
import "./HederLogovan.css";
import logo from './logo.png';
import { MdOutlineShoppingCart } from "react-icons/md";
import { MdOutlineAccountCircle } from "react-icons/md";
import { MdOutlineNotifications } from "react-icons/md";
import { useNavigate, useLocation } from 'react-router-dom';
import {useState, useRef} from "react"; // Dodajemo useRef
import { FaBars } from 'react-icons/fa';
import { FaChevronDown } from 'react-icons/fa';
import { LuStar } from "react-icons/lu";

function HederLogovan(){

    const navigate = useNavigate();
    const location = useLocation();
    const isActiveKasa = location.pathname === "/kasa";
    const funkcijaDogadjaj = () => {
        navigate('/novi-dogadjaj');
    };

    const[isOpen, setIsOpen] = useState(false);
    const[isNalogHovered, setIsNalogHovered] = useState(false); // Novo stanje
    const timeoutRef = useRef(null); // Referenca za tajmer

    const toggleMenu = () => {
        setIsOpen(!isOpen);
    };

    const handleLogout = () => {
        sessionStorage.setItem("ulogovan", "false");
        sessionStorage.setItem("token", "");
        navigate("/");
    };

    // Funkcija koja se poziva kada se pređe preko "Nalog"
    const handleMouseEnter = () => {
        clearTimeout(timeoutRef.current); // Briše prethodni tajmer ako postoji
        setIsNalogHovered(true);
    };

    // Funkcija koja se poziva kada se kursor pomeri sa "Nalog"
    const handleMouseLeave = () => {
        // Postavlja tajmer na 2 sekunde
        timeoutRef.current = setTimeout(() => {
            setIsNalogHovered(false);
        }, 500);
    };

    return(
        <header>
        <div className="containeri">
        <nav>
            <div className="logo">
              <Link to="/pocetna"><img src={logo} alt=""  /></Link>
                <h2>IMI<br />Event</h2>
            </div>
            
            <ul className={isOpen ? "linkovi active" : "linkovi"}>

                <li><Link to="/kalendar">Kalendar</Link></li>
                <li><Link to="/dogadjaji">Događaji</Link></li>
                <li><Link to="/sve-usluge">Usluge</Link></li>
                
            </ul>

            <div className="desno">
                <div className="dugmad">
                <button onClick={()=>navigate("/vasi-dogadjaji")}>Vaši<br />Događaji</button>
                <button onClick={funkcijaDogadjaj}>Kreiraj <br /> Resurs</button>
                </div>
              <div className="ikonice">
                <a href="/omiljeni-dogadjaji"><LuStar size={32} style={{marginBottom: "5px"}} />Omiljeno</a>
                <a href="/notifikacije"><MdOutlineNotifications size={32} style={{marginBottom: "5px"}} />Notifikacije</a>
                <div 
                    className="nalog-dropdown"
                    onMouseEnter={handleMouseEnter} // Dodajemo event listenere
                    onMouseLeave={handleMouseLeave} // Dodajemo event listenere
                >
                    <div className="nalog-ikonica">
                        <a href="#"><MdOutlineAccountCircle size={32} style={{marginBottom: "5px"}} />Nalog</a>
                        <FaChevronDown size={14} className="strelica" />
                    </div>
                    <div className={`nalog-meni ${isNalogHovered ? 'visible' : ''}`}> {/* Dinamička klasa */}
                    <Link to="/profil">Profil</Link>
                    <Link to="/karte">Moje karte</Link>
                    <Link to="/interesovanja">Interesovanja</Link>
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