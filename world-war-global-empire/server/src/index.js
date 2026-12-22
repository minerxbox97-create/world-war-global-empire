import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { Server } from 'socket.io';
import { createServer } from 'node:http';
import { z } from 'zod';
import { pool } from './db.js';
import { config } from './config.js';
import { baleAuth } from './auth.js';

const app=express(), http=createServer(app);
app.use(helmet({crossOriginResourcePolicy:{policy:'cross-origin'}}));
app.use(cors({origin:config.corsOrigin==='*'?'*':config.corsOrigin.split(','),credentials:false}));
app.use(express.json({limit:'32kb'}));
app.use('/api',rateLimit({windowMs:60000,limit:100,standardHeaders:true,legacyHeaders:false}));
const io=new Server(http,{cors:{origin:config.corsOrigin==='*'?'*':config.corsOrigin.split(',')}});
app.get('/api/health',async(_req,res)=>{try{await pool.query('SELECT 1');res.json({ok:true,database:'connected'});}catch{res.status(503).json({ok:false,database:'unavailable'});}});
app.get('/api/countries',async(_req,res,next)=>{try{const q=await pool.query('SELECT id,name_en,name_fa,flag,owner_player_id FROM countries ORDER BY name_en');res.json(q.rows);}catch(e){next(e);}});
app.post('/api/auth/bale',baleAuth,async(req,res,next)=>{try{
 const u=req.baleUser;
 const q=await pool.query(`INSERT INTO players(bale_user_id,username,display_name,last_seen_at)
 VALUES($1,$2,$3,now()) ON CONFLICT(bale_user_id) DO UPDATE SET username=EXCLUDED.username,last_seen_at=now()
 RETURNING id,username,display_name,language`,[String(u.id),u.username||null,u.first_name||u.name||'Commander']);
 res.json({player:q.rows[0]});
}catch(e){next(e);}});
app.post('/api/countries/:id/claim',baleAuth,async(req,res,next)=>{const client=await pool.connect();try{
 const parsed=z.string().regex(/^[A-Za-z0-9_-]{2,8}$/).safeParse(req.params.id);if(!parsed.success)return res.status(400).json({error:'INVALID_COUNTRY'});
 await client.query('BEGIN');
 const p=await client.query('SELECT id FROM players WHERE bale_user_id=$1 FOR UPDATE',[String(req.baleUser.id)]);
 if(!p.rowCount){await client.query('ROLLBACK');return res.status(401).json({error:'PLAYER_NOT_REGISTERED'});}
 const playerId=p.rows[0].id;
 const existing=await client.query('SELECT id FROM countries WHERE owner_player_id=$1',[playerId]);
 if(existing.rowCount){await client.query('ROLLBACK');return res.status(409).json({error:'PLAYER_ALREADY_OWNS_COUNTRY'});}
 const c=await client.query('UPDATE countries SET owner_player_id=$1 WHERE id=$2 AND owner_player_id IS NULL AND claimable=true RETURNING id,name_en,name_fa,flag',[playerId,parsed.data]);
 if(!c.rowCount){await client.query('ROLLBACK');return res.status(409).json({error:'COUNTRY_UNAVAILABLE'});}
 await client.query('INSERT INTO player_statistics(player_id,countries_claimed) VALUES($1,1) ON CONFLICT(player_id) DO UPDATE SET countries_claimed=1',[playerId]);
 await client.query('COMMIT');io.emit('country:claimed',{country:c.rows[0]});res.json({claimed:c.rows[0]});
}catch(e){await client.query('ROLLBACK');next(e);}finally{client.release();}});
io.on('connection',socket=>{socket.emit('world:connected',{at:new Date().toISOString()});});
app.use((err,_req,res,_next)=>{console.error(err);res.status(500).json({error:'INTERNAL_SERVER_ERROR'});});
http.listen(config.port,()=>console.log(`World War API listening on ${config.port}`));