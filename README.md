# PlacementIQ

PlacementIQ is an academic placement-readiness and preparation-planning application. It combines a FastAPI backend, a React/TypeScript frontend, interpretable fuzzy inference, conventional supervised-learning baselines, and a small genetic-algorithm demonstration.

> **Scope and data notice:** This repository is a working academic demonstration, not a production placement service. Its bundled training data and current opportunity/result examples are synthetic or demo fixtures. A placement score is an estimate, not a guarantee or an eligibility decision. The result-upload screen does not perform OCR, login/register endpoints do not provide real authentication, and opportunity listings are not live.

## What the application does

The application collects a student profile, evaluates readiness signals, explains fuzzy-rule activations, and presents preparation material:

1. **Profile and onboarding** — collects academic, skill, experience, and placement-timeline inputs. Onboarding stores the normalized profile in browser storage so the dashboard and other pages use the same profile.
2. **Readiness analysis** — validates the profile and returns an estimated placement probability, an interpretable readiness score, risk/readiness bands, signals, and recommendations.
3. **Preparation support** — serves a time-phase roadmap, a 150-question DSA curriculum, curated learning links, and CGPA-filtered demo opportunity records.
4. **Model inspection** — reports saved evaluation metrics, fuzzy memberships/rules, an optional neural-network implementation, and a genetic-algorithm surrogate experiment.
5. **History and persistence** — stores prediction rows and saved profiles in SQLite. Profile and result views also use browser local storage. Curriculum/roadmap completion checkmarks are currently held in page memory and reset on reload.

## System flow

```text
React onboarding/profile
          |
          +--> browser profile storage
          |
          v
      FastAPI API
          |
          +--> profile/schema validation
          |
          +--> 15-feature classifier probability
          |       +-- trained model when local artifacts exist
          |       +-- explicitly labeled heuristic otherwise
          |
          +--> 9-dimension Mamdani fuzzy inference
          |       +-- memberships -> weighted rules -> aggregation
          |       +-- centroid readiness, risk, priority, gap
          |
          +--> readiness + explanations + recommendations
          |
          +--> SQLite prediction history
          |
          +--> roadmap / curriculum / resources / demo listings
```

## Soft-computing concepts and how they work here

### 1. Fuzzy sets and membership functions

Student attributes are gradual rather than simply “good” or “bad.” The fuzzy engine converts numeric inputs into degrees of membership from `0` to `1` using triangular (`trimf`) and trapezoidal (`trapmf`) functions. Shoulder sets include their endpoints, so extreme values such as CGPA `0` and `10` retain full membership in the corresponding end set.

The nine linguistic input dimensions are:

| Input | Linguistic terms | Scale |
|---|---|---:|
| CGPA | LOW, MEDIUM, HIGH | 0–10 |
| DSA | WEAK, AVERAGE, STRONG | 0–100 |
| Development/coding | BEGINNER, INTERMEDIATE, ADVANCED | 0–100 |
| Projects | WEAK, MODERATE, STRONG | 0–20 |
| Communication | POOR, AVERAGE, GOOD | 0–100 |
| Aptitude | WEAK, AVERAGE, STRONG | 0–100 |
| Internship experience | NONE, SOME, STRONG | 0–36 months |
| Time remaining | CRITICAL, SHORT, MODERATE, LONG | days |
| Academic trend | DECLINING, STABLE, IMPROVING | SGPA change |

Overlapping membership curves let a profile be, for example, partly `MEDIUM` and partly `HIGH`; the system does not force an abrupt category boundary.

### 2. Mamdani inference and explainability

The current fuzzy engine uses a hand-authored set of 15 domain rules. For each rule it:

1. Reads the memberships for the rule’s antecedents.
2. Uses the minimum antecedent membership as the rule’s AND/t-norm firing strength.
3. Multiplies that strength by the rule’s explicit weight.
4. Clips the rule’s readiness and risk output membership curves at that strength.
5. Aggregates output curves with a maximum operator.
6. Applies centroid defuzzification over 201 points between `0` and `100`.

The response includes memberships, activated rule IDs/names, firing strengths, readiness band, risk, recommended preparation priority, and the strongest detected gap. If no rule fires, the engine uses a bounded weighted heuristic for readiness and labels the resulting outputs through the same response contract.

### 3. Supervised learning and the optional ANN

The training pipeline uses 15 profile features and a binary `placed` target. It standardizes features, makes a reproducible stratified 80/20 split, and evaluates:

- Logistic Regression
- Random Forest
- Multi-layer perceptron (MLP/ANN)
- Fuzzy score baseline
- Neuro-fuzzy probability blend

The ANN uses hidden layers `(32, 16, 8)` and a sigmoid binary output. TensorFlow/Keras is optional: when it is unavailable, the project trains a scikit-learn `MLPClassifier` with the same hidden-layer sizes. The Keras and scikit-learn implementations are not identical (for example, dropout is only in the Keras path).

Training without a CSV generates the clearly labeled synthetic demo data in `backend/app/ml/dataset.py`. The synthetic target is derived from a noisy scoring equation; it does not represent real graduate placement outcomes. Use a valid, appropriately consented CSV with the required columns before interpreting any model as useful for a real population.

### 4. How the current hybrid score is assembled

The default `/api/predict` model is `neuro_fuzzy`.

- **When local trained artifacts exist:** its probability is `0.55 × Random Forest probability + 0.45 × legacy three-input fuzzy score` (CGPA, coding, and communication).
- **When artifacts are absent:** the probability is a clearly labeled heuristic fallback; the model is not silently described as trained.
- The separate comprehensive nine-input fuzzy engine supplies the explainable score, risk, priority, and gap.
- Final readiness is `0.55 × comprehensive fuzzy readiness + 0.45 × selected placement probability`.

The other supported `model` query values select `logistic_regression`, `random_forest`, or `neural_network` when trained artifacts exist. The response includes the model/fallback name and a disclaimer. These estimates are not causal explanations; the positive/risk signals are rule-based descriptions of input thresholds.

### 5. Genetic algorithm demonstration

`GeneticRuleOptimizer` demonstrates real-valued chromosomes, tournament selection, blend crossover, Gaussian mutation, elitism, and generation-by-generation fitness history. The current `/api/model/ga-optimization` endpoint evaluates a deterministic **surrogate objective** that emphasizes selected rule-weight positions. It does **not** train against the bundled student data, change the live fuzzy rule base, or improve prediction accuracy. The UI and this README treat its fitness as a demonstration value—not a placement metric.

## Features and implementation status

| Area | Current behavior |
|---|---|
| Onboarding | Six-step validated form; maps values into the shared profile shape; stores locally |
| Prediction | FastAPI validation, fuzzy explanation, classifier/heuristic probability, SQLite history |
| Dashboard | Shows the latest saved result or computes an initial result; readiness recalculation uses the backend |
| Academic result upload | Demo sample only. The client sends the selected filename, not file bytes; no OCR or document parsing is performed |
| Coding profiles | Uses sample defaults or supplied manual values; it does not call LeetCode/GitHub APIs |
| Roadmap | Phase-aware templates with a bounded sprint plan; tasks are curated, not generated by an LLM |
| DSA curriculum | 150 curated LeetCode-linked questions across 16 topics; weak topics are ranked/flagged |
| Resources | Static curated learning links, ranked by matching gap text |
| Opportunities | Six marked demo records, role-ranked and filtered by minimum CGPA; no live feed |
| Authentication | Register/login are demo responses with a fixed token; do not use for real accounts |
| Persistence | SQLite profiles and predictions; selected frontend profile/result data in browser storage |
| Model metrics | Checked-in synthetic evaluation snapshot; model artifacts are ignored/not included and must be trained locally |

## Evaluation snapshot

The following values are the checked-in snapshot in [`backend/models/metrics.json`](./backend/models/metrics.json), produced from 1,500 synthetic rows with an 80/20 split. They are reproducibility/demo evidence only and must not be interpreted as expected accuracy on real students.

| Model | Accuracy | Precision | Recall | F1 | ROC-AUC |
|---|---:|---:|---:|---:|---:|
| Logistic Regression | 0.8033 | 0.8430 | 0.8192 | 0.8309 | 0.8921 |
| Random Forest | 0.7867 | 0.8192 | 0.8192 | 0.8192 | 0.8662 |
| Neural Network (scikit-learn MLP in this snapshot) | 0.8067 | 0.8563 | 0.8079 | 0.8314 | 0.8851 |
| Mamdani fuzzy baseline | 0.6800 | 0.6976 | 0.8079 | 0.7487 | 0.7093 |
| Neuro-fuzzy blend | 0.7533 | 0.7784 | 0.8136 | 0.7956 | 0.8420 |

Model metric snapshots can be displayed without the matching trained model artifacts. The API reports whether usable artifacts are present separately; run training before expecting predictions to use these saved classifiers.

## Tech stack and repository layout

- **Frontend:** React 19, TypeScript, Vite 8, React Router, Recharts, Lucide.
- **Backend:** Python, FastAPI, Pydantic, SQLite, NumPy, pandas, scikit-learn, joblib; optional TensorFlow/Keras.
- **Optimization/fuzzy tools:** NumPy-based membership/inference implementation and a Python genetic-algorithm demonstration.

```text
backend/
  app/
    database/       SQLite schema and connection helper
    fuzzy/          membership functions, rules, Mamdani engine, GA demo
    ml/             synthetic data, training, model loading and inference
    schemas/        API request/response validation
    services/       prediction, roadmap, curriculum, resources, and demo data
  data/             bundled synthetic training CSV
  models/           checked-in evaluation metrics; trained artifacts are local
  tests/            Python unittest regression tests
frontend/
  src/
    components/     application layout, shared UI and fuzzy explanation
    pages/          onboarding, dashboard, prediction and supporting pages
    services/api.ts frontend API client and labeled offline prediction fallback
    types.ts        shared frontend profile and response types
```

## Run locally

### Prerequisites

- Python 3.10 or later
- Node.js `^20.19.0` or `>=22.12.0` (Vite 8 runtime requirement)
- npm

### 1. Install Python dependencies

From the repository root:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

On Windows PowerShell, activate with `.venv\Scripts\Activate.ps1`.

### 2. Start the backend

The backend uses paths relative to its working directory. Start it from `backend/`:

```bash
cd backend
../.venv/bin/python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

On Windows, use `..\.venv\Scripts\python.exe` instead. API documentation is available at [http://localhost:8000/docs](http://localhost:8000/docs), and health at [http://localhost:8000/api/health](http://localhost:8000/api/health). Startup initializes SQLite and uses the bundled dataset if the expected data file is absent.

### 3. Start the frontend

In another terminal:

```bash
cd frontend
npm ci
cp .env.example .env
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). `VITE_API_BASE_URL` defaults to `http://localhost:8000`; change it in `frontend/.env` when the API runs elsewhere.

### Build and lint the frontend

```bash
cd frontend
npm run lint
npm run build
```

The production bundle is emitted into `frontend/dist/`.

### Run backend regression tests

From the repository root:

```bash
python3 -m unittest discover -s backend/tests -v
```

### Train models locally

With the backend running:

```bash
curl -X POST http://localhost:8000/api/train
```

This trains models on the bundled synthetic data and writes artifacts under `backend/models/` (ignored by Git). To train from a CSV already accessible to the backend process:

```bash
curl -X POST "http://localhost:8000/api/train?csv_path=/absolute/path/to/placement.csv"
```

The CSV must contain all 15 feature columns listed in `backend/app/ml/dataset.py` plus the binary `placed` target. A missing explicitly supplied path returns an error rather than silently switching to synthetic data.

## API reference

All application routes are prefixed with `/api`.

| Method | Route | Purpose |
|---|---|---|
| GET | `/health` | Service status, model-artifact status, and soft-computing components |
| POST | `/auth/register`, `/auth/login` | Demo-only authentication responses |
| GET / PUT | `/student/profile` | Read the saved profile or persist the submitted profile in SQLite |
| POST | `/student/result?filename=...` | Return the sample result-review fixture; does not receive document bytes |
| POST | `/student/coding-profile` | Return sample/manual coding-profile metrics |
| POST | `/predict?model=...` | Predict placement probability, readiness, signals, rules, and recommendations |
| POST | `/fuzzy/analyze` | Run comprehensive fuzzy inference |
| POST | `/fuzzy-evaluate` | Legacy alias for `/fuzzy/analyze` |
| POST | `/readiness/recalculate` | Re-evaluate the profile after supplied progress deltas |
| GET | `/readiness/history` | Demo history fixture |
| GET | `/roadmap?days=...&role=...&gap=...` | Return a time-phase preparation plan |
| GET | `/dsa/curriculum?topic=...&weak_topics=...` | Return and prioritize curated DSA questions |
| GET | `/resources?gaps=...` | Return curated links, ordered by gap match |
| GET | `/opportunities?role=...&cgpa=...` | Return role-ranked, CGPA-eligible demo listings |
| GET | `/model/metrics` | Evaluation snapshot plus local artifact availability |
| GET | `/model/explanation` | ANN layout, fuzzy dimensions, and score-composition notes |
| GET | `/model/ga-optimization` | Run the GA surrogate demonstration |
| POST | `/train?csv_path=...` | Train models from a CSV path or the synthetic demo data |
| GET | `/analytics` | Aggregate statistics for the dataset available to the backend |
| GET | `/predictions?limit=...` | Read recent predictions stored in SQLite |

## Data, privacy, and limitations

- Do not submit confidential student records to this demo without appropriate authorization and consent.
- The result page sends only a filename; it does not upload or parse the document.
- Profile input is stored in this browser. Saving from the Profile page also writes the profile JSON to the local SQLite database. Predictions are stored in SQLite without authentication or per-user authorization.
- Login/register responses are placeholders, not secure identity management. Do not expose this backend publicly as an authenticated service.
- The dataset and opportunity/result/history fixtures are synthetic/demo content. Opportunity URLs point to company career pages; they do not prove that the sample role is open.
- Generated model artifacts, SQLite database files, virtual environments, and frontend build output are excluded by `.gitignore`.
- The displayed statistical estimate is not a promise of placement and should never be used to screen, rank, or deny students.

## License and contribution

No license is declared in this repository. Check with the project owner before redistributing it or its bundled assets.
