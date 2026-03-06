import { JSDOM } from "jsdom"

function getURLsFromHTML(html: string, baseURL: string): string[] {
    const dom = new JSDOM(html)
    const document = dom.window.document
    const links = document.querySelectorAll("a")
    const urls: string[] = []

    for(const link of links){
        const href = link.getAttribute("href")
        if(href){
            const url = new URL(href, baseURL)
            urls.push(url.href)
        }
    }

    return urls
}

function getImagesFromHTML(html: string, baseURL: string): string[] {
    const dom = new JSDOM(html)
    const document = dom.window.document
    const links = document.querySelectorAll("img")
    const urls: string[] = []

    for(const link of links){
        const href = link.getAttribute("src")
        if(href){
            const url = new URL(href, baseURL)
            urls.push(url.href)
        }
    }

    return urls
}

export {
    getURLsFromHTML,
    getImagesFromHTML
}