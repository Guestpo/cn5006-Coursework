# CN5006 Coursework: UK Hospital Records

Node.js, Express, MongoDB and Mongoose REST API with a React frontend.

## Running the project

You need Node.js 22.12 or newer.

1. The database connection is in `backend/Mongodbconnect.js` (team Atlas database).
2. **Backend** (first terminal):

   ```
   cd backend
   npm install
   npm start
   ```

3. **Frontend** (second terminal), then open http://localhost:5173:

   ```
   cd frontend
   npm install
   npm run dev
   ```

Run the API tests with `npm test` in `backend`. They use a separate
`hospital_test` database on local MongoDB, or on the server in `MONGODB_URI`.

## API endpoints

| Task | Method | Path | Input |
| --- | --- | --- | --- |
| 1.5 | POST | `/addpatient` | JSON with all 12 fields |
| 1.6 | POST | `/updatepatient` | JSON with `PatientID` and the fields to change |
| 1.7 | POST | `/deletepatient` | JSON with `City` and `Status` |
| 1.8 | GET | `/departmentcost/:department` | Department in the path |
| 1.9 | GET | `/searchbylengthofstay` | `department` and `minStay` in the query |
| 1.10 | GET | `/searchbyavgcost` | `department` and `threshold` in the query |
| 1.11 | GET | `/departmentstats` | None |

Errors are returned as `{ "message": "..." }` with a 4xx or 5xx status.
