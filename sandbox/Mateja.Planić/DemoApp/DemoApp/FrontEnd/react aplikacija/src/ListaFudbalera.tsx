interface Fudbaler {
  id: number;
  ime: string;
  prezime: string;
  tim: string;
  brGolova: number;
  brAsistencija: number;
}

function ListaFudbalera({ fudbaleri }: { fudbaleri: Fudbaler[] }) {
  return (
    <div>
      <ul>
        {fudbaleri.map((fudbaler) => (
          <li key={fudbaler.id}>
            {fudbaler.id} | {fudbaler.ime} | {fudbaler.prezime} | {fudbaler.tim} | {fudbaler.brGolova} | {fudbaler.brAsistencija}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ListaFudbalera;