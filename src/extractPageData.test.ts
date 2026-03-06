import { test, expect } from "vitest";
import { extractPageData } from "./extractPageData";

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