import { El } from "../../utils/el";
import { apiRequest } from "../../utils/api";
const INVALID_IMAGE_PATTERNS = [
  "renew-run-big-kids-running-shoe-5Bpz93.jpg",
  "Club_C_Revenge_Men%27s_Shoes_White_FV9877_01_standard.jpg",
  "Club_C_Revenge_Men's_Shoes_White_FV9877_01_standard.jpg",
  "images.vans.com/is/image/Vans/",
];

const PREFERRED_BRANDS = [
  "NIKE",
  "ADIDAS",
  "PUMA",
  "ASICS",
  "CONVERSE",
  "REEBOK",
  "NEW BALANCE",
  "HUSHPUPPIES",
];

const NAV_ITEMS = [
  { label: "Home", icon: "/assets/images/house-door-fill.svg" },
  { label: "Cart", icon: "/assets/images/cart2.svg" },
  { label: "Orders", icon: "/assets/images/bag.svg" },
  { label: "Wallet", icon: "/assets/images/wallet2.svg" },
  { label: "Profile", icon: "/assets/images/person.svg" },
];

const normalizeBrand = (brand = "") =>
  brand
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());

const sanitizeImageUrl = (url) => {
  if (!url) return null;
  const trimmed = url.trim().replace(/'/g, "%27");
  if (INVALID_IMAGE_PATTERNS.some((pattern) => trimmed.includes(pattern))) {
    return null;
  }
  if (/^https?:/i.test(trimmed)) return trimmed;
  try {
    const absolute = new URL(trimmed, window.location.origin);
    return absolute.href;
  } catch (error) {
    return null;
  }
};

const createProductImageElement = (product, className) => {
  const candidateUrl = product && product.imageURL ? product.imageURL : "";
  const src = sanitizeImageUrl(candidateUrl);
  if (!src) return null;
  const img = El({
    element: "img",
    src,
    alt: product && product.name ? product.name : "Sneaker",
    className,
  });
  img.addEventListener("error", () => {
    const card = img.closest("[data-product-card]");
    if (card) card.remove();
  });
  return img;
};

const parseCollection = (value) => {
  if (typeof value === "string" && value.length) {
    return value.split("|").filter(Boolean);
  }
  if (Array.isArray(value)) {
    return value;
  }
  return [];
};

export function Home({
  token,
  user,
  onProductSelected,
  onSearchRequested,
  onCartRequested,
  onUnauthorized,
}) {
  const state = {
    products: [],
    brands: ["All"],
    selectedBrand: "All",
    loading: true,
    error: "",
  };

  const productGrid = El({ element: "div", className: "grid grid-cols-2 gap-4 w-full pt-4" });
  const statusMessage = El({ element: "p", className: "text-sm text-center text-gray-500 w-full pt-4 min-h-[20px]", innerText: "" });

  const navBar = El({
    element: "div",
    className: "w-full flex justify-between pt-3 text-xs text-gray-500",
    children: NAV_ITEMS.map(({ label, icon }) => {
      const iconNode = El({ element: "img", src: icon, alt: `${label} icon`, className: "w-4 h-4" });
      const button = El({
        element: "button",
        className: `flex flex-col items-center gap-1 flex-1 ${label === "Cart" ? "text-black font-semibold" : ""}`,
        children: [iconNode, El({ element: "span", innerText: label })],
      });
      if (label === "Cart" && typeof onCartRequested === "function") {
        button.addEventListener("click", onCartRequested);
      }
      return button;
    }),
  });

  const searchIcon = El({ element: "img", src: "/assets/images/search.svg", alt: "Search icon", className: "w-4 h-4" });
  const searchTrigger = El({
    element: "button",
    innerText: "Search",
    className: "w-full h-12 bg-gray-100 rounded-full pl-10 pr-4 text-sm text-left text-gray-500",
  });
  searchTrigger.addEventListener("click", () => {
    if (typeof onSearchRequested === "function") onSearchRequested();
  });

  const searchWrapper = El({
    element: "div",
    className: "flex items-center pt-4 w-full",
    children: [
      El({
        element: "div",
        className: "relative flex-1",
        children: [
          searchTrigger,
          El({ element: "span", className: "absolute left-4 top-1/2 -translate-y-1/2", children: [searchIcon] }),
        ],
      }),
    ],
  });

  const actionsBar = El({
    element: "div",
    className: "flex gap-3",
    children: [
      El({
        element: "button",
        className: "w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center",
        children: [El({ element: "img", src: "/assets/images/bell.svg", alt: "Notifications", className: "w-4 h-4" })],
      }),
      El({
        element: "button",
        className: "w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center",
        children: [El({ element: "img", src: "/assets/images/heart.svg", alt: "Wishlist", className: "w-4 h-4" })],
      }),
    ],
  });

  const greeting = El({
    element: "div",
    className: "flex items-center justify-between w-full",
    children: [
      El({
        element: "div",
        className: "flex flex-col gap-1",
        children: [
          El({ element: "p", innerText: "Good Morning", className: "text-sm text-gray-500" }),
          El({
            element: "p",
            innerText:
              (user && (user.username || user.name)) || "Guest",
            className: "text-xl font-semibold",
          }),
        ],
      }),
      actionsBar,
    ],
  });

  const sectionHeader = El({
    element: "div",
    className: "flex items-center justify-between w-full pt-6",
    children: [
      El({ element: "p", innerText: "Most Popular", className: "font-semibold text-base" }),
      El({ element: "button", innerText: "See All", className: "text-sm text-gray-500" }),
    ],
  });

  const filterBar = El({ element: "div", className: "flex gap-3 overflow-x-auto w-full pt-4" });

  const content = El({
    element: "div",
    className: "flex-1 w-full overflow-auto pb-4",
    children: [greeting, searchWrapper, sectionHeader, filterBar, statusMessage, productGrid],
  });

  const container = El({
    element: "div",
    className: "w-[428px] h-[926px] bg-white flex flex-col items-center px-6 py-6 gap-4",
    children: [content, navBar],
  });

  function computeBrands(products) {
    const upper = new Set();
    products.forEach((product) => {
      if (!product || !product.brand) return;
      const brand = String(product.brand).toUpperCase();
      if (brand) upper.add(brand);
    });
    return [
      ...PREFERRED_BRANDS.filter((brand) => upper.has(brand)),
      ...[...upper].filter((brand) => !PREFERRED_BRANDS.includes(brand)),
    ];
  }

  function renderBrandFilters() {
    filterBar.innerHTML = "";
    state.brands.forEach((brand) => {
      const isSelected = state.selectedBrand === brand;
      const button = El({
        element: "button",
        innerText: brand === "All" ? "All" : normalizeBrand(brand),
        className: `px-4 py-2 rounded-full border text-sm transition ${
          isSelected
            ? "bg-black border-black text-white"
            : "bg-white border-gray-200 text-gray-600"
        }`,
      });
      button.addEventListener("click", () => {
        state.selectedBrand = brand;
        renderBrandFilters();
        renderProducts();
      });
      filterBar.appendChild(button);
    });
  }

  function renderProducts() {
    if (state.loading) {
      statusMessage.innerText = "Loading products...";
      productGrid.innerHTML = "";
      return;
    }
    if (state.error) {
      statusMessage.innerText = state.error;
      productGrid.innerHTML = "";
      return;
    }

    productGrid.innerHTML = "";
    statusMessage.innerText = "";

    const filtered = state.products.filter((product) => {
      if (state.selectedBrand === "All") return true;
      const brandName =
        product && product.brand ? product.brand.toUpperCase() : "";
      return brandName === state.selectedBrand;
    });

    if (!filtered.length) {
      statusMessage.innerText = "No sneakers match your filters.";
      return;
    }

    filtered.forEach((product) => {
      const imageNode = createProductImageElement(product, "w-full h-40 object-contain");
      if (!imageNode) return;
      const card = El({
        element: "div",
        dataset: { productCard: "true" },
        className:
          "bg-white rounded-[32px] p-4 shadow-[0_12px_30px_rgba(0,0,0,0.05)] flex flex-col gap-4 cursor-pointer transition",
        children: [
          imageNode,
          El({ element: "p", innerText: product.name, title: product.name, className: "text-sm font-semibold truncate" }),
          El({ element: "p", innerText: `$ ${product.price.toFixed(2)}`, className: "text-sm text-gray-600" }),
        ],
      });

      card.addEventListener("click", () => {
        if (typeof onProductSelected === "function") {
          onProductSelected({ product, productId: product.id });
        }
      });

      productGrid.appendChild(card);
    });
  }

  function handleUnauthorized() {
    if (typeof onUnauthorized === "function") onUnauthorized();
  }

  async function fetchProducts() {
    state.loading = true;
    renderProducts();
    try {
      const data = await apiRequest({ endpoint: "/sneaker?page=1&limit=1000", token });
      const dataset = data && Array.isArray(data.data) ? data.data : [];
      const sanitized = dataset
        .map((item) => {
          const clonedItem = Object.assign({}, item);
          clonedItem.imageURL = sanitizeImageUrl(item && item.imageURL ? item.imageURL : "");
          if (!clonedItem.imageURL) {
            return null;
          }
          clonedItem.price = Number(item && item.price ? item.price : 0) || 0;
          clonedItem.sizes = parseCollection(item ? item.sizes : []);
          clonedItem.colors = parseCollection(item ? item.colors : []);
          return clonedItem;
        })
        .filter(Boolean);

      state.products = sanitized;
      const availableBrands = computeBrands(sanitized);
      state.brands = ["All", ...availableBrands];
      if (state.selectedBrand !== "All" && !state.brands.includes(state.selectedBrand)) {
        state.selectedBrand = "All";
      }
      state.loading = false;
      state.error = "";
      renderBrandFilters();
      renderProducts();
    } catch (error) {
      state.loading = false;
      const message = error && error.message ? error.message : "Unknown error";
      state.error = message === "Failed to fetch" ? "Unable to reach the store right now." : message;
      if (error.status === 401 || error.status === 403) {
        handleUnauthorized();
        return;
      }
      renderProducts();
    }
  }

  renderBrandFilters();
  fetchProducts();

  return container;
}
