# Chirag Sharma · Portfolio

[Visit the portfolio](https://chiragsharma15.github.io/MyPortfolio/) · [Projects](https://chiragsharma15.github.io/MyPortfolio/projects.html) · [Experience & education](https://chiragsharma15.github.io/MyPortfolio/experience.html) · [Download CV](https://chiragsharma15.github.io/MyPortfolio/chirag-sharma-cv.pdf)

I’m a final-year MCA student at ABES Engineering College in Ghaziabad. I work with Python, PostgreSQL and machine learning. This portfolio brings together my projects, the decisions behind them and what I learned during my backend internship.

[![The portfolio homepage showing the interactive CHIRAG keyboard](docs/portfolio.png)](https://chiragsharma15.github.io/MyPortfolio/)

## Featured work

| Project | What I worked on | Code |
| --- | --- | --- |
| [Student Performance Predictor](https://chiragsharma15.github.io/MyPortfolio/projects-student-performance-predictor.html) | Compared three classifiers using cross-validation, accuracy and ROC AUC. | [Python · Scikit-learn](https://github.com/chiragsharma15/Student-Performance-Predictor) |
| [Chicago Taxi Fare Prediction](https://chiragsharma15.github.io/MyPortfolio/projects-chicago-taxi-fare-prediction.html) | Compared distance-only and time-aware fare estimates on 31,694 Chicago taxi trips. | [Python · PyTorch](https://github.com/chiragsharma15/Taxi-linear-regression) |
| [InventoMate](https://chiragsharma15.github.io/MyPortfolio/projects-inventomate.html) | Led a team of five and designed the database and API for stock, purchases and sales. | [Flask · PostgreSQL · React](https://github.com/chiragsharma15/InventoMate) |

## How the site works

The site uses **Vite, JavaScript, CSS and SVG**. The keyboard projects each keycap onto an SVG surface and reacts to pointer movement, taps and the letters in my name. It respects reduced motion and stays hidden on narrow screens.

The homepage and archive pages share [one content file](portfolio.json). The contact form opens a draft in the visitor’s email app. Visitors can also copy the address directly.

## Run locally

Use Node.js 24 and npm.

```sh
git clone https://github.com/chiragsharma15/MyPortfolio.git
cd MyPortfolio
npm ci
npm run dev
```

Open the local URL printed by Vite. For a production preview, run `npm run build` followed by `npm run preview`.

## Update content

For quick text changes, edit [portfolio.json](portfolio.json) on GitHub. For visual editing, open `/editor.html` on the local development server in Chrome or Edge, select the project’s `portfolio.json`, and save. The editor is excluded from the published site.

| Change | Where to edit |
| --- | --- |
| Profile, skills and contact details | Update the profile fields in the editor. |
| Featured projects | Set rank **1** for the first project. Use distinct titles for case study links. |
| Work and education | Set the start date as YYYY or YYYY-MM. The combined timeline sorts newest first. Only work entries have detail pages. |
| Logos and project images | Choose a file up to 1 MB in the editor, or put it in `public/images/` and enter `images/filename.webp`. Project covers look best at 940 × 400. |
| CV | Replace [public/chirag-sharma-cv.pdf](public/chirag-sharma-cv.pdf) with a reviewed PDF using the same filename. |

Each timeline shows five entries at most. When a sixth entry is added, a **View all** link appears automatically. The archive always lists every entry.

## Publish

Commit and push changes to `main`. [GitHub Actions](https://github.com/chiragsharma15/MyPortfolio/actions) builds the site and publishes the contents of `dist/` through the `gh-pages` branch. Saving locally alone does not publish a change.

The build generates a [sitemap](https://chiragsharma15.github.io/MyPortfolio/sitemap.xml) and a separate HTML file for each case study and work entry. Direct links work on static hosts. If the public URL changes, update the base address in [scripts/pages.js](scripts/pages.js) and the links above.

<details>
<summary>Credits and data sources</summary>

- Project charts use [classifier results](https://github.com/chiragsharma15/Student-Performance-Predictor#-results), [taxi model training errors](https://github.com/chiragsharma15/Taxi-linear-regression/blob/main/linear_regression_taxi.py) and [sample sales data](https://github.com/chiragsharma15/InventoMate/blob/main/src/pages/Dashboard.js).
- Organization marks come from [ABES Engineering College](https://www.abes.ac.in/), [Uttam Institute](https://uttaminstitute.ac.in/) and [Glastic Global](https://glasticglobal.com/).
- Typography uses Montserrat and Poppins via Fontsource. Icons come from Lucide, Simple Icons and Font Awesome.
- Layout inspiration from [Alexandre Fernandes](https://alexandrefernandes.dev/de).

</details>

[LinkedIn](https://www.linkedin.com/in/chiragsharmaaiml/) · [GitHub](https://github.com/chiragsharma15) · [Email](mailto:chiragshrmaa15@gmail.com)
