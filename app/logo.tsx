import {brand} from '@/lib/site'

export function Logo(){
 return <a className="logo" href="/" aria-label={brand+'首頁'}>
  <img src="/brand/logo.svg" width="208" height="54" alt={brand}/>
 </a>
}
