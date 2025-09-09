
import { Link } from 'react-router-dom';
import "./Heder.css";
import logo from './logo.png';
import { useNavigate } from 'react-router-dom';
import {useState} from "react";
import { FaBars } from 'react-icons/fa';

function Heder({ interceptNav = false, onNavIntercept }){

    const navigate = useNavigate();

    const funkcijaDogadjaj = () => {
        navigate('/signup');
    };

    const[isOpen, setIsOpen] = useState(false);

    const toggleMenu = () => {
        setIsOpen(!isOpen);
    };

    const handleNav = (e, route) => {
        if (interceptNav && typeof onNavIntercept === 'function') {
            e.preventDefault();
            onNavIntercept(route);
        }
    };

    return(
        <header className={isOpen ? 'nav-open' : ''}>
        <div className="container">
        <nav>
                        <div className="logo">
                            <Link to="/" onClick={(e) => handleNav(e, '/') }><img src={logo} alt=""  /></Link>
                <h2>IMI<br />Event</h2>
            </div>
            <ul className={isOpen ? "linkovi active" : "linkovi"} onClick={() => setIsOpen(false)}>
                <li><Link to="/kalendar" onClick={(e) => handleNav(e, '/kalendar')}><b>Kalendar</b></Link></li>
                <li><Link to="/dogadjaji" onClick={(e) => handleNav(e, '/dogadjaji')}><b>Događaji</b></Link></li>
                <li><Link to="/sve-usluge" onClick={(e) => handleNav(e, '/sve-usluge')}><b>Usluge</b></Link></li>
                {/* Auth actions inside nav list (hidden on desktop, shown on very small screens) */}
                <li className="auth-item auth-login">
                    <Link to="/login" className='loginHeder' onClick={(e) => handleNav(e, '/login')}><b>Log in</b></Link>
                </li>
                <li className="auth-item auth-signup">
                    <button type="button" className='hederRegisterBtn' onClick={(e)=>{ /* let Link handle nav */ }}>
                        <Link to="/signup" onClick={(e) => handleNav(e, '/signup')}><b>Sign up</b></Link>
                    </button>
                </li>
            </ul>

                        <div className="desno">
                            <Link to="/login" className='loginHeder'><b>Log in</b></Link>
                            <button type="button" className='hederRegisterBtn'><Link to="/signup" ><b>Sign up</b></Link></button>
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









