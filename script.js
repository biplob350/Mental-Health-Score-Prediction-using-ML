const API_URL = "https://mental-health-score-prediction-using-ml-j07k.onrender.com/predict";

const form = document.getElementById("predict-form");
const submitBtn = document.getElementById("submit-btn");
const stressInput = document.getElementById("stress_level");
const segButtons = document.querySelectorAll(".seg-btn");

const NUMBER_FIELDS = [
  "age", "avg_daily_usage_hours", "daily_unlocks",
  "study_hours", "physical_activity_hours", "sleep_hours_per_night",
];

function showState(name) {
  ["idle", "loading", "result", "error"].forEach((state) => {
    const el = document.getElementById("state-" + state);
    el.hidden = state !== name;
    el.style.display = state === name ? "flex" : "none";
  });
}

function setError(field, message) {
  const msg = document.querySelector(`.error-msg[data-for="${field}"]`);
  msg.textContent = message;
  msg.closest(".field").classList.toggle("field-error", message !== "");
}

function validate() {
  let ok = true;
  form.querySelectorAll("input[name], select[name]").forEach((el) => {
    let message = "";
    if (el.value.trim() === "") {
      message = "Required";
    } else if (el.type === "number" && !el.validity.valid) {
      message = "Enter a valid value";
    }
    setError(el.name, message);
    if (message) ok = false;
  });
  return ok;
}

segButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    segButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    stressInput.value = btn.dataset.value;
    setError("stress_level", "");
  });
});

function showScore(score) {
  showState("result");

  const fill = document.getElementById("gauge-fill");
  const length = fill.getTotalLength();
  const ratio = Math.min(Math.max(score / 10, 0), 1);
  fill.style.strokeDasharray = length;
  fill.style.strokeDashoffset = length * (1 - ratio);

  document.getElementById("score-number").textContent = score.toFixed(1);
  document.getElementById("score-band").textContent =
    score < 4 ? "Lower range" : score < 7 ? "Middle range" : "Higher range";
  document.getElementById("score-context").textContent =
    "This is a model estimate, not a diagnosis.";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validate()) return;

  const data = Object.fromEntries(new FormData(form));
  NUMBER_FIELDS.forEach((key) => (data[key] = Number(data[key])));
  data.country = data.country.trim();

  showState("loading");
  submitBtn.disabled = true;
  submitBtn.classList.add("loading");

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`Server error ${response.status}: ${detail}`);
    }

    const result = await response.json();
    showScore(result.predicted_mental_health_score);
  } catch (error) {
    document.getElementById("error-copy").textContent = error.message;
    showState("error");
  } finally {
    submitBtn.disabled = false;
    submitBtn.classList.remove("loading");
  }
});

document.getElementById("reset-btn").addEventListener("click", () => {
  form.reset();
  stressInput.value = "";
  segButtons.forEach((b) => b.classList.remove("active"));
  showState("idle");
});

document.getElementById("error-retry-btn").addEventListener("click", () => {
  showState("idle");
});

showState("idle");
