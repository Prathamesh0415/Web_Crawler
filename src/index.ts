import { crawler, crawlSiteAsync, getHTML } from "./crawl";

async function main(){
    const args = process.argv.slice(2)

    if(args.length < 3){
        console.error("Error: Too few arguments provided.");
        console.error("Usage: npm run start <BASE_URL> <maxConcurrency> <maxPages>");
        process.exit(1);
    }

    if(args.length > 3){
        console.error("Error: Too many arguments provided.");
        console.error("Usage: npm run start <BASE_URL> <maxConcurrency> <maxPages>");
        process.exit(1);
    }

    const baseURL = args[0];
    const maxConcurrency = parseInt(args[1], 10);
    const maxPages = parseInt(args[2], 10);

    if (isNaN(maxConcurrency) || isNaN(maxPages)) {
        console.error("Error: maxConcurrency and maxPages must be valid numbers.");
        process.exit(1);
    }

    console.log(`Starting crawler at: ${baseURL}`);
    console.log(`Max Concurrency: ${maxConcurrency}`);
    console.log(`Max Pages: ${maxPages}\n`);

    const pages = await crawlSiteAsync(baseURL, maxConcurrency, maxPages);
    
    console.log("Finished crawling.");
    const firstPage = Object.values(pages)[0];
    if (firstPage) {
        console.log(`First page record: ${firstPage["url"]} - ${firstPage["heading"]}`);
    }
}

main()
