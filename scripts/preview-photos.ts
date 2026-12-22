import {join} from 'node:path'
import sharp from 'sharp'
import {img} from '@/lib/site'
import {previewFiles,ratios} from '@/lib/preview'

// Positions refer to the available movement of the crop, like CSS object-position.
const positions:Record<string,[number,number]>={
 paris9:[0.67,0.05],'mount-fuji11':[0.5,0.67],queenstown0:[0.5,0.58],
 kyoto6:[0.65,0.23],kyoto4:[0.58,0.5],kyoto0:[1,0.5],arashiyama11:[0.85,0.83],
 'mount-fuji8':[0.58,0],paris5:[0.5,0.22],asakusa0:[0.5,0.41],
 'kawaguchi-lake1':[0.5,0],lauterbrunnen0:[0.59,0.47]
}

// Produce shareable renditions at build time. Readers keep the responsive WebP sources.
export async function renderPhotos(out:string,ids:Set<string>){
 for(const id of ids){
  const source=join(out,img(id))
  const {width,height}=await sharp(source).metadata()
  const [x,y]=positions[id]||[0.5,0.5]
  const files=previewFiles(id)
  for(const [i,ratio] of ratios.entries()){
   const [w,h]=ratio.split('x').map(Number)
   const scale=Math.floor(Math.min(width/w,height/h))
   const output=Math.min(scale,1200/w)
   if(i===0&&output*w!==1200)throw Error('Use a larger lead photograph for '+id)
   await sharp(source).extract({
    left:Math.round((width-scale*w)*x),top:Math.round((height-scale*h)*y),
    width:scale*w,height:scale*h
   }).resize(w*output,h*output).jpeg({quality:85,progressive:true}).toFile(join(out,files[i]))
  }
 }
}
