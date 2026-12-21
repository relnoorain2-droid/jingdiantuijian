import {hydrateRoot} from 'react-dom/client'
import Public from './public'

const data=document.getElementById('page-data')!
const page=JSON.parse(data.textContent!)
hydrateRoot(document.getElementById('publication')!,<Public {...page}/>)
