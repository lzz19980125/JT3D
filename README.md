# JT3D

**Joint temporal segmentation for common pattern discovery in 3D tensor time series via segmented Gaussian modeling and information-gain**

Zezhong Li and Ling Wang · *Neurocomputing*, 682 (2026), 133453. [Read the paper](https://doi.org/10.1016/j.neucom.2026.133453) · [BibTeX](jt3d.bib)


[English project page](https://lzz19980125.github.io/JT3D/) · [中文项目页](https://lzz19980125.github.io/JT3D/zh.html)

JT3D estimates shared change points in third-order tensor time series using a segmented Gaussian model and an information gain criterion. This repository hosts the bilingual project website, including the methodology, 22 original figures, interactive experiments, benchmark tables and case studies. The figures and interactive examples run locally, with no build step or external JavaScript dependencies.

## Website files

| File | Purpose |
| --- | --- |
| `index.html`, `zh.html` | English and Chinese articles, academic metadata and citation |
| `assets/site.css`, `assets/site.js` | Layout, controls, tables, charts, keyboard navigation and figure viewer |
| `assets/tensor.js`, `assets/example.js` | SVG renderer, synthetic signals and precomputed joint and independent fits |
| `assets/evidence.js` | Paper results, one MoCap run, search-interest statistics and robustness summaries |
| `assets/tables-3-5.csv` | Values from Tables 3–5, including unavailable and excluded comparisons |
| `assets/figures/` | Web previews rendered from the visible PDF crop boxes of all 22 figures |
| `assets/originals/` | Individual author-supplied figure PDFs linked in both articles |
| `assets/series.js` | Windowed motion capture traces and Project Tycho series |
| `assets/tensor.svg`, `assets/mark.svg` | Static teaser and icon |
| [Cover PNG](assets/preview.png) · [Cover SVG](assets/preview.svg) | Sharing graphic with the title and authors, in raster and vector formats |

## Reading the interactive results

Each layer represents one instance (A, B or C). Time runs horizontally across all three. Four proportional state bars span 73, 83, 85 and 79 time steps. Choosing a state highlights the same interval on all layers.

- The teaser compares three independent three-cut fits with a joint fit on a synthetic tensor of shape M × T × N = 3 × 320 × 3. The joint candidates were computed over six rounds with λ = 1. The largest gain ratio occurs at K = 3. The renderer replays the stored results. Select S1–S4 for the Pearson correlations of the first two channels in the indicated half-open interval.
- The MoCap example uses one sequence (86_01), 62 variables, 4,579 frames, λ = 0.01 and 15 search rounds. The selection rule in Eq. (14) was applied offline to the 14 evaluable ratios. Reference bands extend 2.5% of the sequence length in each direction. The traces are means of standardized channels 9, 31 and 52 in six-frame windows. Signed errors use the nearest reference cut. These demo parameters differ from the main benchmark setting of λ = 10.
- The benchmark table uses published results. The MoCap summary averages the 14 values shown for each metric. For the five tensor benchmarks, the paper uses DMM-derived reference points and omits DMM from the accuracy comparison. Tycho is a separate exploratory case.
- In the Covid example the columns follow the named Google Trends CSV files. The common cuts at 2571, 2778 and 3323 define four periods. Each bar scales the corresponding term’s four segment means to the unit interval within one country. The matrices report within-segment correlations. The last four labels in the historical Figure 18 plotting script differ in order from the input columns. The original illustration is included as supplied. Use the recomputed interactive view for comparisons by term.
- Project Tycho uses six archived JT3D boundaries (101, 783, 1148, 1304, 1776, 2922) and three DMM boundaries (2800, 2912, 3136). Curves summarize weekly reports for five regions in windows of up to 13 weeks that stop at each JT3D boundary. The selected segment mean is a duration-weighted estimate from these rounded windows. The seven names describe the authors’ retrospective interpretation.
- The robustness plots use archived means from 20 trials per setting. The original figures include uncertainty intervals.

The website replays selected results. The full research datasets, Python implementation, submission files and publisher article PDF are outside this repository. Data are available [on request](mailto:lizz1998@tju.edu.cn).

## GitHub Pages

Publish the contents of this repository from the root of `main` in `lzz19980125/JT3D`. Both `index.html` and `zh.html` sit at the repository root. The empty `.nojekyll` file enables direct static hosting. Under **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, **main** and **/(root)**, then save. See the [GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

The public path is `/JT3D/`. All scripts, styles, figures, data and downloads use relative paths within this repository. The [Projects listing](https://lzz19980125.github.io/projects/#jt3d-project) and its overview image are maintained separately in the personal website repository.

For a local preview, open [index.html](index.html) or [zh.html](zh.html) in a browser, or run `python -m http.server 8000 --bind 127.0.0.1` from the repository root and open [the local site](http://127.0.0.1:8000/).

The long-form structure was informed by [MadDE-NDA](https://rapid-route.github.io/index_cn.html), [Nerfies](https://nerfies.github.io/) and the [Academic Project Page Template](https://eliahuhorwitz.github.io/Academic-project-page-template/). The site uses its own HTML, CSS and JavaScript.

## Original figure cross-reference

The unmarked revised source uses filenames that differ from the printed figure numbers. The web filenames use the printed numbers. Click a figure to enlarge it, use the left and right arrow keys to navigate, and press Escape to return. The PDF link for each figure opens the unchanged source artwork. In particular, Figures 15 and 16 rely on the PDFs’ crop boxes to select the intended plots.

| Published figure | LaTeX source file | Website asset |
| --- | --- | --- |
| 1 | figure1.pdf | [PDF](assets/originals/fig-1.pdf) · [PNG](assets/figures/fig-1.png) |
| 2 | figure2.pdf | [PDF](assets/originals/fig-2.pdf) · [PNG](assets/figures/fig-2.png) |
| 3 | figure3.pdf | [PDF](assets/originals/fig-3.pdf) · [PNG](assets/figures/fig-3.png) |
| 4 | figure4.pdf | [PDF](assets/originals/fig-4.pdf) · [PNG](assets/figures/fig-4.png) |
| 5 | figure23.pdf | [PDF](assets/originals/fig-5.pdf) · [PNG](assets/figures/fig-5.png) |
| 6 | figure34.pdf | [PDF](assets/originals/fig-6.pdf) · [PNG](assets/figures/fig-6.png) |
| 7 | figure35.pdf | [PDF](assets/originals/fig-7.pdf) · [PNG](assets/figures/fig-7.png) |
| 8 | figure36.pdf | [PDF](assets/originals/fig-8.pdf) · [PNG](assets/figures/fig-8.png) |
| 9 | figure15.pdf | [PDF](assets/originals/fig-9.pdf) · [PNG](assets/figures/fig-9.png) |
| 10 | figure28.pdf | [PDF](assets/originals/fig-10.pdf) · [PNG](assets/figures/fig-10.png) |
| 11 | figure25.pdf | [PDF](assets/originals/fig-11.pdf) · [PNG](assets/figures/fig-11.png) |
| 12 | figure26.pdf | [PDF](assets/originals/fig-12.pdf) · [PNG](assets/figures/fig-12.png) |
| 13 | figure32.pdf | [PDF](assets/originals/fig-13.pdf) · [PNG](assets/figures/fig-13.png) |
| 14 | figure27.pdf | [PDF](assets/originals/fig-14.pdf) · [PNG](assets/figures/fig-14.png) |
| 15 | figure22.pdf | [PDF](assets/originals/fig-15.pdf) · [PNG](assets/figures/fig-15.png) |
| 16 | figure24.pdf | [PDF](assets/originals/fig-16.pdf) · [PNG](assets/figures/fig-16.png) |
| 17 | figure16.pdf | [PDF](assets/originals/fig-17.pdf) · [PNG](assets/figures/fig-17.png) |
| 18 | figure33.pdf | [PDF](assets/originals/fig-18.pdf) · [PNG](assets/figures/fig-18.png) |
| 19 | figure37.pdf | [PDF](assets/originals/fig-19.pdf) · [PNG](assets/figures/fig-19.png) |
| 20 | figure38.pdf | [PDF](assets/originals/fig-20.pdf) · [PNG](assets/figures/fig-20.png) |
| 21 | figure39.pdf | [PDF](assets/originals/fig-21.pdf) · [PNG](assets/figures/fig-21.png) |
| 22 | figure40.pdf | [PDF](assets/originals/fig-22.pdf) · [PNG](assets/figures/fig-22.png) |
