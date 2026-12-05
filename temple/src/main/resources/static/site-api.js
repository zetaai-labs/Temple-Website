/* Connects the public temple page to the Spring Boot backend.
   - Sends the enquiry form to POST /api/enquiries
   - Loads rituals and festivals from the database (keeps the built-in HTML if the API is unreachable)
   - Fires "temple:rituals-updated" / "temple:festivals-updated" so script.js can refresh the
     live status, dial and animations after the data changes. */
(function () {
  "use strict";

  var ICON_RE = /^[a-z0-9-]+:[a-z0-9-]+$/i;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function notify(message, type) {
    if (typeof window.templeToast === "function") window.templeToast(message, type);
  }

  // fetch with a timeout (Render free instances can take a while to wake up)
  function fetchWithTimeout(url, options, ms) {
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, ms) : 0;
    var opts = Object.assign({}, options || {}, ctrl ? { signal: ctrl.signal } : {});
    return fetch(url, opts).finally(function () { clearTimeout(timer); });
  }

  // Parse JSON when possible; a proxy error page (HTML) must not look like a network failure.
  function readJson(r) {
    var type = r.headers.get("content-type") || "";
    if (type.indexOf("application/json") === -1) return Promise.resolve(null);
    return r.json().catch(function () { return null; });
  }

  /* ---- Enquiry forms (contact form + seva request form) ----
     Any <form data-enquiry-form> posts to /api/enquiries. A form may set
     data-compose="seva" to fold its extra fields into subject/message. */
  function composeSeva(d) {
    var lines = [
      "Seva: " + (d.seva || "-"),
      "Preferred date: " + (d.date || "-"),
      "Preferred time: " + (d.slot || "-"),
      "Devotees: " + (d.people || "1"),
      d.gotra ? "Gotra / names for sankalpa: " + d.gotra : "",
      d.notes ? "Notes: " + d.notes : ""
    ].filter(Boolean);
    return {
      name: d.name, email: d.email, phone: d.phone,
      subject: ("Seva Request: " + (d.seva || "General")).slice(0, 60),
      message: lines.join("\n").slice(0, 2000)
    };
  }

  document.addEventListener("submit", function (event) {
    var form = event.target;
    if (!form || !form.hasAttribute || !form.hasAttribute("data-enquiry-form")) return;
    event.preventDefault();

    var msg = form.querySelector(".form-message");
    var btn = form.querySelector("button[type=submit]");
    var label = btn && btn.querySelector(".btn-label");
    var idleLabel = label ? label.textContent : "";

    form.querySelectorAll("input, select, textarea").forEach(function (f) { f.classList.add("touched"); });
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    if (btn && btn.disabled) return; // guard against double submit

    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = String(v).trim(); });
    if (form.dataset.compose === "seva") data = composeSeva(data);
    if (!data.phone) delete data.phone;

    if (btn) { btn.disabled = true; btn.classList.add("is-loading"); }
    if (label) label.textContent = "Sending…";
    if (msg) { msg.textContent = ""; msg.dataset.type = ""; }

    fetchWithTimeout("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(data)
    }, 30000)
      .then(function (r) {
        return readJson(r).then(function (body) { return { ok: r.ok, status: r.status, body: body }; });
      })
      .then(function (res) {
        var text;
        if (res.ok) {
          var ref = res.body && res.body.reference;
          text = (res.body && res.body.message) || "Thank you! Your request has been received.";
          if (ref) text += " Your reference number is " + ref + ".";
          form.reset();
          form.querySelectorAll(".touched").forEach(function (f) { f.classList.remove("touched"); });
          if (msg) msg.dataset.type = "success";
          notify(text, "success");
          document.dispatchEvent(new CustomEvent("temple:enquiry-sent", { detail: { form: form.id, reference: ref || null, subject: data.subject } }));
        } else if (res.status === 429) {
          text = "You have sent several requests recently. Please try again in a few minutes.";
          if (msg) msg.dataset.type = "error";
        } else {
          text = (res.body && res.body.error) || "We could not send your request right now. Please try again or call the helpdesk.";
          if (msg) msg.dataset.type = "error";
        }
        if (msg) msg.textContent = text;
      })
      .catch(function (err) {
        var text = err && err.name === "AbortError"
          ? "The server is taking too long to respond. Please try again in a moment."
          : "Network error. Please check your connection and try again, or call +91 93372 87145.";
        if (msg) { msg.textContent = text; msg.dataset.type = "error"; }
      })
      .then(function () {
        if (btn) { btn.disabled = false; btn.classList.remove("is-loading"); }
        if (label) label.textContent = idleLabel;
      });
  });

  /* ---- Rituals table ---- */
  var ACCESS = {
    PUBLIC: ["status-public", "Public Allowed"],
    CLERGY_ONLY: ["status-restricted", "Clergy Only"],
    CLOSED: ["status-closed", "Closed"]
  };

  function loadRituals() {
    var tbody = document.querySelector(".rituals-table tbody");
    if (!tbody) return;
    fetchWithTimeout("/api/rituals", { headers: { Accept: "application/json" } }, 20000)
      .then(function (r) { return r.ok ? readJson(r) : null; })
      .then(function (list) {
        if (!Array.isArray(list) || !list.length) return;
        var frag = document.createDocumentFragment();
        list.forEach(function (x) {
          var tr = el("tr");
          var td1 = el("td"); td1.appendChild(el("span", "time-label", x.timeLabel));
          var td2 = el("td"); td2.appendChild(el("strong", null, x.name)); td2.appendChild(el("small", null, x.description || ""));
          var a = ACCESS[x.access] || ACCESS.PUBLIC;
          var td3 = el("td"); td3.appendChild(el("span", "status " + a[0], a[1]));
          var td4 = el("td");
          if (x.access === "PUBLIC") {
            var l = el("a", "table-link", "Enquire");
            l.href = "#contact";
            td4.appendChild(l);
          } else {
            td4.appendChild(el("span", "table-muted", x.access === "CLOSED" ? "Rest period" : "Internal"));
          }
          [td1, td2, td3, td4].forEach(function (t) { tr.appendChild(t); });
          frag.appendChild(tr);
        });
        tbody.replaceChildren(frag);
        document.dispatchEvent(new CustomEvent("temple:rituals-updated"));
      })
      .catch(function () { /* keep static markup */ });
  }

  /* ---- Festivals grid ---- */
  function loadFestivals() {
    var grid = document.querySelector(".festival-grid");
    if (!grid) return;
    fetchWithTimeout("/api/festivals", { headers: { Accept: "application/json" } }, 20000)
      .then(function (r) { return r.ok ? readJson(r) : null; })
      .then(function (list) {
        if (!Array.isArray(list) || !list.length) return;
        var frag = document.createDocumentFragment();
        list.forEach(function (f, i) {
          var card = el("article", "festival-card");
          card.appendChild(el("span", "festival-number", String(i + 1).padStart(2, "0")));
          var icon = el("div", "festival-icon");
          var ic = document.createElement("iconify-icon");
          ic.setAttribute("icon", ICON_RE.test(f.icon || "") ? f.icon : "lucide:flower-2");
          icon.appendChild(ic);
          card.appendChild(icon);
          card.appendChild(el("h3", null, f.name));
          card.appendChild(el("p", null, f.description));
          frag.appendChild(card);
        });
        grid.replaceChildren(frag);
        document.dispatchEvent(new CustomEvent("temple:festivals-updated"));
      })
      .catch(function () { /* keep static markup */ });
  }

  // Only talk to the API when served by the backend (not when the HTML is opened from disk)
  if (location.protocol === "http:" || location.protocol === "https:") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () { loadRituals(); loadFestivals(); });
    } else {
      loadRituals();
      loadFestivals();
    }
  }
})();
