import { El } from "../../utils/el";
import {
  getCartItems,
  updateCartItemQuantity,
  removeCartItem,
} from "../../utils/cartStore";

const PLACEHOLDER_IMAGE = "/assets/images/logo.svg";
const INVALID_IMAGE_PATTERNS = ["renew-run-big-kids-running-shoe-5Bpz93.jpg"];

const NAV_ITEMS = [
  { label: "Home", icon: "/assets/images/house-door-fill.svg" },
  { label: "Cart", icon: "/assets/images/cart2.svg" },
  { label: "Orders", icon: "/assets/images/bag.svg" },
  { label: "Wallet", icon: "/assets/images/wallet2.svg" },
  { label: "Profile", icon: "/assets/images/person.svg" },
];

const resolveImageSrc = (item) => {
  const raw =
    item && item.imageURL ? String(item.imageURL).trim() : "";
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

const createProductImage = (item, className) => {
  const src = resolveImageSrc(item);
  const img = El({
    element: "img",
    src,
    alt: item && item.name ? item.name : "Sneaker",
    className,
  });
  img.addEventListener("error", () => {
    img.src = PLACEHOLDER_IMAGE;
  });
  return img;
};

export function Cart({ onBack, onNavigateHome, onCheckoutRequested }) {
  const state = {
    items: getCartItems(),
    pendingRemoval: null,
  };

  const listWrapper = El({
    element: "div",
    className: "flex flex-col gap-4 w-full pt-4 flex-1 overflow-y-auto overflow-x-hidden pb-28",
  });

  const totalLabel = El({ element: "p", className: "text-2xl font-semibold", innerText: "$0.00" });

  const overlay = El({
    element: "div",
    className:
      "absolute inset-0 flex items-end justify-center opacity-0 pointer-events-none transition-all duration-200",
    style: { background: "rgba(0,0,0,0.5)" },
  });

  const sheet = El({
    element: "div",
    className: "w-full bg-white rounded-t-3xl p-6 flex flex-col gap-5 shadow-lg",
  });
  const sheetTitle = El({ element: "p", innerText: "Remove From Cart?", className: "text-center font-semibold" });
  const sheetBody = El({ element: "div", className: "flex items-center gap-4 border border-gray-200 rounded-2xl p-4" });
  const sheetActions = El({
    element: "div",
    className: "flex gap-3",
    children: [
      El({ element: "button", innerText: "Cancel", className: "flex-1 h-12 rounded-full border border-gray-300 text-gray-600" }),
      El({ element: "button", innerText: "Yes, Remove", className: "flex-1 h-12 rounded-full bg-black text-white font-semibold" }),
    ],
  });

  sheetActions.children[0].addEventListener("click", () => hideOverlay());
  sheetActions.children[1].addEventListener("click", () => {
    if (!state.pendingRemoval) return;
    state.items = removeCartItem(state.pendingRemoval);
    state.pendingRemoval = null;
    hideOverlay();
    renderItems();
  });

  sheet.appendChild(sheetTitle);
  sheet.appendChild(sheetBody);
  sheet.appendChild(sheetActions);
  overlay.appendChild(sheet);

  const container = El({
    element: "div",
    className:
      "w-[428px] h-[926px] bg-white flex flex-col items-center px-6 py-6 gap-4 relative",
    children: [],
  });

  const cartHeaderIcon = El({
    element: "img",
    src: "/assets/images/logo.svg",
    alt: "Cart header icon placeholder",
    className: "w-10 h-10 rounded-full border border-gray-200 object-contain",
  });

  const topBar = El({
    element: "div",
    className: "flex items-center justify-between w-full",
    children: [
      El({
        element: "div",
        className: "flex items-center gap-3",
        children: [
          cartHeaderIcon,
          El({ element: "p", innerText: "My Cart", className: "text-xl font-semibold" }),
        ],
      }),
      El({ element: "img", src: "/assets/images/search.svg", alt: "Search", className: "w-4 h-4" }),
    ],
  });

  const checkoutButton = El({
    element: "button",
    innerText: "Checkout",
    className: "flex-1 h-14 rounded-full bg-black text-white font-semibold shadow",
  });
  checkoutButton.addEventListener("click", () => {
    if (typeof onCheckoutRequested === "function") {
      onCheckoutRequested();
    }
  });

  const summaryBar = El({
    element: "div",
    className: "w-full flex items-center justify-between gap-3 pt-4 pb-2",
    children: [
      El({
        element: "div",
        className: "flex flex-col gap-1",
        children: [
          El({ element: "p", innerText: "Total price", className: "text-sm text-gray-400" }),
          totalLabel,
        ],
      }),
      checkoutButton,
    ],
  });

  const bottomNav = El({
    element: "div",
    className: "w-full flex justify-between pt-3 text-xs text-gray-500",
    children: NAV_ITEMS.map(({ label, icon }) => {
      const iconNode = El({ element: "img", src: icon, alt: `${label} icon`, className: "w-4 h-4" });
      const button = El({
        element: "button",
        className: `flex flex-col items-center gap-1 flex-1 ${label === "Cart" ? "text-black font-semibold" : ""}`,
        children: [iconNode, El({ element: "span", innerText: label })],
      });
      if (label === "Home" && typeof onNavigateHome === "function") {
        button.addEventListener("click", onNavigateHome);
      }
      return button;
    }),
  });

  container.appendChild(topBar);
  container.appendChild(listWrapper);
  container.appendChild(summaryBar);
  container.appendChild(bottomNav);
  container.appendChild(overlay);

  function createCartRow(item) {
    const quantityDisplay = El({ element: "span", innerText: String(item.quantity), className: "text-sm font-semibold" });
    const quantityControl = El({
      element: "div",
      className: "flex items-center gap-4 px-4 h-10 rounded-full bg-gray-100 text-sm font-semibold",
    });
    const decreaseBtn = El({
      element: "button",
      innerText: "-",
      className: "text-lg",
    });
    const increaseBtn = El({
      element: "button",
      innerText: "+",
      className: "text-lg",
    });
    quantityControl.appendChild(decreaseBtn);
    quantityControl.appendChild(quantityDisplay);
    quantityControl.appendChild(increaseBtn);

    decreaseBtn.addEventListener("click", () => updateQuantity(item.id, item.quantity - 1));
    increaseBtn.addEventListener("click", () => updateQuantity(item.id, item.quantity + 1));

    const removeBtn = El({
      element: "button",
      className: "text-gray-400",
      children: [El({ element: "img", src: "/assets/images/trash.svg", alt: "Remove", className: "w-4 h-4" })],
    });
    removeBtn.addEventListener("click", () => openOverlay(item));

    return El({
      element: "div",
      className: "flex items-center gap-3 p-4 rounded-3xl bg-white shadow border border-gray-50 w-full overflow-hidden",
      children: [
        createProductImage(item, "w-20 h-20 object-contain"),
        El({
          element: "div",
          className: "flex flex-col gap-1 flex-1",
          children: [
            El({
              element: "p",
              innerText: item.name,
              className: "font-semibold text-sm truncate max-w-[160px]",
              title: item.name,
            }),
            item.color || item.size
              ? El({
                  element: "p",
                  innerText: `${item.color || ""}${item.size ? `  |  Size = ${item.size}` : ""}`,
                  className: "text-xs text-gray-400",
                })
              : null,
            El({ element: "p", innerText: `$${item.price.toFixed(2)}`, className: "text-sm font-semibold" }),
          ].filter(Boolean),
        }),
        El({
          element: "div",
          className: "flex flex-col items-end gap-2 flex-shrink-0",
          children: [removeBtn, quantityControl],
        }),
      ],
    });
  }

  function renderItems() {
    listWrapper.innerHTML = "";
    state.items = getCartItems();
    if (!state.items.length) {
      listWrapper.appendChild(
        El({
          element: "p",
          innerText: "Your cart is empty.",
          className: "text-center text-sm text-gray-500 pt-10",
        })
      );
    } else {
      state.items.forEach((item) => {
        listWrapper.appendChild(createCartRow(item));
      });
    }
    totalLabel.innerText = `$${state.items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}`;
  }

  function updateQuantity(id, nextQuantity) {
    state.items = updateCartItemQuantity(id, nextQuantity);
    renderItems();
  }

  function openOverlay(item) {
    state.pendingRemoval = item.id;
    sheetBody.innerHTML = "";
    sheetBody.appendChild(createProductImage(item, "w-20 h-20 object-contain"));
    sheetBody.appendChild(
      El({
        element: "div",
        className: "flex flex-col gap-1",
        children: [
          El({ element: "p", innerText: item.name, className: "font-semibold" }),
          item.color || item.size
            ? El({
                element: "p",
                innerText: `${item.color || ""}${item.size ? `  |  Size = ${item.size}` : ""}`,
                className: "text-xs text-gray-400",
              })
            : null,
          El({ element: "p", innerText: `$${item.price.toFixed(2)}`, className: "text-sm font-semibold" }),
        ].filter(Boolean),
      })
    );
    overlay.classList.remove("opacity-0", "pointer-events-none");
    overlay.classList.add("opacity-100");
  }

  function hideOverlay() {
    overlay.classList.add("opacity-0", "pointer-events-none");
    overlay.classList.remove("opacity-100");
  }

  renderItems();
  return container;
}
