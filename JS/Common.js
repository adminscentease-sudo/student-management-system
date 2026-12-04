/* QCU SIS backend: Supabase Auth, Postgres, RLS and Realtime. */
(() => {
  "use strict";
  const SUPABASE_URL = "https://ipjlesklwwgusewrmvjo.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_ppOCuT3m08-NSjls-OVqKw_IGbBAkOt";
  const STORAGE_KEY = "qcu_sis_students_v1";
  const SESSION_KEY = "qcu_sis_admin_session_v1";
  const RECENT_ADDED_KEY = "qcu_sis_recently_added_v1";
  const RECENT_UPDATED_KEY = "qcu_sis_recently_updated_v1";
  const safeArray = key => { try { const x=JSON.parse(localStorage.getItem(key)||"[]"); return Array.isArray(x)?x:[]; } catch { return []; } };
  const today = () => new Date().toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"});
  const normalizeStudent = raw => { const s=raw||{}; return {
    id:String(s.id??s.student_id??s.studentId??"").trim(), name:String(s.name??s.full_name??s.fullName??"").trim(),
    age:s.age===""||s.age==null?"":Number(s.age), sex:String(s.sex||s.gender||""), address:String(s.address||""),
    contact:String(s.contact??s.contact_number??s.contactNumber??""), campus:String(s.campus||""), course:String(s.course||""),
    yearLevel:String(s.yearLevel??s.year_level??""), section:String(s.section||""), yearSection:String(s.yearSection||[s.yearLevel??s.year_level,s.section].filter(Boolean).join(" - ")),
    academicStanding:String(s.academicStanding??s.academic_standing??"Regular"), createdAt:s.createdAt??s.created_at??today(), updatedAt:s.updatedAt??s.updated_at??today()
  }; };
  const toRow = s => ({student_id:s.id,full_name:s.name,age:s.age,sex:s.sex,address:s.address,contact_number:s.contact,campus:s.campus,course:s.course,year_level:s.yearLevel,section:s.section,academic_standing:s.academicStanding||"Regular"});
  let students=[]; let client=null; let currentSession=null; let channel=null;
  const getStudents=()=>students.slice();
  const safeError=e=>e?.message||String(e||"Unknown backend error");
  const requireClient=()=>{if(!client) throw new Error("Supabase is not ready. Refresh the page and try again."); return client;};
  async function loadStudents(){ const c=requireClient(); const {data,error}=await c.from("student_records").select("*").order("created_at",{ascending:false}); if(error) throw error; students=(data||[]).map(normalizeStudent); window.dispatchEvent(new CustomEvent("sis:students",{detail:getStudents()})); return getStudents(); }
  async function saveStudents(next){
    const c=requireClient(), clean=next.map(normalizeStudent);
    if(clean.length){const {error}=await c.from("student_records").upsert(clean.map(toRow),{onConflict:"student_id"});if(error)throw error;}
    await loadStudents(); return getStudents();
  }
  async function insertStudent(s){ const c=requireClient(); const {error}=await c.from("student_records").insert(toRow(normalizeStudent(s))); if(error)throw error; await loadStudents(); }
  async function updateStudent(originalId,s){ const c=requireClient(); const {error}=await c.from("student_records").update(toRow(normalizeStudent(s))).eq("student_id",originalId); if(error)throw error; await loadStudents(); }
  async function deleteStudent(id){const c=requireClient();const {error}=await c.from("student_records").delete().eq("student_id",id);if(error)throw error;await loadStudents();}
  function updateLog(key,student){ const list=safeArray(key).filter(x=>String(x.id).toLowerCase()!==student.id.toLowerCase());list.unshift({id:student.id,name:student.name,course:student.course,lastUpdated:student.updatedAt||today(),addedAt:student.createdAt||today()});localStorage.setItem(key,JSON.stringify(list.slice(0,10))); }
  function removeLogs(id){[RECENT_ADDED_KEY,RECENT_UPDATED_KEY].forEach(k=>localStorage.setItem(k,JSON.stringify(safeArray(k).filter(x=>String(x.id).toLowerCase()!==id.toLowerCase()))));}
  function escapeHTML(v){return String(v??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[ch]));}
  async function refreshAuth(){const c=requireClient();const {data,error}=await c.auth.getSession();if(error)throw error;currentSession=data.session;const user=currentSession?.user; if(!user||user.app_metadata?.role!=="admin"){currentSession=null;return false;} return true;}
  async function requireAdmin(){try{const ok=await refreshAuth();if(!ok){alert("Please sign in with an authorized administrator account.");window.location.replace("Admin.html");return false;}return true;}catch(e){alert("Unable to verify administrator access: "+safeError(e));window.location.replace("Admin.html");return false;}}
  const ready=(async()=>{if(!window.supabase?.createClient)throw new Error("Supabase client library did not load.");client=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});await refreshAuth().catch(()=>false);if(currentSession?.user?.app_metadata?.role==="admin"){await loadStudents();channel=client.channel("student-records-live").on("postgres_changes",{event:"*",schema:"public",table:"student_records"},()=>loadStudents().catch(e=>console.error(e))).subscribe();}window.dispatchEvent(new Event("sis:ready"));return client;})();
  window.SIS={STORAGE_KEY,SESSION_KEY,RECENT_ADDED_KEY,RECENT_UPDATED_KEY,today,normalizeStudent,getStudents,saveStudents,insertStudent,updateStudent,deleteStudent,updateLog,removeLogs,requireAdmin,escapeHTML,safeArray,ready,get client(){return client;},get session(){return currentSession;},error:safeError};
})();
