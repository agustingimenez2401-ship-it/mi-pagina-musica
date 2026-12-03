import {json,validSession,sameOrigin} from '../_lib/http.js';import {initialState,readState} from '../_lib/data.js';
async function readReactions(env){if(!env.MUSIC_DATA)return null;try{const r=JSON.parse(await env.MUSIC_DATA.get('site-reactions'));return r&&typeof r==='object'?r:null}catch{return null}}
export async function onRequestGet({request,env}){const admin=await validSession(request,env),base=await readState(env),state=JSON.parse(JSON.stringify(base));if(!admin){state.dedications=[];state.comments=[]}const reactions=await readReactions(env);if(reactions)state.reactions=reactions;return json({state,admin})}
function validWebUrl(value){if(value===''||value==null)return true;if(typeof value!=='string'||value.length>4096)return false;try{return ['http:','https:'].includes(new URL(value).protocol)}catch{return false}}
export async function onRequestPost({request,env}){
  if(!sameOrigin(request))return json({error:'Origen no permitido'},403);
  if(!await validSession(request,env))return json({error:'No autorizado'},401);
  if(!env.MUSIC_DATA)return json({error:'Falta conectar el KV MUSIC_DATA'},503);
  const raw=await request.text();
  if(raw.length>22000000)return json({error:'El contenido supera el límite de 22 MB'},413);
  let body;try{body=JSON.parse(raw)}catch{return json({error:'JSON inválido'},400)}
  const state=body?.state;
  if(!state||typeof state!=='object'||!Array.isArray(state.tracks)||!Array.isArray(state.comments)||state.tracks.length>1000||state.comments.length>5000||!Array.isArray(state.guestTracks||[])||state.guestTracks.length>1000)return json({error:'Formato o cantidad de elementos inválida'},400);
  if(state.tracks.some(track=>!track||typeof track!=='object'||typeof track.id!=='string'||track.id.length>120||typeof track.title!=='string'||track.title.length>300||typeof track.artist!=='string'||track.artist.length>300||typeof track.url!=='string'||!validWebUrl(track.url)||typeof (track.coverUrl||'')!=='string'||!validWebUrl(track.coverUrl||'')))return json({error:'Hay canciones con datos inválidos'},400);
  const config=state.config||{};
  const configuredUrls=['instagramUrl','secretUrl','entrySongUrl','songUrl'].every(key=>validWebUrl(config[key]));
  if(!configuredUrls||!validWebUrl(state.spotlight?.url))return json({error:'Hay enlaces con un formato inválido'},400);
  // Los contadores los maneja el servidor: el panel no puede pisarlos con una copia vieja.
  const liveReactions=await readReactions(env);if(liveReactions)state.reactions=liveReactions;
  await env.MUSIC_DATA.put('site-state',JSON.stringify(state));
  return json({ok:true});
}
