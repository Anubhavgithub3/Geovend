document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const redirect = new URLSearchParams(window.location.search).get("redirect");

  if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      GeoVend.clearMessage("formMessage");

      const email = loginForm.email.value.trim();
      const password = loginForm.password.value.trim();

      try {
        const data = await GeoVend.apiFetch("/auth/login", {
          method: "POST",
          body: { email, password }
        });

        GeoVend.setAuth(data.token, data.user);
        const target = redirect || `${data.user.role}.html`;
        window.location.href = target;
      } catch (error) {
        GeoVend.showMessage("formMessage", error.message, "error");
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      GeoVend.clearMessage("formMessage");

      const name = registerForm.name.value.trim();
      const email = registerForm.email.value.trim();
      const password = registerForm.password.value.trim();
      const role = registerForm.role.value;

      try {
        const data = await GeoVend.apiFetch("/auth/register", {
          method: "POST",
          body: { name, email, password, role }
        });

        GeoVend.setAuth(data.token, data.user);
        window.location.href = `${data.user.role}.html`;
      } catch (error) {
        GeoVend.showMessage("formMessage", error.message, "error");
      }
    });
  }
});
