"""Run from your project root: python app.py"""
from pathlib import Path
import math

import joblib
import pandas as pd
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)
MODEL_PATH = Path(__file__).resolve().parent / "models" / "house_price_model.pkl"

# Only load a model you trained and trust.
if not MODEL_PATH.is_file():
    raise FileNotFoundError(
        f"Model not found at {MODEL_PATH}. Run the notebook's model-saving cell."
    )
model = joblib.load(MODEL_PATH)

NUMERIC = {
    "area": (1650, 16200), "bedrooms": (1, 6),
    "bathrooms": (1, 4), "stories": (1, 4), "parking": (0, 3),
}
BINARY = ["mainroad", "guestroom", "basement", "hotwaterheating",
          "airconditioning", "prefarea"]
FEATURES = ["area", "bedrooms", "bathrooms", "stories", "mainroad",
            "guestroom", "basement", "hotwaterheating", "airconditioning",
            "parking", "prefarea", "furnishingstatus"]


@app.get("/")
def home():
    return render_template("index.html")


@app.post("/predict")
def predict():
    values = request.get_json(silent=True)
    if not isinstance(values, dict):
        return jsonify(error="Send house details as JSON."), 400
    try:
        row = {}
        for column, (low, high) in NUMERIC.items():
            number = values[column]
            if isinstance(number, bool) or not isinstance(number, (int, float)):
                raise ValueError(f"{column} must be a number.")
            if not math.isfinite(number) or not low <= number <= high:
                raise ValueError(f"{column} must be between {low} and {high}.")
            if column != "area" and number != int(number):
                raise ValueError(f"{column} must be an integer.")
            row[column] = number if column == "area" else int(number)
        for column in BINARY:
            if values[column] not in ("yes", "no"):
                raise ValueError(f"{column} must be yes or no.")
            row[column] = values[column]
        if values["furnishingstatus"] not in ("furnished", "semi-furnished", "unfurnished"):
            raise ValueError("Invalid furnishing status.")
        row["furnishingstatus"] = values["furnishingstatus"]
    except (KeyError, ValueError, TypeError) as error:
        return jsonify(error=str(error)), 400

    try:
        data = pd.DataFrame([row], columns=FEATURES)
        price = float(model.predict(data)[0])
        if not math.isfinite(price):
            raise ValueError("Model returned a non-finite prediction.")
        return jsonify(price=price)
    except Exception:
        app.logger.exception("Prediction failed")
        return jsonify(error="Model prediction failed. Check the Flask terminal."), 500


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
