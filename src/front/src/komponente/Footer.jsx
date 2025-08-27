import React from "react";
import "./Footer.css";
import logo from "../komponente/logo.png"; // ili .png, .jpg – prilagodi putanju

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-info">
          <p><strong>Email:</strong> <a href="mailto:imievent@gmail.com"><b>imievent@gmail.com</b></a></p>
          <p><strong>Telefon:</strong> <a href="tel:+381601234567"><b>+381 60 123 4567</b></a></p>
        </div>

        <div className="footer-authors">
          <p><strong>Autori:</strong></p>
          <div className="authors-inline">
            <b>Mladen Arsenijević · Mateja Planić · Uroš Mladenović · Ana Vasović · Nikola Živadinović</b>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-brand-wrap">
          <img src={logo} alt="IMIEvent logo" className="footer-logo" />
          <p className="footer-brand-text"><b>© 2025 IMIEvent. Sva prava zadržana.</b></p>
        </div>
      </div>
    </footer>
  );
}