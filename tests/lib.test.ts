import { describe, expect, it } from "vitest";
import { SHAPES, SITE } from "@/lib/admin";
import { dbUrl } from "@/lib/db-url";
import { isEmail, plural } from "@/lib/format";
import { clean, plain } from "@/lib/text";
import { readToken, sign } from "@/lib/token";

describe("rich text", () => {
  it("removes anything that could run", () => {
    const out = clean('<p onclick="x()">Hi</p><script>bad()</script><a href="javascript:bad()">link</a><iframe src="//x"></iframe>');
    expect(out).not.toMatch(/onclick|script|iframe|javascript/);
    expect(plain(out)).toContain("Hi");
  });
  it("keeps headings, lists and links to our own pages", () => {
    expect(clean('<h2>A</h2><ul><li>b</li></ul><a href="/trips/x">c</a>')).toMatch(/<h2>A<\/h2><ul><li>b<\/li><\/ul><a [^>]*href="\/trips\/x"/);
  });
});

describe("signed links", () => {
  it("open for the right person and purpose only", () => {
    const t = sign("letters", "abc");
    expect(readToken("letters", t)).toBe("abc");
    expect(readToken("confirm", t)).toBeNull();
    expect(readToken("letters", t.replace("abc", "abd"))).toBeNull();
    expect(readToken("letters", "")).toBeNull();
  });
});

describe("database address", () => {
  it("always checks the certificate, and leaves local addresses alone", () => {
    expect(dbUrl("postgresql://a:b@x-pooler.neon.tech/db?sslmode=require&channel_binding=require")).toBe("postgresql://a:b@x-pooler.neon.tech/db?sslmode=verify-full&channel_binding=require");
    expect(dbUrl("postgresql://a:b@x.neon.tech/db")).toContain("?sslmode=verify-full");
    expect(dbUrl("postgresql://a:b@localhost:5432/db")).toBe("postgresql://a:b@localhost:5432/db");
    expect(dbUrl("postgresql://a:b@x/db?sslmode=verify-full")).toBe("postgresql://a:b@x/db?sslmode=verify-full");
  });
});

describe("what the admin may save", () => {
  it("refuses unknown trip types and unsafe links", () => {
    expect(SHAPES.trips.safeParse({ title: "x", style: "Space", img: "a" }).success).toBe(false);
    expect(SHAPES.letters.safeParse({ subject: "x", img: "", link: "javascript:1" }).success).toBe(false);
    expect(SITE.safeParse({ slides: [] }).success).toBe(false);
  });
});

it("small helpers", () => {
  expect(plural(1, "day")).toBe("1 day");
  expect(plural(2, "day")).toBe("2 days");
  expect(isEmail("a@b.co")).toBe(true);
  expect(isEmail("a@b")).toBe(false);
});
