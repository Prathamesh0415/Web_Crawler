import { crawler, getHTML } from "./crawl";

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

    await crawler(baseURL)

    process.exit(0)
}

main()
