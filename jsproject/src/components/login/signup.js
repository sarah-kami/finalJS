import { El } from "../../utils/el";
import {
  PASSWORD_RULE,
  PASSWORD_RULE_MESSAGE,
} from "./passwordRules";
import { API_BASE_URL } from "../../utils/api";

export function Signup({ onLoginRequested, onAuthenticated } = {}) {
  let isSubmitting = false;

  const usernameInput = El({
    element: "input",
    type: "text",
    placeholder: "Username",
    className:
      "w-[99%] pl-10 pr-2 h-12 border border-gray-300 rounded focus:outline-none focus:border-blue-500",
  });

  const passwordInput = El({
    element: "input",
    type: "password",
    placeholder: "Password",
    className:
      "w-[99%] pl-10 pr-10 h-12 border border-gray-300 rounded focus:outline-none focus:border-blue-500",
  });

  const toggleIcon = El({
    element: "img",
    src: "../../public/assets/images/unshow.svg",
    className:
      "absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 cursor-pointer",
  });

  const passwordWrapper = El({
    element: "div",
    className: "relative",
    children: [
      El({
        element: "img",
        src: "../../public/assets/images/lock.svg",
        className: "absolute left-3 top-1/2 -translate-y-1/2 w-6 h-6",
      }),
      passwordInput,
      toggleIcon,
    ],
  });

  const usernameWrapper = El({
    element: "div",
    className: "relative",
    children: [
      El({
        element: "img",
        src: "../../public/assets/images/username.svg",
        className: "absolute left-3 top-1/2 -translate-y-1/2 w-6 h-6",
      }),
      usernameInput,
    ],
  });

  const passwordHint = El({
    element: "p",
    innerText: PASSWORD_RULE_MESSAGE,
    className: "text-xs text-gray-500 text-center",
  });

  const statusMessage = El({
    element: "p",
    innerText: "",
    className: "text-sm text-center text-gray-500 w-[80%] min-h-[20px]",
  });

  const signupBtn = El({
    element: "button",
    innerText: "Signup",
    disabled: true,
    className:
      "w-[80%] h-12 bg-gray-400 text-white rounded-full transition cursor-default absolute bottom-6",
  });

  const setStatus = (message = "", type = "neutral") => {
    statusMessage.innerText = message;
    statusMessage.classList.remove("text-red-500", "text-green-600", "text-gray-500");
    const colorClass =
      type === "success"
        ? "text-green-600"
        : type === "error"
        ? "text-red-500"
        : "text-gray-500";
    statusMessage.classList.add(colorClass);
  };

  const canSubmit = () => {
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    return Boolean(username && PASSWORD_RULE.test(password));
  };

  const updateButtonState = () => {
    if (isSubmitting) {
      return;
    }

    if (canSubmit()) {
      signupBtn.disabled = false;
      signupBtn.classList.remove("bg-gray-400", "cursor-default");
      signupBtn.classList.add("bg-black", "cursor-pointer");
    } else {
      signupBtn.disabled = true;
      signupBtn.classList.add("bg-gray-400", "cursor-default");
      signupBtn.classList.remove("bg-black", "cursor-pointer");
    }
  };

  usernameInput.addEventListener("input", () => {
    setStatus("");
    updateButtonState();
  });
  passwordInput.addEventListener("input", () => {
    setStatus("");
    updateButtonState();
  });

  toggleIcon.addEventListener("click", () => {
    if (passwordInput.type === "password") {
      passwordInput.type = "text";
      toggleIcon.src = "../../public/assets/images/show.svg";
    } else {
      passwordInput.type = "password";
      toggleIcon.src = "../../public/assets/images/unshow.svg";
    }
  });

  signupBtn.addEventListener("click", async () => {
    if (!canSubmit() || isSubmitting) {
      return;
    }

    isSubmitting = true;
    signupBtn.disabled = true;
    signupBtn.innerText = "Signing up...";
    signupBtn.classList.add("bg-gray-400", "cursor-default");
    signupBtn.classList.remove("bg-black", "cursor-pointer");
    setStatus("Creating your account...", "neutral");

    try {
      const res = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: usernameInput.value.trim(),
          password: passwordInput.value.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.token) {
        throw new Error(data.message || "Signup failed");
      }

      const userPayload = data.user || {
        username: usernameInput.value.trim(),
      };

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(userPayload));
      setStatus("Signed up successfully.", "success");
      if (typeof onAuthenticated === "function") {
        onAuthenticated({ token: data.token, user: userPayload });
      }
    } catch (error) {
      const message =
        error.message === "Failed to fetch"
          ? "Unable to reach the server. Please try again."
          : error.message;
      setStatus(message, "error");
    } finally {
      isSubmitting = false;
      signupBtn.innerText = "Signup";
      updateButtonState();
    }
  });

  const loginLink = El({
    element: "p",
    innerText: "Login",
    className: "text-black cursor-pointer text-center",
  });

  loginLink.addEventListener("click", () => {
    if (typeof onLoginRequested === "function") {
      onLoginRequested();
    }
  });

  return El({
    element: "div",
    className:
      "w-[428px] h-[926px] flex flex-col justify-center items-center gap-10 relative",
    children: [
      El({
        element: "img",
        src: "../../public/assets/images/logo.svg",
        className: "absolute top-20",
      }),
      El({
        element: "p",
        innerText: "Signup to Your Account",
        className: "font-bold text-3xl absolute top-48",
      }),
      El({
        element: "div",
        className: "flex flex-col w-[80%] gap-3",
        children: [usernameWrapper, passwordWrapper, passwordHint],
      }),
      statusMessage,
      signupBtn,
      loginLink,
    ],
  });
}
