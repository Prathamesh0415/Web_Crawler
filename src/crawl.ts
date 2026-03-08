import { JSDOM } from "jsdom"
import pLimit from "p-limit";

export interface ExtractedPageData {
  url: string;
  heading: string;
  first_paragraph: string;
  outgoing_links: string[];
  image_urls: string[];
}

class ConcurrentCrawler {
    private baseUrl: string
    private pages: Record<string, ExtractedPageData>
    private limit: ReturnType<typeof pLimit>

    private maxPages: number
    private shouldStop: boolean
    private allTasks: Set<Promise<void>>

    constructor(baseUrl: string, maxConcurrency: number, maxPages: number){
        this.baseUrl = baseUrl
        this.pages = {}
        this.limit = pLimit(maxConcurrency)

        this.maxPages = maxPages;
        this.shouldStop = false;
        this.allTasks = new Set();
    }

    private addPageVisit(normalizedUrl: string): boolean{
        if (this.shouldStop) {
            return false;
        }
        
        if(normalizedUrl in this.pages){
            return false
        }

        if(Object.keys(this.pages).length >= this.maxPages){
            this.shouldStop = true
            console.log("Reached maximum number of pages to crawl.");
            return false;
        }

        this.pages[normalizedUrl] = {} as ExtractedPageData
        return true
    }

    private async getHTML(url: string): Promise<string>{
        return this.limit(async() => {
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

                return htmlBody
    
            }catch(error: any){
                console.error(`Network error while fetching ${url}: ${error.message}`);
                return "";
            }
        })
    }

    private async crawlPage(url: string): Promise<void>{
        if (this.shouldStop) {
            return;
        }
        
        const baseUrl = new URL(this.baseUrl)
        const currentUrl = new URL(url)

        if (baseUrl.hostname !== currentUrl.hostname) {
            return;
        }

        const normalizedUrl = normalizeURL(url);
        const isFirstVisit = this.addPageVisit(normalizedUrl);
    
        if(!isFirstVisit){
            return
        }

        console.log(`Crawling ${url}....`)
    
        const htmlBody = await this.getHTML(url);
    
        const pageData = extractPageData(htmlBody, url)

        this.pages[normalizedUrl] = pageData

        const crawlPromises = pageData.outgoing_links.map(nextUrl => {
            const promise = this.crawlPage(nextUrl)
            this.allTasks.add(promise)
            promise.finally(() => this.allTasks.delete(promise))
            return promise
        })

        await Promise.all(crawlPromises)
    }

    public async crawl(): Promise<Record<string, ExtractedPageData>> {
        await this.crawlPage(this.baseUrl);
        return this.pages;
    }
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

async function crawlSiteAsync(
    baseUrl: string, 
    maxConcurrency: number, 
    maxPages: number
): Promise<Record<string, ExtractedPageData>> {
    const crawler = new ConcurrentCrawler(baseUrl, maxConcurrency, maxPages);
    return await crawler.crawl();
}

export {
    getURLsFromHTML,
    getImagesFromHTML,
    normalizeURL,
    getHeadingFromHTML,
    getFirstParagraphFromHTML,
    getHTML,
    crawler,
    ConcurrentCrawler,
    crawlSiteAsync
}

