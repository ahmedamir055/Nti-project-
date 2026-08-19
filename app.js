/**
 * Hassan Derma - Patient Portal Sign-in Script
 * Handles password visibility, validation, and submission feedback.
 */

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const emailError = document.getElementById('emailError');
  const passwordError = document.getElementById('passwordError');
  const togglePasswordBtn = document.getElementById('togglePassword');
  const eyeShowIcon = document.querySelector('.eye-show');
  const eyeHideIcon = document.querySelector('.eye-hide');
  const submitBtn = document.getElementById('submitBtn');
  const btnText = document.querySelector('.btn-text');
  const btnSpinner = document.getElementById('btnSpinner');
  const toastContainer = document.getElementById('toastContainer');

  // --- Password Visibility Toggle ---
  togglePasswordBtn.addEventListener('click', () => {
    const isPassword = passwordInput.getAttribute('type') === 'password';
    if (isPassword) {
      passwordInput.setAttribute('type', 'text');
      eyeShowIcon.classList.add('hidden');
      eyeHideIcon.classList.remove('hidden');
      togglePasswordBtn.setAttribute('aria-label', 'Hide password');
    } else {
      passwordInput.setAttribute('type', 'password');
      eyeShowIcon.classList.remove('hidden');
      eyeHideIcon.classList.add('hidden');
      togglePasswordBtn.setAttribute('aria-label', 'Show password');
    }
  });

  // --- Real-time input clearing of errors ---
  emailInput.addEventListener('input', () => {
    if (emailInput.classList.contains('input-error')) {
      clearError(emailInput, emailError);
    }
  });

  passwordInput.addEventListener('input', () => {
    if (passwordInput.classList.contains('input-error')) {
      clearError(passwordInput, passwordError);
    }
  });

  // --- Form Submission & Validation ---
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const emailVal = emailInput.value.trim();
    const passVal = passwordInput.value;
    let isValid = true;

    // Validate Email
    if (!emailVal) {
      showError(emailInput, emailError, 'Email address is required.');
      isValid = false;
    } else if (!isValidEmail(emailVal)) {
      showError(emailInput, emailError, 'Please enter a valid email address.');
      isValid = false;
    } else {
      clearError(emailInput, emailError);
    }

    // Validate Password
    if (!passVal) {
      showError(passwordInput, passwordError, 'Password is required.');
      isValid = false;
    } else if (passVal.length < 6) {
      showError(passwordInput, passwordError, 'Password must be at least 6 characters.');
      isValid = false;
    } else {
      clearError(passwordInput, passwordError);
    }

    if (!isValid) return;

    // Simulate Network Request
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      showToast(`Welcome back! Logging into patient dashboard...`, 'success');
    }, 1200);
  });

  // --- Helper Functions ---
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function showError(input, errorElement, message) {
    input.classList.add('input-error');
    errorElement.textContent = message;
    errorElement.classList.add('active');
  }

  function clearError(input, errorElement) {
    input.classList.remove('input-error');
    errorElement.textContent = '';
    errorElement.classList.remove('active');
  }

  function setLoading(isLoading) {
    if (isLoading) {
      submitBtn.disabled = true;
      btnText.classList.add('hidden');
      btnSpinner.classList.remove('hidden');
    } else {
      submitBtn.disabled = false;
      btnText.classList.remove('hidden');
      btnSpinner.classList.add('hidden');
    }
  }

  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'toast-error' : ''}`;
    
    const icon = type === 'success' 
      ? `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#0F766E" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`
      : `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#EF4444" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;

    toast.innerHTML = `${icon}<span>${message}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(50px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }
});
