import { El } from "../../utils/el";
import { pageIndicator } from "../pageIndicator/pageIndicator";
export function page4() {
   return El({
        element:"div",
        className:"pageThree w-[428px] h-[926px] flex flex-col gap-10 items-center",
        children:[
            El({
                element:"img",
                src:"./../../public/assets/images/page4.svg"
            }),
            El({
                element:"div",
                className:"paragraph-page3 flex flex-col justify-center items-center",
                children:[
                    El({
                        element:"p",
                        innerText:"Your satisfaction is our",
                        className:"font-bold text-3xl"
                    }),
                    El({
                        element:"p",
                        innerText:"number one periority",
                        className:"font-bold text-3xl"
                    }),
                    El({
                        element:"p",
                        innerText:"now!",
                        className:"font-bold text-3xl text-amber-50"
                    }),
                    
                ]
                
            }),
            pageIndicator(1),
                    El({
                        element:"button",
                        innerText:"Next",
                        className:"next-btn text-amber-50 bg-black w-[85%] h-10 rounded-3xl"
                    })
        ]
    })
}
