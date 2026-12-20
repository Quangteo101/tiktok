import express from 'express';
import http from 'node:http';
import { WebSocketServer, WebSocket } from 'ws';
import { TikTokLiveConnection, WebcastEvent, ControlEvent } from 'tiktok-live-connector';

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });
const PORT = process.env.PORT || 3000;
const TIKTOK_USERNAME = (process.env.TIKTOK_USERNAME || '').replace(/^@/, '').trim();
const CLIENT_KEY = process.env.CLIENT_KEY || '';

app.use(express.static('public'));
app.get('/health', (_req,res)=>res.json({ok:true, tiktokConfigured:Boolean(TIKTOK_USERNAME)}));

function broadcast(payload){
  const data=JSON.stringify(payload);
  for(const client of wss.clients){
    if(client.readyState===WebSocket.OPEN) client.send(data);
  }
}
wss.on('connection',(socket,req)=>{
  if(CLIENT_KEY){
    const url=new URL(req.url,'http://localhost');
    if(url.searchParams.get('key')!==CLIENT_KEY){socket.close(1008,'Invalid key');return;}
  }
  socket.send(JSON.stringify({type:'connected'}));
  if(!TIKTOK_USERNAME) socket.send(JSON.stringify({type:'status',message:'DEMO SERVER · Chưa cấu hình username LIVE'}));
});

let connection;
let reconnectTimer;
async function connectTikTok(){
  if(!TIKTOK_USERNAME){console.log('TIKTOK_USERNAME chưa được cấu hình; server chạy chế độ demo.');return;}
  try{
    connection = new TikTokLiveConnection(TIKTOK_USERNAME);
    connection.on(WebcastEvent.CHAT,(event)=>{
      broadcast({
        type:'comment',
        username:event.user?.displayId || event.user?.nickname || 'Viewer',
        text:event.content || ''
      });
    });
    connection.on(WebcastEvent.GIFT,(event)=>{
      // Diamonds are approximate event metadata; gift streak updates may arrive more than once.
      broadcast({
        type:'gift',
        username:event.user?.displayId || event.user?.nickname || 'Viewer',
        giftName:event.giftDetails?.giftName || event.giftName || `Gift ${event.giftId ?? ''}`,
        diamondCount:Number(event.giftDetails?.diamondCount || event.diamondCount || 1),
        repeatCount:Number(event.repeatCount || 1),
        repeatEnd:Boolean(event.repeatEnd)
      });
    });
    connection.on(ControlEvent.ERROR,({info,exception})=>{
      console.error('TikTok connector:',info,exception?.message || exception);
      broadcast({type:'status',message:'TikTok connector gặp lỗi'});
    });
    const state=await connection.connect();
    console.log(`Connected to TikTok room ${state.roomId}`);
    broadcast({type:'status',message:'ĐÃ KẾT NỐI TIKTOK LIVE'});
  }catch(error){
    console.error('TikTok connect failed:',error?.message || error);
    broadcast({type:'status',message:'Không kết nối được LIVE — kiểm tra username hoặc thử lại'});
    clearTimeout(reconnectTimer);
    reconnectTimer=setTimeout(connectTikTok,15000);
  }
}
connectTikTok();

process.on('SIGINT',async()=>{
  clearTimeout(reconnectTimer);
  try{await connection?.disconnect()}catch{}
  server.close(()=>process.exit(0));
});
server.listen(PORT,()=>console.log(`Game server listening on ${PORT}`));
