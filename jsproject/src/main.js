import "./style.css";
import { startOnboarding } from "./components/onboarding/onboarding.js";
import { Login } from "./components/login/login.js";
import { Signup } from "./components/login/signup.js";
import { Home } from "./components/home/home.js";
import { ProductDetail } from "./components/home/productDetail.js";
import { Search } from "./components/search/search.js";
import { Cart } from "./components/cart/cart.js";
import { Checkout } from "./components/checkout/checkout.js";

const root =
  document.getElementById("app") ||
  (() => {
    const fallback = document.createElement("div");
    document.body.appendChild(fallback);
    return fallback;
  })();

let authToken = localStorage.getItem("token");
let authUser = null;

try {
  const savedUser = localStorage.getItem("user");
  authUser = savedUser ? JSON.parse(savedUser) : null;
} catch (error) {
  authUser = null;
}

const render = (component) => {
  root.innerHTML = "";
  root.appendChild(component);
};

const resetAuth = () => {
  authToken = null;
  authUser = null;
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

const handleUnauthorized = () => {
  resetAuth();
  showLogin();
};

const showHome = () =>
  render(
    Home({
      token: authToken,
      user: authUser,
      onUnauthorized: handleUnauthorized,
      onSearchRequested: showSearch,
      onCartRequested: showCart,
      onProductSelected: ({ productId, product }) =>
        showProductDetail({ productId, product }),
    }),
  );

const showProductDetail = ({ productId, product }) =>
  render(
    ProductDetail({
      token: authToken,
      productId,
      product,
      onBack: showHome,
      onUnauthorized: handleUnauthorized,
    }),
  );

const showSearch = () =>
  render(
    Search({
      token: authToken,
      onBack: showHome,
      onUnauthorized: handleUnauthorized,
      onProductSelected: ({ productId, product }) =>
        showProductDetail({ productId, product }),
    }),
  );

const showCart = () =>
  render(
    Cart({
      onBack: showHome,
      onNavigateHome: showHome,
      onCheckoutRequested: showCheckout,
    }),
  );

function showCheckout() {
  render(
    Checkout({
      onBack: showCart,
      onSuccess: showHome,
    }),
  );
}

const handleAuthSuccess = ({ token, user }) => {
  authToken = token;
  authUser = user;
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
  showHome();
};

const showLogin = () =>
  render(
    Login({
      onSignupRequested: showSignup,
      onAuthenticated: handleAuthSuccess,
    }),
  );

const showSignup = () =>
  render(
    Signup({
      onLoginRequested: showLogin,
      onAuthenticated: handleAuthSuccess,
    }),
  );

const showOnboarding = () => {
  root.innerHTML = "";
  const onboardingHost = document.createElement("div");
  root.appendChild(onboardingHost);
  startOnboarding(onboardingHost, {
    onFinished: showLogin,
  });
};

if (authToken) {
  showHome();
} else {
  showOnboarding();
}
