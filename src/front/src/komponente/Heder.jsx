
import { Link } from 'react-router-dom';
import "./Heder.css";
import logo from './logo.png';
import { useNavigate } from 'react-router-dom';
import {useState} from "react";
import { FaBars } from 'react-icons/fa';

function Heder(){

    const navigate = useNavigate();

    const funkcijaDogadjaj = () => {
    const ulogovan = localStorage.getItem('ulogovan') === 'true';

      if (ulogovan) {
        navigate('/kreiraj-dogadjaj');
      } else {
        navigate('/signup');
      }
    };

    const[isOpen, setIsOpen] = useState(false);

    const toggleMenu = () => {
        setIsOpen(!isOpen);
    };

    return(
        <header>
        <div className="container">
        <nav>
            <div className="logo">
              <Link to="/"><img src={logo} alt=""  /></Link>
                <h2>IMI<br />Event</h2>
            </div>
            <ul className={isOpen ? "linkovi active" : "linkovi"}>
                <li><Link to="/kalendar">Kalendar</Link></li>
                <li><Link to="/dogadjaji">Događaji</Link></li>
                <li><Link to="/kontakt">Kontakt</Link></li>
            </ul>

            <div className="desno">
              <button onClick={funkcijaDogadjaj}>Kreiraj <br /> Događaj</button>
              <Link to="/login">Log in</Link>
              <button><Link to="/signup">Sign up</Link></button>
            </div>
            

            <div className="icon" onClick={toggleMenu}>
                <FaBars />
            </div>
        </nav>
        </div>
        </header>
    );
}
export default Heder;









