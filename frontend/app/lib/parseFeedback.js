/**
 * Parses the JSON feedback returned by the LLM.
 * Models sometimes wrap JSON in markdown code fences or add a sentence around it,
 * so we strip those before parsing, then check the shape the UI depends on.
 */
export function parseFeedback(raw) {
    if (typeof raw !== "string" || !raw.trim()) {
        throw new Error("The AI returned an empty response.");
    }

    let text = raw.trim();

    // ```json ... ``` or ``` ... ```
    const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced) text = fenced[1].trim();

    // Fall back to the outermost {...} if there is extra prose around it.
    if (!text.startsWith("{")) {
        const start = text.indexOf("{");
        const end = text.lastIndexOf("}");
        if (start === -1 || end <= start) {
            throw new Error("The AI response did not contain JSON.");
        }
        text = text.slice(start, end + 1);
    }

    let data;
    try {
        data = JSON.parse(text);
    } catch {
        throw new Error("The AI response was not valid JSON.");
    }

    if (!data || typeof data.ATS?.score !== "number") {
        throw new Error("The AI response is missing the ATS score.");
    }
    if (!Array.isArray(data.ATS.tips)) data.ATS.tips = [];

    return data;
}
