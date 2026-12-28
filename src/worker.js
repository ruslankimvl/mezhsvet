// Запасной вариант: тот же мир на сервере Cloudflare. Для игры через GitHub не нужен.
import {DurableObject} from 'cloudflare:workers';
import {World as Core} from '../public/world.js';
export default{async fetch(req,env){const p=new URL(req.url).pathname;return p==='/ws'||p==='/online'?env.WORLD.get(env.WORLD.idFromName('mezhsvet-1')).fetch(req):env.ASSETS.fetch(req)}};
export class World extends DurableObject{constructor(c,e){super(c,e);this.w=new Core(c,e)}
 fetch(req){if(new URL(req.url).pathname==='/online')return Response.json({online:this.w.pl.size});if(req.headers.get('Upgrade')!=='websocket')return new Response('Нужен WebSocket',{status:426});const[a,b]=Object.values(new WebSocketPair());b.accept();this.w.join(b);return new Response(null,{status:101,webSocket:a})}}
