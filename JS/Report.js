document.addEventListener("DOMContentLoaded", async () => {
  "use strict";
  if (!window.SIS || !(await SIS.requireAdmin())) return;
  const $ = id => document.getElementById(id);
  const body = $("reportTableBody"), campus = $("reportCampus"), course = $("reportCourse"), year = $("reportYearSection"), standing = $("reportStanding");
  const summary = $("activeFilterSummary"), total = $("totalReportRecords");
  const filters = () => SIS.getStudents().filter(s =>
    (!campus.value || s.campus === campus.value) &&
    (!course.value || s.course === course.value) &&
    (!standing.value || s.academicStanding === standing.value) &&
    (!year.value.trim() || `${s.yearLevel} ${s.section} ${s.yearSection}`.toLowerCase().includes(year.value.trim().toLowerCase()))
  );
  const render = () => {
    const rows = filters();
    if (summary) summary.textContent = `Showing: ${campus.value || "All Campuses"} • ${course.value || "All Courses"} • ${year.value.trim() || "All Year & Sections"} • ${standing.value || "All Standings"}`;
    if (total) total.textContent = rows.length;
    body.innerHTML = rows.length ? rows.map(s => `<tr>
      <td>${SIS.escapeHTML(s.id)}</td><td>${SIS.escapeHTML(s.name)}</td>
      <td>${SIS.escapeHTML(s.campus)}</td><td>${SIS.escapeHTML(s.course)}</td>
      <td>${SIS.escapeHTML(s.yearSection)}</td><td>${SIS.escapeHTML(s.academicStanding)}</td></tr>`).join("")
      : `<tr><td colspan="6" style="text-align:center;padding:20px;">${SIS.getStudents().length ? "No student records found." : "No student records available yet. Add your first student to get started."}</td></tr>`;
  };
  [$("applyReportFiltersBtn"),campus,course,year,standing].forEach(x => x?.addEventListener(x === year ? "input" : "click", render));
  [campus,course,standing].forEach(x => x?.addEventListener("change",render));
  $("resetReportFiltersBtn")?.addEventListener("click",() => { campus.value=""; course.value=""; year.value=""; standing.value=""; render(); });
  $("exportReportCsvBtn")?.addEventListener("click",() => {
    const rows = filters();
    if (!rows.length) { alert("There are no records to export."); return; }
    const quote = v => `"${String(v ?? "").replace(/"/g,'""')}"`;
    const columns = ["Student ID","Full Name","Age","Sex","Address","Contact Number","Campus","Course","Year & Section","Academic Standing"];
    const data = rows.map(s => [s.id,s.name,s.age,s.sex,s.address,s.contact,s.campus,s.course,s.yearSection,s.academicStanding]);
    const csv = "\uFEFF" + [columns,...data].map(r => r.map(quote).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
    const a = document.createElement("a"); a.href=url; a.download="QCU_Student_Reports.csv"; a.click(); URL.revokeObjectURL(url);
  });
  $("printReportBtn")?.addEventListener("click",() => { $("reportDate").textContent=SIS.today(); window.print(); });
  window.addEventListener("storage",e => { if (e.key===SIS.STORAGE_KEY || e.key==="qcu_sis_database_v2") render(); });
  $("reportDate").textContent = SIS.today(); SIS.ready.then(render).catch(e => console.error(e)); window.addEventListener("sis:students", render);
});