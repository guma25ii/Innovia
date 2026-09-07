import { useState } from 'react'
import './App.css'
import { useBookingEvents } from './ts/useBookingEvents'
import CalenderView from './views/CalenderView'

// TODO: hämta från inloggad användare när auth finns
const CURRENT_USER_ID = '1'
const CURRENT_USER_IS_ADMIN = true

import MainLayout from './views/MainLayout'

function App() {
  //const [log, setLog] = useState<string[]>([])
  //const add = (msg: string) => setLog((p) => [...p, msg])
  /*
  useBookingEvents(
    {
      onCreated: (b) => add(`Skapad: ${b.resourceName} kl ${b.startTime}`),
      onCancelled: (b) => add(`Avbokad: ${b.resourceName}`),
      onDeleted: (b) => add(`Borttagen av admin: ${b.resourceName}`),
    },
    CURRENT_USER_ID,
    CURRENT_USER_IS_ADMIN,
  )*/

  return (
    <main>
<<<<<<< HEAD
      <CalenderView/>
    </main>
  )
}

/*
      <h1>Innovia</h1>
      <h2>Realtidshändelser (debug)</h2>
      <ul>{log.map((e, i) => <li key={i}>{e}</li>)}</ul>
*/


=======
      <MainLayout/>
      <h1>Innovia</h1>
      <h2>Realtidshändelser (debug)</h2>
      <ul>{log.map((e, i) => <li key={i}>{e}</li>)}</ul>
    </main>
  )
}
>>>>>>> master
export default App
