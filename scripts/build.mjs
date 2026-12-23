import {build,transform} from 'esbuild'
import {createHash} from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import {verifyPartners} from './verify-partners.mjs'

const out=path.resolve('dist')
await fs.mkdir('.build',{recursive:true})
await fs.mkdir(out,{recursive:true})
await fs.cp('public',out,{recursive:true,filter:source=>path.basename(source)!=='Serif.woff2'})
await fs.mkdir(path.join(out,'assets'),{recursive:true})
const production={'process.env.NODE_ENV':'"production"'}
const font=await asset('woff2',await fs.readFile('public/Serif.woff2'))
const [browser,styles]=await Promise.all([
 build({entryPoints:['app/browser.tsx'],minify:true,platform:'browser',bundle:true,define:production,format:'esm',target:'es2020',charset:'utf8',write:false}),
 transform((await fs.readFile('app/globals.css','utf8')).replace('/Serif.woff2',font),{loader:'css',minify:true})
])
async function asset(ext,body){
 const hash=createHash('sha256').update(body).digest('hex').slice(0,14)
 const filename='/assets/site-'+hash+'.'+ext
 await fs.writeFile(path.join(out,filename),body)
 return filename
}
const assets={font,script:await asset('js',browser.outputFiles[0].contents),style:await asset('css',styles.code)}
await build({entryPoints:['scripts/render.tsx'],outfile:'.build/render.mjs',bundle:true,platform:'node',format:'esm',packages:'external',define:production})
const {render}=await import('../.build/render.mjs')
await render(out,assets,asset)
await verifyPartners('build')

await build({
 entryPoints:['worker/index.ts'],outfile:'dist/_worker.js',
 bundle:true,platform:'browser',format:'esm',minify:true,loader:{'.sql':'text'},
 external:['cloudflare:workers'],target:'es2022',define:production
})
