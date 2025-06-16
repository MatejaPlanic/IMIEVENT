function Dugme({ tekst, onClick }: { tekst: string; onClick: () => void }) {
  return <button id="dugme" onClick={onClick}> {tekst} </button>;
}

export default Dugme;