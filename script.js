const i18n = {
  ar: {
    appTitle:"نظام إدارة المواعيد", total:"إجمالي المواعيد", done:"تم الحضور", upcoming:"قادمة",
    all:"الكل", today:"اليوم", cancelled:"ملغي", add:"إضافة موعد", patient:"اسم المريض",
    phone:"الجوال", date:"التاريخ", time:"الوقت", visitType:"نوع الزيارة", status:"الحالة",
    actions:"إجراءات", notes:"ملاحظات", cancel:"إلغاء", save:"حفظ", edit:"تعديل الموعد",
    noData:"لا توجد مواعيد", added:"تم إضافة الموعد", updated:"تم تعديل الموعد", deleted:"تم حذف الموعد",
    required:"يرجى تعبئة الحقول المطلوبة", confirmDelete:"هل أنت متأكد من حذف هذا الموعد؟",
    checkup:"كشف", followup:"مراجعة", consult:"استشارة"
  },
  en: {
    appTitle:"Appointment System", total:"Total Appointments", done:"Completed", upcoming:"Upcoming",
    all:"All", today:"Today", cancelled:"Cancelled", add:"Add Appointment", patient:"Patient Name",
    phone:"Phone", date:"Date", time:"Time", visitType:"Visit Type", status:"Status",
    actions:"Actions", notes:"Notes", cancel:"Cancel", save:"Save", edit:"Edit Appointment",
    noData:"No appointments", added:"Appointment added", updated:"Appointment updated", deleted:"Appointment deleted",
    required:"Please fill required fields", confirmDelete:"Delete this appointment?",
    checkup:"Checkup", followup:"Follow-up", consult:"Consultation"
  }
};

let lang = localStorage.getItem("clinic_lang") || "ar";
let currentFilter = "all";
function t(k){ return i18n[lang][k] || k; }

function applyLang(){
  document.getElementById("htmlRoot").lang = lang;
  document.getElementById("htmlRoot").dir = lang === "ar" ? "rtl" : "ltr";
  document.getElementById("langBtn").textContent = lang === "ar" ? "English" : "عربي";
  document.getElementById("bootstrapCSS").href = lang === "ar"
    ? "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.rtl.min.css"
    : "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css";
  document.querySelectorAll("[data-i18n]").forEach(el=>{
    const key = el.getAttribute("data-i18n");
    if(i18n[lang][key]) el.textContent = i18n[lang][key];
  });
  const vt = document.getElementById("visitType");
  if(vt){ vt.options[0].text=t("checkup"); vt.options[1].text=t("followup"); vt.options[2].text=t("consult"); }
  const st = document.getElementById("status");
  if(st){ st.options[0].text=t("upcoming"); st.options[1].text=t("done"); st.options[2].text=t("cancelled"); }
  renderAppointments();
}

function toggleLang(){ lang = lang==="ar"?"en":"ar"; localStorage.setItem("clinic_lang",lang); applyLang(); }

function getAppointments(){ return JSON.parse(localStorage.getItem("appointments"))||[]; }
function saveAppointments(d){ localStorage.setItem("appointments",JSON.stringify(d)); }
function showToast(m,type="success"){
  const el=document.getElementById("liveToast");
  document.getElementById("toastMessage").textContent=m;
  el.className=`toast align-items-center text-bg-${type} border-0`;
  new bootstrap.Toast(el,{delay:2500}).show();
}
function getStatusBadge(s){
  if(s==="تم") return `<span class="badge bg-success">${t("done")}</span>`;
  if(s==="ملغي") return `<span class="badge bg-danger">${t("cancelled")}</span>`;
  return `<span class="badge bg-primary">${t("upcoming")}</span>`;
}
function updateStats(list){
  document.getElementById("totalCount").textContent=list.length;
  document.getElementById("doneCount").textContent=list.filter(a=>a.status==="تم").length;
  document.getElementById("pendingCount").textContent=list.filter(a=>a.status==="قادم"||!a.status).length;
}
function getToday(){ return new Date().toISOString().split("T")[0]; }
function setFilter(f){ currentFilter=f; document.querySelectorAll(".filter-btn").forEach(b=>b.classList.toggle("active",b.dataset.filter===f)); renderAppointments(); }

function renderAppointments(){
  let list=getAppointments(); updateStats(list);
  if(currentFilter==="today") list=list.filter(a=>a.date===getToday());
  else if(currentFilter!=="all") list=list.filter(a=>(a.status||"قادم")===currentFilter);
  const tbody=document.getElementById("appointmentsTable"); tbody.innerHTML="";
  if(!list.length){ tbody.innerHTML=`<tr><td colspan="7" class="text-center text-muted py-4">${t("noData")}</td></tr>`; return; }
  list.sort((a,b)=> a.date!==b.date ? a.date.localeCompare(b.date) : a.time.localeCompare(b.time));
  const all=getAppointments();
  list.forEach(item=>{
    const idx=all.findIndex(a=>a.patientName===item.patientName&&a.date===item.date&&a.time===item.time&&a.phone===item.phone);
    tbody.innerHTML+=`<tr>
      <td class="fw-medium">${item.patientName}</td>
      <td>${item.phone||"—"}</td>
      <td>${item.date}</td>
      <td>${item.time}</td>
      <td>${item.visitType}</td>
      <td>${getStatusBadge(item.status||"قادم")}</td>
      <td class="text-center">
        <button class="btn btn-sm btn-outline-primary" onclick="editAppointment(${idx})"><i class="bi bi-pencil"></i></button>
        <button class="btn btn-sm btn-outline-danger" onclick="deleteAppointment(${idx})"><i class="bi bi-trash"></i></button>
      </td></tr>`;
  });
}

function openAddModal(){
  document.getElementById("modalTitle").textContent=t("add");
  document.getElementById("appointmentId").value="";
  document.getElementById("patientName").value="";
  document.getElementById("phone").value="";
  document.getElementById("appointmentDate").value=getToday();
  document.getElementById("appointmentTime").value="";
  document.getElementById("visitType").value="كشف";
  document.getElementById("status").value="قادم";
  document.getElementById("notes").value="";
}
function saveAppointment(){
  const id=document.getElementById("appointmentId").value;
  const patientName=document.getElementById("patientName").value.trim();
  const date=document.getElementById("appointmentDate").value;
  const time=document.getElementById("appointmentTime").value;
  if(!patientName||!date||!time){ showToast(t("required"),"danger"); return; }
  const obj={
    patientName, phone:document.getElementById("phone").value.trim(),
    date, time, visitType:document.getElementById("visitType").value,
    status:document.getElementById("status").value, notes:document.getElementById("notes").value.trim()
  };
  const list=getAppointments();
  if(id===""){ list.push(obj); showToast(t("added")); } else { list[id]=obj; showToast(t("updated")); }
  saveAppointments(list); renderAppointments();
  bootstrap.Modal.getInstance(document.getElementById("appointmentModal")).hide();
}
function editAppointment(i){
  const item=getAppointments()[i]; if(!item) return;
  document.getElementById("modalTitle").textContent=t("edit");
  document.getElementById("appointmentId").value=i;
  document.getElementById("patientName").value=item.patientName;
  document.getElementById("phone").value=item.phone||"";
  document.getElementById("appointmentDate").value=item.date;
  document.getElementById("appointmentTime").value=item.time;
  document.getElementById("visitType").value=item.visitType;
  document.getElementById("status").value=item.status||"قادم";
  document.getElementById("notes").value=item.notes||"";
  new bootstrap.Modal(document.getElementById("appointmentModal")).show();
}
function deleteAppointment(i){
  if(!confirm(t("confirmDelete"))) return;
  const list=getAppointments(); list.splice(i,1); saveAppointments(list); renderAppointments(); showToast(t("deleted"),"danger");
}
document.addEventListener("DOMContentLoaded", ()=>{ applyLang(); });
