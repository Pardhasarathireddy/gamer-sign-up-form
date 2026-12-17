const signUpForm = document.getElementById("sign_up_form");
const callsignInput = document.getElementById("callsign");
const callsignError = document.getElementById("callsign_error");
const userEmailInput = document.getElementById("user-email");
const userEmailError = document.getElementById("user-email_error");
const passwordInput = document.getElementById("password");
const passwordError = document.getElementById("password_error");
const confirmPasswordInput = document.getElementById("confirm-password");
const confirmPasswordError = document.getElementById("confirm-password_error");
const consentInput = document.getElementById("consent");
const consentError = document.getElementById("consent_error");
const callsignHeader = document.getElementById("callsign_header");
const readyCount = document.getElementById("ready_count");
const errorSummary = document.getElementById("form-error-summary");
const passwordMeter = document.getElementById("password_meter");
const passwordStrengthLabel = document.getElementById(
  "password_strength_label",
);
const submitButton = document.getElementById("submit_btn");
const submitLabel = document.getElementById("submit_label");
const successView = document.getElementById("success_view");
const successHeading = document.getElementById("success_heading");
const successCallsign = document.getElementById("success_callsign");

const validationFields = [
  {
    input: callsignInput,
    error: callsignError,
    readout: document.getElementById("callsign_readout"),
    validate: validateCallsign,
    pendingStatus: "Pending",
  },
  {
    input: userEmailInput,
    error: userEmailError,
    readout: document.getElementById("email_readout"),
    validate: validateEmail,
    pendingStatus: "Pending",
  },
  {
    input: passwordInput,
    error: passwordError,
    readout: document.getElementById("password_readout"),
    validate: validatePassword,
    pendingStatus: "Pending",
  },
  {
    input: confirmPasswordInput,
    error: confirmPasswordError,
    readout: document.getElementById("confirm_password_readout"),
    validate: validateConfirmPassword,
    pendingStatus: "Pending",
  },
  {
    input: consentInput,
    error: consentError,
    readout: document.getElementById("terms_readout"),
    validate: validateConsent,
    pendingStatus: "Required",
  },
];

const fieldStates = new Map(
  validationFields.map((field) => [
    field.input,
    { checked: false, valid: false },
  ]),
);

let submitAttempted = false;
let isProvisioned = false;

signUpForm.addEventListener("submit", function (event) {
  event.preventDefault();
  submitAttempted = true;

  const invalidFields = validationFields.filter(
    (field) => !runValidation(field),
  );

  if (invalidFields.length > 0) {
    updateErrorSummary();
    invalidFields[0].input.focus();
    return;
  }

  errorSummary.hidden = true;
  beginSubmission();
});

validationFields.slice(0, 4).forEach((field) => {
  field.input.addEventListener("blur", function () {
    const state = fieldStates.get(field.input);
    if (hasInputValue(field.input) || state.checked) {
      runValidation(field);
    }
  });

  field.input.addEventListener("input", function () {
    if (fieldStates.get(field.input).checked) {
      runValidation(field);
    }

    if (
      field.input === passwordInput &&
      fieldStates.get(confirmPasswordInput).checked
    ) {
      runValidation(
        validationFields.find(
          (validationField) => validationField.input === confirmPasswordInput,
        ),
      );
    }

    if (field.input === passwordInput) {
      updatePasswordStrength();
    }
  });
});

consentInput.addEventListener("change", function () {
  if (consentInput.checked) {
    runValidation(validationFields[4]);
    return;
  }

  clearFieldError(consentInput, consentError);
  fieldStates.set(consentInput, { checked: false, valid: false });
  updateReadout();
  updateErrorSummary();
});

document.querySelectorAll(".password-toggle").forEach((button) => {
  button.addEventListener("click", function () {
    const targetInput = document.getElementById(button.dataset.passwordTarget);
    setPasswordVisibility(button, targetInput, targetInput.type === "password");
  });
});

function runValidation(field) {
  const valid = field.validate();
  fieldStates.set(field.input, { checked: true, valid });
  updateReadout();
  updateErrorSummary();
  return valid;
}

function hasInputValue(input) {
  return input.type === "password"
    ? input.value !== ""
    : input.value.trim() !== "";
}

function updateReadout() {
  if (isProvisioned) {
    readyCount.textContent = "Provisioned";
    readyCount.classList.add("provisioned");
    callsignHeader.textContent = callsignInput.value.trim();
    validationFields.forEach((field) => {
      field.readout.textContent = "Locked";
      field.readout.dataset.status = "locked";
    });
    return;
  }

  readyCount.classList.remove("provisioned");
  const readyFields = validationFields.filter(
    (field) => fieldStates.get(field.input).valid,
  ).length;
  readyCount.textContent = `[${readyFields}]/5 ready`;

  const callsignState = fieldStates.get(callsignInput);
  callsignHeader.textContent = callsignState.valid
    ? callsignInput.value.trim()
    : "Unassigned";

  validationFields.forEach((field) => {
    const state = fieldStates.get(field.input);
    const status = state.checked
      ? state.valid
        ? "OK"
        : field.error.dataset.faultCode
      : field.pendingStatus;
    field.readout.textContent = status;
    field.readout.dataset.status = state.checked
      ? state.valid
        ? "ok"
        : "error"
      : field.pendingStatus.toLowerCase();
  });
}

function updateErrorSummary() {
  if (!submitAttempted) {
    return;
  }

  const invalidCount = validationFields.filter(
    (field) =>
      fieldStates.get(field.input).checked &&
      !fieldStates.get(field.input).valid,
  ).length;

  if (invalidCount === 0) {
    errorSummary.hidden = true;
    errorSummary.textContent = "";
    return;
  }

  errorSummary.textContent = `${invalidCount} ${
    invalidCount === 1 ? "field needs" : "fields need"
  } attention`;
  errorSummary.hidden = false;
}

function showFieldError(input, errorElement, message, faultCode) {
  errorElement.textContent = message;
  errorElement.dataset.faultCode = faultCode;
  errorElement.hidden = false;
  input.classList.add("error");
  input.setAttribute("aria-invalid", "true");
  return false;
}

function clearFieldError(input, errorElement) {
  errorElement.textContent = "";
  errorElement.hidden = true;
  delete errorElement.dataset.faultCode;
  input.classList.remove("error");
  input.setAttribute("aria-invalid", "false");
}

function validateCallsign() {
  const callsign = callsignInput.value.trim();
  const callsignPattern = /^[a-zA-Z0-9_-]+$/;

  if (callsign === "") {
    return showFieldError(
      callsignInput,
      callsignError,
      "Enter a callsign",
      "Missing",
    );
  }
  if (callsign.length < 3) {
    return showFieldError(
      callsignInput,
      callsignError,
      "Use at least 3 characters",
      "Too short",
    );
  }
  if (callsign.length > 20) {
    return showFieldError(
      callsignInput,
      callsignError,
      "Use 20 characters or fewer",
      "Too long",
    );
  }
  if (!callsignPattern.test(callsign)) {
    return showFieldError(
      callsignInput,
      callsignError,
      "Use letters, numbers, _ or - only",
      "Bad character",
    );
  }

  clearFieldError(callsignInput, callsignError);
  return true;
}

function validateEmail() {
  const email = userEmailInput.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (email === "") {
    return showFieldError(
      userEmailInput,
      userEmailError,
      "Enter your email",
      "Missing",
    );
  }
  if (!emailPattern.test(email)) {
    return showFieldError(
      userEmailInput,
      userEmailError,
      "Enter a valid email, like you@example.com",
      "Malformed",
    );
  }

  clearFieldError(userEmailInput, userEmailError);
  return true;
}

function validatePassword() {
  const password = passwordInput.value;

  if (password === "") {
    return showFieldError(
      passwordInput,
      passwordError,
      "Enter a password",
      "Missing",
    );
  }
  if (password.length < 8) {
    return showFieldError(
      passwordInput,
      passwordError,
      "Use at least 8 characters",
      "Too short",
    );
  }

  clearFieldError(passwordInput, passwordError);
  return true;
}

function validateConfirmPassword() {
  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;

  if (confirmPassword === "") {
    return showFieldError(
      confirmPasswordInput,
      confirmPasswordError,
      "Confirm your password",
      "Missing",
    );
  }
  if (confirmPassword !== password) {
    return showFieldError(
      confirmPasswordInput,
      confirmPasswordError,
      "Passwords don't match",
      "Mismatch",
    );
  }

  clearFieldError(confirmPasswordInput, confirmPasswordError);
  return true;
}

function validateConsent() {
  if (!consentInput.checked) {
    return showFieldError(
      consentInput,
      consentError,
      "Accept the terms to continue",
      "Missing",
    );
  }

  clearFieldError(consentInput, consentError);
  return true;
}

function updatePasswordStrength() {
  const password = passwordInput.value;

  if (password === "") {
    passwordMeter.dataset.strength = "";
    passwordMeter.setAttribute("aria-valuenow", "0");
    passwordMeter.removeAttribute("aria-valuetext");
    passwordStrengthLabel.textContent = "";
    return;
  }

  let score = password.length < 8 ? 1 : 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  score = Math.min(score, 4);

  const strength = ["", "weak", "fair", "good", "strong"][score];
  const label = strength[0].toUpperCase() + strength.slice(1);
  passwordMeter.dataset.strength = strength;
  passwordMeter.setAttribute("aria-valuenow", String(score));
  passwordMeter.setAttribute("aria-valuetext", label);
  passwordStrengthLabel.textContent = label;
}

function setPasswordVisibility(button, input, visible) {
  const passwordName =
    input.id === "password" ? "password" : "confirm password";
  input.type = visible ? "text" : "password";
  button.setAttribute("aria-pressed", String(visible));
  button.setAttribute(
    "aria-label",
    `${visible ? "Hide" : "Show"} ${passwordName}`,
  );
  button.querySelector("img").src = visible
    ? "./assets/images/icon-eye-off.svg"
    : "./assets/images/icon-eye.svg";
}

function beginSubmission() {
  document.querySelectorAll(".password-toggle").forEach((button) => {
    const input = document.getElementById(button.dataset.passwordTarget);
    setPasswordVisibility(button, input, false);
    button.disabled = true;
  });
  signUpForm.querySelectorAll("input").forEach((input) => {
    input.disabled = true;
  });
  submitButton.disabled = true;
  submitButton.classList.add("is-loading");
  submitButton.setAttribute("aria-busy", "true");
  submitLabel.textContent = "Transmitting_";

  window.setTimeout(function () {
    isProvisioned = true;
    successCallsign.textContent = callsignInput.value.trim();
    signUpForm.hidden = true;
    successView.hidden = false;
    updateReadout();
    successHeading.focus();
  }, 900);
}

updatePasswordStrength();
updateReadout();
