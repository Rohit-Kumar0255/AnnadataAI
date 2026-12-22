# AnnadataAI

AnnadataAI helps farmers scan crop leaves, review likely diseases, and find follow-up guidance. It includes a static web frontend, a Node.js/Express API, and a Python image-inference service.

## Multi-crop support

The training pipeline uses 38 disease classes across 14 crops: Apple, Blueberry, Cherry, Maize, Grape, Orange, Peach, Bell Pepper, Potato, Raspberry, Soybean, Squash, Strawberry, and Tomato. Dataset classes and numeric labels are defined in `scripts/config.py`; training manifests are generated from `dataset/cleaned/`.

To rebuild the data splits and train the classifier from the project directory:

```powershell
python scripts/split_dataset.py
python scripts/train_model.py
```

Training writes the model checkpoint and matching class metadata to `models/`. The inference service loads both artifacts at startup, so retrain before starting the service whenever the class mapping or training data changes. Model results are decision support and should not replace advice from a qualified agricultural expert.

## Run locally

Requirements: Node.js/npm, Python with the packages used by the training and inference scripts, and MongoDB.

1. Configure `backend/.env` with `MONGO_URI`, `JWT_SECRET`, `PORT` (defaults to `5000`), and `PYTHON_INFERENCE_URL` (defaults to `http://127.0.0.1:5001`).
2. Start the Python inference service from the project directory:

   ```powershell
   python -m uvicorn python_service.app:app --host 127.0.0.1 --port 5001
   ```

3. Start the backend:

   ```powershell
   cd backend
   npm install
   npm start
   ```

4. Open `http://localhost:5000`.

The backend and Python service must run on the same machine when using the local image-path handoff.

### Persistent image storage on Render

Uploaded leaf photos are stored on disk. To keep them available after a Render restart or redeploy, attach a persistent disk mounted at `/var/data` and set the service environment variable `UPLOAD_DIR=/var/data/uploads`. Existing photo records whose files were already lost from ephemeral storage need the farmer to upload the photo again.

## Tests

From `backend/`, run `npm test`. The frontend page and multi-crop selector checks can also be run with:

```powershell
node tests/verify_frontend.js
```

## Project layout

```text
backend/        Express API, MongoDB integration, and tests
frontend/       Farmer-facing web application
python_service/ FastAPI inference service
models/         Trained model and class metadata
scripts/        Dataset preparation, training, and evaluation
dataset/        Images, manifests, reports, and visualizations
docs/           Project reports
```
