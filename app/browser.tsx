import {hydrateRoot} from 'react-dom/client'
import Public from './public'
import {library} from '@/lib/catalog'

const data=document.getElementById('page-data')!
const {s,path,photos}=JSON.parse(data.textContent!)
hydrateRoot(document.getElementById('publication')!,<Public guides={library()} s={s} path={path} photos={photos}/>)
