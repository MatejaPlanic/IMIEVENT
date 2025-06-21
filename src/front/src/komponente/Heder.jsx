import React from "react";
import { Link } from 'react-router-dom';
import "./Heder.css";
import logo from './logo.png';
import { useNavigate } from 'react-router-dom';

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

    return(
    <header className="heder">
      <div className="heder-levo">
        <div className="logo"><a href=""><img src={logo} alt=""  /></a></div>
        <div className="imi">IMI<br />Event</div>
        <nav className="linkovi">
          <Link to="/kalendar">Kalendar</Link>
          <Link to="/dogadjaji">Događaji</Link>
          <Link to="/kontakt">Kontakt</Link>
        </nav>
      </div>

      <div className="heder-desno">
        <button onClick={funkcijaDogadjaj} className="kreiraj-dogadjaj">Kreiraj <br /> Događaj</button>
        <Link to="/login">Log in</Link>
        <button><Link to="/signup">Sign up</Link></button>
        
      </div>
      
    </header>


    );
}

export default Heder;











