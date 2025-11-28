import { El } from "../../utils/el";
import { getCartItems, clearCart } from "../../utils/cartStore";

const SHIPPING_ADDRESSES = [
  {
    id: "home",
    label: "Home",
    detail: "1901 Sunderlan Park, SC 34179",
  },
  {
    id: "office",
    label: "Office",
    detail: "4195 Meadow Lane, Baltimore, MD 21224",
  },
  {
    id: "apartment",
    label: "Apartment",
    detail: "8022 Ridgemont Dr, Chicago, IL 60607",
  },
  {
    id: "parents",
    label: "Parent's House",
    detail: "52 PRD St, San Diego, CA 92107",
  },
];

const SHIPPING_OPTIONS = [
  { id: "economy", label: "Economy", eta: "Est. arrival Dec 20-21", price: 10 },
  { id: "regular", label: "Regular", eta: "Est. arrival Dec 22-23", price: 15 },
  { id: "cargo", label: "Cargo", eta: "Est. arrival Dec 23-25", price: 20 },
  { id: "express", label: "Express", eta: "Est. arrival Dec 29-30", price: 30 },
];

const PAYMENT_METHODS = [
  { id: "wallet", label: "My Wallet", detail: "$9,379", icon: "" },
  { id: "paypal", label: "PayPal", detail: "", icon: "" },
  { id: "google", label: "Google Pay", detail: "", icon: "" },
  { id: "apple", label: "Apple Pay", detail: "", icon: "" },
  { id: "card", label: "•••• 6679", detail: "Mastercard", icon: "" },
];

const PROMO_CODES = {
  "DISCOUNT30": { label: "Discount 30% OFF", type: "percent", value: 0.3 },
  "FREESHIP": { label: "Free Shipping", type: "shipping", value: 1 },
};

const formatCurrency = (value) => `$${value.toFixed(2)}`;

export function Checkout({ onBack, onSuccess }) {
  const state = {
    step: "summary",
    cartItems: getCartItems(),
    selectedAddressId: SHIPPING_ADDRESSES[0].id,
    selectedShippingId: SHIPPING_OPTIONS[1].id,
    selectedPaymentId: PAYMENT_METHODS[0].id,
    promoInput: "",
    appliedPromo: null,
  };

  const headerTitle = El({
    element: "p",
    innerText: "Checkout",
    className: "text-xl font-semibold",
  });

  const backIcon = El({
    element: "img",
    src: "/assets/images/arrow.svg",
    alt: "Back icon placeholder",
    className: "w-4 h-4",
  });

  const backButton = El({
    element: "button",
    className: "w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center",
    children: [backIcon],
  });
  backButton.addEventListener("click", () => {
    if (state.step === "summary") {
      if (typeof onBack === "function") onBack();
      return;
    }
    state.step = "summary";
    renderSummary();
  });

  const headerActions = El({
    element: "div",
    className: "flex items-center gap-3",
    children: [
      El({
        element: "button",
        className: "w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center",
        children: [

          El({
            element: "img",
            src: "/assets/images/dots.svg",
            alt: "Menu icon placeholder",
            className: "w-4 h-4",
          }),
        ],
      }),
    ],
  });

  const header = El({
    element: "div",
    className: "w-full flex items-center justify-between",
    children: [El({ element: "div", className: "flex items-center gap-3", children: [backButton, headerTitle] }), headerActions],
  });

  const contentArea = El({
    element: "div",
    className: "flex-1 w-full overflow-auto",
  });

  const container = El({
    element: "div",
    className: "w-[428px] h-[926px] bg-white flex flex-col items-center px-6 py-6 gap-4",
    children: [header, contentArea],
  });

  const setScrollableContent = () => {
    contentArea.className = "flex-1 w-full overflow-auto";
  };

  function getSelectedAddress() {
    return SHIPPING_ADDRESSES.find((address) => address.id === state.selectedAddressId);
  }

  function getSelectedShipping() {
    return SHIPPING_OPTIONS.find((option) => option.id === state.selectedShippingId);
  }

  function getSelectedPayment() {
    return PAYMENT_METHODS.find((method) => method.id === state.selectedPaymentId);
  }

  function computeTotals() {
    const subtotal = state.cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const shipping = getSelectedShipping()?.price || 0;
    let promo = 0;
    if (state.appliedPromo) {
      if (state.appliedPromo.type === "percent") {
        promo = subtotal * state.appliedPromo.value;
      } else if (state.appliedPromo.type === "shipping") {
        promo = shipping * state.appliedPromo.value;
      }
    }
    const total = Math.max(subtotal + shipping - promo, 0);
    return { subtotal, shipping, promo, total };
  }

  function createSectionTitle(label, action) {
    const children = [El({ element: "p", innerText: label, className: "text-sm text-gray-500" })];
    if (action) {
      const button = El({
        element: "button",
        innerText: action.label,
        className: "text-sm text-gray-500 underline",
      });
      button.addEventListener("click", action.onClick);
      children.push(button);
    }
    return El({
      element: "div",
      className: "flex items-center justify-between pt-6 w-full",
      children,
    });
  }

  function createAddressSummary() {
    const selected = getSelectedAddress();
    if (!selected) return null;
    return El({
      element: "button",
      className: "w-full flex items-center justify-between bg-gray-50 rounded-3xl px-4 py-4 border border-gray-100",
      children: [
        El({
          element: "div",
          className: "flex items-center gap-3 text-left",
          children: [
            
            
            El({
              element: "img",
              src: "/assets/images/location.svg",
              alt: "Address icon placeholder",
              className: "w-10 h-10 rounded-full bg-white object-contain border border-gray-200",
            }),
            El({
              element: "div",
              className: "flex flex-col gap-1",
              children: [
                El({ element: "p", innerText: selected.label, className: "font-semibold" }),
                El({ element: "p", innerText: selected.detail, className: "text-sm text-gray-500 leading-5" }),
              ],
            }),
          ],
        }),
        El({
          element: "span",
          innerText: "Edit",
          className: "text-sm text-gray-500",
        }),
      ],
      eventListener: [
        {
          event: "click",
          callback: () => {
            state.step = "address";
            renderAddressSelection();
          },
        },
      ],
    });
  }

  function createOrderCard(item) {
    const img = El({
      element: "img",
      src: item.imageURL,
      alt: item.name,
      className: "w-16 h-16 object-contain rounded-2xl bg-white",
    });
    img.addEventListener("error", () => {
      img.remove();
    });
    return El({
      element: "div",
      className: "flex items-center gap-3 w-full bg-white border border-gray-100 rounded-3xl p-3 shadow-sm",
      children: [
        img,
        El({
          element: "div",
          className: "flex flex-col flex-1 gap-1",
          children: [
            El({ element: "p", innerText: item.name, className: "text-sm font-semibold leading-5 truncate" }),
            El({ element: "p", innerText: `Size ${item.size || "—"} • Qty ${item.quantity}`, className: "text-xs text-gray-500" }),
          ],
        }),
        El({
          element: "div",
          className: "flex flex-col items-end gap-1",
          children: [
            El({ element: "p", innerText: formatCurrency(item.price), className: "text-sm font-semibold" }),
            El({
              element: "span",
              innerText: `x${item.quantity}`,
              className: "text-xs text-gray-500",
            }),
          ],
        }),
      ],
    });
  }

  function createShippingSummary() {
    const selected = getSelectedShipping();
    if (!selected) return null;
    return El({
      element: "button",
      className: "w-full flex items-center justify-between border border-gray-100 rounded-3xl px-4 py-4 shadow-sm bg-white",
      children: [
        El({
          element: "div",
          className: "flex flex-col text-left gap-1",
          children: [
            El({ element: "p", innerText: selected.label, className: "font-semibold" }),
            El({ element: "p", innerText: selected.eta, className: "text-sm text-gray-500" }),
          ],
        }),
        El({
          element: "div",
          className: "flex items-center gap-3",
          children: [
            El({ element: "p", innerText: formatCurrency(selected.price), className: "font-semibold" }),
            El({ element: "span", innerText: "Edit", className: "text-sm text-gray-500" }),
          ],
        }),
      ],
      eventListener: [
        {
          event: "click",
          callback: () => {
            state.step = "shipping";
            renderShippingSelection();
          },
        },
      ],
    });
  }

  function createPromoSection() {
    const input = El({
      element: "input",
      type: "text",
      placeholder: "Enter Promo Code",
      value: state.promoInput,
      className: "flex-1 h-12 rounded-2xl bg-gray-50 px-4 text-sm outline-none",
    });
    input.addEventListener("input", (event) => {
      state.promoInput = event.target.value;
    });

    const applyButton = El({
      element: "button",
      innerText: "+",
      className: "w-12 h-12 rounded-2xl bg-black text-white text-xl flex items-center justify-center",
    });
    applyButton.addEventListener("click", () => {
      applyPromo(state.promoInput.trim());
    });

    const wrapper = El({
      element: "div",
      className: "flex items-center gap-3 w-full",
      children: [input, applyButton],
    });

    const promoBadge =
      state.appliedPromo &&
      El({
        element: "div",
        className: "mt-3 inline-flex items-center gap-2 bg-black text-white text-xs rounded-full px-4 py-2",
        children: [
          El({ element: "span", innerText: state.appliedPromo.label }),
          El({
            element: "button",
            innerText: "x",
            className: "text-white",
            eventListener: [
              {
                event: "click",
                callback: (event) => {
                  event.stopPropagation();
                  state.appliedPromo = null;
                  state.promoInput = "";
                  renderSummary();
                },
              },
            ],
          }),
        ],
      });

    return El({
      element: "div",
      className: "w-full",
      children: promoBadge ? [wrapper, promoBadge] : [wrapper],
    });
  }

  function createTotalsSection() {
    const { subtotal, shipping, promo, total } = computeTotals();
    const rows = [
      { label: "Amount", value: formatCurrency(subtotal) },
      { label: "Shipping", value: formatCurrency(shipping) },
      {
        label: "Promo",
        value: promo ? `- ${formatCurrency(promo)}` : formatCurrency(0),
      },
      { label: "Total", value: formatCurrency(total), strong: true },
    ];
    return El({
      element: "div",
      className: "w-full bg-white rounded-3xl p-4 border border-gray-100 shadow-sm mt-2",
      children: rows.map((row) =>
        El({
          element: "div",
          className: "flex items-center justify-between py-2",
          children: [
            El({
              element: "p",
              innerText: row.label,
              className: `text-sm ${row.strong ? "font-semibold" : "text-gray-500"}`,
            }),
            El({
              element: "p",
              innerText: row.value,
              className: row.strong ? "font-semibold" : "text-sm",
            }),
          ],
        }),
      ),
    });
  }

  function applyPromo(code) {
    if (!code) return;
    const promo = PROMO_CODES[code.toUpperCase()];
    if (!promo) {
      state.appliedPromo = null;
      renderSummary();
      return;
    }
    state.appliedPromo = { ...promo };
    renderSummary();
  }

  function renderSummary() {
    setScrollableContent();
    state.cartItems = getCartItems();
    state.step = "summary";
    headerTitle.innerText = "Checkout";
    contentArea.innerHTML = "";

    if (!state.cartItems.length) {
      contentArea.appendChild(
        El({
          element: "div",
          className: "w-full h-full flex flex-col items-center justify-center text-center gap-3 text-gray-500",
          children: [
            El({ element: "p", innerText: "Your cart is empty." }),
            El({
              element: "button",
              innerText: "Return",
              className: "px-6 h-12 bg-black text-white rounded-full text-sm",
              eventListener: [
                {
                  event: "click",
                  callback: () => {
                    if (typeof onBack === "function") onBack();
                  },
                },
              ],
            }),
          ],
        }),
      );
      return;
    }

    contentArea.appendChild(createSectionTitle("Shipping Address"));
    const addressSummary = createAddressSummary();
    if (addressSummary) contentArea.appendChild(addressSummary);

    contentArea.appendChild(createSectionTitle("Order List"));
    state.cartItems.forEach((item) => {
      contentArea.appendChild(createOrderCard(item));
    });

    contentArea.appendChild(createSectionTitle("Choose Shipping"));
    const shippingSummary = createShippingSummary();
    if (shippingSummary) contentArea.appendChild(shippingSummary);

    contentArea.appendChild(createSectionTitle("Promo Code"));
    contentArea.appendChild(createPromoSection());
    contentArea.appendChild(createTotalsSection());

    const cta = El({
      element: "button",
      innerText: "Continue to Payment",
      className: "w-full h-14 bg-black text-white rounded-full font-semibold mt-4",
    });
    cta.addEventListener("click", () => {
      state.step = "payment";
      renderPaymentSelection();
    });
    contentArea.appendChild(cta);
  }

  function renderRadioRow({ title, subtitle, trailing, selected, onClick }) {
    return El({
      element: "button",
      className: `w-full flex items-center justify-between rounded-3xl border ${
        selected ? "border-black" : "border-gray-100"
      } bg-white px-4 py-4 shadow-sm`,
      eventListener: [{ event: "click", callback: onClick }],
      children: [
        El({
          element: "div",
          className: "flex items-center gap-3 text-left",
          children: [
            El({
              element: "span",
              className: `w-5 h-5 rounded-full border ${
                selected ? "border-black" : "border-gray-300"
              } flex items-center justify-center`,
              children: [
                selected
                  ? El({
                      element: "span",
                      className: "w-2.5 h-2.5 rounded-full bg-black",
                    })
                  : null,
              ].filter(Boolean),
            }),
            El({
              element: "div",
              className: "flex flex-col gap-0.5",
              children: [
                El({ element: "p", innerText: title, className: "font-semibold" }),
                subtitle
                  ? El({ element: "p", innerText: subtitle, className: "text-xs text-gray-500" })
                  : null,
              ].filter(Boolean),
            }),
          ],
        }),
        trailing,
      ].filter(Boolean),
    });
  }

  function renderAddressSelection() {
    setScrollableContent();
    headerTitle.innerText = "Shipping Address";
    contentArea.innerHTML = "";
    SHIPPING_ADDRESSES.forEach((address) => {
      contentArea.appendChild(
        renderRadioRow({
          title: address.label,
          subtitle: address.detail,
          selected: state.selectedAddressId === address.id,
          onClick: () => {
            state.selectedAddressId = address.id;
            renderAddressSelection();
          },
          trailing: null,
        }),
      );
    });

    contentArea.appendChild(
      El({
        element: "button",
        innerText: "Add New Address",
        className: "w-full h-12 border border-dashed border-gray-300 rounded-2xl text-sm text-gray-500 mt-4",
      }),
    );

    const applyButton = El({
      element: "button",
      innerText: "Apply",
      className: "w-full h-14 bg-black text-white rounded-full font-semibold mt-6",
    });
    applyButton.addEventListener("click", renderSummary);
    contentArea.appendChild(applyButton);
  }

  function renderShippingSelection() {
    setScrollableContent();
    headerTitle.innerText = "Choose Shipping";
    contentArea.innerHTML = "";
    SHIPPING_OPTIONS.forEach((option) => {
      contentArea.appendChild(
        renderRadioRow({
          title: option.label,
          subtitle: option.eta,
          selected: state.selectedShippingId === option.id,
          onClick: () => {
            state.selectedShippingId = option.id;
            renderShippingSelection();
          },
          trailing: El({
            element: "p",
            innerText: formatCurrency(option.price),
            className: "font-semibold",
          }),
        }),
      );
    });

    const applyButton = El({
      element: "button",
      innerText: "Apply",
      className: "w-full h-14 bg-black text-white rounded-full font-semibold mt-6",
    });
    applyButton.addEventListener("click", renderSummary);
    contentArea.appendChild(applyButton);
  }

  function renderPaymentSelection() {
    setScrollableContent();
    headerTitle.innerText = "Payment Methods";
    contentArea.innerHTML = "";

    contentArea.appendChild(
      El({
        element: "p",
        innerText: "Select the payment method you want to use",
        className: "text-sm text-gray-500",
      }),
    );

    PAYMENT_METHODS.forEach((method) => {
      contentArea.appendChild(
        renderRadioRow({
          title: method.label,
          subtitle: method.detail,
          selected: state.selectedPaymentId === method.id,
          onClick: () => {
            state.selectedPaymentId = method.id;
            renderPaymentSelection();
          },
          trailing: El({
            element: "img",
            src: method.icon,
            alt: `${method.label} icon placeholder`,
            className: "w-8 h-8 object-contain",
          }),
        }),
      );
    });

    const confirmButton = El({
      element: "button",
      innerText: "Confirm Payment",
      className: "w-full h-14 bg-black text-white rounded-full font-semibold mt-6",
    });
    confirmButton.addEventListener("click", () => {
      clearCart();
      state.cartItems = [];
      state.step = "success";
      renderSuccess();
    });
    contentArea.appendChild(confirmButton);
  }

  function renderSuccess() {
    headerTitle.innerText = "";
    contentArea.innerHTML = "";
    contentArea.className = "flex-1 w-full flex items-center justify-center";

    const successCard = El({
      element: "div",
      className: "w-full rounded-3xl bg-black text-white px-8 py-12 flex flex-col items-center gap-6",
      children: [
        El({
          element: "div",
          className: "w-16 h-16 rounded-full bg-white flex items-center justify-center",
          children: [
    
            El({
              element: "img",
              src: "/assets/images/succes.svg",
              alt: "Success icon placeholder",
              className: "w-8 h-8",
            }),
          ],
        }),
        El({ element: "p", innerText: "Order Successful!", className: "text-xl font-semibold" }),
        El({
          element: "p",
          innerText: "You have successfully made an order.",
          className: "text-sm text-center text-gray-300 leading-6",
        }),
        El({
          element: "div",
          className: "flex flex-col gap-3 w-full",
          children: [
            El({
              element: "button",
              innerText: "View Order",
              className: "w-full h-12 rounded-full bg-white text-black font-semibold",
              eventListener: [
                {
                  event: "click",
                  callback: () => {
                    if (typeof onSuccess === "function") onSuccess();
                  },
                },
              ],
            }),
            El({
              element: "button",
              innerText: "View E-Receipt",
              className: "w-full h-12 rounded-full border border-white text-white",
              eventListener: [
                {
                  event: "click",
                  callback: () => {
                    if (typeof onSuccess === "function") onSuccess();
                  },
                },
              ],
            }),
          ],
        }),
      ],
    });

    contentArea.appendChild(successCard);
  }

  renderSummary();
  return container;
}
