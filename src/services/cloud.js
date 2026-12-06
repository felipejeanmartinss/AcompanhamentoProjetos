import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,APP_URL} from '../config.js';
const SESSION='acompanhamento-auth-v1';let session=null,refreshing=null;
let recoveryToken=null;
try{session=JSON.parse(sessionStorage.getItem(SESSION)||'null');}catch{}
const saveSession=value=>{if(value&&!value.expires_at)value={...value,expires_at:Math.floor(Date.now()/1000)+(value.expires_in||3600)};session=value;if(value)sessionStorage.setItem(SESSION,JSON.stringify(value));else sessionStorage.removeItem(SESSION);};
async function request(path,{method='GET',body,token,headers={}}={}){
 const response=await fetch(SUPABASE_URL+path,{method,headers:{apikey:SUPABASE_PUBLISHABLE_KEY,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...headers},...(body===undefined?{}:{body:JSON.stringify(body)})});let data;try{data=await response.json();}catch{data=null;}if(!response.ok){const message=data?.msg||data?.message||data?.error_description||'Falha na conexão com a nuvem.';throw Object.assign(new Error(message),{status:response.status});}return data;
}
async function accessToken(){if(!session)throw new Error('Entre na aplicação para sincronizar.');if(session.expires_at>Date.now()/1000+60)return session.access_token;if(!refreshing)refreshing=request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:session.refresh_token}}).then(value=>{saveSession(value);return value.access_token;}).catch(error=>{saveSession(null);throw error;}).finally(()=>{refreshing=null;});return refreshing;}
export function currentUser(){return session?.user??null;}
export async function requestPasswordRecovery(email){
 const address=String(email||'').trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address))throw new Error('Informe um e-mail válido.');
 await request('/auth/v1/recover?redirect_to='+encodeURIComponent(APP_URL),{method:'POST',body:{email:address}});
}
export async function beginPasswordRecovery({accessToken,tokenHash}){
 recoveryToken=null;saveSession(null);
 let token=accessToken;
 if(tokenHash){const result=await request('/auth/v1/verify',{method:'POST',body:{type:'recovery',token_hash:tokenHash}});token=result?.access_token;}
 if(!token)throw new Error('Link de recuperação inválido. Solicite um novo link.');
 await request('/auth/v1/user',{token});recoveryToken=token;
 // Recovery never creates an application session or bypasses authorized-ID checks.
}
export function cancelPasswordRecovery(){recoveryToken=null;}
export async function completePasswordRecovery(password){
 if(!recoveryToken)throw new Error('O link expirou. Solicite uma nova recuperação.');
 if(typeof password!=='string'||password.length<8)throw new Error('Use uma senha com pelo menos 8 caracteres.');
 const token=recoveryToken;await request('/auth/v1/user',{method:'PUT',token,body:{password}});
 recoveryToken=null;saveSession(null);try{await request('/auth/v1/logout?scope=local',{method:'POST',token});}catch{}
}
async function requireAuthorized(token){const allowed=await request('/rest/v1/rpc/is_app_authorized',{method:'POST',token,body:{}});if(allowed!==true)throw new Error('ID sem autorização para o Acompanhamento. Solicite acesso ao administrador.');}
export async function signIn(email,password){const value=await request('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}});try{await requireAuthorized(value.access_token);saveSession(value);return value.user;}catch(error){saveSession(null);try{await request('/auth/v1/logout?scope=local',{method:'POST',token:value.access_token});}catch{}throw error;}}
export async function signOut(){try{if(session)await request('/auth/v1/logout?scope=local',{method:'POST',token:await accessToken()});}finally{saveSession(null);}}
export async function validateSession(){if(!session)return null;try{const token=await accessToken();const user=await request('/auth/v1/user',{token});await requireAuthorized(token);saveSession({...session,user});return user;}catch{saveSession(null);return null;}}
export async function listWorkspaces(){return request('/rest/v1/projects?select=id,name,config,created_by,updated_at&order=created_at.asc',{token:await accessToken()});}
export async function createWorkspace(name){const user=currentUser();return(await request('/rest/v1/projects',{method:'POST',token:await accessToken(),headers:{Prefer:'return=representation'},body:{name,created_by:user.id,config:{commercialApp:{schemaVersion:1,revision:0}}}}))[0];}
export async function workspaceRole(workspaceId){const rows=await request('/rest/v1/project_members?select=role&project_id=eq.'+encodeURIComponent(workspaceId)+'&user_id=eq.'+encodeURIComponent(currentUser().id),{token:await accessToken()});return rows?.[0]?.role||'viewer';}
export async function saveWorkspace(workspace,payload){
 const config={...(workspace.config||{}),commercialApp:payload};const rows=await request('/rest/v1/projects?id=eq.'+encodeURIComponent(workspace.id)+'&updated_at=eq.'+encodeURIComponent(workspace.updated_at),{method:'PATCH',token:await accessToken(),headers:{Prefer:'return=representation'},body:{config}});if(!rows?.length)throw new Error('Os dados foram alterados por outra pessoa. Recarregue a carteira antes de salvar.');return rows[0];
}
export async function inviteExistingUser(workspaceId,email,role='viewer'){
 if(!['admin','editor','viewer'].includes(role))throw new Error('Perfil inválido.');
 const users=await request('/rest/v1/profiles?select=id&email=eq.'+encodeURIComponent(email.trim().toLowerCase()),{token:await accessToken()});if(!users?.length)throw new Error('O administrador precisa cadastrar e autorizar o ID desta pessoa.');return request('/rest/v1/project_members?on_conflict=project_id,user_id',{method:'POST',token:await accessToken(),headers:{Prefer:'resolution=merge-duplicates'},body:{project_id:workspaceId,user_id:users[0].id,role}});
}
