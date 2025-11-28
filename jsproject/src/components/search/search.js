import { El } from "../../utils/el";
import { apiRequest } from "../../utils/api";

const INVALID_IMAGE_PATTERNS = [
  "renew-run-big-kids-running-shoe-5Bpz93.jpg",
  "Club_C_Revenge_Men%27s_Shoes_White_FV9877_01_standard.jpg",
];

const RECENT_KEY = "sneaker_search_history";
const MAX_RECENTS = 8;

const sanitizeImageUrl = (value) => {
  if (!value) return null;
  const trimmed = String(value).trim().replace(/'/g, "%27");
  if (!trimmed.length) return null;
  if (INVALID_IMAGE_PATTERNS.some((pattern) => trimmed.includes(pattern))) {
    return null;
  }
  if (/^https?:/i.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed, window.location.origin);
    return url.href;
  } catch (error) {
    return null;
  }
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

const readRecents = () => {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    return [];
  }
};

const writeRecents = (items) => {
  localStorage.setItem(RECENT_KEY, JSON.stringify(items));
};

const normalizeProducts = (items) =>
  items
    .map((item) => {
      const imageURL = sanitizeImageUrl(item && item.imageURL ? item.imageURL : "");
      if (!imageURL) return null;
      const normalized = Object.assign({}, item);
      normalized.imageURL = imageURL;
      normalized.price = Number(item && item.price ? item.price : 0) || 0;
      normalized.sizes = parseCollection(item ? item.sizes : []);
      normalized.colors = parseCollection(item ? item.colors : []);
      return normalized;
    })
    .filter(Boolean);

const createResultCard = ({ product, onSelect }) => {
  const image = El({
    element: "img",
    src: product.imageURL,
    alt: product.name || "Sneaker",
    className: "w-full h-28 object-contain",
  });
  image.addEventListener("error", () => {
    image.remove();
  });

  const card = El({
    element: "button",
    className: "w-full text-left bg-white rounded-[28px] p-4 shadow-sm border border-gray-100 flex flex-col gap-3",
    children: [
      image,
      El({
        element: "p",
        innerText: product.name,
        title: product.name,
        className: "text-sm font-semibold leading-5 line-clamp-2",
      }),
      El({
        element: "p",
        innerText: `$${product.price.toFixed(2)}`,
        className: "text-sm text-gray-500",
      }),
    ],
  });

  card.addEventListener("click", () => {
    if (typeof onSelect === "function") {
      onSelect(product);
    }
  });

  return card;
};

export function Search({
  token,
  onBack,
  onProductSelected,
  onUnauthorized,
}) {
  const state = {
    query: "",
    recents: readRecents(),
    results: [],
    loading: false,
    error: "",
    fetched: false,
  };

  const statusMessage = El({
    element: "p",
    className: "text-sm text-center text-gray-500 pt-8 min-h-[24px]",
    innerText: "",
  });

  const resultsGrid = El({
    element: "div",
    className: "grid grid-cols-2 gap-4 w-full pt-4",
  });

  const recentsList = El({
    element: "div",
    className: "flex flex-col divide-y",
  });

  const summaryBar = El({
    element: "div",
    className: "flex items-center justify-between w-full pt-4",
    children: [
      El({ element: "p", innerText: 'Results for ""', className: "text-sm text-gray-500" }),
      El({ element: "p", innerText: "0 found", className: "text-sm text-gray-500" }),
    ],
  });

  const emptyResults = El({
    element: "div",
    className: "flex flex-col items-center gap-3 text-center text-gray-500 w-full py-16",
    children: [
      // Placeholder for empty state illustration
      El({ element: "img", src: "", alt: "Empty search illustration placeholder", className: "w-28 h-28 object-contain" }),
      El({ element: "p", innerText: "Not Found", className: "font-semibold" }),
      El({
        element: "p",
        innerText: "Sorry, the keyword you entered cannot be found. Try another search.",
        className: "text-sm px-8",
      }),
    ],
  });

  const recentHeader = El({
    element: "div",
    className: "flex items-center justify-between w-full pt-4",
    children: [
      El({ element: "p", innerText: "Recent", className: "font-semibold text-sm" }),
      El({ element: "button", innerText: "Clear All", className: "text-sm text-gray-500" }),
    ],
  });

  recentHeader.children[1].addEventListener("click", () => {
    state.recents = [];
    writeRecents(state.recents);
    renderRecents();
  });

  const backButton = El({
    element: "button",
    innerText: "Back",
    className: "px-4 h-10 rounded-full border border-gray-200 text-sm text-gray-600",
  });
  backButton.addEventListener("click", () => {
    if (typeof onBack === "function") onBack();
  });

  const searchInput = El({
    element: "input",
    type: "text",
    placeholder: "Search",
    className: "w-full h-12 rounded-full bg-gray-100 pl-12 pr-12 text-sm outline-none",
  });

  const searchAction = El({
    element: "button",
    innerText: "Search",
    className: "absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500",
  });

  const searchWrapper = El({
    element: "div",
    className: "relative w-full",
    children: [
      searchInput,
      El({
        element: "span",
        className: "absolute left-4 top-1/2 -translate-y-1/2",
        children: [
          // Placeholder for search icon
          El({ element: "img", src: "", alt: "Search icon placeholder", className: "w-4 h-4" }),
        ],
      }),
      searchAction,
    ],
  });

  const contentArea = El({
    element: "div",
    className: "w-full flex-1 overflow-auto",
  });

  const container = El({
    element: "div",
    className: "w-[428px] h-[926px] bg-white flex flex-col items-center px-6 py-6 gap-4",
    children: [
      El({
        element: "div",
        className: "w-full flex items-center justify-between",
        children: [
          backButton,
          // Placeholder for overflow menu icon
          El({ element: "img", src: "", alt: "Menu icon placeholder", className: "w-4 h-4" }),
        ],
      }),
      searchWrapper,
      contentArea,
    ],
  });

  const renderRecents = () => {
    contentArea.innerHTML = "";
    if (!state.recents.length) {
      contentArea.appendChild(
        El({
          element: "p",
          innerText: "No recent searches yet.",
          className: "text-center text-sm text-gray-500 pt-12",
        }),
      );
      return;
    }

    recentsList.innerHTML = "";
    state.recents.forEach((term) => {
      const removeBtn = El({
        element: "button",
        innerText: "x",
        className: "text-gray-400 text-sm px-2",
      });
      removeBtn.addEventListener("click", () => {
        state.recents = state.recents.filter((entry) => entry !== term);
        writeRecents(state.recents);
        renderRecents();
      });

      const row = El({
        element: "div",
        className: "flex items-center justify-between py-3 text-sm",
        children: [
          El({
            element: "button",
            innerText: term,
            className: "text-left flex-1",
          }),
          removeBtn,
        ],
      });

      row.children[0].addEventListener("click", () => {
        searchInput.value = term;
        state.query = term;
        performSearch();
      });

      recentsList.appendChild(row);
    });

    contentArea.appendChild(recentHeader);
    contentArea.appendChild(recentsList);
  };

  const renderResults = () => {
    contentArea.innerHTML = "";
    resultsGrid.innerHTML = "";

    if (state.loading) {
      statusMessage.innerText = "Searching...";
      contentArea.appendChild(statusMessage);
      return;
    }

    if (state.error) {
      statusMessage.innerText = state.error;
      contentArea.appendChild(statusMessage);
      return;
    }

    summaryBar.children[0].innerText = `Results for "${state.query}"`;
    summaryBar.children[1].innerText = `${state.results.length} found`;
    contentArea.appendChild(summaryBar);

    if (!state.results.length) {
      contentArea.appendChild(emptyResults);
      return;
    }

    state.results.forEach((product) => {
      const card = createResultCard({
        product,
        onSelect: (selected) => {
          if (typeof onProductSelected === "function") {
            onProductSelected({ product: selected, productId: selected.id });
          }
        },
      });
      resultsGrid.appendChild(card);
    });

    contentArea.appendChild(resultsGrid);
  };

  const updateRecents = (term) => {
    if (!term) return;
    const filtered = state.recents.filter(
      (item) => item.toLowerCase() !== term.toLowerCase(),
    );
    filtered.unshift(term);
    state.recents = filtered.slice(0, MAX_RECENTS);
    writeRecents(state.recents);
  };

  const performSearch = async () => {
    if (!state.query) {
      state.fetched = false;
      renderRecents();
      return;
    }

    state.loading = true;
    state.error = "";
    renderResults();

    try {
      const response = await apiRequest({
        endpoint: `/sneaker?search=${encodeURIComponent(state.query)}&page=1&limit=20`,
        token,
      });
      const dataset = response && Array.isArray(response.data) ? response.data : [];
      state.results = normalizeProducts(dataset);
      state.loading = false;
      state.fetched = true;
      updateRecents(state.query);
      renderResults();
    } catch (error) {
      if (error && (error.status === 401 || error.status === 403)) {
        if (typeof onUnauthorized === "function") onUnauthorized();
        return;
      }
      state.loading = false;
      const message = error && error.message ? error.message : "Unknown error";
      state.error = message === "Failed to fetch" ? "Unable to reach the store." : message;
      renderResults();
    }
  };

  searchAction.addEventListener("click", () => {
    state.query = searchInput.value.trim();
    performSearch();
  });

  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      state.query = searchInput.value.trim();
      performSearch();
    }
  });

  searchInput.addEventListener("input", () => {
    state.query = searchInput.value.trim();
    if (!state.query && state.fetched) {
      state.fetched = false;
      renderRecents();
    }
  });

  renderRecents();
  return container;
}

