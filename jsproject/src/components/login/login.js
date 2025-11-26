import { El } from "../../utils/el";
import { Signup } from "../login/signup";

export function Login() {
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

  const loginBtn = El({
    element: "button",
    innerText: "Signin",
    disabled: true,
    className:
      "w-[80%] h-12 bg-gray-400 text-white rounded-full transition cursor-default absolute bottom-5",
  });

  function checkInputs() {
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    const passwordPattern = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

    if (username && passwordPattern.test(password)) {
      loginBtn.disabled = false;
      loginBtn.classList.remove("bg-gray-400", "cursor-default");
      loginBtn.classList.add("bg-black", "cursor-pointer");
    } else {
      loginBtn.disabled = true;
      loginBtn.classList.add("bg-gray-400", "cursor-default");
      loginBtn.classList.remove("bg-black", "cursor-pointer");
    }
  }

  usernameInput.addEventListener("input", checkInputs);
  passwordInput.addEventListener("input", checkInputs);

  toggleIcon.addEventListener("click", () => {
    if (passwordInput.type === "password") {
      passwordInput.type = "text";
      toggleIcon.src = "../../public/assets/images/show.svg";
    } else {
      passwordInput.type = "password";
      toggleIcon.src = "../../public/assets/images/unshow.svg";
    }
  });

  loginBtn.addEventListener("click", async () => {
    if (loginBtn.disabled) return;

    const res = await fetch("http://localhost:3000/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: usernameInput.value,
        password: passwordInput.value,
      }),
    });

    const data = await res.json();
    if (res.ok && data.token) {
      localStorage.setItem("token", data.token);
      alert("Logged in successfully!");
    } else {
      alert(data.message || "Login failed");
    }
  });

  const signupLink = El({
    element: "p",
    innerText: "Signup",
    className: "text-black cursor-pointer text-center mt-3",
  });

  signupLink.addEventListener("click", () => {
    document.body.innerHTML = "";
    document.body.appendChild(Signup());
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
        innerText: "Login to Your Account",
        className: "font-bold text-3xl absolute top-48",
      }),
      El({
        element: "div",
        className: "flex flex-col w-[80%] gap-5",
        children: [usernameWrapper, passwordWrapper],
      }),
      loginBtn,
      signupLink,
    ],
  });
}
