
import { Link } from 'react-router-dom';
import "./HederLogovan.css";
import logo from './logo.png';
import { MdOutlineShoppingCart } from "react-icons/md";
import { MdOutlineAccountCircle } from "react-icons/md";
import { MdOutlineNotifications } from "react-icons/md";
import { useNavigate, useLocation } from 'react-router-dom';
import {useState} from "react";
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

    const toggleMenu = () => {
        setIsOpen(!isOpen);
    };

    const handleLogout = () => {
        sessionStorage.setItem("ulogovan", "false");
        sessionStorage.setItem("token", "");
        navigate("/");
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
                <button onClick={()=>navigate("/vasi-dogadjaji")}>Vasi<br />Događaji</button>
                <button onClick={funkcijaDogadjaj}>Kreiraj <br /> Događaj</button>
                </div>
              <div className="ikonice">
                <a href="/omiljeni-dogadjaji"><LuStar size={32} style={{marginBottom: "5px"}} />Omiljeno</a>
                <a href="/notifikacije"><MdOutlineNotifications size={32} style={{marginBottom: "5px"}} />Notifikacije</a>
                <div className="nalog-dropdown">
                    <div className="nalog-ikonica">
                        <a href="#"><MdOutlineAccountCircle size={32} style={{marginBottom: "5px"}} />Nalog</a>
                        <FaChevronDown size={14} className="strelica" />
                    </div>
                    <div className="nalog-meni">
                    <Link to="/profil">Profil</Link>
                    <Link to="/karte">Moje karte</Link>
                    <Link to="/interesovanja">Interesovanja</Link>
                     <div onClick={handleLogout}>
                        Odjavi se
                    </div>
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









