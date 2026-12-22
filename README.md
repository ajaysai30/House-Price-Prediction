# HABITAT — House Price Prediction

🌏🌐[Live Website](https://housepriceprediction-beta.vercel.app/)

HABITAT is my first end-to-end machine learning project. I started it with a simple question: can we estimate the price of a house from its size, number of rooms, furnishing and other features?

I wanted to do more than train a regression model in a Jupyter notebook. So I built an interactive property studio where you can customize a virtual house and explore how its predicted price changes as you adjust its features.

## Try it yourself

Visit the [HABITAT design studio](https://housepriceprediction-beta.vercel.app/).

- Change the house area, bedrooms, bathrooms, floors and parking spaces.
- Customize furnishing and amenities such as air conditioning, basement and guest room.
- Rotate and zoom the virtual house, and switch between day and night views.
- Explore starter home, family home and luxury villa presets.
- Save different configurations and compare their predicted prices.

The virtual house is a conceptual visualization, not an actual architectural floor plan.

## The machine learning side

I worked with the [Housing Prices Dataset on Kaggle](https://www.kaggle.com/datasets/yasserh/housing-prices-dataset), which contains 545 house records and 13 columns. There are 12 input features and one target variable: `price`.

My workflow was:

1. **Data understanding and cleaning:** examined the data types, descriptive statistics, missing values, duplicate records and possible outliers.
2. **Exploratory data analysis:** used histograms, scatterplots, boxplots and correlation analysis to understand relationships between house features and prices.
3. **Preprocessing:** separated the features and target, split the dataset into training and testing sets, and used one-hot encoding and standardization for categorical and numerical features.
4. **Model development:** explored regression approaches including Linear Regression, Ridge, Lasso, KNN, Decision Tree, Random Forest, Gradient Boosting and SVR. The modeling workflow includes cross-validation, model comparison and hyperparameter tuning.
5. **Evaluation:** used MAE, MSE, RMSE and R² to assess regression performance.
6. **Integration:** saved the preprocessing and trained regression model as a Joblib pipeline and connected it to a Flask backend.

The model takes the original house features and applies the same preprocessing used during training, so the user doesn't need to encode or scale anything manually.

## How it works

```mermaid
flowchart LR
    A[Customize the virtual house] --> B[JavaScript sends house features]
    B --> C[Flask prediction API]
    C --> D[Saved ML pipeline]
    D --> E[Predicted house price]
    E --> F[Display in the browser]
```

## Tech stack

| Part | Technologies |
| --- | --- |
| Data analysis | Python, NumPy, Pandas |
| Visualization | Matplotlib, Seaborn |
| Machine learning | Scikit-learn, Joblib |
| Frontend | HTML, CSS, JavaScript, Canvas |
| Backend | Flask |
| Development | VS Code, Jupyter Notebook |
| Deployment | GitHub, Vercel |

## Run locally

Clone the repository using GitHub's **Code** button, then open a terminal in the project folder. Use Python 3.12 and the dependency versions in the repository's requirements file so that the saved model remains compatible.

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python app.py
```

On Windows, activate the virtual environment using `.venv\Scripts\activate` instead.

Open [http://127.0.0.1:5000](http://127.0.0.1:5000). Make sure the saved pipeline is present at `models/house_price_model.pkl`. If it is missing, run the model-training and saving cells in the notebook first.

## What I learned

One of the biggest lessons from this project was that preprocessing is about preserving useful information, not just removing anything unusual. While experimenting with outlier removal, I accidentally reduced the dataset from 545 houses to 365. I restored the original records after realizing that larger or more expensive houses are not necessarily invalid observations.

I also learned how to work with mixed data types, interpret graphs, prevent data leakage when fitting preprocessing steps, and connect a trained Python model to a real web application. Building the interface helped me understand the difference between training a model and making it usable.

## What I'd improve next

- Train and evaluate the model using a larger, geographically identified housing dataset.
- Include location, property age and market trends as additional features.
- Show prediction uncertainty and explain the factors behind each estimate.
- Improve the virtual house visualization and add more comparison options.

The current estimates are based on the original dataset's price units, not verified live market prices. HABITAT is an educational project, not a professional property appraisal tool.

## Author

**Ajay Sai**

B.Tech — Artificial Intelligence & Data Science

[GitHub](https://github.com/ajaysai30)
