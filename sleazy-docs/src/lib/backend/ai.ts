import 'server-only';
import {createHash} from 'node:crypto';
import {generateText} from 'ai';
import {backendReady,context} from './server';
import type {NextRequest} from 'next/server';

export const aiEnabled=()=>backendReady() && process.env.SLEAZY_AI_ENABLED==='true' && Boolean(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN);
export const aiScope=(value:string)=>createHash('sha256').update(value).digest('hex');
export async function aiIdentity(request:NextRequest){
 const ctx=context(request);const identity=await ctx.identity();
 const owner=identity.user?`user:${identity.user.id}`:`visitor:${identity.visitor.id}`;
 return {...identity,owner,ctx};
}
// Fixed model/provider, no SDK retries or tools, and bounded input/output.
// At the verified Groq rate ($0.08/$0.30 per million input/output tokens), this
// is well below the nonrefundable $0.01 reservation, including framing overhead.
export async function boundedGenerate(system:string,prompt:string){
 if(Buffer.byteLength(system+prompt,'utf8')>12000)throw new Error('AI input limit');
 return generateText({model:'openai/gpt-oss-20b',system,prompt,maxOutputTokens:1024,maxRetries:0,abortSignal:AbortSignal.timeout(10000),providerOptions:{gateway:{only:['groq']}}});
}
