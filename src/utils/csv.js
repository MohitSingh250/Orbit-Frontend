/** Reads CSV text into rows of cells. Cells in quotes may hold commas, line breaks and doubled quotes. */
export function parseCsv(text) {
  // Excel in some countries separates with semicolons, and a copied sheet comes with tabs.
  const firstLine = text.slice(0, (text.indexOf("\n") + 1 || text.length + 1) - 1);
  const separator = ["\t", ";", ","].map((s) => [s, firstLine.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const endCell = () => {
    row.push(cell.trim());
    cell = "";
  };
  const endRow = () => {
    endCell();
    if (row.some(Boolean)) rows.push(row);
    row = [];
  };
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else quoted = false;
    } else if (char === '"' && !cell.trim()) {
      quoted = true;
      cell = "";
    } else if (char === separator) endCell();
    else if (char === "\n") endRow();
    else if (char !== "\r") cell += char;
  }
  endRow();
  return rows;
}

const FIELDS = [
  "title", "statement", "question", "subject", "chapter", "difficulty", "type", "optionA", "optionB", "optionC", "optionD", "optionE", "optionF",
  "answer", "tolerance", "solution", "hint", "level", "concept", "formulas", "mistake", "topics", "tags", "exam", "year", "session",
];
const plain = (name) => name.toLowerCase().replace(/[^a-z]/g, "");

/** CSV or JSON text -> a list of questions as objects. Throws an Error with a sentence for the admin. */
export function readQuestions(input) {
  const text = input.replace(/^\uFEFF/, "").trim();
  if (!text) throw new Error("Paste some questions or choose a file first");
  if (/^[[{]/.test(text)) {
    let data;
    try {
      data = JSON.parse(text);
    } catch (err) {
      throw new Error(`This JSON cannot be read: ${err.message}`);
    }
    const rows = Array.isArray(data) ? data : data.questions || data.rows;
    if (!Array.isArray(rows)) throw new Error("The JSON must be a list of questions");
    return rows;
  }
  const [head, ...rows] = parseCsv(text);
  const names = head.map((name) => FIELDS.find((field) => plain(field) === plain(name)));
  if (!names.includes("statement") && !names.includes("question")) throw new Error('The first line must name the columns, and one of them must be "question"');
  if (!rows.length) throw new Error("There are no questions under the column names");
  return rows.map((cells) => Object.fromEntries(names.map((name, i) => [name, cells[i] ?? ""]).filter(([name]) => name)));
}

const quote = (value) => (/[",\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value);
export const TEMPLATE = [
  ["question", "subject", "chapter", "difficulty", "optionA", "optionB", "optionC", "optionD", "answer", "solution", "exam", "year", "session"],
  ["A lens has a power of 2 D. What is its focal length?", "Physics", "Optics", "easy", "20 cm", "50 cm", "1 m", "2 m", "B", "$f = 1/P = 0.5$ m, which is 50 cm.", "", "", ""],
  ["How many real roots does $x^2 - 4x + 3 = 0$ have?", "Maths", "Complex Numbers and Quadratic Equations", "easy", "", "", "", "", "2", "$(x-1)(x-3) = 0$, so $x = 1$ or $x = 3$.", "", "", ""],
].map((row) => row.map(quote).join(",")).join("\n");
