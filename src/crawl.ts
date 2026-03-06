import { JSDOM } from "jsdom"


export interface ExtractedPageData {
  url: string;
  heading: string;
  first_paragraph: string;
  outgoing_links: string[];
  image_urls: string[];
}

function normalizeURL(urlString: string): string{
    const url = new URL(urlString)

    const host = url.hostname.toLowerCase()
    const path = url.pathname.replace(/\/+$/, "")

    return host + path
}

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

export function extractPageData(html: string, pageURL: string): ExtractedPageData {
  return {
    url: pageURL,
    heading: getHeadingFromHTML(html),
    first_paragraph: getFirstParagraphFromHTML(html),
    outgoing_links: getURLsFromHTML(html, pageURL),
    image_urls: getImagesFromHTML(html, pageURL),
  };
}

export {
    getURLsFromHTML,
    getImagesFromHTML,
    normalizeURL,
    getHeadingFromHTML,
    getFirstParagraphFromHTML
}

