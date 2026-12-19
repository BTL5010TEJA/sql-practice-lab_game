# SQL Practice Lab

A free, interactive SQL learning app with 21 lessons and 68 auto-checked exercises, from beginner queries through joins, subqueries, window functions, CTEs, and indexes.

**[Open the live app](https://btl5010teja.github.io/sql-practice-lab_game/)** · [Source code](https://github.com/BTL5010TEJA/sql-practice-lab_game/tree/main/sql-practice-lab)

The app runs SQL locally in your browser using SQLite compiled to WebAssembly. No account is needed, and queries are not sent to a server. Progress is saved in the current browser.

## Run locally

```bash
cd sql-practice-lab
npm ci
npm start
```

Open the local URL printed by the server. To run the lesson checks:

```bash
npm test
```

GitHub Actions runs the lesson checks on pushes and pull requests, then deploys the app to GitHub Pages whenever changes are pushed to `main`.

See [`sql-practice-lab/README.md`](sql-practice-lab/README.md) for lesson authoring details and project structure.

## License

MIT. The included `sql.js` library is separately licensed under MIT.