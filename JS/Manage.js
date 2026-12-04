document.addEventListener("DOMContentLoaded", async () => {
  "use strict";
  if (!window.SIS || !(await SIS.requireAdmin())) return;
  const $ = id => document.getElementById(id);
  const body = $("studentRows"), search = $("keywordInput");
  const campusFilter = $("campusFilter"), courseFilter = $("courseFilter");
  const yearFilter = $("yearSectionFilter"), standingFilter = $("standingFilter");
  const reset = $("clearFiltersBtn"), prev = $("prevBtn"), next = $("nextBtn");
  const pageInfo = $("pageIndicator"), pageSize = $("pageSize");
  const viewModal = $("detailsModal"), editModal = $("updateModal"), form = $("updateForm");
  let page = 1, editingId = null;
  const ids = ["uId","uName","uAge","uSex","uAddress","uContact","uCampus","uCourse","uYearLevel","uSection","uStanding"];
  const el = Object.fromEntries(ids.map(id => [id, $(id)]));
  const show = modal => { modal?.classList.add("open"); modal?.setAttribute("aria-hidden","false"); };
  const hide = modal => { modal?.classList.remove("open"); modal?.setAttribute("aria-hidden","true"); };
  const val = id => $(id)?.value.trim() || "";
  const filtered = () => {
    const q = (search?.value || "").trim().toLowerCase();
    return SIS.getStudents().filter(s =>
      (!q || s.id.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)) &&
      (!campusFilter?.value || s.campus === campusFilter.value) &&
      (!courseFilter?.value || s.course === courseFilter.value) &&
      (!yearFilter?.value || `${s.yearLevel} ${s.section} ${s.yearSection}`.toLowerCase().includes(yearFilter.value.toLowerCase())) &&
      (!standingFilter?.value || s.academicStanding === standingFilter.value)
    );
  };
  const render = () => {
    const all = SIS.getStudents(), rows = filtered(), size = Number(pageSize?.value || 10);
    const pages = Math.max(1, Math.ceil(rows.length / size));
    page = Math.min(page, pages);
    if (!rows.length) {
      const searched = [search?.value,campusFilter?.value,courseFilter?.value,yearFilter?.value,standingFilter?.value].some(Boolean);
      body.innerHTML = `<tr><td colspan="7" class="empty-state">${all.length ? (searched ? "No students match your search." : "No student records found.") : "No student records available yet. Add your first student to get started."}</td></tr>`;
    } else {
      body.innerHTML = rows.slice((page-1)*size,page*size).map(s => `<tr data-id="${SIS.escapeHTML(s.id)}">
        <td>${SIS.escapeHTML(s.id)}</td><td>${SIS.escapeHTML(s.name)}</td>
        <td>${SIS.escapeHTML(s.address)}</td><td>${SIS.escapeHTML(s.contact)}</td>
        <td>${SIS.escapeHTML(s.age)}</td>
        <td>${SIS.escapeHTML(s.course)}</td><td>
          <button type="button" class="btn-view">View</button>
          <button type="button" class="btn-update">Edit</button>
          <button type="button" class="btn-delete">Delete</button></td></tr>`).join("");
    }
    if (pageInfo) pageInfo.textContent = rows.length ? `Page ${page} of ${pages} (${rows.length} records)` : "Page 0 of 0";
    if (prev) prev.disabled = page <= 1;
    if (next) next.disabled = page >= pages || !rows.length;
  };
  [search,campusFilter,courseFilter,yearFilter,standingFilter,pageSize].forEach(x => {
    x?.addEventListener(x === search || x === yearFilter ? "input" : "change", () => { page = 1; render(); });
  });
  reset?.addEventListener("click", () => {
    [search,campusFilter,courseFilter,yearFilter,standingFilter].forEach(x => { if (x) x.value = ""; });
    if (pageSize) pageSize.value = "10";
    page = 1; render();
  });
  prev?.addEventListener("click", () => { if (page > 1) { page--; render(); } });
  next?.addEventListener("click", () => { page++; render(); });
  body?.addEventListener("click", async event => {
    const button = event.target.closest("button"), row = button?.closest("tr");
    if (!button || !row) return;
    const student = SIS.getStudents().find(s => s.id === row.dataset.id);
    if (!student) return;
    if (button.classList.contains("btn-delete")) {
      if (!confirm(`Delete ${student.name} (${student.id})? This cannot be undone.`)) return;
      try { await SIS.deleteStudent(student.id); SIS.removeLogs(student.id); render(); } catch (error) { alert("Delete failed: " + SIS.error(error)); } return;
    }
    if (button.classList.contains("btn-view")) {
      const map = {dId:student.id,dName:student.name,dAddress:student.address,dContact:student.contact,dAge:student.age,dSex:student.sex,dCampus:student.campus,dCourse:student.course,dYearSection:student.yearSection,dStanding:student.academicStanding};
      Object.entries(map).forEach(([id,v]) => { if ($(id)) $(id).textContent = v || "—"; });
      show(viewModal); return;
    }
    if (button.classList.contains("btn-update")) {
      editingId = student.id;
      const values = {uId:student.id,uName:student.name,uAge:student.age,uSex:student.sex,uAddress:student.address,uContact:student.contact,uCampus:student.campus,uCourse:student.course,uYearLevel:student.yearLevel,uSection:student.section,uStanding:student.academicStanding};
      Object.entries(values).forEach(([id,v]) => { if (el[id]) el[id].value = v ?? ""; });
      show(editModal);
    }
  });
  form?.addEventListener("submit", async event => {
    event.preventDefault();
    const s = {
      id:val("uId"), name:val("uName"), age:Number(val("uAge")), sex:val("uSex"),
      address:val("uAddress"), contact:val("uContact"), campus:val("uCampus"),
      course:val("uCourse"), yearLevel:val("uYearLevel"), section:val("uSection"),
      academicStanding:val("uStanding")
    };
    if (Object.values(s).some(v => v === "" || v == null)) { alert("Complete all required fields."); return; }
    if (!/^\d{2}-\d{4}$/.test(s.id)) { alert("Student ID must follow this format: 25-0000 (2 digits, hyphen, 4 digits)."); el.uId.focus(); return; }
    if (!Number.isInteger(s.age) || s.age < 16 || s.age > 130) { alert("Age must be a whole number from 16 to 130."); el.uAge.focus(); return; }
    if (!/^09\d{9}$/.test(s.contact)) { alert("Enter exactly 11 digits beginning with 09, e.g. 09123456789."); el.uContact.focus(); return; }
    if (!/^(?:[1-4][A-Z]|[A-Z]{2,4}-[1-4][A-Z])$/.test(s.section.toUpperCase())) { alert("Section must follow a format such as 1A or SBIT-1A (maximum 7 characters)."); el.uSection.focus(); return; }
    const sectionYear = Number(s.section.match(/[1-4]/)?.[0]);
    if (sectionYear !== Number(s.yearLevel.charAt(0))) { alert("The year number in the section must match the selected Year Level."); el.uSection.focus(); return; }
    s.section = s.section.toUpperCase();
    if (!["Male","Female","Intersex","Prefer not to say"].includes(s.sex)) { alert("Select a valid Sex option."); return; }
    const students = SIS.getStudents(), existing = students.find(x => x.id === editingId);
    if (!existing) return;
    if (students.some(x => x.id.toLowerCase() !== editingId.toLowerCase() && x.id.toLowerCase() === s.id.toLowerCase())) { alert("Student ID already exists."); return; }
    const updated = SIS.normalizeStudent({...existing,...s,yearSection:`${s.yearLevel} - ${s.section}`});
    try { await SIS.updateStudent(editingId, updated); hide(editModal); page = 1; render(); alert("Student record updated successfully."); } catch (error) { alert("Update failed: " + SIS.error(error)); }
  });
  $("closeDetailsBtn")?.addEventListener("click", () => hide(viewModal));
  $("cancelUpdateBtn")?.addEventListener("click", () => hide(editModal));
  [viewModal,editModal].forEach(modal => modal?.addEventListener("click",e => { if (e.target === modal) hide(modal); }));
  document.addEventListener("keydown",e => { if (e.key === "Escape") { hide(viewModal); hide(editModal); } });
  window.addEventListener("storage",e => { if (e.key === SIS.STORAGE_KEY || e.key === "qcu_sis_database_v2") render(); });
  SIS.ready.then(() => { render(); }).catch(error => alert("Backend error: " + SIS.error(error)));
  window.addEventListener("sis:students", render);
});