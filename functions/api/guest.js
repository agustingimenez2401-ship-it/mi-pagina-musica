import {json,sameOrigin} from '../_lib/http.js';
import {initialState} from '../_lib/data.js';

// The old public wall and visitor-song submission are retired. Keep the route
// module because the Worker entry point imports it; reactions remain supported.
export async function onRequestPost({request,env}){
  if(!sameOrigin(request))return json({error:'Origen no permitido'},403);
  if(!env.MUSIC_DATA)return json({error:'Falta conectar el KV MUSIC_DATA'},503);
  const raw=await request.text();
  if(raw.length>12000)return json({error:'Contenido demasiado grande'},413);
  let body;
  try{body=JSON.parse(raw)}catch{return json({error:'JSON inválido'},400)}
  if(body.type!=='reaction'||!['🔥','🖤','🥶'].includes(body.emoji))return json({error:'Esta función ya no está disponible'},410);
  // Las reacciones viven en su propia clave de KV para que un guardado del panel
  // (o el de otra visita) no pise los contadores ni el contenido.
  let reactions=null;
  try{reactions=JSON.parse(await env.MUSIC_DATA.get('site-reactions'))}catch{reactions=null}
  if(!reactions||typeof reactions!=='object'){
    let stored=null;
    try{stored=JSON.parse(await env.MUSIC_DATA.get('site-state'))}catch{stored=null}
    reactions={...initialState.reactions,...(stored?.reactions||{})};
  }
  reactions[body.emoji]=Math.max(0,(Number(reactions[body.emoji])||0)+(body.active?1:-1));
  await env.MUSIC_DATA.put('site-reactions',JSON.stringify(reactions));
  return json({ok:true});
}
