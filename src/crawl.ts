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

async function getHTML(url: string): Promise<string>{
    try{
        const res = await fetch(url ,{
            method: 'GET',
            headers:{
                'User-agent': 'BootCrawler/1.0'
            }
        })
        if (res.status >= 400) {
            console.error(`Error: Received HTTP status code ${res.status} from ${url}`);
            return "";
        }

        const contentType = res.headers.get('content-type')
        
        if(!contentType || !contentType.includes("text/html")){
            return ""
        }

        const htmlBody = await res.text()
        console.log("Hello")
        console.log(htmlBody)
        return htmlBody
    
    }catch(error: any){
        console.error(`Network error while fetching ${url}: ${error.message}`);
        return "";
    }
}

async function crawler(
    baseUrl: string,
    currentUrl: string = baseUrl,
    pages: Record<string, number> = {}
): Promise<Record<string, number>>{
    const baseUrlObj = new URL(baseUrl)
    const currentUrlObj = new URL(currentUrl)

    if(baseUrlObj.hostname !== currentUrlObj.hostname){
        return pages
    }

    const normalizedUrl = normalizeURL(currentUrl)

    if(pages[normalizedUrl] > 0){
        pages[normalizedUrl]++;
        return pages;
    }

    pages[normalizedUrl] = 1
    
    console.log(`Crawling ${currentUrl}....\n`)
    const htmlBody = await getHTML(currentUrl)
    console.log(htmlBody)

    const nextUrls = getURLsFromHTML(htmlBody, baseUrl)

    for(const url of nextUrls){
        pages = await crawler(baseUrl, url, pages)
    }

    return pages
}

export {
    getURLsFromHTML,
    getImagesFromHTML,
    normalizeURL,
    getHeadingFromHTML,
    getFirstParagraphFromHTML,
    getHTML,
    crawler
}

