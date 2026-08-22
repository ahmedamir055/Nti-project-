/**
 * Hassan Derma - Patient Portal Sign-in Script (pages/login/login.js)
 * Dedicated logic for the login page.
 */

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const emailError = document.getElementById('emailError');
  const passwordError = document.getElementById('passwordError');
  const togglePasswordBtn = document.getElementById('togglePassword');
  const eyeShowIcon = togglePasswordBtn?.querySelector('.eye-show');
  const eyeHideIcon = togglePasswordBtn?.querySelector('.eye-hide');
  const submitBtn = document.getElementById('submitBtn');
  const btnText = submitBtn?.querySelector('.btn-text');
  const btnSpinner = document.getElementById('btnSpinner');
  const toastContainer = document.getElementById('toastContainer');

  // --- Password Visibility Toggle ---
  if (togglePasswordBtn && passwordInput) {
    togglePasswordBtn.addEventListener('click', () => {
      const isPassword = passwordInput.getAttribute('type') === 'password';
      if (isPassword) {
        passwordInput.setAttribute('type', 'text');
        eyeShowIcon?.classList.add('hidden');
        eyeHideIcon?.classList.remove('hidden');
        togglePasswordBtn.setAttribute('aria-label', 'Hide password');
      } else {
        passwordInput.setAttribute('type', 'password');
        eyeShowIcon?.classList.remove('hidden');
        eyeHideIcon?.classList.add('hidden');
        togglePasswordBtn.setAttribute('aria-label', 'Show password');
      }
    });
  }

  // --- Real-time input error clearing ---
  emailInput?.addEventListener('input', () => clearError(emailInput, emailError));
  passwordInput?.addEventListener('input', () => clearError(passwordInput, passwordError));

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

  // --- Form Submission & Validation ---
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const emailVal = emailInput ? emailInput.value.trim() : '';
      const passVal = passwordInput ? passwordInput.value : '';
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

      setLoading(true);

      try {
        const response = await fetch('http://localhost:3000/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: emailVal, password: passVal })
        });

        const data = await response.json().catch(() => null);

        if (response.ok && data?.success) {
          setLoading(false);
          const isDoc = data.data?.patient?.role === 'doctor' || emailVal.toLowerCase().includes('doctor') || emailVal.toLowerCase().includes('admin');
          showToast(isDoc ? 'Welcome Dr. Ahmed! Opening Clinic Admin Portal...' : 'Welcome back! Login successful.', 'success');

          if (data.data?.token) {
            localStorage.setItem('hassan_derma_jwt_token', data.data.token);
            localStorage.setItem('hassan_derma_current_user', JSON.stringify(data.data.patient));
            saveLocalRegisteredUser({ ...data.data.patient, password: passVal });
          }

          setTimeout(() => {
            if (isDoc) {
              window.location.href = '../admin/admin.html';
            } else {
              window.location.href = '../../index.html';
            }
          }, 1000);
          return;
        }

        setLoading(false);
        if (response.status === 404 || (data?.message && (data.message.toLowerCase().includes('not registered') || data.message.toLowerCase().includes('no account') || data.message.toLowerCase().includes('create an account')))) {
          showToast('This email is not registered. Please register first.', 'error');
          return;
        }

        if (response.status === 401 || (data?.message && (data.message.toLowerCase().includes('password') || data.message.toLowerCase().includes('credential')))) {
          showToast('Incorrect password. Please try again.', 'error');
          return;
        }

        showToast(data?.message || 'Login failed. Please verify your credentials.', 'error');
      } catch (networkErr) {
        // Offline / Demo fallback
        setLoading(false);
        const users = getLocalRegisteredUsers();
        const found = users.find(u => u.email.toLowerCase() === emailVal.toLowerCase());

        if (!found) {
          showToast('This email is not registered. Please register first.', 'error');
          return;
        }

        if (found.password && found.password !== passVal) {
          showToast('Incorrect password. Please try again.', 'error');
          return;
        }

        const isDoc = found.role === 'doctor' || emailVal.toLowerCase().includes('doctor') || emailVal.toLowerCase().includes('admin');
        localStorage.setItem('hassan_derma_jwt_token', 'offline_token_' + Date.now());
        localStorage.setItem('hassan_derma_current_user', JSON.stringify(found));
        showToast(isDoc ? 'Welcome Dr. Ahmed! Opening Clinic Admin Portal...' : 'Welcome back! Login successful.', 'success');

        setTimeout(() => {
          if (isDoc) {
            window.location.href = '../admin/admin.html';
          } else {
            window.location.href = '../../index.html';
          }
        }, 1000);
      }
    });
  }

  // --- Helper Functions ---
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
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
    if (!submitBtn) return;
    if (isLoading) {
      submitBtn.disabled = true;
      btnText?.classList.add('hidden');
      btnSpinner?.classList.remove('hidden');
    } else {
      submitBtn.disabled = false;
      btnText?.classList.remove('hidden');
      btnSpinner?.classList.add('hidden');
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
