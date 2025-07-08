
import { Link } from 'react-router-dom';
import "./HederLogovan.css";
import logo from './logo.png';
import zvezda from './zvezda.png'
import nalog from './nalog.png'
import kasa from './kasa.png'
import { useNavigate } from 'react-router-dom';
import {useState} from "react";
import { FaBars } from 'react-icons/fa';
import { FaChevronDown } from 'react-icons/fa';


function HederLogovan(){

    const navigate = useNavigate();

    const funkcijaDogadjaj = () => {
        navigate('/novi-dogadjaj');
    };

    const[isOpen, setIsOpen] = useState(false);

    const toggleMenu = () => {
        setIsOpen(!isOpen);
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
                <li><Link>Vaši <br /> Događaji</Link></li>
                <li><Link to="/kalendar">Kalendar</Link></li>
                <li><Link to="/dogadjaji">Događaji</Link></li>
                <li><Link to="/kontakt">Kontakt</Link></li>
                
            </ul>

            <div className="desno">
                <button onClick={funkcijaDogadjaj}>Kreiraj <br /> Događaj</button>
              <div className="ikonice">
                <a href="#"><img src={zvezda} alt="" style={{ width: '32px', height: '32px', marginBottom: '5px'  }} />Omiljeno</a>
                <a href="#"><img src={kasa} alt="" style={{ width: '32px', height: '32px', marginBottom: '5px' }}  />Kasa</a>
                <div className="nalog-dropdown">
                    <div className="nalog-ikonica">
                        <a href="#"><img src={nalog} alt="" style={{ width: '32px', height: '32px', marginBottom: '5px'  }} />Nalog</a>
                        <FaChevronDown size={14} className="strelica" />
                    </div>
                    <div className="nalog-meni">
                    <Link to="/interesovanja">Interesovanja</Link>
                    <Link to="/karte">Moje karte</Link>
                    <Link to="/profil">Profil</Link>
                    <Link to="/">Odjavi se</Link>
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









