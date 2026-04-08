const steps = document.querySelectorAll(".step");
const sidebarItems = document.querySelectorAll(".sidebar li");
const form = document.getElementById("multiStepForm");
let currentStep = 0;

function showStep(step) {
  steps.forEach((s, i) => s.classList.toggle("active", i === step));
  sidebarItems.forEach((li, i) => li.classList.toggle("active", i === step));
}

// --------------------- Prevent Enter Key Early Submit ---------------------
form.addEventListener("keydown", (e) => {
  // Prevent Enter key unless on the final step
  if (e.key === "Enter" && currentStep < steps.length - 1) {
    e.preventDefault();
  }
});

// --------------------- Inline Validation ---------------------
function validateInput(input) {
  const errorEl = input.parentElement.querySelector(".error-message");
  const value = input.value.trim();
  let valid = true;
  let errorMsg = "";

  if (!value) {
    errorMsg = "This field is required.";
    valid = false;
  } else {
    switch (input.id) {
      case "name":
      case "companyName":
        if (value.length < 3) {
          errorMsg = "Must be at least 3 letters.";
          valid = false;
        }
        break;

      case "email":
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          errorMsg = "Enter a valid email address.";
          valid = false;
        }
        break;

      case "phone":
        if (!/^\d+$/.test(value)) {
          errorMsg = "Phone number must contain only digits.";
          valid = false;
        } else if (value.length < 10) {
          errorMsg = "Phone number must be at least 10 digits.";
          valid = false;
        }
        break;

      case "employees":
        const num = Number(value);
        if (isNaN(num) || num <= 0) {
          errorMsg = "Number of employees must be positive.";
          valid = false;
        }
        break;
    }
  }

  errorEl.textContent = errorMsg;
  input.classList.toggle("invalid", !valid);
  return valid;
}

// --------------------- Real-Time Validation ---------------------
document.querySelectorAll("input, select").forEach((input) => {
  input.addEventListener("input", () => validateInput(input));
});

// --------------------- Step Navigation ---------------------
document.querySelectorAll(".prev").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (currentStep > 0) {
      currentStep--;
      showStep(currentStep);
    }
  });
});

// --------------------- Step 1 ---------------------
document.getElementById("next1").addEventListener("click", () => {
  const inputs = [
    document.getElementById("name"),
    document.getElementById("email"),
    document.getElementById("phone"),
  ];
  const valid = inputs.every(validateInput);
  if (valid) {
    currentStep = 1;
    showStep(currentStep);
  }
});

// --------------------- Step 2: Plan Logic ---------------------
document.getElementById("employees").addEventListener("input", filterPlans);
document.getElementById("domain").addEventListener("change", filterPlans);

function filterPlans() {
  const size = +document.getElementById("employees").value;
  const domain = document.getElementById("domain").value;
  const planDiv = document.getElementById("planOptions");

  if (!size || !domain) {
    planDiv.innerHTML = "<p>Please enter employee size and domain.</p>";
    return;
  }

  let plans = [];
  if (size < 100) plans = ["Basic", "Standard"];
  else if (size < 300 && domain === "CRM") plans = ["Premium", "Enterprise"];
  else plans = ["Enterprise"];

  planDiv.innerHTML = plans
    .map(
      (p) =>
        `<label><input type="radio" name="plan" value="${p}" id="plan${p}" required> ${p} Plan<span class="error-message"></span></label>`
    )
    .join('') ;
}

// --------------------- Step 2 Validation ---------------------
document.getElementById("next2").addEventListener("click", () => {
  const inputs = [
    document.getElementById("companyName"),
    document.getElementById("employees"),
    document.getElementById("domain"),
  ];
  const validInputs = inputs.every(validateInput);

  const plan = document.querySelector('input[name="plan"]:checked');
  if (!plan) {
    alert("Please select a plan.");
    return;
  }

  if (validInputs) {
    populateAddons(plan.value);
    currentStep = 2;
    showStep(currentStep);
  }
});

// --------------------- Step 3: Add-ons ---------------------
function populateAddons(plan) {
  const addonsDiv = document.getElementById("addonsList");
  const addons = {
    Basic: ["Email Support", "Custom Reports"],
    Standard: ["Priority Support", "Extra Storage"],
    Premium: ["24/7 Support", "Advanced Analytics"],
    Enterprise: ["Dedicated Manager", "Custom Integration", "Training"],
  };
  addonsDiv.innerHTML = addons[plan]
    .map((a) => `<label><input type="checkbox" value="${a}"> ${a}</label>`)
    .join("");
}

// --------------------- Step 3 → Step 4 ---------------------
document.getElementById("next3").addEventListener("click", () => {
  const summaryDiv = document.getElementById("summary");
  const plan = document.querySelector('input[name="plan"]:checked').value;
  const addons = [...document.querySelectorAll("#addonsList input:checked")].map(
    (a) => a.value
  );

  summaryDiv.innerHTML = `
    <h3>Review your details:</h3>
    <p><strong>Name:</strong> ${document.getElementById("name").value}</p>
    <p><strong>Email:</strong> ${document.getElementById("email").value}</p>
    <p><strong>Phone:</strong> ${document.getElementById("phone").value}</p>
    <p><strong>Company:</strong> ${document.getElementById("companyName").value}</p>
    <p><strong>Employees:</strong> ${document.getElementById("employees").value}</p>
    <p><strong>Domain:</strong> ${document.getElementById("domain").value}</p>
    <p><strong>Selected Plan:</strong> ${plan}</p>
    <p><strong>Add-ons:</strong> ${addons.join(", ") || "None"}</p>
  `;
  currentStep = 3;
  showStep(currentStep);
});

// --------------------- Final Submit Validation ---------------------
form.addEventListener("submit", (e) => {
  e.preventDefault();

  // Validate all required inputs before submission
  const allInputs = form.querySelectorAll("input[required], select[required]");
  const allValid = Array.from(allInputs).every(validateInput);

  if (!allValid) {
    alert("Please fill all required fields correctly before submitting.");
    return;
  }

  alert("Form submitted successfully!");
  location.reload();
});
