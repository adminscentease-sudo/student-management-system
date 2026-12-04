document.addEventListener("DOMContentLoaded", async () => {
  "use strict";
  if (!window.SIS || !(await SIS.requireAdmin())) return;
  const body = document.getElementById("recentUpdatedBody");
  if (!body) return;
  const render = () => {
    const rows = SIS.getStudents().filter(s => new Date(s.updatedAt) > new Date(s.createdAt)).sort((a,b)=>new Date(b.updatedAt)-new Date(a.updatedAt)).slice(0,10);
    body.innerHTML = rows.length ? rows.map(s => `<tr><td>${SIS.escapeHTML(s.id)}</td><td>${SIS.escapeHTML(s.name)}</td><td>${SIS.escapeHTML(new Date(s.updatedAt).toLocaleString())}</td></tr>`).join("") : `<tr><td colspan="3" style="text-align:center;">No recently updated students yet.</td></tr>`;
  };
  SIS.ready.then(render).catch(e => console.error(e));
  window.addEventListener("sis:students", render);
  window.addEventListener("storage",e => { if (e.key===SIS.STORAGE_KEY || e.key===SIS.RECENT_UPDATED_KEY) render(); });
});