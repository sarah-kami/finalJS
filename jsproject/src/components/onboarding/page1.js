import { El } from "../../utils/el";
export function page1() {
   return El({
        element:"div",
        className:"pageOne w-[428px] h-[926px] flex flex-col items-center justify-center gap-20",
        children:[
            El({
                element:"img",
                src:"../../../public/assets/images/Group2.svg",

            }),
            El({
                element:"img", 
                src:"../../../public/assets/images/spinner-atom.svg",
                className:"absolute bottom-20"
            })
        ]
    })
}
