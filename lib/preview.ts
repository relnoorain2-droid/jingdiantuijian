import type {Guide} from './site'

// Use photographs readers can see in the page, with no text or logo over them.
const selections:Record<string,string>={
 '':'kyoto6',guides:'lauterbrunnen0',destinations:'mount-fuji8',experiences:'arashiyama11',
 about:'kawaguchi-lake1',collaborate:'kyoto0','guide/kyoto':'kyoto4'
}
export const primaryPhoto=(key:string,guide?:Guide):string|undefined=>
 Object.hasOwn(selections,key)?selections[key]:guide?.cover

const captions:Record<string,string>={
 kyoto6:'夕陽下的京都清水寺三重塔',
 kyoto4:'傍晚的京都東山街道與八坂塔',
 kyoto0:'暮色中的京都市街與山邊的三重塔',
 lauterbrunnen0:'瑞士勞特布龍嫩山谷的村莊與峭壁瀑布',
 arashiyama11:'京都嵐山秋色與河面上的木船',
 'mount-fuji8':'新倉山淺間公園的櫻花、五重塔與富士山',
 paris5:'從巴黎街角望向艾菲爾鐵塔',
 asakusa0:'東京淺草雷門的大紅燈籠',
 venice2:'威尼斯大運河與聖母安康聖殿的圓頂',
 'new-zealand7':'從山上俯瞰皇后鎮與瓦卡蒂普湖',
 'kawaguchi-lake1':'從富士山腳下的商店街望向雪白的山頂'
}
export const photoAlt=(id:string,fallback:string)=>captions[id]||fallback
export const ratios=['16x9','4x3','1x1'] as const
export const previewFiles=(id:string)=>ratios.map(ratio=>'/photos/'+id+'-'+ratio+'.jpg')
