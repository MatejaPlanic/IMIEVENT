import React from "react";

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


  
}
