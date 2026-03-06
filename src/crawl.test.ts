import { normalizeURL } from "./crawl";
import {describe, it, expect, test} from "vitest"
import { extractPageData, getURLsFromHTML, getImagesFromHTML, getHeadingFromHTML, getFirstParagraphFromHTML } from "./crawl";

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

test("extractPageData basic", () => {
  const inputURL = "https://crawler-test.com";
  const inputBody = `
    <html><body>
      <h1>Test Title</h1>
      <p>This is the first paragraph.</p>
      <a href="/link1">Link 1</a>
      <img src="/image1.jpg" alt="Image 1">
    </body></html>
  `;

  const actual = extractPageData(inputBody, inputURL);
  const expected = {
    url: "https://crawler-test.com",
    heading: "Test Title",
    first_paragraph: "This is the first paragraph.",
    outgoing_links: ["https://crawler-test.com/link1"],
    image_urls: ["https://crawler-test.com/image1.jpg"],
  };

  expect(actual).toEqual(expected);
});

test("extractPageData handles missing elements gracefully", () => {
  const inputURL = "https://crawler-test.com/empty";
  const inputBody = `<html><body><div>Just a div, nothing else.</div></body></html>`;

  const actual = extractPageData(inputBody, inputURL);
  const expected = {
    url: "https://crawler-test.com/empty",
    heading: "",
    first_paragraph: "",
    outgoing_links: [],
    image_urls: [],
  };

  expect(actual).toEqual(expected);
});

test("extractPageData handles complex HTML and fallbacks", () => {
  const inputURL = "https://blog.boot.dev";
  const inputBody = `
    <html><body>
      <h2>Fallback Heading</h2>
      <main>
        <p>Main paragraph content.</p>
      </main>
      <a href="https://other-site.com/absolute">Absolute Link</a>
      <img src="logo.png">
    </body></html>
  `;

  const actual = extractPageData(inputBody, inputURL);
  const expected = {
    url: "https://blog.boot.dev",
    heading: "Fallback Heading", // Fell back to h2
    first_paragraph: "Main paragraph content.", // Found inside main
    outgoing_links: ["https://other-site.com/absolute"], // Kept absolute
    image_urls: ["https://blog.boot.dev/logo.png"], // Resolved relative to absolute
  };

  expect(actual).toEqual(expected);
});

test("getURLsFromHTML absolute", () => {
  const inputURL = "https://crawler-test.com";
  const inputBody = `<html><body><a href="https://crawler-test.com/path/one"><span>Boot.dev</span></a></body></html>`;
  const actual = getURLsFromHTML(inputBody, inputURL);
  const expected = ["https://crawler-test.com/path/one"];
  expect(actual).toEqual(expected);
});

test("getURLsFromHTML relative", () => {
  const inputURL = "https://crawler-test.com";
  const inputBody = `<html><body><a href="/path/two">Learn Backend</a></body></html>`;
  const actual = getURLsFromHTML(inputBody, inputURL);
  const expected = ["https://crawler-test.com/path/two"];
  expect(actual).toEqual(expected);
});

test("getURLsFromHTML mixed absolute, relative, and missing href", () => {
  const inputURL = "https://crawler-test.com";
  const inputBody = `
    <html><body>
      <a href="/path/relative">Relative</a>
      <a>Missing Href</a>
      <a href="https://other-site.com/absolute">Absolute</a>
    </body></html>
  `;
  const actual = getURLsFromHTML(inputBody, inputURL);
  const expected = [
    "https://crawler-test.com/path/relative",
    "https://other-site.com/absolute"
  ];
  expect(actual).toEqual(expected);
});

test("getImagesFromHTML absolute", () => {
  const inputURL = "https://crawler-test.com";
  const inputBody = `<html><body><img src="https://crawler-test.com/images/logo.png" alt="Logo"></body></html>`;
  const actual = getImagesFromHTML(inputBody, inputURL);
  const expected = ["https://crawler-test.com/images/logo.png"];
  expect(actual).toEqual(expected);
});

test("getImagesFromHTML relative", () => {
  const inputURL = "https://crawler-test.com";
  const inputBody = `<html><body><img src="/logo.png" alt="Logo"></body></html>`;
  const actual = getImagesFromHTML(inputBody, inputURL);
  const expected = ["https://crawler-test.com/logo.png"];
  expect(actual).toEqual(expected);
});

test("getImagesFromHTML mixed with missing src attribute", () => {
  const inputURL = "https://crawler-test.com";
  const inputBody = `
    <html><body>
      <img src="/pic1.jpg">
      <img alt="No source here">
      <img src="https://external-cdn.com/pic2.jpg">
    </body></html>
  `;
  const actual = getImagesFromHTML(inputBody, inputURL);
  const expected = [
    "https://crawler-test.com/pic1.jpg",
    "https://external-cdn.com/pic2.jpg"
  ];
  expect(actual).toEqual(expected);
});


test("getHeadingFromHTML extracts h1 correctly", () => {
  const inputBody = `<html><body><h1>Primary Heading</h1><h2>Secondary</h2></body></html>`;
  const actual = getHeadingFromHTML(inputBody);
  const expected = "Primary Heading";
  expect(actual).toEqual(expected);
});

test("getHeadingFromHTML falls back to h2 if h1 is missing", () => {
  const inputBody = `<html><body><h2>Fallback Heading</h2><p>Content</p></body></html>`;
  const actual = getHeadingFromHTML(inputBody);
  const expected = "Fallback Heading";
  expect(actual).toEqual(expected);
});

test("getHeadingFromHTML returns empty string if no h1 or h2 is found", () => {
  const inputBody = `<html><body><h3>Subheading</h3><p>Content</p></body></html>`;
  const actual = getHeadingFromHTML(inputBody);
  const expected = "";
  expect(actual).toEqual(expected);
});


test("getFirstParagraphFromHTML prioritizes <p> inside <main>", () => {
  const inputBody = `
    <html><body>
      <p>Outside paragraph.</p>
      <main>
        <p>Main paragraph.</p>
        <p>Second main paragraph.</p>
      </main>
    </body></html>
  `;
  const actual = getFirstParagraphFromHTML(inputBody);
  const expected = "Main paragraph.";
  expect(actual).toEqual(expected);
});

test("getFirstParagraphFromHTML falls back to first <p> if no <main> exists", () => {
  const inputBody = `
    <html><body>
      <div>
        <p>First available paragraph.</p>
      </div>
      <p>Another paragraph.</p>
    </body></html>
  `;
  const actual = getFirstParagraphFromHTML(inputBody);
  const expected = "First available paragraph.";
  expect(actual).toEqual(expected);
});

test("getFirstParagraphFromHTML returns empty string if no <p> exists", () => {
  const inputBody = `<html><body><main><h1>Just a title</h1></main></body></html>`;
  const actual = getFirstParagraphFromHTML(inputBody);
  const expected = "";
  expect(actual).toEqual(expected);
});

test("getHeadingFromHTML handles nested elements gracefully", () => {
  const inputBody = `<html><body><h1>Title with <span>nested</span> tags</h1></body></html>`;
  const actual = getHeadingFromHTML(inputBody);
  const expected = "Title with nested tags"; 
  expect(actual).toEqual(expected);
});

test("getHeadingFromHTML skips empty h1 and falls back to h2", () => {
  const inputBody = `<html><body><h1></h1><h2>Valid Fallback</h2></body></html>`;
  const actual = getHeadingFromHTML(inputBody);
  const expected = "Valid Fallback";
  expect(actual).toEqual(expected);
});

test("getFirstParagraphFromHTML falls back to outside <p> if <main> has no <p>", () => {
  const inputBody = `
    <html><body>
      <p>Outside paragraph that should be found.</p>
      <main>
        <h1>Just a heading in main</h1>
      </main>
    </body></html>
  `;
  const actual = getFirstParagraphFromHTML(inputBody);
  const expected = "Outside paragraph that should be found.";
  expect(actual).toEqual(expected);
});

test("getFirstParagraphFromHTML strips nested HTML tags", () => {
  const inputBody = `<html><body><p>This is <strong>bold</strong> text.</p></body></html>`;
  const actual = getFirstParagraphFromHTML(inputBody);
  const expected = "This is bold text.";
  expect(actual).toEqual(expected);
});