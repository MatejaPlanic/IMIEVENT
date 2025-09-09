import { useEffect, useState } from "react";
import Heder from '../../komponente/Heder';
import '../../komponente/Kalendar.css';
import Footer from '../../komponente/Footer'
import './PocetnaNova.css';
import { useNavigate } from "react-router-dom";
import KalendarLanding from '../../komponente/KalendarLanding';

function PocetnaStrana() {
  const navigate = useNavigate();
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    if(localStorage.getItem("ulogovan") === "true")
      {
         navigate("/pocetna");
      }
      if (localStorage.getItem("ulogovan") === null) {
        localStorage.setItem("ulogovan", "false");
      }
      
      if(localStorage.getItem("token") === null)
      {
         localStorage.setItem("token", "");
      }
    }, []);

  return (
    <div id='pocetna' className="page-shell">
      <Heder interceptNav onNavIntercept={() => setShowAuthModal(true)} />
      <main className="page-content landing">
        <section className="hero">
          <div className="hero-content">
            <h1>Dobrodošli u IMI Event</h1>
            <p>Pronađite događaje koji vas inspirišu, organizujte sopstvene, i povežite se sa zajednicom.</p>
            <div className="hero-ctas">
              <button className="btn primary" onClick={() => navigate('/signup')}>Kreiraj nalog</button>
              <button className="btn ghost" onClick={() => navigate('/login')}>Uloguj se</button>
            </div>
          </div>
        </section>

  <section className="features bg-image">
          <h2>Šta možete da uradite</h2>
          <div className="cards">
            <article className="cardPocetnaNova">
              <h3>Ideje za vikend</h3>
              <p>Koncert, standup ili izložba – pronađi nešto drugačije u svom gradu.</p>
            </article>
            <article className="cardPocetnaNova">
              <h3>Za ljubitelje učenja</h3>
              <p>Radionice i seminari koji šire vidike – od IT do umetnosti.</p>
            </article>
            <article className="cardPocetnaNova">
              <h3>Za aktivne</h3>
              <p>Utakmice, trke, planinarenja – pokreni se i upoznaj ekipu.</p>
            </article>
            <article className="cardPocetnaNova">
              <h3>Večernji izlazak</h3>
              <p>Klubovi, žurke i karaoke – savršeno za provod sa društvom.</p>
            </article>
          </div>
        </section>

        <section className="about">
          <div className="about-inner">
            <h2>Zašto IMI Event?</h2>
            <p>Naša platforma pojednostavljuje pronalaženje i organizaciju događaja — bilo da dolaziš kao posetilac ili organizuješ kao domaćin.</p>
            <ul className="features-list">
              <li>Kreiraš događaje sa svim detaljima: opis, lokacija, termini i mediji.</li>
              <li>Kreiraš usluge (npr. fotograf, bend, hostese) i povezuješ ih sa događajima.</li>
              <li>Kupuješ i čuvaš karte za događaje na jednom mestu.</li>
              <li>Dodaješ postojeće usluge u svoje događaje radi lakše organizacije.</li>
              <li>Zapratiš korisnike i dobijaš pregled onoga što su kreirali.</li>
              <li>Pratiš interesovanja i dobijaš preporuke po kategorijama i lokaciji.</li>
            </ul>
          </div>
        </section>
        
        {/* Kalendar sekcija */}
        <section className="calendar">
          <div className="calendar-inner">
            <h2 className="calendar-title">Kalendar događaja</h2>
            <h5 className="calendar-title-down">Događaji koji će se desiti su udaljeni jednim klikom</h5>
            <KalendarLanding />
          </div>
        </section>

        {/* O nama (ispod kalendara) */}
        <section className="about-us">
          <div className="about-us-inner">
            <h2>O nama</h2>
            <p>
              Mi smo tim studenata posvećen izradi platforme koja nudi odlično iskustvo u kreiranju događaja i usluga,
              kao i u pretraživanju, praćenju i kupovini karata za događaje. Naš cilj je da organizatorima olakšamo
              svaku fazu planiranja, a posetiocima omogućimo da brzo pronađu i dožive sadržaje koji ih inspirišu.
            </p>
          </div>
        </section>
      </main>
  {showAuthModal && (
        <div className="auth-modal-backdrop" onClick={() => setShowAuthModal(false)}>
          <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
            <button className="auth-modal-close" aria-label="Zatvori" onClick={() => setShowAuthModal(false)}>×</button>
            <h3>Potrebna prijava</h3>
    <p>Da bi pogledao/la detalje događaja, potrebno je da se registruješ ili prijaviš.</p>
            <div className="auth-modal-actions">
              <button className="btn ghost" onClick={() => navigate('/login')}>Prijavi se</button>
              <button className="btn primary" onClick={() => navigate('/signup')}>Registruj se</button>
            </div>
          </div>
        </div>
      )}
  <Footer />
    </div>
  );
}

export default PocetnaStrana;
