import { El } from "../../utils/el";
export function page2() {
   return El({
        element:"div",
        className:"pageTwo w-[428px] h-[926px]",
        children:[
            El({
                element:"img",
                src:"./../../public/assets/images/page2.svg"
            })
        ]
    })
}
