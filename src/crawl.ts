function normalizeURL(urlString: string): string{
    const url = new URL(urlString)

    const host = url.hostname.toLowerCase()
    const path = url.pathname.replace(/\/+$/, "")

    return host + path
}

export {
    normalizeURL
}

