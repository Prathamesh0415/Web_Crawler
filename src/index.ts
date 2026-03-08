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

    const maxConcurrency = parseInt(args[1], 10);
    const maxPages = parseInt(args[2], 10);

    if (isNaN(maxConcurrency) || isNaN(maxPages)) {
        console.error("Error: maxConcurrency and maxPages must be valid numbers.");
        process.exit(1);
    }

    const baseURL = args[0]
    console.log(`Starting crawling at: ${baseURL}`)

    const pages = await crawlSiteAsync(baseURL, maxConcurrency, maxPages)

    console.log("\n--- Crawl Complete! ---");
    console.log(`Total unique pages found: ${Object.keys(pages).length}`);
    console.log(pages);
    process.exit(0)
}

main()
