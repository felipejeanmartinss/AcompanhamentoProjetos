import{requestPasswordRecovery,beginPasswordRecovery,completePasswordRecovery,cancelPasswordRecovery,validateSession}from'./services/cloud.js';
import{recoveryCallback,passwordValidation}from'./auth-callback.js';
const q=selector=>document.querySelector(selector);
export async function initAccessFlow({onSession}){
 const showLogin=()=>{cancelPasswordRecovery();q('#recovery-panel').hidden=true;q('#login-panel').hidden=false;q('#new-password').value='';q('#confirm-password').value='';};
 const showRequest=()=>{q('#app').hidden=true;q('#login-panel').hidden=true;q('#recovery-panel').hidden=false;q('#reset-form').hidden=true;q('#recovery-request-form').hidden=false;q('#recovery-email').value=q('#login-email').value;};
 q('#forgot-password').addEventListener('click',()=>{showRequest();q('#recovery-message').textContent='Informe seu e-mail cadastrado para receber um novo link.';});
 q('#recovery-back').addEventListener('click',showLogin);
 q('#recovery-request-form').addEventListener('submit',async event=>{
  event.preventDefault();const button=q('#recovery-send');button.disabled=true;q('#recovery-message').textContent='Solicitando recuperação…';
  try{await requestPasswordRecovery(q('#recovery-email').value);q('#recovery-message').textContent='Se este e-mail estiver cadastrado, você receberá um link. Use o mais recente e confira também a pasta de spam.';}
  catch(error){q('#recovery-message').textContent=error.status===429?'Aguarde alguns minutos antes de solicitar outro link.':error.message;}
  finally{button.disabled=false;}
 });
 q('#reset-form').addEventListener('submit',async event=>{
  event.preventDefault();const password=q('#new-password').value,error=passwordValidation(password,q('#confirm-password').value);if(error){q('#recovery-message').textContent=error;return;}
  q('#reset-submit').disabled=true;q('#recovery-message').textContent='Atualizando senha…';
  try{await completePasswordRecovery(password);showLogin();q('#login-error').textContent='Senha atualizada. Entre com seu e-mail e a nova senha.';}
  catch(error){q('#recovery-message').textContent=error.status===401||error.status===403?'Este link expirou ou já foi utilizado. Solicite um novo link.':error.message;}
  finally{q('#new-password').value='';q('#confirm-password').value='';q('#reset-submit').disabled=false;}
 });
 const callback=recoveryCallback(location.href);
 if(callback){history.replaceState(null,'',callback.cleanUrl);showRequest();q('#recovery-message').textContent=callback.error||'Validando link de recuperação…';if(callback.error)return;
  try{await beginPasswordRecovery(callback);q('#recovery-request-form').hidden=true;q('#reset-form').hidden=false;q('#recovery-message').textContent='Defina sua nova senha. Depois, entre novamente na aplicação.';}
  catch{q('#recovery-message').textContent='Este link expirou ou já foi utilizado. Solicite um novo link abaixo.';}
  return;
 }
 const user=await validateSession();if(user)await onSession();
}
