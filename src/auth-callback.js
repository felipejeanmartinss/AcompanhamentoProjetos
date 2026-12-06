const expiredMessage='Este link expirou, já foi utilizado ou foi aberto pela verificação do e-mail. Solicite um novo link e use somente o mais recente.';
export function recoveryCallback(href){
 const url=new URL(href),hash=new URLSearchParams(url.hash.slice(1)),get=name=>hash.get(name)||url.searchParams.get(name);
 const type=get('type'),error=get('error')||get('error_code'),active=type==='recovery'||url.searchParams.get('auth')==='recovery'||!!error;
 if(!active)return null;
 const result={active:true,accessToken:get('access_token')||'',tokenHash:get('token_hash')||'',error:error?expiredMessage:'',cleanUrl:''};
 // Remove every auth secret and untrusted redirect parameter before any network call.
 url.hash='';for(const key of ['access_token','refresh_token','token_hash','token','code','type','error','error_code','error_description','auth','next','redirect_to'])url.searchParams.delete(key);
 result.cleanUrl=url.pathname+url.search;
 if(!result.error&&!result.accessToken&&!result.tokenHash)result.error='O link de recuperação está incompleto. Solicite um novo link.';
 return result;
}
export function passwordValidation(password,confirmation){if(password.length<8)return 'Use uma senha com pelo menos 8 caracteres.';if(password!==confirmation)return 'As senhas não conferem.';return '';}
