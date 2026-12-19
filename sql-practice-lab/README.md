# SQL practice lab

A free, interactive way to learn SQL from zero. Read a short lesson, type a query, press **Run**, and see exactly what it did to the tables.

**Try it live:** [btl5010teja.github.io/sql-practice-lab_game](https://btl5010teja.github.io/sql-practice-lab_game/)

## What's inside

- **21 lessons** in three levels:
  - **Beginner:** CREATE TABLE, INSERT, SELECT, WHERE, IN / BETWEEN / LIKE / NULL, ORDER BY, UPDATE and DELETE
  - **Intermediate:** constraints, keys and relationships, aggregates, GROUP BY, HAVING, INNER JOIN, LEFT JOIN, subqueries
  - **Advanced:** normalization, CASE, window functions (ROW_NUMBER, RANK, LAG, LEAD), CTEs, and indexes with EXPLAIN QUERY PLAN
- **68 auto-checked exercises.** A tick appears as soon as your answer is right, and each one has a "Show answer" for when you're stuck.
- **Visual explanations:**
  - Rows removed by WHERE are crossed out.
  - Rows in the same GROUP BY bucket share a colour.
  - Joins are drawn as two tables side by side, with matching keys in the same colour.
  - After INSERT, UPDATE or DELETE, added, changed and deleted rows are highlighted.
  - A strip shows the order SQL runs a query in.
- **Friendly error messages** that explain what went wrong in plain English.
- **Progress saving:**
  - Ticks, the SQL you typed and your tables are saved in your browser automatically.
  - **Save progress file** downloads everything as a `.json` file. **Load progress file** restores it on any device.
  - **Download database** gives you a real `.sqlite` file of your tables.
- **Privacy:** it runs entirely in the browser using [sql.js](https://sql.js.org) (SQLite compiled to WebAssembly). There's no server and no sign-up, and nothing a student types leaves their computer.

## Hosting and deployment

This repository deploys the app to GitHub Pages using the workflow in `.github/workflows/deploy-pages.yml`. Each push to `main` publishes the `sql-practice-lab/` directory; pull requests run the lesson checks. The public app is at [https://btl5010teja.github.io/sql-practice-lab_game/](https://btl5010teja.github.io/sql-practice-lab_game/).

## Run it on your own computer

Double-clicking `index.html` works, because it falls back to the plain-JavaScript engine. It's faster when served, though:

```bash
npx serve .            # or: python -m http.server 8000
```

Then open the address it prints.

## Add or change a lesson

Every lesson lives in `js/lessons.js` as one object in the `LESSONS` array:

```js
{
  id: 'distinct',                 // unique, never change it later (progress is saved by id)
  lv: 'Beginner',                 // Beginner, Intermediate or Advanced
  t:  'Removing duplicates',      // title
  setup: `CREATE TABLE IF NOT EXISTS ...`,  // optional SQL run when the lesson opens (must be safe to run twice)
  c:  `<p>Explanation in HTML...</p>`,       // the lesson text
  s:  `SELECT DISTINCT city FROM students;`, // example loaded into the editor
  k: [                            // exercises
    { t: 'sel',   q: 'Question shown to the student', a: `SELECT ...` },             // passes when the result matches the answer's result
    { t: 'state', q: '...', a: `CREATE TABLE ...`, v: `SELECT COUNT(*) > 0 FROM ...` }, // passes when the check query v returns true
    { t: 'error', q: '...', a: `INSERT ...`, m: 'UNIQUE constraint failed' }           // passes when the student's run fails with this error
  ]
}
```

The sample college database (`departments`, `students`, `courses`, `enrollments`) is defined in `BASE` at the top of the same file.

After editing, check that every answer still works:

```bash
npm install
npm test
```

GitHub runs the same check automatically on every push (see the **Actions** tab).

## Project structure

```
index.html          page layout
css/style.css       all styles (light and dark mode)
js/lessons.js       lesson text, exercises and the sample database
js/app.js           editor, checking, visuals, saving
lib/                sql.js engine (WebAssembly + JavaScript fallback), MIT licensed
tests/              automatic lesson checker
```

## License

MIT, so free to use, copy and adapt for teaching. sql.js is included under its own MIT license in `lib/LICENSE-sql.js.txt`.

Made by Balina Teja Lakshman.
