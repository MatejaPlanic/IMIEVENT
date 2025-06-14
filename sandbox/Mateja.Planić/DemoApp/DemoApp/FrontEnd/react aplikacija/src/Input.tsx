
function Input({tekst} : {tekst: string})
{
    return(

        <div id="divInput">

            <label htmlFor="input" id="labela">{tekst}</label>
            <input type="text" id="input" />
           

        </div>

    )
}

export default Input