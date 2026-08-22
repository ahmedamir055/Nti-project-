/**
 * Hassan Derma - Patient Portal Registration Script (pages/register/register.js)
 * Dedicated logic for the registration page.
 */

document.addEventListener('DOMContentLoaded', () => {
  const registerForm = document.getElementById('registerForm');
  const nameInput = document.getElementById('fullName');
  const emailInput = document.getElementById('regEmail');
  const phoneInput = document.getElementById('regPhone');
  const passwordInput = document.getElementById('regPassword');
  const confirmPassInput = document.getElementById('regConfirmPassword');
  const termsCheck = document.getElementById('termsCheck');

  const nameError = document.getElementById('nameError');
  const emailError = document.getElementById('regEmailError');
  const phoneError = document.getElementById('phoneError');
  const passwordError = document.getElementById('regPasswordError');
  const confirmError = document.getElementById('confirmPasswordError');
  const termsError = document.getElementById('termsError');

  const regSubmitBtn = document.getElementById('regSubmitBtn');
  const regBtnText = regSubmitBtn?.querySelector('.btn-text');
  const regBtnSpinner = document.getElementById('regBtnSpinner');
  const toastContainer = document.getElementById('toastContainer');

  // --- Password Visibility Toggles ---
  const togglePasswordBtns = document.querySelectorAll('.toggle-password-btn');
  togglePasswordBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const input = document.getElementById(targetId);
      if (!input) return;

      const eyeShow = btn.querySelector('.eye-show');
      const eyeHide = btn.querySelector('.eye-hide');

      const isPassword = input.getAttribute('type') === 'password';
      if (isPassword) {
        input.setAttribute('type', 'text');
        eyeShow?.classList.add('hidden');
        eyeHide?.classList.remove('hidden');
        btn.setAttribute('aria-label', 'Hide password');
      } else {
        input.setAttribute('type', 'password');
        eyeShow?.classList.remove('hidden');
        eyeHide?.classList.add('hidden');
        btn.setAttribute('aria-label', 'Show password');
      }
    });
  });

  // --- Real-time error clearing ---
  nameInput?.addEventListener('input', () => clearError(nameInput, nameError));
  emailInput?.addEventListener('input', () => clearError(emailInput, emailError));
  phoneInput?.addEventListener('input', () => clearError(phoneInput, phoneError));
  passwordInput?.addEventListener('input', () => clearError(passwordInput, passwordError));
  confirmPassInput?.addEventListener('input', () => clearError(confirmPassInput, confirmError));
  termsCheck?.addEventListener('change', () => clearError(null, termsError));

  // --- Form Submission & Validation ---
  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();

      let isValid = true;
      const nameVal = nameInput ? nameInput.value.trim() : '';
      const emailVal = emailInput ? emailInput.value.trim() : '';
      const phoneVal = phoneInput ? phoneInput.value.trim() : '';
      const passVal = passwordInput ? passwordInput.value : '';
      const confirmVal = confirmPassInput ? confirmPassInput.value : '';

      // Validate Full Name
      if (!nameVal) {
        showError(nameInput, nameError, 'Full name is required.');
        isValid = false;
      } else if (nameVal.length < 3) {
        showError(nameInput, nameError, 'Please enter your full name (at least 3 characters).');
        isValid = false;
      } else {
        clearError(nameInput, nameError);
      }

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

      // Validate Phone Number
      if (!phoneVal) {
        showError(phoneInput, phoneError, 'Phone number is required.');
        isValid = false;
      } else if (!isValidPhone(phoneVal)) {
        showError(phoneInput, phoneError, 'Please enter a valid phone number.');
        isValid = false;
      } else {
        clearError(phoneInput, phoneError);
      }

      // Validate Password
      if (!passVal) {
        showError(passwordInput, passwordError, 'Password is required.');
        isValid = false;
      } else if (passVal.length < 8) {
        showError(passwordInput, passwordError, 'Password must be at least 8 characters.');
        isValid = false;
      } else {
        clearError(passwordInput, passwordError);
      }

      // Validate Confirm Password
      if (!confirmVal) {
        showError(confirmPassInput, confirmError, 'Please confirm your password.');
        isValid = false;
      } else if (confirmVal !== passVal) {
        showError(confirmPassInput, confirmError, 'Passwords do not match.');
        isValid = false;
      } else {
        clearError(confirmPassInput, confirmError);
      }

      // Validate Terms Checkbox
      if (termsCheck && !termsCheck.checked) {
        showError(null, termsError, 'You must agree to the Terms of Service & Privacy Policy.');
        isValid = false;
      } else {
        clearError(null, termsError);
      }

      if (!isValid) return;

      // --- Local Users Store Helper ---
      const USERS_STORAGE_KEY = 'hassan_derma_registered_users';

      function getLocalRegisteredUsers() {
        try {
          const data = localStorage.getItem(USERS_STORAGE_KEY);
          if (data) return JSON.parse(data);
          const defaults = [
            { id: 1, name: 'Dr. Ahmed Hassan', email: 'doctor@gmail.com', password: 'doctor123', role: 'doctor', phone: '+20 123 456 7890' },
            { id: 2, name: 'Demo Patient', email: 'patient@gmail.com', password: 'password123', role: 'patient', phone: '+20 100 000 0000' }
          ];
          localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(defaults));
          return defaults;
        } catch (e) {
          return [];
        }
      }

      function saveLocalRegisteredUser(user) {
        try {
          const users = getLocalRegisteredUsers();
          const existingIdx = users.findIndex(u => u.email.toLowerCase() === user.email.toLowerCase());
          if (existingIdx >= 0) {
            users[existingIdx] = { ...users[existingIdx], ...user };
          } else {
            users.push(user);
          }
          localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
        } catch (e) {}
      }

      setLoading(true);

      try {
        const response = await fetch('http://localhost:3000/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: nameVal,
            email: emailVal,
            phone: phoneVal,
            password: passVal,
            confirmPassword: confirmVal
          })
        });

        const data = await response.json().catch(() => null);

        if (response.ok && data?.success) {
          setLoading(false);
          showToast('Account created successfully! Redirecting to sign in...', 'success');
          saveLocalRegisteredUser({
            name: nameVal,
            email: emailVal,
            phone: phoneVal,
            password: passVal,
            role: 'patient'
          });

          setTimeout(() => {
            window.location.href = '../login/login.html';
          }, 1200);
          return;
        }

        setLoading(false);
        if (response.status === 409 || (data?.message && (data.message.toLowerCase().includes('already') || data.message.toLowerCase().includes('in use') || data.message.toLowerCase().includes('exists')))) {
          showToast('This email is already registered. Please login instead.', 'error');
          return;
        }

        showToast(data?.message || 'Registration failed. Please check your details.', 'error');
      } catch (networkErr) {
        // Offline / Demo fallback
        setLoading(false);
        const localUsers = getLocalRegisteredUsers();
        const existing = localUsers.find(u => u.email.toLowerCase() === emailVal.toLowerCase());

        if (existing) {
          showToast('This email is already registered. Please login instead.', 'error');
          return;
        }

        saveLocalRegisteredUser({
          name: nameVal,
          email: emailVal,
          phone: phoneVal,
          password: passVal,
          role: 'patient'
        });

        showToast('Account created successfully! Redirecting to sign in...', 'success');
        setTimeout(() => {
          window.location.href = '../login/login.html';
        }, 1200);
      }
    });
  }

  // --- Helper Functions ---
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function isValidPhone(phone) {
    return /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(phone.replace(/\s+/g, ''));
  }

  function showError(input, errorElement, message) {
    if (input) input.classList.add('input-error');
    if (errorElement) {
      errorElement.textContent = message;
      errorElement.classList.add('active');
    }
  }

  function clearError(input, errorElement) {
    if (input) input.classList.remove('input-error');
    if (errorElement) {
      errorElement.textContent = '';
      errorElement.classList.remove('active');
    }
  }

  function setLoading(isLoading) {
    if (!regSubmitBtn) return;
    if (isLoading) {
      regSubmitBtn.disabled = true;
      regBtnText?.classList.add('hidden');
      regBtnSpinner?.classList.remove('hidden');
    } else {
      regSubmitBtn.disabled = false;
      regBtnText?.classList.remove('hidden');
      regBtnSpinner?.classList.add('hidden');
    }
  }

  function showToast(message, type = 'success') {
    if (!toastContainer) return;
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
