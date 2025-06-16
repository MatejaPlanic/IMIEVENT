interface Props {
  fudbaler: {
    id:number;
    ime: string;
    prezime: string;
    tim: string;
    brGolova: number;
    brAsistencija: number;
  };
  setFudbaler: React.Dispatch<React.SetStateAction<{
    id:number;
    ime: string;
    prezime: string;
    tim: string;
    brGolova: number;
    brAsistencija: number;
  }>>;

  setIgrac: React.Dispatch<React.SetStateAction<{
    id:number;
    ime: string;
    prezime: string;
    tim: string;
    brGolova: number;
    brAsistencija: number;
  }>>;

  setFudbalskiIgrac: React.Dispatch<React.SetStateAction<{
    id:number;
    ime: string;
    prezime: string;
    tim: string;
    brGolova: number;
    brAsistencija: number;
  }>>;
}


function Input({ fudbaler, setFudbaler, setIgrac, setFudbalskiIgrac }: Props)
{
    return(
<form>
    <input
        type="text"
        placeholder="Id"
        value={fudbaler.id}
        onChange={e => {setFudbaler(prev => ({ ...prev, id: Number(e.target.value) })); setIgrac(prev => ({ ...prev, id: Number(e.target.value) })); setFudbalskiIgrac(prev => ({ ...prev, id: Number(e.target.value) }));}}
      />
      <br />
      <input
        type="text"
        placeholder="Ime"
        value={fudbaler.ime}
        onChange={e => {setFudbaler(prev => ({ ...prev, ime: e.target.value })); setFudbalskiIgrac(prev => ({ ...prev, ime: e.target.value })); }}
      />
      <br />
      <input
        type="text"
        placeholder="Prezime"
        value={fudbaler.prezime}
        onChange={e => {setFudbaler(prev => ({ ...prev, prezime: e.target.value }));setFudbalskiIgrac(prev => ({ ...prev, prezime: e.target.value}));}}
      />
      <br />
      <input
        type="text"
        placeholder="Tim"
        value={fudbaler.tim}
        onChange={e => {setFudbaler(prev => ({ ...prev, tim: e.target.value })); setFudbalskiIgrac(prev => ({ ...prev, tim: e.target.value}));}}
      />
      <br />
      <input
        type="text"
        placeholder="Broj golova"
        value={fudbaler.brGolova}
        onChange={e => {setFudbaler(prev => ({ ...prev, brGolova: Number(e.target.value) })); setFudbalskiIgrac(prev => ({ ...prev, brGolova: Number(e.target.value) }));}}
      />
      <br />
      <input
        type="text"
        placeholder="Broj asistencija"
        value={fudbaler.brAsistencija}
        onChange={e => {setFudbaler(prev => ({ ...prev, brAsistencija: Number(e.target.value) })); setFudbalskiIgrac(prev => ({ ...prev, brAsistencija: Number(e.target.value) }));}}
      />
      <br />
    </form>

    )
}

export default Input