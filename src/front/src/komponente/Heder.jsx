
import { Link } from 'react-router-dom';
import "./Heder.css";
import logo from './logo.png';
import { useNavigate } from 'react-router-dom';
import {useState} from "react";
import { FaBars } from 'react-icons/fa';

function Heder(){

    const navigate = useNavigate();

    const funkcijaDogadjaj = () => {
        navigate('/signup');
    };

    const[isOpen, setIsOpen] = useState(false);

    const toggleMenu = () => {
        setIsOpen(!isOpen);
    };

    return(
        <header className={isOpen ? 'nav-open' : ''}>
        <div className="container">
        <nav>
            <div className="logo">
              <Link to="/"><img src={logo} alt=""  /></Link>
                <h2>IMI<br />Event</h2>
            </div>
            <ul className={isOpen ? "linkovi active" : "linkovi"} onClick={() => setIsOpen(false)}>
                <li><Link to="/kalendar"><b>Kalendar</b></Link></li>
                <li><Link to="/dogadjaji"><b>Događaji</b></Link></li>
                <li><Link to="/sve-usluge"><b>Usluge</b></Link></li>
            </ul>

            <div className="desno">
              <Link to="/login" className='loginHeder'><b>Log in</b></Link>
              <button className='registerHeder'><Link to="/signup" ><b>Sign up</b></Link></button>
            </div>
            

            <button className="icn" aria-label="Otvori meni" aria-expanded={isOpen} onClick={toggleMenu}>
                <FaBars />
            </button>
        </nav>
        {isOpen && <div className="nav-backdrop" onClick={() => setIsOpen(false)} />}
        </div>
        </header>
    );
}
export default Heder;









