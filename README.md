# Express SQLite

A guestbook whose entries are saved in a SQLite file (`guestbook.db`), using `better-sqlite3`.

- **On desktop:** `npm install`, then `npm start` and open http://localhost:3000.

**Tests in Olive:** **Express with a SQLite database file** and a **native module**: `better-sqlite3` ships
compiled code, so its install step has to run and fetch the build for the runner's system. Signing the guestbook
writes to the file in the project folder, so entries stay while the server runs and across restarts.
