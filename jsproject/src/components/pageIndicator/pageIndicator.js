import { El } from "../../utils/el";

export function pageIndicator(activeIndex = 0) {
    return El({
        element: "div",
        className: "flex gap-3 justify-center mt-5",
        children: [
            El({
                element: "div",
                className: `w-8 h-1 rounded-full ${activeIndex === 0 ? 'bg-black' : 'bg-gray-400'}`
            }),
            El({
                element: "div",
                className: `w-8 h-1 rounded-full ${activeIndex === 1 ? 'bg-black' : 'bg-gray-400'}`
            }),
            El({
                element: "div",
                className: `w-8 h-1 rounded-full ${activeIndex === 2 ? 'bg-black' : 'bg-gray-400'}`
            }),
        ]
    });
}
