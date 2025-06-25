import React from "react";
import "./Footer.css";
import logo from "../komponente/logo.png"; // ili .png, .jpg – prilagodi putanju

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-info">
          <p><strong>Email:</strong> <a href="mailto:imievent@gmail.com">imievent@gmail.com</a></p>
          <p><strong>Telefon:</strong> <a href="tel:+381601234567">+381 60 123 4567</a></p>
        </div>

        <div className="footer-authors">
          <p><strong>Autori:</strong></p>
          <div className="authors-inline">
            Mladen Arsenijević · Mateja Planić · Uroš Mladenović · Ana Vasović · Nikola Živadinović
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-brand-wrap">
          <img src={logo} alt="IMIEvent logo" className="footer-logo" />
          <p className="footer-brand-text">© 2025 IMIEvent. Sva prava zadržana.</p>
        </div>
      </div>
    </footer>
  );
}