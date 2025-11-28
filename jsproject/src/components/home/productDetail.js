import { El } from "../../utils/el";
import { apiRequest } from "../../utils/api";
import { addCartItem } from "../../utils/cartStore";

const PLACEHOLDER_IMAGE = "/assets/images/logo.svg";
const INVALID_IMAGE_PATTERNS = ["renew-run-big-kids-running-shoe-5Bpz93.jpg"];

const resolveImageSrc = (product) => {
  const raw = product && product.imageURL ? String(product.imageURL).trim() : "";
  if (!raw) return PLACEHOLDER_IMAGE;
  if (INVALID_IMAGE_PATTERNS.some((pattern) => raw.includes(pattern))) return PLACEHOLDER_IMAGE;
  if (/^https?:/i.test(raw)) return raw.replace(/'/g, "%27");
  try {
    const url = new URL(raw, window.location.origin);
    return url.href.replace(/'/g, "%27");
  } catch (error) {
    return raw;
  }
};

const toCollection = (value) => {
  const collection =
    typeof value === "string" && value.length
      ? value.split("|").filter(Boolean)
      : Array.isArray(value)
      ? value
      : [];
  return collection.map((entry) => {
    const numeric = Number(entry);
    return Number.isNaN(numeric) ? entry : numeric;
  });
};

export function ProductDetail({
  token,
  product,
  productId,
  onBack,
  onUnauthorized,
}) {
  const state = {
    product: product || null,
    selectedSize: null,
    selectedColor: null,
    quantity: 1,
    loading: !product,
    error: "",
  };

  const nameEl = El({ element: "p", className: "text-xl font-semibold" });
  const metaEl = El({
    element: "div",
    className: "flex items-center gap-4 text-gray-500 text-sm",
  });
  const priceEl = El({ element: "p", className: "text-lg font-semibold" });
  const descriptionEl = El({ element: "p", className: "text-sm text-gray-600 leading-6" });
  const sizeContainer = El({ element: "div", className: "flex gap-3 flex-wrap" });
  const colorContainer = El({ element: "div", className: "flex gap-3" });
  const quantityValue = El({ element: "span", innerText: "1", className: "text-base font-semibold min-w-[24px] text-center" });
  const totalPriceValue = El({ element: "p", innerText: "$0.00", className: "text-lg font-semibold" });
  const statusMessage = El({ element: "p", innerText: "", className: "text-sm text-center text-gray-500 min-h-[20px]" });

  const heroImage = El({
    element: "img",
    src: PLACEHOLDER_IMAGE,
    alt: "Sneaker hero",
    className: "w-full h-64 object-contain",
  });
  heroImage.addEventListener("error", () => {
    heroImage.src = PLACEHOLDER_IMAGE;
  });

  const backButton = El({
    element: "img",
    src: "/assets/images/arrow.svg",
    className: "w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center",
  });
  backButton.addEventListener("click", () => {
    if (typeof onBack === "function") onBack();
  });

  const topBar = El({
    element: "div",
    className: "flex items-center justify-start w-full",
    children: [backButton],
  });

  const quantityControls = El({
    element: "div",
    className: "flex items-center gap-5",
    children: [
      El({
        element: "div",
        className: "flex items-center gap-6 px-6 h-12 rounded-full bg-gray-100 text-base font-semibold",
        children: [
          createQuantityButton("-", () => updateQuantity(-1)),
          quantityValue,
          createQuantityButton("+", () => updateQuantity(1)),
        ],
      }),
    ],
  });

  const addToCartBtn = El({
    element: "button",
    innerText: "Add to Cart",
    className: "flex-1 h-12 bg-black text-white rounded-full font-semibold text-sm",
  });

  const summaryBar = El({
    element: "div",
    className: "w-full flex items-center gap-4 bg-white border border-gray-100 rounded-3xl px-5 py-4 shadow-sm",
    children: [
      El({
        element: "div",
        className: "flex flex-col flex-1",
        children: [
          El({ element: "p", innerText: "Total price", className: "text-xs text-gray-400" }),
          totalPriceValue,
        ],
      }),
      addToCartBtn,
    ],
  });

  const container = El({
    element: "div",
    className:
      "w-[428px] h-[926px] bg-white flex flex-col items-center px-6 py-6 gap-4 overflow-auto",
    children: [
      topBar,
      heroImage,
      El({
        element: "div",
        className: "flex flex-col gap-4 w-full",
        children: [
          nameEl,
          El({
            element: "div",
            className: "flex items-center justify-between",
            children: [metaEl, priceEl],
          }),
          El({
            element: "div",
            className: "flex flex-col gap-2",
            children: [
              El({ element: "p", innerText: "Description", className: "font-semibold" }),
              descriptionEl,
            ],
          }),
          createSection("Size", sizeContainer),
          createSection("Color", colorContainer, "pt-2"),
          El({
            element: "div",
            className: "flex items-center justify-between pt-4",
            children: [
              El({ element: "p", innerText: "Quantity", className: "font-semibold" }),
              quantityControls,
            ],
          }),
        ],
      }),
      statusMessage,
      summaryBar,
    ],
  });

  addToCartBtn.addEventListener("click", () => {
    if (!state.product) return;
    if (!state.selectedSize || !state.selectedColor) {
      setStatus("Please select size and color", "error");
      return;
    }
    addCartItem({
      product: state.product,
      size: state.selectedSize,
      color: state.selectedColor,
      quantity: state.quantity,
    });
    setStatus("Added to cart", "success");
  });

  function setStatus(message, type = "info") {
    statusMessage.innerText = message;
    statusMessage.classList.remove("text-red-500", "text-green-600", "text-gray-500");
    if (type === "error") statusMessage.classList.add("text-red-500");
    else if (type === "success") statusMessage.classList.add("text-green-600");
    else statusMessage.classList.add("text-gray-500");
  }

  function createSection(title, content, extraClass = "") {
    return El({
      element: "div",
      className: `flex flex-col gap-3 ${extraClass}`,
      children: [
        El({ element: "p", innerText: title, className: "font-semibold" }),
        content,
      ],
    });
  }

  function createQuantityButton(label, callback) {
    const button = El({
      element: "button",
      innerText: label,
      className: "text-lg",
    });
    button.addEventListener("click", callback);
    return button;
  }

  function updateQuantity(delta) {
    state.quantity = Math.max(1, state.quantity + delta);
    quantityValue.innerText = String(state.quantity);
    updateTotalPrice();
  }

  function updateTotalPrice() {
    const rawPrice = state.product && state.product.price ? Number(state.product.price) : 0;
    const base = Number.isNaN(rawPrice) ? 0 : rawPrice;
    totalPriceValue.innerText = `$${(base * state.quantity).toFixed(2)}`;
  }

  function renderSizes(sizes) {
    sizeContainer.innerHTML = "";
    sizes.forEach((size) => {
      const button = El({
        element: "button",
        innerText: size,
        className: "w-10 h-10 rounded-full border border-gray-200 text-sm font-semibold",
      });
      button.addEventListener("click", () => {
        state.selectedSize = size;
        updateSizeStyles();
      });
      sizeContainer.appendChild(button);
    });
    updateSizeStyles();
  }

  function updateSizeStyles() {
    [...sizeContainer.children].forEach((child) => {
      if (child.innerText === String(state.selectedSize)) {
        child.classList.add("bg-black", "text-white", "border-black");
      } else {
        child.classList.remove("bg-black", "text-white", "border-black");
      }
    });
  }

  function renderColors(colors) {
    colorContainer.innerHTML = "";
    colors.forEach((color) => {
      const swatch = El({
        element: "button",
        className: "w-8 h-8 rounded-full border-2 border-transparent transition",
        dataset: { color },
        restAttrs: { style: `background-color: ${color}` },
      });
      swatch.addEventListener("click", () => {
        state.selectedColor = color;
        updateColorStyles();
      });
      colorContainer.appendChild(swatch);
    });
    updateColorStyles();
  }

  function updateColorStyles() {
    [...colorContainer.children].forEach((child) => {
      if (child.dataset.color === state.selectedColor) {
        child.classList.add("border-black", "ring-2", "ring-offset-2", "ring-black");
      } else {
        child.classList.remove("border-black", "ring-2", "ring-offset-2", "ring-black");
      }
    });
  }

  function populateProduct(data) {
    state.product = {
      id: data.id,
      name: data.name,
      brand: data.brand,
      description: data.description,
      price: Number(data.price) || 0,
      colors: toCollection(data.colors),
      sizes: toCollection(data.sizes),
      imageURL: resolveImageSrc(data),
    };

    nameEl.innerText = state.product.name || "Running Sportwear";
    metaEl.innerHTML = "";
    metaEl.appendChild(El({ element: "span", innerText: "5.3mi" }));
    metaEl.appendChild(El({ element: "span", innerText: "4.3 (3,689 reviews)" }));

    priceEl.innerText = `$${state.product.price.toFixed(2)}`;
    descriptionEl.innerText =
      state.product.description ||
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.";

    heroImage.src = state.product.imageURL || PLACEHOLDER_IMAGE;
    const availableSizes = Array.isArray(state.product.sizes) ? state.product.sizes : [];
    const availableColors = Array.isArray(state.product.colors) ? state.product.colors : [];
    state.selectedSize = availableSizes.length ? availableSizes[0] : "40";
    state.selectedColor = availableColors.length ? availableColors[0] : "#000";
    state.quantity = 1;
    quantityValue.innerText = "1";
    setStatus("");

    renderSizes(availableSizes.length ? availableSizes : [40, 41, 42, 43]);
    renderColors(
      availableColors.length
        ? availableColors
        : ["#111827", "#6B7280", "#EF4444", "#F59E0B", "#10B981"]
    );
    updateTotalPrice();
  }

  function handleUnauthorized() {
    if (typeof onUnauthorized === "function") onUnauthorized();
  }

  async function fetchProduct() {
    if (!productId) {
      setStatus("Product data is missing", "error");
      return;
    }
    state.loading = true;
    setStatus("Loading product...");
    try {
      const data = await apiRequest({ endpoint: `/sneaker/item/${productId}`, token });
      populateProduct(data);
      state.loading = false;
      setStatus("");
    } catch (error) {
      state.loading = false;
      if (error.status === 401 || error.status === 403) {
        handleUnauthorized();
        return;
      }
      setStatus(
        error.message === "Failed to fetch"
          ? "Cannot load product right now."
          : error.message,
        "error"
      );
    }
  }

  if (state.product) {
    populateProduct(state.product);
  } else {
    fetchProduct();
  }

  return container;
}


