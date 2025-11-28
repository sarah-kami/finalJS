import { page1 } from "./page1";
import { page2 } from "./page2";
import { page3 } from "./page3";
import { page4 } from "./page4";
import { page5 } from "./page5";

export function startOnboarding(container, options = {}) {
  const pages = [
    () => page1(),
    () => page2(),
    () => page3(),
    () => page4(),
    () =>
      page5({
        onStart: () => {
          if (typeof options.onFinished === "function") {
            options.onFinished();
          }
        },
      }),
  ];
  let currentPage = 0;

  function showPage(index) {
    container.innerHTML = "";
    const pageElement = pages[index]();
    container.appendChild(pageElement);
    if (index === 0 || index === 1) {
      setTimeout(() => {
        currentPage++;
        showPage(currentPage);
      }, 3000);
    }

    if (index === 2 || index === 3) {
      const nextBtn = pageElement.querySelector(".next-btn");
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          setTimeout(() => {
            currentPage++;
            showPage(currentPage);
          }, 500);
        });
      }
    }
  }

  showPage(currentPage);
}
