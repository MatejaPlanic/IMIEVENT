import React, { useEffect, useState } from 'react';
import "./App.css";
function App() {
  const [knjige, setKnjige] = useState([]);
  const [novaKnjiga, setNovaKnjiga] = useState({
    naziv: '',
    autor: '',
    godina: '',
    kategorija: ''
  });
  const [editKnjigaId, setEditKnjigaId] = useState(null);
  const [editForma, setEditForma] = useState({
    id: '',
    naziv: '',
    autor: '',
    godina: '',
    kategorija: ''
  });
  const baseUrl = 'http://localhost:5000/api'; // promeni ako ti backend radi na drugom portu

  useEffect(() => {
    fetch(`${baseUrl}/DajSveKnjige`)
      .then(res => res.json())
      .then(data => setKnjige(data))
      .catch(err => console.error(err));
  }, []);

  const dodajKnjigu = () => {
    fetch(`${baseUrl}/DodajKnjigu`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(novaKnjiga)
    })
      .then(() => {
        alert('Knjiga dodata');
        window.location.reload(); // jednostavno osvežavanje
      })
      .catch(err => console.error(err));
  };

  const obrisiKnjigu = (knjiga) => {
    console.log(JSON.stringify(knjiga));
    
    fetch(`${baseUrl}/IzbrisiKnjigu`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(knjiga)
    })
      .then(() => {
        alert('Knjiga obrisana');
        window.location.reload();
      })
      .catch(err => console.error(err));
  };

  const otvoriFormuZaIzmenu = (knjiga) => {
    setEditKnjigaId(knjiga.id);
    setEditForma({ ...knjiga });
  };

  const sacuvajIzmenu = () => {
    fetch(`${baseUrl}/AzurirajKnjigu`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForma)
    })
      .then(() => {
        alert('Knjiga ažurirana');
        window.location.reload();
      })
      .catch(err => console.error(err));
  };

   return (
    <div className='Glavna' style={{ padding: 20,marginLeft: 520 }}>
      <div className='IspodGlavne'>
      <h2>BIBLIOTEKA</h2>

      <h3>Dodaj novu knjigu</h3>
      <input placeholder="Naziv" onChange={e => setNovaKnjiga({ ...novaKnjiga, naziv: e.target.value })} /><br />
      <input placeholder="Autor" onChange={e => setNovaKnjiga({ ...novaKnjiga, autor: e.target.value })} /><br />
      <input placeholder="Godina" type="number" onChange={e => setNovaKnjiga({ ...novaKnjiga, godina: parseInt(e.target.value) })} /><br />
      <input placeholder="Kategorija" onChange={e => setNovaKnjiga({ ...novaKnjiga, kategorija: e.target.value })} /><br />
      <button onClick={dodajKnjigu}>Dodaj knjigu</button>

      <h3>Lista knjiga</h3>
      {knjige.length === 0 ? (
        <p>Nema knjiga.</p>
      ) : (
        <ul>
          {knjige.map(knjiga => (
            <li key={knjiga.id} style={{ marginBottom: 20 }}>
              <b>{knjiga.naziv}</b> – {knjiga.autor} ({knjiga.godina}.) [{knjiga.kategorija}]
              <button onClick={() => obrisiKnjigu(knjiga)} style={{ marginLeft: 10 }}>Obriši</button>
              <button onClick={() => otvoriFormuZaIzmenu(knjiga)} style={{ marginLeft: 5 }}>Izmeni</button>

              {editKnjigaId === knjiga.id && (
                <div style={{ marginTop: 10, paddingLeft: 20 }}>
                  <h4>Izmena knjige:</h4>
                  <input
                    value={editForma.naziv}
                    onChange={e => setEditForma({ ...editForma, naziv: e.target.value })}
                    placeholder="Naziv"
                  /><br />
                  <input
                    value={editForma.autor}
                    onChange={e => setEditForma({ ...editForma, autor: e.target.value })}
                    placeholder="Autor"
                  /><br />
                  <input
                    value={editForma.godina}
                    type="number"
                    onChange={e => setEditForma({ ...editForma, godina: parseInt(e.target.value) })}
                    placeholder="Godina"
                  /><br />
                  <input
                    value={editForma.kategorija}
                    onChange={e => setEditForma({ ...editForma, kategorija: e.target.value })}
                    placeholder="Kategorija"
                  /><br />
                  <button onClick={sacuvajIzmenu}>Sačuvaj izmene</button>
                  <button onClick={() => setEditKnjigaId(null)} style={{ marginLeft: 10 }}>Otkaži</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      </div>
    </div>
  );
}

export default App;
