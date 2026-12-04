document.addEventListener("DOMContentLoaded", async () => {
  "use strict";
  if (!window.SIS || !(await SIS.requireAdmin())) return;
  const form = document.getElementById("addStudentForm");
  if (!form) return;
  const $ = id => document.getElementById(id);
  const fields = {
    id: $("student-id"), name: $("full-name"), age: $("age"), sex: $("sex"),
    address: $("address"), contact: $("contact-number"), campus: $("campus"),
    course: $("course"), yearLevel: $("year-level"), section: $("section"),
    academicStanding: $("academic-standing")
  };
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const s = Object.fromEntries(Object.entries(fields).map(([k, el]) => [k, el.value.trim()]));
    s.age = Number(s.age);
    if (Object.values(s).some(v => v === "" || v == null)) {
      alert("Please complete all required fields."); return;
    }
    if (!/^\\d{2}-\\d{4}$/.test(s.id)) {
      alert("Student ID must follow this format: 25-0000 (2 digits, hyphen, 4 digits)."); fields.id.focus(); return;
    }
    if (!Number.isInteger(s.age) || s.age < 16 || s.age > 130) {
      alert("Age must be a whole number from 16 to 130."); fields.age.focus(); return;
    }
    if (!/^09\\d{9}$/.test(s.contact)) {
      alert("Enter exactly 11 digits beginning with 09, e.g. 09123456789."); fields.contact.focus(); return;
    }
    if (!/^(?:[1-4][A-Z]|[A-Z]{2,4}-[1-4][A-Z])$/.test(s.section.toUpperCase())) {
      alert("Section must follow a format such as 1A or SBIT-1A (maximum 7 characters)."); fields.section.focus(); return;
    }
    const sectionYear = Number(s.section.match(/[1-4]/)?.[0]);
    const selectedYear = Number(s.yearLevel.charAt(0));
    if (sectionYear !== selectedYear) {
      alert("The year number in the section must match the selected Year Level."); fields.section.focus(); return;
    }
    s.section = s.section.toUpperCase();
    if (!["Male", "Female", "Intersex", "Prefer not to say"].includes(s.sex)) {
      alert("Please select a valid Sex option."); fields.sex.focus(); return;
    }
    if (!["Regular", "Irregular"].includes(s.academicStanding)) {
      alert("Please select Regular or Irregular academic standing."); fields.academicStanding.focus(); return;
    }

    const now = new Date().toISOString();
    const student = SIS.normalizeStudent({
      ...s, yearSection: `${s.yearLevel} - ${s.section}`,
      academicStanding: s.academicStanding, createdAt: now, updatedAt: now
    });
    try { await SIS.insertStudent(student); SIS.updateLog(SIS.RECENT_ADDED_KEY, student, "added"); alert(`Student ${student.name} was registered successfully.`); form.reset(); window.location.href = "Manage.html"; }
    catch (error) { alert("Could not save student: " + SIS.error(error)); }
  });
});
