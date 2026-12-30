
const SUBJECTS = {
  "MATEMATIKA": ["Miss Nafilah", "Miss Rara", "Miss Wantini"],
  "FISIKA": ["Miss Kiki", "Miss Putri"],
  "KIMIA": ["Miss Pijri", "Miss Nisa", "Miss Aulia"],
  "PJOK": ["Pak Thofan"],
  "INFORMATIKA": ["Pak Rendy"],
  "PKN": ["Miss Lydia"],
  "SENI BUDAYA": ["Pak Bayu"],
  "SEJARAH": ["Pak Bekti"],
  "SOSIOLOGI": ["Pak Alif"],
  "GEOGRAFI": ["Pak Alif"],
  "B.INGGRIS": ["Miss Bianca", "Mr. Wildan"],
  "PAI": ["Pak Hafiz", "Pak Kastal", "Pak Zul"],
  "BTA": ["Pak Kastal", "Pak Hafiz"],
  "B.INDONESIA": ["Bu Susan", "Miss Laily"],
  "BIOLOGI": ["Miss Safitri", "Miss Octa", "Pak Fikri"],
  "EKONOMI": ["Miss Zaqi"],
  "BK": ["Pak Ghafuri"]
};

// PASSWORD GURU
const TEACHER_PASSWORDS = {
  "Miss Nafilah": "NafMath!26",
  "Miss Rara": "RaraMath!26",
  "Miss Wantini": "Wantini!26",
  "Miss Kiki": "KikiFsk!26",
  "Miss Putri": "PutriFsk!26",
  "Miss Pijri": "PijriKim!26",
  "Miss Nisa": "NisaKim!26",
  "Miss Aulia": "AuliaKim!26",
  "Pak Thofan": "ThofanPJ!26",
  "Pak Rendy": "RendyInfo!26",
  "Miss Lydia": "LydiaPKN!26",
  "Pak Bayu": "BayuSeni!26",
  "Pak Bekti": "BektiSej!26",
  "Pak Alif": "AlifGeo!26",
  "Miss Bianca": "BiancaEng!26",
  "Mr. Wildan": "WildanEng!26",
  "Pak Hafiz": "HafizPAI!26",
  "Pak Kastal": "KastalPAI!26",
  "Pak Zul": "ZulPAI!26",
  "Bu Susan": "SusanInd!26",
  "Miss Laily": "LailyInd!26",
  "Miss Safitri": "SafitriBio!26",
  "Miss Octa": "OctaBio!26",
  "Pak Fikri": "FikriBio!26",
  "Miss Zaqi": "ZaqiEko!26",
  "Pak Ghafuri": "GhafuriBK!26"
};

// SATU PASSWORD UNTUK SEMUA ADMIN
const ADMIN_PASSWORD = "SORAAdmin!26";

const STORAGE_KEY = "sora_feedback_demo_v1";

let currentRole = null;
let currentUser = null;
let selectedRating = 0;

const $ = id => document.getElementById(id);

// NAVIGASI HALAMAN
function showPage(id) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  $(id).classList.add("active");
  $("topBack").hidden = id === "welcome";
}

function goBack() {
  const active = document.querySelector(".page.active")?.id;

  if (active === "dashboard") {
    logout();
  } else if (active === "login" || active === "student") {
    showPage("roles");
  } else {
    showPage("welcome");
  }
}

// HALAMAN SISWA
function openStudent() {
  selectedRating = 0;
  $("feedbackForm").reset();
  updateRating();
  showPage("student");
}

// HALAMAN LOGIN
function openLogin(role) {
  currentRole = role;

  $("loginError").textContent = "";
  $("password").value = "";

  $("adminNameWrap").hidden = role !== "admin";
  $("teacherNameWrap").hidden = role !== "teacher";

  $("loginTitle").textContent =
    role === "admin" ? "Login Admin" : "Login Guru";

  $("loginEyebrow").textContent =
    role === "admin" ? "AREA ADMINISTRATOR" : "AREA GURU";

  $("loginDesc").textContent =
    role === "admin"
      ? "Masuk untuk mengelola seluruh aspirasi SORA."
      : "Masuk untuk melihat aspirasi yang ditujukan kepadamu.";

  showPage("login");
}

// PENYIMPANAN ASPIRASI
function getFeedback() {
  try {
    return JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );
  } catch {
    return [];
  }
}

function saveFeedback(items) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(items)
  );
}

// NOTIFIKASI
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
}

// RATING BINTANG
function updateRating() {
  document.querySelectorAll("#ratingChoices button")
    .forEach(button => {
      button.classList.toggle(
        "selected",
        Number(button.dataset.rate) <= selectedRating
      );
    });

  $("ratingText").textContent = selectedRating
    ? `${selectedRating} dari 5`
    : "Pilih 1–5";
}

// MENCEGAH TEKS HTML MASUK SEBAGAI KODE
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

// MEMUNCULKAN DAFTAR MAPEL
Object.keys(SUBJECTS).forEach(subject => {
  $("subject").add(new Option(subject, subject));
});

// MEMUNCULKAN DAFTAR GURU DI LOGIN
Object.keys(TEACHER_PASSWORDS).sort().forEach(name => {
  $("teacherName").add(new Option(name, name));
});

// PILIH GURU SESUAI MAPEL
$("subject").addEventListener("change", () => {
  const subject = $("subject").value;
  const teacher = $("teacher");

  teacher.innerHTML = '<option value="">Pilih guru</option>';

  (SUBJECTS[subject] || []).forEach(name => {
    teacher.add(new Option(name, name));
  });

  teacher.disabled = !subject;
});

// PILIH BINTANG
$("ratingChoices").addEventListener("click", event => {
  const button = event.target.closest("button[data-rate]");
  if (!button) return;

  selectedRating = Number(button.dataset.rate);
  updateRating();
});

// KIRIM ASPIRASI SISWA
$("feedbackForm").addEventListener("submit", event => {
  event.preventDefault();

  const subject = $("subject").value;
  const teacher = $("teacher").value;
  const message = $("message").value.trim();
  const category = $("category").value;

  if (!subject || !teacher || !selectedRating || !message || !category) {
    showToast("Lengkapi semua bagian wajib terlebih dahulu.");
    return;
  }

  const record = {
    id: Date.now(),
    subject,
    teacher,
    rating: selectedRating,
    category,
    message,
    suggestion: $("suggestion").value.trim(),
    date: new Date().toISOString()
  };

  const items = getFeedback();
  items.unshift(record);
  saveFeedback(items);

  $("feedbackForm").reset();

  $("teacher").innerHTML =
    '<option value="">Pilih mata pelajaran terlebih dahulu</option>';

  $("teacher").disabled = true;

  selectedRating = 0;
  updateRating();

  showToast("Terima kasih! Aspirasi anonim berhasil disimpan.");

  setTimeout(() => showPage("roles"), 650);
});

// LOGIN GURU DAN ADMIN
$("loginForm").addEventListener("submit", event => {
  event.preventDefault();

  const password = $("password").value;
  let user = "";

  if (currentRole === "teacher") {
    user = $("teacherName").value;

    if (!user || TEACHER_PASSWORDS[user] !== password) {
      $("loginError").textContent =
        "Nama guru atau password tidak sesuai.";
      return;
    }
  } else {
    user = $("adminName").value;

    if (!user || ADMIN_PASSWORD !== password) {
      $("loginError").textContent =
        "Nama admin atau password tidak sesuai.";
      return;
    }
  }

  currentUser = user;
  showDashboard();
});

// MENAMPILKAN DASHBOARD
function showDashboard() {
  const admin = currentRole === "admin";

  $("dashEyebrow").textContent =
    admin ? "PANEL ADMINISTRATOR" : "PANEL GURU";

  $("dashTitle").textContent =
    admin ? "Dashboard Keseluruhan" : `Halo, ${currentUser}`;

  $("dashSubtitle").textContent =
    admin
      ? "Pantau seluruh aspirasi dan evaluasi pembelajaran."
      : "Berikut aspirasi siswa yang ditujukan kepadamu.";

  $("listTitle").textContent =
    admin ? "Semua Aspirasi Siswa" : "Aspirasi untukmu";

  $("listCaption").textContent =
    admin
      ? "Seluruh masukan dari semua mata pelajaran dan guru."
      : "Hanya masukan untuk akun guru yang sedang masuk.";

  $("adminFilters").hidden = !admin;

  if (admin) {
    $("filterSubject").innerHTML =
      '<option value="">Semua mapel</option>';

    Object.keys(SUBJECTS).forEach(subject => {
      $("filterSubject").add(
        new Option(subject, subject)
      );
    });

    $("filterTeacher").innerHTML =
      '<option value="">Semua guru</option>';

    Object.keys(TEACHER_PASSWORDS).sort().forEach(name => {
      $("filterTeacher").add(
        new Option(name, name)
      );
    });
  }

  renderDashboard();
  showPage("dashboard");
}

// MENAMPILKAN DATA ASPIRASI
function renderDashboard() {
  const all = getFeedback();
  const admin = currentRole === "admin";

  // Guru hanya melihat aspirasi untuk dirinya.
  let items = admin
    ? all
    : all.filter(item => item.teacher === currentUser);

  // Filter khusus admin.
  if (admin && $("filterSubject").value) {
    items = items.filter(
      item => item.subject === $("filterSubject").value
    );
  }

  if (admin && $("filterTeacher").value) {
    items = items.filter(
      item => item.teacher === $("filterTeacher").value
    );
  }

  const average = items.length
    ? (
        items.reduce((sum, item) => sum + Number(item.rating), 0)
        / items.length
      ).toFixed(1)
    : "—";

  const positive = items.filter(
    item => item.rating >= 4
  ).length;

  // STATISTIK DASHBOARD
  $("statsGrid").innerHTML = `
    <div class="stat-card">
      <span class="stat-icon">💬</span>
      <div><small>Total aspirasi</small><b>${items.length}</b></div>
    </div>

    <div class="stat-card">
      <span class="stat-icon">★</span>
      <div><small>Rata-rata penilaian</small><b>${average}${items.length ? "/5" : ""}</b></div>
    </div>

    <div class="stat-card">
      <span class="stat-icon">✦</span>
      <div><small>Penilaian 4–5</small><b>${positive}</b></div>
    </div>

    <div class="stat-card">
      <span class="stat-icon">▤</span>
      <div>
        <small>${admin ? "Jumlah guru terdata" : "Mapel yang masuk"}</small>
        <b>${admin
          ? Object.keys(TEACHER_PASSWORDS).length
          : new Set(items.map(item => item.subject)).size}
        </b>
      </div>
    </div>
  `;

  // DAFTAR ASPIRASI
  $("feedbackList").innerHTML = items.length
    ? items.map(item => `
      <article class="feedback-item">

        <div class="feedback-meta">
          <span>
            <b>${escapeHTML(item.teacher)}</b>
            · ${escapeHTML(item.subject)}
            · ${escapeHTML(item.category)}
          </span>

          <span>
            ${new Date(item.date).toLocaleDateString("id-ID", {
              day: "2-digit",
              month: "short",
              year: "numeric"
            })}
          </span>
        </div>

        <p>${escapeHTML(item.message)}</p>

        ${item.suggestion
          ? `<div class="suggestion">
              <b>Saran:</b> ${escapeHTML(item.suggestion)}
            </div>`
          : ""}

        <div class="feedback-meta">
          <span>
            Penilaian:
            ${"★".repeat(item.rating)}
            ${"☆".repeat(5 - item.rating)}
          </span>
          <span>Anonim</span>
        </div>

      </article>
    `).join("")
    : `<div class="feedback-empty">
        Belum ada aspirasi yang masuk.
        Masukan siswa akan tampil di sini.
      </div>`;

  // RINGKASAN
  const categoryCounts = {};

  items.forEach(item => {
    categoryCounts[item.category] =
      (categoryCounts[item.category] || 0) + 1;
  });

  const topCategory = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])[0];

  $("summaryContent").innerHTML = `
    <div class="summary-line">
      <span>Jumlah masukan</span>
      <b>${items.length}</b>
    </div>

    <div class="summary-line">
      <span>Kategori terbanyak</span>
      <b>${topCategory ? escapeHTML(topCategory[0]) : "—"}</b>
    </div>

    <div class="summary-line">
      <span>Rata-rata rating</span>
      <b>${average}${items.length ? "/5" : ""}</b>
    </div>

    <div class="summary-line">
      <span>Data di perangkat</span>
      <b>Lokal</b>
    </div>
  `;

  $("dashCount").textContent =
    `${all.length} aspirasi tersimpan di perangkat ini`;
}

// FILTER DASHBOARD ADMIN
$("filterSubject").addEventListener("change", renderDashboard);
$("filterTeacher").addEventListener("change", renderDashboard);

// LOGOUT
function logout() {
  currentRole = null;
  currentUser = null;
  showPage("roles");
}
