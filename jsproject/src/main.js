import "./style.css";
import { startOnboarding } from "./components/onboarding/onboarding.js";
import { Login } from "./components/login/login.js";
import { Signup } from "./components/login/signup.js";

const root = document.createElement("div");
document.body.appendChild(root);

const render = (component) => {
  root.innerHTML = "";
  root.appendChild(component);
};

const showLogin = () =>
  render(
    Login({
      onSignupRequested: showSignup,
    }),
  );

const showSignup = () =>
  render(
    Signup({
      onLoginRequested: showLogin,
    }),
  );

startOnboarding(root, {
  onFinished: showLogin,
});
