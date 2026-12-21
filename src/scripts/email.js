// ---------- Email form ----------
// Sends in the background so the page (and music) never reloads
var emailForm = document.querySelector(".email-form");
var emailError = emailForm.querySelector(".email-error");
var emailButton = emailForm.querySelector("button[type=submit]");

emailForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    emailError.hidden = true;
    emailButton.disabled = true;
    emailButton.textContent = "Sending...";
    try {
        var res = await fetch(emailForm.action, {
            method: "POST",
            headers: { "Accept": "application/json" },
            body: new FormData(emailForm)
        });
        var data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || "Send failed");
        emailForm.reset();
        go("email-sent");
    } catch (err) {
        emailError.textContent = "Couldn't send your message. Please try again.";
        emailError.hidden = false;
    } finally {
        emailButton.disabled = false;
        emailButton.textContent = "Send";
    }
});
