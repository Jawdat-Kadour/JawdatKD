// Contact Form JavaScript for EmailJS Integration
document.addEventListener("DOMContentLoaded", function () {
  // EmailJS is loaded with "defer" just before this file, so it is ready here.
  if (window.emailjs) {
    emailjs.init("Bo3YLlUdqSrJUplIP");
  }

  const contactForm = document.getElementById("contact-form");
  const submitButton = document.getElementById("submit-button");
  const formStatus = document.getElementById("form-status");

  if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();

      // Change button text/state to indicate processing
      submitButton.disabled = true;
      const originalButtonText = submitButton.innerHTML;
      submitButton.innerHTML = '<span class="animate-pulse">Sending…</span>';

      // Validate form
      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const subject = document.getElementById("subject").value.trim();
      const message = document.getElementById("message").value.trim();

      // Simple validation
      if (!name || !email || !subject || !message) {
        showStatus("error", "Fill in every field before sending.");
        resetButton();
        return;
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        showStatus("error", "Enter a valid email address, like name@example.com.");
        resetButton();
        return;
      }

      // Prepare template parameters for EmailJS
      const templateParams = {
        from_name: name,
        from_email: email,
        subject: subject,
        message: message,
      };

      if (!window.emailjs) {
        showStatus("error", "The message service did not load. Email jkad7619@gmail.com directly.");
        resetButton();
        return;
      }

      // Send email using EmailJS
      emailjs
        .send("service_z0zhtle", "template_xuczplu", templateParams)
        .then(function (response) {
          console.log("SUCCESS!", response.status, response.text);
          showStatus(
            "success",
            "Message sent. I will get back to you soon."
          );
          contactForm.reset();
        })
        .catch(function (error) {
          console.log("FAILED...", error);
          showStatus(
            "error",
            "The message could not be sent. Try again, or email jkad7619@gmail.com directly."
          );
        })
        .finally(function () {
          resetButton();
        });
    });
  }

  function showStatus(type, message) {
    formStatus.textContent = message;
    formStatus.className = "mt-4 rounded-md border px-4 py-3 text-sm";

    if (type === "success") {
      formStatus.classList.add(
        "bg-emerald-500/10",
        "text-emerald-300",
        "border-emerald-400/40"
      );
    } else {
      formStatus.classList.add(
        "bg-rose-500/10",
        "text-rose-300",
        "border-rose-400/40"
      );
    }

    // Auto-hide after 5 seconds for success messages
    if (type === "success") {
      setTimeout(() => {
        formStatus.textContent = "";
        formStatus.className = "mt-4";
      }, 5000);
    }
  }

  function resetButton() {
    submitButton.disabled = false;
    submitButton.innerHTML = "Send message";
  }
});
