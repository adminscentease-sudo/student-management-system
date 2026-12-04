document.addEventListener("DOMContentLoaded", async () => {
  "use strict";
  if (!window.SIS || !(await SIS.requireAdmin())) return;
  const render = () => {
    const students = SIS.getStudents();
    const total = students.length;
    const male = students.filter(s => s.sex === "Male").length;
    const female = students.filter(s => s.sex === "Female").length;
    const put = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
    put("dashTotalStudents", total);
    put("dashMaleStudents", male);
    put("dashFemaleStudents", female);
    const addedBody = document.getElementById("recentAddedBody");
    const updatedBody = document.getElementById("recentUpdatedBody");
    const renderRows = (body, rows, third, empty) => {
      if (!body) return;
      body.innerHTML = rows.length ? rows.slice(0,10).map(s => `<tr><td>${SIS.escapeHTML(s.id)}</td><td>${SIS.escapeHTML(s.name)}</td><td>${SIS.escapeHTML(third(s))}</td></tr>`).join("") : `<tr><td colspan="3" style="text-align:center;padding:16px;">${empty}</td></tr>`;
    };
    renderRows(addedBody, [...students].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)), s=>s.course, "No recently added students yet.");
    renderRows(updatedBody, [...students].sort((a,b)=>new Date(b.updatedAt)-new Date(a.updatedAt)).filter(s=>new Date(s.updatedAt)>new Date(s.createdAt)), s=>new Date(s.updatedAt).toLocaleString(), "No recently updated students yet.");
  };
  SIS.ready.then(render).catch(e => console.error(e));
  window.addEventListener("sis:students", render);
  window.addEventListener("storage", event => {
    if ([SIS.STORAGE_KEY, "qcu_sis_database_v2", SIS.RECENT_ADDED_KEY, SIS.RECENT_UPDATED_KEY].includes(event.key)) render();
  });
});