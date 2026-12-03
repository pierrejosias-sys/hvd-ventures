// HVD Dance Studio — waitlist form handling + scroll reveals
(function () {
  "use strict";

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Form submit ---------- */
  var form = document.getElementById("waitlist-form");
  var status = document.getElementById("form-status");
  var success = document.getElementById("form-success");
  if (!form) return;

  function setStatus(msg, isError) {
    status.textContent = msg || "";
    status.classList.toggle("error", !!isError);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    setStatus("");

    var data = new FormData(form);
    var styles = data.getAll("styles").map(function (v) { return v.toString().trim(); }).filter(Boolean);
    var payload = {
      name: (data.get("name") || "").toString().trim(),
      contact: (data.get("contact") || "").toString().trim(),
      styles: styles,
      level: (data.get("level") || "").toString().trim(),
      note: (data.get("note") || "").toString().trim(),
      age_confirm: data.get("age_confirm") === "yes",
      source: "hvd-dance-studio"
    };

    if (!payload.name) {
      setStatus("Please add your name.", true);
      return;
    }
    if (!payload.contact) {
      setStatus("Please add a phone number or email so we can reach you.", true);
      return;
    }
    if (!payload.styles.length) {
      setStatus("Please pick at least one style.", true);
      return;
    }
    if (!payload.level) {
      setStatus("Please pick your experience level.", true);
      return;
    }
    if (!payload.age_confirm) {
      setStatus("Please confirm you're 18 or older, or a parent/guardian signing up your child.", true);
      return;
    }

    var btn = form.querySelector(".btn-submit");
    btn.disabled = true;
    btn.textContent = "Sending…";

    fetch("/api/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) {
          if (!res.ok || body.ok === false) {
            throw new Error(body.error || "Something went wrong. Please try again.");
          }
          return body;
        });
      })
      .then(function () {
        form.hidden = true;
        success.hidden = false;
        success.scrollIntoView({ behavior: "smooth", block: "center" });
      })
      .catch(function (err) {
        setStatus(err.message || "Something went wrong. Please try again.", true);
        btn.disabled = false;
        btn.textContent = "Join the waitlist";
      });
  });
})();
