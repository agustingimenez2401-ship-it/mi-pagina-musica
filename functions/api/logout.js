import {json,cookie,sameOrigin} from '../_lib/http.js';
export async function onRequestPost({request}){if(!sameOrigin(request))return json({error:'Origen no permitido'},403);return json({ok:true},200,{'set-cookie':cookie('',0)})}
