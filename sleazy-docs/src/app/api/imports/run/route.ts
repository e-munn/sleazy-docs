import {after,NextRequest} from 'next/server';
import {timingSafeEqual} from 'node:crypto';
import {runImports} from '@/lib/imports/worker';
export const maxDuration=300;
function handler(request:NextRequest){
 const expected=`Bearer ${process.env.CRON_SECRET??''}`;const actual=request.headers.get('authorization')??'';
 if(!process.env.CRON_SECRET||Buffer.byteLength(actual)!==Buffer.byteLength(expected)||!timingSafeEqual(Buffer.from(actual),Buffer.from(expected)))return Response.json({error:'Unauthorized'},{status:401});
 after(()=>runImports());return Response.json({accepted:true});
}
export const POST=handler;
export const GET=handler;
