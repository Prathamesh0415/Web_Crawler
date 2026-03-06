import { JSDOM } from "jsdom"

function getHeadingFromHTML(html: string) {
    const dom = new JSDOM(html)
    const document = dom.window.document

    const h1 = document.querySelector("h1")
    if(h1 && h1.textContent)
        return h1.textContent
    
    const h2 = document.querySelector("h2")
    if(h2 && h2.textContent)
        return h2.textContent
    
    return ""
}

function getFirstParagraphFromHTML(html: string) {
    const dom = new JSDOM(html)
    const document = dom.window.document

    const main = document.querySelector("main")
    if(main){
        const pInMain = main.querySelector("p")
        if(pInMain && pInMain.textContent)
            return pInMain.textContent
    }

    const p = document.querySelector("p")
    if(p && p.textContent)
        return p.textContent

    return ""
}

export {
    getHeadingFromHTML,
    getFirstParagraphFromHTML
}