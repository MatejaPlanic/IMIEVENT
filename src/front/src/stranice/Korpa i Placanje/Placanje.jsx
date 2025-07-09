import React, { useState } from 'react';
import './Placanje.css';
import logo from './LOGOIMIEVENT2.png';
import { useNavigate } from 'react-router-dom';

export default function Placanje() {
  const [cardNumber, setCardNumber] = useState('');
  const [cvv, setCvv] = useState('');
  const [expiry, setExpiry] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [showWarning, setShowWarning] = useState(false);

  const navigate = useNavigate();

  const handleCardInput = (e) => {
    let value = e.target.value.replace(/\D/g, '').slice(0, 16);
    let formatted = value.replace(/(.{4})/g, '$1 ').trim();
    setCardNumber(formatted);
  };

  const handleCvvInput = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 3);
    setCvv(value);
  };

  const handleExpiryInput = (e) => {
    let value = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (value.length >= 3) {
      value = value.slice(0, 2) + '/' + value.slice(2);
    }
    setExpiry(value);
  };

  const allFieldsFilled = name && email && cardNumber.length === 19 && expiry.length === 5 && cvv.length === 3;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (allFieldsFilled) {
      setShowWarning(false);
      alert("Uspešno!");
    } else {
      setShowWarning(true);
    }
  };

  return (
    <div id="glavniDiv">
      <div id="levaStrana">
        <div id="logo">
          <img id="logoIkonica" src={logo} alt="Logo" />
          <div id="logoTekst">
            <p>IMI <br />Event</p>
          </div>
        </div>
      </div>

      <div id="desnaStrana">
        <div id="pomocni">
          <p id="x" onClick={() => navigate('/kasa')}>X</p>

          <h2>Plaćanje</h2>

          <form className="placanje-forma" onSubmit={handleSubmit}>
            {showWarning &&
              <div className="polja-warning">
                Popunite sva polja!
              </div>
            }
            <label>Ime i prezime</label>
            <input
              type="text"
              placeholder="Uneti vaše ime i prezime"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <label>Email Adresa</label>
            <input
              type="email"
              placeholder="Unetu vašu Email adresu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <label>Broj kartice</label>
            <input
              type="text"
              placeholder="Uneti broj vaše kartice"
              value={cardNumber}
              onChange={handleCardInput}
            />

            <div className="placanje-red">
              <div>
                <label>Datum isteka</label>
                <input
                  type="text"
                  placeholder="MM/YY"
                  value={expiry}
                  onChange={handleExpiryInput}
                />
              </div>
              <div>
                <label>CVV</label>
                <input
                  type="text"
                  placeholder="Uneti CVV"
                  value={cvv}
                  onChange={handleCvvInput}
                />
              </div>
            </div>

            <button type="submit" disabled={false}>
              Plati
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
