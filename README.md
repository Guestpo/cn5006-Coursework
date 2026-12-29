# CN5006 Coursework: UK Hospital Records

Node.js, Express, MongoDB and Mongoose REST API with a React frontend.

## Running the project

You need Node.js 22.12 or newer, and either MongoDB running locally or an
Atlas connection string.

1. **Backend settings:** copy `backend/.env.example` to `backend/.env`. For Atlas,
   put your connection string in `MONGODB_URI`. Never commit `.env`.
2. **Backend** (first terminal):

   ```
   cd backend
   npm install
   npm run seed
   npm start
   ```

   `npm run seed` **replaces** everything in the `HospitalData` collection with
   the contents of `backend/data/UKHospitalData.csv`.
3. **Frontend** (second terminal), then open http://localhost:5173:

   ```
   cd frontend
   npm install
   npm run dev
   ```

Run the API tests with `npm test` in `backend`. They use a separate
`hospital_test` database.

## API endpoints

| Task | Method | Path | Input |
| --- | --- | --- | --- |
| 1.5 | POST | `/addpatient` | JSON with all 12 fields |
| 1.6 | POST | `/updatepatient` | JSON with `PatientID` and the fields to change |
| 1.7 | POST | `/deletepatient` | JSON with `City` and `Status` |
| 1.8 | GET | `/departmentcost/:department` | Department in the path |
| 1.11 | GET | `/departmentstats` | None |

Errors are returned as `{ "message": "..." }` with a 4xx or 5xx status.

## Adding your part

- **Person 1:** replace the temporary `backend/PatientSchema.js` and
  `backend/Mongodbconnect.js`. Send dates as `YYYY-MM-DD`, which is what
  `<input type="date">` produces.
- **Person 3:** add endpoints 1.9 and 1.10 to `backend/Server.js`, above the
  "No endpoint matched" handler.
- **New pages:** put the component in `frontend/src/components`, import it in
  `frontend/src/App.jsx` and replace the matching `<ComingSoon />`.
- Call the API with a short path, such as `axios.get('/departmentstats')`. The
  backend address is set once in `frontend/src/main.jsx`.
