const STORAGE_KEY = "mad_registered_students_v1";

const form = document.getElementById("registration-form");
const completionBar = document.getElementById("completion-bar");
const completionBarWrap = document.getElementById("completion-bar-wrap");
const completionPercent = document.getElementById("completion-percent");

const studentPhotoInput = document.getElementById("studentPhoto");
const avatarPreview = document.getElementById("avatar-preview");
const previewAvatar = document.getElementById("preview-avatar");
const previewInitials = document.getElementById("preview-initials");
const previewName = document.getElementById("preview-name");
const previewDept = document.getElementById("preview-dept");
const previewLevel = document.getElementById("preview-level");
const previewTerm = document.getElementById("preview-term");
const previewEmail = document.getElementById("preview-email");
const previewStatus = document.getElementById("preview-status");

const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");
const strengthFill = document.getElementById("strength-fill");
const strengthText = document.getElementById("strength-text");

const confirmationModal = document.getElementById("confirmation-modal");
const receiptDetails = document.getElementById("receipt-details");
const closeModalBtn = document.getElementById("close-modal-btn");
const printReceiptBtn = document.getElementById("print-receipt-btn");

const directoryDrawer = document.getElementById("directory-drawer");
const toggleDirectoryBtn = document.getElementById("toggle-directory-btn");
const closeDrawerBtn = document.getElementById("close-drawer-btn");
const directoryList = document.getElementById("directory-list");
const clearDirectoryBtn = document.getElementById("clear-directory-btn");
const studentCountBadge = document.getElementById("student-count-badge");
const resetBtn = document.getElementById("reset-btn");

let uploadedPhotoDataUrl = "";

const requiredFieldIds = [
  "firstName",
  "lastName",
  "dob",
  "gender",
  "email",
  "phone",
  "address",
  "city",
  "postalCode",
  "programLevel",
  "department",
  "intakeTerm",
  "previousSchool",
  "gpa",
  "guardianName",
  "guardianPhone",
  "password",
  "confirmPassword",
  "terms",
];

function setDobBounds() {
  const dobInput = document.getElementById("dob");
  const today = new Date();
  const maxDate = new Date(today.getFullYear() - 15, today.getMonth(), today.getDate());
  const minDate = new Date(today.getFullYear() - 80, today.getMonth(), today.getDate());
  dobInput.max = maxDate.toISOString().split("T")[0];
  dobInput.min = minDate.toISOString().split("T")[0];
}

function setFieldError(id, message) {
  const el = document.getElementById(id);
  const errorEl = document.getElementById(`${id}-error`);
  if (!el || !errorEl) return;

  errorEl.textContent = message;
  if (message) {
    el.setAttribute("aria-invalid", "true");
  } else {
    el.removeAttribute("aria-invalid");
  }
}

function validateField(id) {
  const el = document.getElementById(id);
  if (!el) return true;

  const val = el.type === "checkbox" ? el.checked : el.value.trim();

  if (id === "terms") {
    const valid = Boolean(val);
    setFieldError(id, valid ? "" : "You must agree to the terms to continue.");
    return valid;
  }

  if (!val) {
    setFieldError(id, "This field is required.");
    return false;
  }

  if ((id === "firstName" || id === "lastName") && val.length < 2) {
    setFieldError(id, "Please enter at least 2 characters.");
    return false;
  }

  if (id === "dob") {
    const selected = new Date(val);
    const min = el.min ? new Date(el.min) : null;
    const max = el.max ? new Date(el.max) : null;
    if (Number.isNaN(selected.getTime()) || (min && selected < min) || (max && selected > max)) {
      setFieldError(id, "Student must be between 15 and 80 years old.");
      return false;
    }
  }

  if (id === "email") {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailPattern.test(val)) {
      setFieldError(id, "Enter a valid email address (e.g., name@domain.com).");
      return false;
    }
  }

  if (id === "phone" || id === "guardianPhone") {
    const digits = val.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) {
      setFieldError(id, "Enter a valid phone number (7–15 digits).");
      return false;
    }
  }

  if (id === "address" && val.length < 5) {
    setFieldError(id, "Please enter a complete street address.");
    return false;
  }

  if (id === "postalCode" && !/^[A-Za-z0-9\s-]{3,10}$/.test(val)) {
    setFieldError(id, "Enter a valid postal or ZIP code.");
    return false;
  }

  if (id === "password") {
    if (val.length < 8 || !/[A-Za-z]/.test(val) || !/\d/.test(val)) {
      setFieldError(id, "Password must be at least 8 characters and include letters and numbers.");
      return false;
    }
  }

  if (id === "confirmPassword" && val !== passwordInput.value) {
    setFieldError(id, "Passwords do not match.");
    return false;
  }

  setFieldError(id, "");
  return true;
}

function updatePasswordStrength() {
  const pw = passwordInput.value;
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  const levels = [
    { width: "0%", color: "transparent", text: "Use at least 8 characters with letters and numbers." },
    { width: "25%", color: "#dc2626", text: "Weak — add numbers or mixed case." },
    { width: "50%", color: "#d97706", text: "Fair — add uppercase or a symbol." },
    { width: "75%", color: "#2563eb", text: "Good password strength." },
    { width: "100%", color: "#16a34a", text: "Strong password." },
  ];

  const state = pw.length === 0 ? levels[0] : levels[score];
  strengthFill.style.width = state.width;
  strengthFill.style.backgroundColor = state.color;
  strengthText.textContent = state.text;
}

function updateLivePreviewAndProgress() {
  const first = document.getElementById("firstName").value.trim();
  const last = document.getElementById("lastName").value.trim();
  const dept = document.getElementById("department").value;
  const level = document.getElementById("programLevel").value;
  const term = document.getElementById("intakeTerm").value;
  const email = document.getElementById("email").value.trim();
  const studyMode = form.querySelector('input[name="studyMode"]:checked')?.value || "Full-Time";

  const fullName = [first, last].filter(Boolean).join(" ");
  previewName.textContent = fullName || "Your Full Name";
  previewDept.textContent = dept || "Select a department";
  previewLevel.textContent = `${level || "Program Level"} • ${studyMode}`;
  previewTerm.textContent = term || "Fall 2026";
  previewEmail.textContent = email || "—";

  if (!uploadedPhotoDataUrl) {
    const initials = [first[0], last[0]].filter(Boolean).join("").toUpperCase() || "ST";
    previewAvatar.innerHTML = `<span id="preview-initials">${initials}</span>`;
  }

  let completedCount = 0;
  requiredFieldIds.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (el.type === "checkbox" ? el.checked : el.value.trim() !== "") {
      completedCount += 1;
    }
  });

  const pct = Math.round((completedCount / requiredFieldIds.length) * 100);
  completionPercent.textContent = `${pct}%`;
  completionBar.style.width = `${pct}%`;
  completionBarWrap.setAttribute("aria-valuenow", String(pct));

  if (pct === 100) {
    previewStatus.textContent = "Ready";
    previewStatus.classList.add("ready");
  } else {
    previewStatus.textContent = "Draft";
    previewStatus.classList.remove("ready");
  }
}

function handlePhotoUpload(event) {
  const file = event.target.files?.[0];
  setFieldError("studentPhoto", "");

  if (!file) {
    uploadedPhotoDataUrl = "";
    avatarPreview.innerHTML = '<span class="avatar-placeholder">Photo</span>';
    updateLivePreviewAndProgress();
    return;
  }

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    setFieldError("studentPhoto", "Please upload a JPG, PNG, or WebP image.");
    event.target.value = "";
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    setFieldError("studentPhoto", "Image size must be 2 MB or smaller.");
    event.target.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    uploadedPhotoDataUrl = String(reader.result || "");
    const safeImg = document.createElement("img");
    safeImg.src = uploadedPhotoDataUrl;
    safeImg.alt = "Student profile photo";
    avatarPreview.replaceChildren(safeImg);

    const cardImg = safeImg.cloneNode(true);
    previewAvatar.replaceChildren(cardImg);
  };
  reader.readAsDataURL(file);
}

function loadStudents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveStudents(students) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  renderDirectory();
}

function generateStudentId(existingCount) {
  const year = new Date().getFullYear();
  const seq = String(existingCount + 1).padStart(4, "0");
  const rand = Math.floor(10 + Math.random() * 90);
  return `MAD-${year}-${seq}${rand}`;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function renderDirectory() {
  const students = loadStudents();
  studentCountBadge.textContent = String(students.length);

  if (students.length === 0) {
    directoryList.innerHTML = `
      <div class="empty-state">
        <p><strong>No students registered yet.</strong></p>
        <p>Submitted registrations will appear here for review.</p>
      </div>
    `;
    return;
  }

  directoryList.innerHTML = students
    .map(
      (s) => `
      <article class="student-record">
        <div class="student-record-top">
          <div>
            <h4>${escapeHtml(s.firstName)} ${escapeHtml(s.lastName)}</h4>
            <p>${escapeHtml(s.programLevel)} • ${escapeHtml(s.department)}</p>
          </div>
          <span class="record-id">${escapeHtml(s.studentId)}</span>
        </div>
        <p>${escapeHtml(s.email)} • ${escapeHtml(s.phone)}</p>
        <p>Intake: ${escapeHtml(s.intakeTerm)} (${escapeHtml(s.studyMode)})</p>
        <button type="button" class="delete-record-btn" data-id="${escapeHtml(s.studentId)}">Remove record</button>
      </article>
    `
    )
    .join("");
}

function showConfirmationModal(record) {
  receiptDetails.innerHTML = `
    <div class="receipt-row"><span>Registration ID</span><strong>${escapeHtml(record.studentId)}</strong></div>
    <div class="receipt-row"><span>Student Name</span><strong>${escapeHtml(record.firstName)} ${escapeHtml(record.lastName)}</strong></div>
    <div class="receipt-row"><span>Email</span><strong>${escapeHtml(record.email)}</strong></div>
    <div class="receipt-row"><span>Program</span><strong>${escapeHtml(record.programLevel)}</strong></div>
    <div class="receipt-row"><span>Department</span><strong>${escapeHtml(record.department)}</strong></div>
    <div class="receipt-row"><span>Intake &amp; Mode</span><strong>${escapeHtml(record.intakeTerm)} (${escapeHtml(record.studyMode)})</strong></div>
    <div class="receipt-row"><span>Submitted On</span><strong>${escapeHtml(record.submittedAt)}</strong></div>
  `;
  confirmationModal.hidden = false;
  closeModalBtn.focus();
}

function resetEntireForm() {
  form.reset();
  uploadedPhotoDataUrl = "";
  avatarPreview.innerHTML = '<span class="avatar-placeholder">Photo</span>';
  requiredFieldIds.forEach((id) => setFieldError(id, ""));
  setFieldError("studentPhoto", "");
  updatePasswordStrength();
  updateLivePreviewAndProgress();
}

// Event Listeners
requiredFieldIds.forEach((id) => {
  const el = document.getElementById(id);
  if (!el) return;

  const eventType = el.tagName === "SELECT" || el.type === "checkbox" ? "change" : "input";
  el.addEventListener(eventType, () => {
    if (el.getAttribute("aria-invalid") === "true") {
      validateField(id);
    }
    if (id === "password") {
      updatePasswordStrength();
      if (confirmPasswordInput.value) validateField("confirmPassword");
    }
    updateLivePreviewAndProgress();
  });

  el.addEventListener("blur", () => {
    if (el.value !== "" || el.type === "checkbox") {
      validateField(id);
    }
  });
});

form.querySelectorAll('input[name="studyMode"]').forEach((radio) => {
  radio.addEventListener("change", updateLivePreviewAndProgress);
});

studentPhotoInput.addEventListener("change", handlePhotoUpload);

document.querySelectorAll(".toggle-pw").forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = document.getElementById(btn.dataset.target);
    if (!target) return;
    const isPassword = target.type === "password";
    target.type = isPassword ? "text" : "password";
    btn.textContent = isPassword ? "Hide" : "Show";
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  let firstInvalidEl = null;
  let allValid = true;

  requiredFieldIds.forEach((id) => {
    const isValid = validateField(id);
    if (!isValid && !firstInvalidEl) {
      firstInvalidEl = document.getElementById(id);
    }
    allValid = allValid && isValid;
  });

  if (!allValid) {
    firstInvalidEl?.focus();
    firstInvalidEl?.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  const students = loadStudents();
  const record = {
    studentId: generateStudentId(students.length),
    firstName: document.getElementById("firstName").value.trim(),
    lastName: document.getElementById("lastName").value.trim(),
    dob: document.getElementById("dob").value,
    gender: document.getElementById("gender").value,
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    address: document.getElementById("address").value.trim(),
    city: document.getElementById("city").value.trim(),
    postalCode: document.getElementById("postalCode").value.trim(),
    programLevel: document.getElementById("programLevel").value,
    department: document.getElementById("department").value,
    intakeTerm: document.getElementById("intakeTerm").value,
    studyMode: form.querySelector('input[name="studyMode"]:checked')?.value || "Full-Time",
    previousSchool: document.getElementById("previousSchool").value.trim(),
    gpa: document.getElementById("gpa").value.trim(),
    guardianName: document.getElementById("guardianName").value.trim(),
    guardianPhone: document.getElementById("guardianPhone").value.trim(),
    submittedAt: new Date().toLocaleString(),
  };

  students.unshift(record);
  saveStudents(students);
  showConfirmationModal(record);
  resetEntireForm();
});

resetBtn.addEventListener("click", resetEntireForm);

closeModalBtn.addEventListener("click", () => {
  confirmationModal.hidden = true;
});

confirmationModal.addEventListener("click", (event) => {
  if (event.target === confirmationModal) {
    confirmationModal.hidden = true;
  }
});

printReceiptBtn.addEventListener("click", () => {
  window.print();
});

toggleDirectoryBtn.addEventListener("click", () => {
  renderDirectory();
  directoryDrawer.hidden = false;
  closeDrawerBtn.focus();
});

closeDrawerBtn.addEventListener("click", () => {
  directoryDrawer.hidden = true;
});

directoryDrawer.addEventListener("click", (event) => {
  if (event.target === directoryDrawer) {
    directoryDrawer.hidden = true;
  }
});

directoryList.addEventListener("click", (event) => {
  const btn = event.target.closest(".delete-record-btn");
  if (!btn) return;
  const targetId = btn.dataset.id;
  const updated = loadStudents().filter((s) => s.studentId !== targetId);
  saveStudents(updated);
});

clearDirectoryBtn.addEventListener("click", () => {
  saveStudents([]);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    confirmationModal.hidden = true;
    directoryDrawer.hidden = true;
  }
});

// Initialize
setDobBounds();
renderDirectory();
updateLivePreviewAndProgress();
