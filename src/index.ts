import { crawler, crawlSiteAsync, getHTML } from "./crawl";

async function main(){
    const args = process.argv.slice(2)

    if(args.length < 1){
        console.error("Error: Too few arguments provided.");
        console.error("Usage: npm run start <BASE_URL>");
        process.exit(1);
    }

    if(args.length > 1){
        console.error("Error: Too many arguments provided.");
        console.error("Usage: npm run start <BASE_URL>");
        process.exit(1);
    }

    const baseURL = args[0]
    console.log(`Starting crawling at: ${baseURL}`)

    const pages = await crawlSiteAsync(baseURL, 3)

    console.log("\n--- Crawl Complete! ---");
    console.log(pages);
    process.exit(0)
}

main()
