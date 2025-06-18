import React from "react";

export default function UtakmicaList({ utakmice, onEdit, onRefresh }) {
  const handleDelete = (id) => {
    if (!window.confirm("Da li ste sigurni da želite da obrišete ovu utakmicu?")) return;

    fetch(`http://localhost:5149/api/utakmice/${id}`, { method: "DELETE" })
      .then((res) => {
        if (!res.ok) throw new Error("Greška pri brisanju utakmice");
        onRefresh();
      })
      .catch((err) => alert(err.message));
  };

  return (
    <table border={1} cellPadding={5} cellSpacing={0} style={{ width: "100%" }}>
      <thead>
        <tr>
          <th>Domaćin</th>
          <th>Gost</th>
          <th>Rezultat</th>
          <th>Akcije</th>
        </tr>
      </thead>
      <tbody>
        {utakmice.map((u) => (
          <tr key={u.id}>
            <td>{u.domacin}</td>
            <td>{u.gost}</td>
            <td>{u.rezultat}</td>
            <td>
              <button onClick={() => onEdit(u)}>Ažuriraj</button>{" "}
              <button onClick={() => handleDelete(u.id)}>Obriši</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}