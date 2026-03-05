import { normalizeURL } from "./crawl";
import {describe, it, expect} from "vitest"

describe("normalizeURL testing", () => {
    it("normalizes http and https", () => {
        const input = "http://www.boot.dev/blog/path"
        const actual = normalizeURL(input)
        const expected = "www.boot.dev/blog/path"
        
        expect(actual).toBe(expected)
    })

    it("removes trailing slashes", () => {
        const input = "http://www.boot.dev/blog/path/"
        const actual = normalizeURL(input)
        const expected = "www.boot.dev/blog/path"
        
        expect(actual).toBe(expected)
    })

    it("removes multiple trailing slashes", () => {
        const input = "http://www.boot.dev/blog/path///"
        const actual = normalizeURL(input)
        const expected = "www.boot.dev/blog/path"
        
        expect(actual).toBe(expected)
    })

    it("uppercase hostname to lowercase", () => {
        const input = "http://WWW.BOOT.DEV/blog/path"
        const actual = normalizeURL(input)
        const expected = "www.boot.dev/blog/path"
        
        expect(actual).toBe(expected)
    })

    it("keeps url unchanged, if no trailing slashes", () => {
        const input = "http://www.boot.dev/blog/path"
        const actual = normalizeURL(input)
        const expected = "www.boot.dev/blog/path"
        
        expect(actual).toBe(expected)
    })

    it("handles root path correctly", () => {
        const input = "https://www.boot.dev/"
        const actual = normalizeURL(input)
        const expected = "www.boot.dev"

        expect(actual).toBe(expected)
    })

    it("handles nested paths", () => {
        const input = "https://www.boot.dev/blog/articles/typescript/"
        const actual = normalizeURL(input)
        const expected = "www.boot.dev/blog/articles/typescript"

        expect(actual).toBe(expected)
    })

    
})