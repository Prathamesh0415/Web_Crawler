import { test, expect } from "vitest"; 
import { getHeadingFromHTML, getFirstParagraphFromHTML } from "./headingPara";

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