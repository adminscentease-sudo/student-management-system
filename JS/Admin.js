document.addEventListener("DOMContentLoaded",()=>{
  "use strict";
  const $=id=>document.getElementById(id), form=$("adminLoginForm"), message=$("loginMessage"), logout=$("adminLogoutBtn");
  const setMessage=(t,ok=false)=>{if(message){message.textContent=t;message.style.color=ok?"#15803d":"#dc2626";}};
  const render=()=>{const user=SIS.session?.user, status=$("infoStatus");if($("infoUsername"))$("infoUsername").textContent=user?.email||"—";if($("infoAccessLevel"))$("infoAccessLevel").textContent=user?.app_metadata?.role==="admin"?"System Administrator":"Restricted";if(status){status.textContent=user?.app_metadata?.role==="admin"?"Logged In":"Logged Out";status.className=`status-badge ${user?.app_metadata?.role==="admin"?"status-active":"status-inactive"}`;}if(logout)logout.disabled=!user;};
  SIS.ready.then(render).catch(e=>setMessage(SIS.error(e)));
  form?.addEventListener("submit",async event=>{event.preventDefault();const email=$("adminUsername").value.trim(),password=$("adminPassword").value;try{const {data,error}=await SIS.client.auth.signInWithPassword({email,password});if(error)throw error;if(data.user?.app_metadata?.role!=="admin"){await SIS.client.auth.signOut();throw new Error("This account is not assigned the admin role. Ask the project owner to set app_metadata.role = admin.");}setMessage("Login successful. Opening dashboard…",true);setTimeout(()=>location.href="Board.html",350);}catch(e){setMessage(SIS.error(e));} });
  logout?.addEventListener("click",async()=>{try{const {error}=await SIS.client.auth.signOut();if(error)throw error;setMessage("You have been logged out.",true);render();}catch(e){setMessage(SIS.error(e));}});
});
