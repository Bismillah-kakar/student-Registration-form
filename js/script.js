// ===== Student Registration System =====
// Handles form validation, CRUD operations, and dynamic table rendering.

// In-memory data store for student records
let students = [];

// DOM references
const form = document.getElementById('registrationForm');
const fullNameInput = document.getElementById('fullName');
const emailInput = document.getElementById('email');
const phoneInput = document.getElementById('phone');
const courseInput = document.getElementById('course');
const editIndexInput = document.getElementById('editIndex');

const tableBody = document.getElementById('studentTableBody');
const emptyMessage = document.getElementById('emptyMessage');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const formTitle = document.getElementById('formTitle');

// ===== Validation Rules =====

function validateFullName(value) {
  const trimmed = value.trim();
  if (trimmed === '') return 'Full name is required.';
  if (trimmed.length < 3) return 'Full name must be at least 3 characters.';
  if (!/^[A-Za-z\s.'-]+$/.test(trimmed)) return 'Full name can only contain letters and spaces.';
  return '';
}

function validateEmail(value) {
  const trimmed = value.trim();
  if (trimmed === '') return 'Email address is required.';
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(trimmed)) return 'Please enter a valid email address.';
  return '';
}

function validatePhone(value) {
  const trimmed = value.trim();
  if (trimmed === '') return 'Phone number is required.';
  const phonePattern = /^[0-9+\-\s]{7,15}$/;
  if (!phonePattern.test(trimmed)) return 'Please enter a valid phone number (7-15 digits).';
  return '';
}

function validateCourse(value) {
  const trimmed = value.trim();
  if (trimmed === '') return 'Course name is required.';
  if (trimmed.length < 2) return 'Course name must be at least 2 characters.';
  return '';
}

// Applies validation to a single field, updates UI, returns true if valid
function validateField(inputEl, errorEl, validatorFn) {
  const message = validatorFn(inputEl.value);

  if (message) {
    inputEl.classList.add('is-invalid');
    inputEl.classList.remove('is-valid');
    errorEl.textContent = message;
    errorEl.classList.add('show');
    return false;
  } else {
    inputEl.classList.remove('is-invalid');
    inputEl.classList.add('is-valid');
    errorEl.textContent = '';
    errorEl.classList.remove('show');
    return true;
  }
}

function validateForm() {
  const isNameValid = validateField(fullNameInput, document.getElementById('fullNameError'), validateFullName);
  const isEmailValid = validateField(emailInput, document.getElementById('emailError'), validateEmail);
  const isPhoneValid = validateField(phoneInput, document.getElementById('phoneError'), validatePhone);
  const isCourseValid = validateField(courseInput, document.getElementById('courseError'), validateCourse);

  return isNameValid && isEmailValid && isPhoneValid && isCourseValid;
}

// Live validation as the user types
[
  [fullNameInput, 'fullNameError', validateFullName],
  [emailInput, 'emailError', validateEmail],
  [phoneInput, 'phoneError', validatePhone],
  [courseInput, 'courseError', validateCourse]
].forEach(([inputEl, errorId, validatorFn]) => {
  inputEl.addEventListener('input', () => {
    validateField(inputEl, document.getElementById(errorId), validatorFn);
  });
});

// ===== Table Rendering =====

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function renderTable() {
  tableBody.innerHTML = '';

  if (students.length === 0) {
    emptyMessage.style.display = 'block';
  } else {
    emptyMessage.style.display = 'none';
  }

  students.forEach((student, index) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${escapeHtml(student.fullName)}</td>
      <td>${escapeHtml(student.email)}</td>
      <td>${escapeHtml(student.phone)}</td>
      <td>${escapeHtml(student.course)}</td>
      <td class="text-center">
        <button class="btn btn-sm btn-warning btn-edit me-1" data-index="${index}">Edit</button>
        <button class="btn btn-sm btn-danger btn-delete" data-index="${index}">Delete</button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

// Event delegation for Edit / Delete buttons
tableBody.addEventListener('click', (e) => {
  const target = e.target;
  const index = target.getAttribute('data-index');

  if (target.classList.contains('btn-delete')) {
    handleDelete(Number(index));
  }

  if (target.classList.contains('btn-edit')) {
    handleEdit(Number(index));
  }
});

function handleDelete(index) {
  if (!confirm('Are you sure you want to delete this record?')) return;

  students.splice(index, 1);
  renderTable();

  // If the record being edited was deleted, reset the form
  if (editIndexInput.value !== '' && Number(editIndexInput.value) === index) {
    resetForm();
  }
}

function handleEdit(index) {
  const student = students[index];

  fullNameInput.value = student.fullName;
  emailInput.value = student.email;
  phoneInput.value = student.phone;
  courseInput.value = student.course;

  editIndexInput.value = index;
  formTitle.textContent = 'Edit Student';
  submitBtn.textContent = 'Update Student';
  cancelEditBtn.classList.remove('d-none');

  // Clear any previous validation styling
  clearValidationStyles();

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function clearValidationStyles() {
  [fullNameInput, emailInput, phoneInput, courseInput].forEach(input => {
    input.classList.remove('is-invalid', 'is-valid');
  });
}

function resetForm() {
  form.reset();
  editIndexInput.value = '';
  formTitle.textContent = 'Register a Student';
  submitBtn.textContent = 'Register Student';
  cancelEditBtn.classList.add('d-none');
  clearValidationStyles();
}

cancelEditBtn.addEventListener('click', resetForm);

// ===== Form Submission =====

form.addEventListener('submit', (e) => {
  e.preventDefault();

  if (!validateForm()) return;

  const studentData = {
    fullName: fullNameInput.value.trim(),
    email: emailInput.value.trim(),
    phone: phoneInput.value.trim(),
    course: courseInput.value.trim()
  };

  const editIndex = editIndexInput.value;

  if (editIndex !== '') {
    // Update existing record
    students[Number(editIndex)] = studentData;
  } else {
    // Add new record
    students.push(studentData);
  }

  renderTable();
  resetForm();
});

// Initial render
renderTable();
