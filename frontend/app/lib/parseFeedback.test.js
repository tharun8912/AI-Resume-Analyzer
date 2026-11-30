import { describe, expect, it } from "vitest";
import { parseFeedback } from "./parseFeedback";

const valid = { ATS: { score: 72, tips: [{ type: "good", tip: "Clear skills section" }] } };

describe("parseFeedback", () => {
    it("parses plain JSON", () => {
        expect(parseFeedback(JSON.stringify(valid)).ATS.score).toBe(72);
    });

    it("strips markdown code fences", () => {
        const raw = "```json\n" + JSON.stringify(valid) + "\n```";
        expect(parseFeedback(raw).ATS.score).toBe(72);
    });

    it("extracts JSON surrounded by prose", () => {
        const raw = "Here is your analysis: " + JSON.stringify(valid) + " Hope it helps!";
        expect(parseFeedback(raw).ATS.score).toBe(72);
    });

    it("defaults missing tips to an empty array", () => {
        expect(parseFeedback('{"ATS":{"score":50}}').ATS.tips).toEqual([]);
    });

    it("rejects empty, non-JSON and malformed responses", () => {
        expect(() => parseFeedback("")).toThrow();
        expect(() => parseFeedback("no json here")).toThrow();
        expect(() => parseFeedback("{bad json}")).toThrow();
    });

    it("rejects JSON without an ATS score", () => {
        expect(() => parseFeedback('{"foo":1}')).toThrow(/ATS score/);
    });
});
