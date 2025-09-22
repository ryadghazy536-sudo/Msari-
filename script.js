// ====================
// دوال مساعدة للتخزين
// ====================
function getData(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// ====================
// إدارة طالبي الوظائف
// ====================
const seekerForm = document.getElementById("seekerForm");
const seekersList = document.getElementById("seekersList");

if (seekerForm) {
  seekerForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const age = document.getElementById("age").value;
    const gender = document.getElementById("gender").value;
    const email = document.getElementById("email").value;
    const phone = document.getElementById("phone").value;
    const cvFile = document.getElementById("cv").files[0];
    const photoFile = document.getElementById("photo").files[0];

    const readerPhoto = new FileReader();
    const readerCV = new FileReader();

    readerPhoto.onload = function () {
      let photoURL = readerPhoto.result;

      readerCV.onload = function () {
        let cvURL = readerCV.result;

        const newSeeker = { name, age, gender, email, phone, photoURL, cvURL };

        let seekers = getData("seekers");
        seekers.push(newSeeker);
        saveData("seekers", seekers);

        displaySeekers();
        seekerForm.reset();
        showToast(); // ✅ إظهار Toast بعد الحفظ
      };

      if (cvFile) readerCV.readAsDataURL(cvFile);
    };

    if (photoFile) readerPhoto.readAsDataURL(photoFile);
  });
}

function displaySeekers() {
  if (!seekersList) return;
  seekersList.innerHTML = "";
  let seekers = getData("seekers");

  seekers.forEach((s, index) => {
    seekersList.innerHTML += `
      <div class="col-md-4 mb-3">
        <div class="card p-3 text-center">
          <img src="${s.photoURL}" alt="صورة" class="img-fluid rounded-circle mb-2" style="width:80px;height:80px;object-fit:cover;">
          <h5>${s.name}</h5>
          <p>${s.age} سنة - ${s.gender}</p>
          <button class="btn btn-warning text-white btn-sm" onclick="viewSeeker(${index})" data-bs-toggle="modal" data-bs-target="#seekerModal">عرض التفاصيل</button>
        </div>
      </div>
    `;
  });
}

// ✅ عرض تفاصيل طالب وظيفة داخل الـModal
function viewSeeker(index) {
  let seekers = getData("seekers");
  let s = seekers[index];
  document.getElementById("seekerModalBody").innerHTML = `
    <div class="text-center">
      <img src="${s.photoURL}" class="img-fluid rounded-circle mb-3" style="width:100px;height:100px;object-fit:cover;">
      <h5>${s.name}</h5>
      <p>العمر: ${s.age}</p>
      <p>الجنس: ${s.gender}</p>
      <p>البريد: ${s.email}</p>
      <p>الهاتف: ${s.phone}</p>
      <a href="${s.cvURL}" target="_blank" class="btn btn-outline-warning">عرض السيرة الذاتية</a>
    </div>
  `;
}

if (seekersList) displaySeekers();

// ====================
// إدارة إعلانات الشركات
// ====================
const companyForm = document.getElementById("companyForm");
const companiesList = document.getElementById("companiesList");
const jobsList = document.getElementById("jobsList");

if (companyForm) {
  companyForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const companyName = document.getElementById("companyName").value;
    const companyLocation = document.getElementById("companyLocation").value;
    const companyContact = document.getElementById("companyContact").value;
    const jobTitle = document.getElementById("jobTitle").value;
    const companyLogo = document.getElementById("companyLogo").files[0];

    const readerLogo = new FileReader();

    readerLogo.onload = function () {
      let logoURL = readerLogo.result;

      const newCompany = { companyName, companyLocation, companyContact, jobTitle, logoURL };

      let companies = getData("companies");
      companies.push(newCompany);
      saveData("companies", companies);

      displayCompanies();
      displayJobs();
      companyForm.reset();
      showToast(); // ✅ إظهار Toast بعد الحفظ
    };

    if (companyLogo) readerLogo.readAsDataURL(companyLogo);
  });
}

function displayCompanies() {
  if (!companiesList) return;
  companiesList.innerHTML = "";
  let companies = getData("companies");

  companies.forEach((c) => {
    companiesList.innerHTML += `
      <div class="col-md-4 mb-3">
        <div class="card p-3 text-center">
          ${c.logoURL ? `<img src="${c.logoURL}" alt="شعار" class="img-fluid rounded mb-2"
               style="width:80px;height:80px;object-fit:cover;">` : ""}
          <h5>${c.companyName}</h5>
          <p><i class="fa fa-map-marker-alt"></i> ${c.companyLocation}</p>
          <p><i class="fa fa-phone"></i> ${c.companyContact}</p>
          <p><strong>${c.jobTitle}</strong></p>
        </div>
      </div>
    `;
  });
}

if (companiesList) displayCompanies();

function displayJobs() {
  if (!jobsList) return;

  jobsList.innerHTML = "";

  // جلب الشركات من localStorage بدل الاعتماد على getData
  let companies = JSON.parse(localStorage.getItem("companies") || "[]");

  if (companies.length === 0) {
    jobsList.innerHTML = `<div class="col-12"><p class="text-muted">لا توجد وظائف حالياً.</p></div>`;
    return;
  }

  companies.forEach((c) => {
    jobsList.innerHTML += `
      <div class="col-md-4 mb-3">
        <div class="card p-3 text-center">
          ${c.logoURL ? `<img src="${c.logoURL}" alt="${c.companyName}" class="img-fluid rounded mb-2"
               style="width:120px;height:120px;object-fit:cover;">` : ""}
          <h5>${c.jobTitle}</h5>
          <p>${c.companyName} - ${c.companyLocation}</p>
          <p>تواصل: ${c.companyContact}</p>
          <a href="#" class="btn btn-outline-warning btn-sm btn-view">عرض التفاصيل</a>
          <a href="#" class="btn btn-warning text-white btn-sm btn-apply">تقديم</a>
        </div>
      </div>
    `;
  });
}

if (document.getElementById("jobsList")) {
  displayJobs();
}


// ====================
// عرض أحدث 3 في الرئيسية
// ====================

const latestJobs = document.getElementById("latestJobs");
if (latestJobs) {
  let companies = getData("companies").slice(-3).reverse();
  companies.forEach((c) => {
    latestJobs.innerHTML += `
      <div class="col-md-4 mb-3">
        <div class="card p-3 text-center">
          ${c.logoURL ? `<img src="${c.logoURL}" alt="${c.companyName}" 
            class="img-fluid mb-2" style="max-height:100px; object-fit:contain;">` : ""}
          <h5>${c.jobTitle}</h5>
          <p>${c.companyName} - ${c.companyLocation}</p>
          <p>تواصل: ${c.companyContact}</p>
          <a href="#" class="btn btn-outline-warning btn-sm btn-view">عرض التفاصيل</a>
          <a href="#" class="btn btn-warning text-white btn-sm btn-apply">تقديم</a>
        </div>
      </div>
    `;
  });
}


const latestSeekers = document.getElementById("latestSeekers");
if (latestSeekers) {
  let seekers = getData("seekers").slice(-3).reverse();
  seekers.forEach((s) => {
    latestSeekers.innerHTML += `
      <div class="col-md-4 mb-3">
        <div class="card p-3 text-center">
          <img src="${s.photoURL}" class="img-fluid rounded-circle mb-2" style="width:70px;height:70px;object-fit:cover;">
          <h6>${s.name}</h6>
          <p>${s.age} سنة - ${s.gender}</p>
          <a href="seekers.html" class="btn btn-outline-warning btn-sm">عرض المزيد</a>
        </div>
      </div>
    `;
  });
}

// ====================
// ✅ دالة إظهار Toast
// ====================
function showToast() {
  let toastEl = document.getElementById("successToast");
  if (toastEl) {
    let toast = new bootstrap.Toast(toastEl);
    toast.show();
  }
}
document.addEventListener("click", function (e) {
  // زر عرض التفاصيل
  if (e.target.classList.contains("btn-view")) {
    e.preventDefault();
    
    const card = e.target.closest(".card");
    const title = card.querySelector("h5").textContent;
    const logo = card.querySelector("img")?.src || "";

    // جمع كل الفقرات
    const paragraphs = card.querySelectorAll("p");
    let details = "";
    paragraphs.forEach(p => {
      details += `<p>${p.textContent}</p>`;
    });

    document.getElementById("jobDetailsContent").innerHTML = `
      <img src="${logo}" class="img-fluid mb-2" style="max-height:100px;object-fit:contain;">
      <h5>${title}</h5>
      ${details}
    `;

    new bootstrap.Modal(document.getElementById("jobDetailsModal")).show();
  }

  // زر التقديم
  if (e.target.classList.contains("btn-apply")) {
    e.preventDefault();
    new bootstrap.Modal(document.getElementById("applyModal")).show();
  }
});


// معالجة نموذج التقديم
document.getElementById("applyForm")?.addEventListener("submit", function (e) {
  e.preventDefault();
  alert("✅ تم إرسال طلبك بنجاح!");
  bootstrap.Modal.getInstance(document.getElementById("applyModal")).hide();
});
// ====================
// ✅ التحقق من تسجيل الدخول
// ====================
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value.trim();

    // التحقق من البريد
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      alert("❌ الرجاء إدخال بريد إلكتروني صحيح");
      return;
    }

    // التحقق من طول كلمة المرور
    if (password.length < 6) {
      alert("❌ كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      return;
    }

    // ✅ إذا البيانات صحيحة
    alert("✅ تسجيل الدخول ناجح! مرحباً بك");
    window.location.href = "index.html"; // تحويل للصفحة الرئيسية
  });
}

