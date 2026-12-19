(() => {
  "use strict";
  const CONFIG = window.KODARA_CONFIG || {};
  const API_BASE = String(CONFIG.registrationApiBaseUrl || "https://kodara-registration-gateway.samterrencekabatha.workers.dev").replace(/\/$/, "");
  const TURNSTILE_SITE_KEY = CONFIG.turnstileSiteKey || "0x4AAAAAAGeEGUnpy4aDf6ow";
  let mode = "login", widgetId = null, turnstileToken = "", busy = false;
  const $ = id => document.getElementById(id);
  const status = (message, kind = "") => {
    const el = $("authStatus"); if (!el) return;
    el.textContent = message; el.className = "connection-state " + kind;
  };
  async function request(path, body) {
    const response = await fetch(API_BASE + path, {
      method: body ? "POST" : "GET",
      headers: body ? {"content-type":"application/json"} : {},
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      credentials: "omit"
    });
    let data;
    try { data = await response.json(); }
    catch (_) { throw new Error("The academy service returned an unreadable response."); }
    if (!response.ok || data.ok === false) throw new Error(data.error || "Academy request failed.");
    return data;
  }
  function renderTurnstile() {
    if (!window.turnstile || !$("turnstileMount") || !$("authPanel").classList.contains("open")) return;
    try {
      if (widgetId !== null) window.turnstile.remove(widgetId);
      turnstileToken = "";
      widgetId = window.turnstile.render("#turnstileMount", {
        sitekey: TURNSTILE_SITE_KEY,
        theme: "light",
        callback: token => { turnstileToken = token; },
        "expired-callback": () => { turnstileToken = ""; },
        "error-callback": () => { turnstileToken = ""; status("Security check could not load. Refresh and try again.", "bad"); }
      });
    } catch (_) { status("Security verification is unavailable in this browser.", "bad"); }
  }
  async function checkConnection() {
    try {
      const data = await request("/api/health");
      status(data.service + " · " + data.status, "ok");
      return true;
    } catch (error) {
      status(error.message, "bad");
      return false;
    }
  }
  async function open(nextMode) {
    mode = nextMode === "register" ? "register" : "login";
    if ($("authSuccess")) $("authSuccess").hidden = true;
    $("authPanel").classList.add("open");
    $("registerFields").hidden = mode !== "register";
    $("authTitle").textContent = mode === "register" ? "Create your student account" : "Sign in to your academy";
    $("authDescription").textContent = mode === "register" ? "Create your secure KODARA student identity. Your password must contain at least 12 characters." : "Use your registered student email and password.";
    $("authSubmit").textContent = mode === "register" ? "Create account" : "Sign in";
    $("authPassword").value = "";
    await checkConnection();
    renderTurnstile();
  }
  function close() {
    $("authPanel").classList.remove("open");
    if (widgetId !== null && window.turnstile) { window.turnstile.remove(widgetId); widgetId = null; }
    turnstileToken = "";
  }
  async function submit() {
    if (busy) return;
    const email = $("authEmail").value.trim();
    const password = $("authPassword").value;
    if (!email || !password) return status("Enter your email and password.", "bad");
    if (mode === "register" && !$("authName").value.trim()) return status("Enter your full name.", "bad");
    if (!turnstileToken) return status("Complete the security verification first.", "bad");
    busy = true; $("authSubmit").disabled = true;
    try {
      const payload = {action:mode,email,password,turnstileToken};
      if (mode === "register") {
        payload.fullName = $("authName").value.trim();
        payload.learnerType = $("authLearnerType").value;
        payload.courseCodes = [$("authCourse").value];
        payload.learningGoal = $("authLearningGoal").value.trim();
        payload.consent = $("authConsent").checked;
        if (!payload.consent) return status("Please confirm the registration consent.", "bad");
      }
      const data = await request("/api", payload);
      if (mode === "register") {
        status("Registration successful. Your student account has been created. Sign in to continue.", "ok");
        $("authEmail").value = email;
        const confirmation = $("authSuccess");
        if (confirmation) {
          const programmes = (data.enrolments || []).map(code => code === "computer-science" ? "BSc Computer Science" : code === "biomedical-science-technology" ? "BSc Biomedical Science & Technology" : code).join(", ");
          confirmation.textContent = "Registration complete for " + $("authName").value.trim() + ". Account ID: " + (data.studentId || "created") + ". Programme: " + (programmes || "selected programme") + ". Your details have been saved. Sign in below.";
          confirmation.hidden = false;
        }
        mode = "login";
        $("registerFields").hidden = true;
        $("authTitle").textContent = "Account created";
        $("authDescription").textContent = "Please sign in to continue.";
        $("authSubmit").textContent = "Sign in";
        if (window.turnstile && widgetId !== null) window.turnstile.reset(widgetId);
        turnstileToken = "";
      } else {
        sessionStorage.setItem("kodaraSessionToken", data.sessionToken);
        sessionStorage.setItem("kodaraStudent", JSON.stringify(data.student || {}));
        const student = data.student || {};
        const heading = document.querySelector(".topbar h1");
        if (heading && student.fullName) heading.textContent = "Welcome back, " + student.fullName.split(" ")[0] + ".";
        const avatar = document.querySelector(".avatar-user");
        if (avatar && student.fullName) avatar.textContent = student.fullName.trim().charAt(0).toUpperCase();
        status("Signed in successfully.", "ok");
        window.setTimeout(close, 700);
        window.dispatchEvent(new CustomEvent("kodara:authenticated", {detail:{student}}));
      }
    } catch (error) {
      status(error.message, "bad");
      if (window.turnstile && widgetId !== null) window.turnstile.reset(widgetId);
      turnstileToken = "";
    } finally {
      busy = false; $("authSubmit").disabled = false;
    }
  }
  async function getAdminAnalytics() {
    const token = sessionStorage.getItem("kodaraSessionToken");
    if (!token) throw new Error("Sign in with an authorized administrator account.");
    return request("/api", {action:"adminAnalytics",sessionToken:token});
  }
  async function getMyProgress() {
    const token = sessionStorage.getItem("kodaraSessionToken");
    if (!token) throw new Error("Sign in to view synced progress.");
    return request("/api", {action:"getMyProgress",sessionToken:token});
  }
  async function getAssessment(unitCode, attemptType = "MAIN") {
    const token = sessionStorage.getItem("kodaraSessionToken");
    if (!token) throw new Error("Sign in before opening an assessment.");
    return request("/api", {action:"getAssessment",sessionToken:token,unitCode,attemptType});
  }
  async function submitAssessment(unitCode, attemptType, assessmentVersion, answers) {
    const token = sessionStorage.getItem("kodaraSessionToken");
    if (!token) throw new Error("Sign in before submitting an assessment.");
    if (!Array.isArray(answers) || !answers.length) throw new Error("Assessment answers are required.");
    return request("/api", {action:"submitAssessment",sessionToken:token,unitCode,attemptType,assessmentVersion,answers});
  }
  window.addEventListener("kodara:authenticated", async () => {
    try {
      const data = await getMyProgress();
      const progress = Array.isArray(data.progress) ? data.progress : [];
      const explored = document.getElementById("explored");
      if (explored) explored.textContent = String(progress.length);
      const passed = progress.filter(item => item.state === "PASSED").length;
      const bar = document.getElementById("progressBar");
      if (bar) bar.style.width = (progress.length ? Math.round(passed / progress.length * 100) : 0) + "%";
    } catch (error) {
      console.warn("KODARA progress sync unavailable:", error.message);
    }
  });
  window.KodaraAPI = {request,checkConnection,getAssessment,getMyProgress,submitAssessment,getAdminAnalytics};
  window.KodaraAuth = {open,close,submit};
  window.kodaraTurnstileReady = renderTurnstile;
  window.addEventListener("load", () => {
    checkConnection();
  });
})();