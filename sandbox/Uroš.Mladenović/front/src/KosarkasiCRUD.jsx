import React,{ useState, useEffect } from "react";

function KosarkasiCRUD()
{
    const [kosarkasi, setKosarkasi] = useState([]);
    const [form, setForm] = useState({
    id: '',
    ime: '',
    prezime: '',
    tim: '',
    pozicija: '',
    brojDresa: ''
  });

  const apiUrl = "https://localhost:7102/api/kosarkasi";
  
  const handleInputChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const prikazi = async () => {
    const res = await fetch(apiUrl);
    const data = await res.json();
    setKosarkasi(data);
  };
    const dodaj = async () => {
    await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    prikazi();
    resetujFormu();
  };

  const obrisi = async (id) => {
    await fetch(`${apiUrl}/${id}`, { method: 'DELETE' });
    prikazi();
  };

  const izmeni = async () => {
    if (!form.id) return alert("Morate uneti ID da biste izmenili.");
    await fetch(`${apiUrl}/${form.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    prikazi();
    resetujFormu();
  };

  const resetujFormu = () => {
    setForm({
      id: '',
      ime: '',
      prezime: '',
      tim: '',
      pozicija: '',
      brojDresa: ''
    });
  };



  return (
    <div style={{ padding: '20px' }}>
      <h2>Košarkaši - CRUD</h2>
      <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 300 }}>
        <input name="id" placeholder="ID (za izmenu)" value={form.id} onChange={handleInputChange} />
        <input name="ime" placeholder="Ime" value={form.ime} onChange={handleInputChange} />
        <input name="prezime" placeholder="Prezime" value={form.prezime} onChange={handleInputChange} />
        <input name="tim" placeholder="Tim" value={form.tim} onChange={handleInputChange} />
        <input name="pozicija" placeholder="Pozicija" value={form.pozicija} onChange={handleInputChange} />
        <input name="brojDresa" placeholder="Broj dresa" type="number" value={form.brojDresa} onChange={handleInputChange} />
        <button onClick={dodaj}>Dodaj</button>
        <button onClick={izmeni}>Izmeni</button>
        <button onClick={prikazi}>Prikaži igrače</button>
      </div>

      <table border="1" style={{ marginTop: 20, width: '100%' }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Ime</th>
            <th>Prezime</th>
            <th>Tim</th>
            <th>Pozicija</th>
            <th>Broj dresa</th>
            <th>Akcije</th>
          </tr>
        </thead>
        <tbody>
          {kosarkasi.map(igrac => (
            <tr key={igrac.id}>
              <td>{igrac.id}</td>
              <td>{igrac.ime}</td>
              <td>{igrac.prezime}</td>
              <td>{igrac.tim}</td>
              <td>{igrac.pozicija}</td>
              <td>{igrac.brojDresa}</td>
              <td>
                <button onClick={() => {
                  setForm({
                    id: igrac.id,
                    ime: igrac.ime,
                    prezime: igrac.prezime,
                    tim: igrac.tim,
                    pozicija: igrac.pozicija,
                    brojDresa: igrac.brojDresa
                  });
                }}>Uredi</button>
                <button onClick={() => obrisi(igrac.id)}>Obriši</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );



}
export default KosarkasiCRUD;
