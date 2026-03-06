import { test, expect } from "vitest";
import { getURLsFromHTML, getImagesFromHTML } from "./getURL";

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