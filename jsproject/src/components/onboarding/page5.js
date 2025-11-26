import { El } from "../../utils/el";
import { pageIndicator } from "../pageIndicator/pageIndicator";
export function page5() {
   return El({
        element:"div",
        className:"pageThree w-[428px] h-[926px] flex flex-col gap-10 items-center",
        children:[
            El({
                element:"img",
                src:"./../../public/assets/images/page5.svg"
            }),
            El({
                element:"div",
                className:"paragraph-page3 flex flex-col justify-center items-center",
                children:[
                    El({
                        element:"p",
                        innerText:"Let’s fulfill your fashion",
                        className:"font-bold text-3xl"
                    }),
                    El({
                        element:"p",
                        innerText:"needs with shoearight",
                        className:"font-bold text-3xl"
                    }),
                    El({
                        element:"p",
                        innerText:"now!",
                        className:"font-bold text-3xl"
                    }),
                    
                ]
                
            }),
            pageIndicator(2),
                    El({
                        element:"button",
                        innerText:"Get Started",
                        className:"start-btn text-amber-50 bg-black w-[85%] h-10 rounded-3xl"
                    })
        ]
    })
}