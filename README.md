# DepthWizard: one satellite image to heights you can fly through and check

**SIH26175 · Single-View Height Estimation and 3D Flythrough** (ISRO, Disaster Management) · team TerraVista_iitrpr

**Live demo:** <https://terravista-depthwizard.onrender.com> · **Video:** [docs/video/depthwizard_walkthrough.mp4](docs/video/depthwizard_walkthrough.mp4)
· **Code:** <https://github.com/hima1323/terravista-depthwizard> · **Docs:** [user guide](docs/USER_GUIDE.md),
[technical](docs/TECHNICAL.md), [training](docs/GPU_TRAINING.md), [claims register](docs/CLAIMS.md)

DepthWizard takes a single optical satellite image and:
1. estimates the **height of every pixel** with RS3DAda, a published remote-sensing height model (released weights,
   not fine-tuned by us);
2. turns those heights into a **DSM**:
   - **relative** for PNG / JPG;
   - **absolute, in metres above sea level** for GeoTIFF, on a 30 m DEM with buildings and trees removed, levelled to
     NASA ICESat-2 laser ground points where 2 or more laser passes cross the scene and, if you have them, ground
     control points;
3. shows the result as a **3D terrain you can fly through**, where you can **check the heights against reference
   data** (LiDAR, a DSM, surveyed points, ICESat-2).

Everything runs locally in one app. For Disaster Management it adds flood scenarios (level fill and 2D flowing
water), a rain and river-rise timeline, routing, helipad / relief-camp siting, evacuation plans, people at risk,
before/after damage, landslide risk and checks against real satellite flood maps. Every tool sits in a toolbar per
mode, and **Ctrl K** searches them all (see [docs/USER_GUIDE.md](docs/USER_GUIDE.md#finding-the-tools)).

## Contents

1. [Video walkthrough](#video-walkthrough)
2. [Try it in 1 minute](#try-it-in-1-minute)
3. [Step-by-step: from the dataset to the running app](#step-by-step-from-the-dataset-to-the-running-app)
4. [What SIH26175 asks for, and where it is](#what-sih26175-asks-for-and-where-it-is)
5. [Accuracy](#accuracy)
6. [Documentation](#documentation)
7. [Host your own copy](#host-your-own-copy)
8. [Repository layout](#repository-layout)
9. [Credits and licences](#credits-and-licences)

## Video walkthrough

[![DepthWizard walkthrough: Mumbai high-rises in 3D, landslide-prone slopes in Shimla, a flood in Canoas. Click to play the full video](docs/video/depthwizard_walkthrough.gif)](docs/video/depthwizard_walkthrough.mp4)

*Click the preview to open the full video.*

**Full tour of the app with captions (1 min 24 s): [docs/video/depthwizard_walkthrough.mp4](docs/video/depthwizard_walkthrough.mp4).**
It is a real recording of every page, on the scenes of the hosted demo:

| Time | Page | Scene | What you see |
|---|---|---|---|
| 0:00 | Home | | What DepthWizard does |
| 0:13 | Scenes | all 10 | The scene library |
| 0:20 | Explore | Mumbai high-rise | 3D city from one image, height colours, a click-to-measure readout, downloads |
| 0:35 | Tool finder | | **Ctrl K** finds any tool |
| 0:39 | Validate | Delhi central | Checks against LiDAR / ICESat-2 / GEDI, ground control points |
| 0:47 | Prepare | Shimla hill town | Landslide-prone slopes (BIS IS 14496 classes) |
| 0:54 | Respond | Canoas, Brazil | A 3 m flood: water, flooded buildings, people affected, rain timeline |
| 1:05 | Relief | Guwahati riverside | Helicopter landing and relief-camp sites |
| 1:11 | Assess | Canoas, Brazil | The impact report and exports |

**Case study video (2 minutes): [docs/video/depthwizard_demo.mp4](docs/video/depthwizard_demo.mp4).** The Teesta
glacial-lake flood, Sikkim, October 2023: the valley in 3D from a pre-flood image, the observed flood map loaded with
**Observed flood** (`SynRS3D/demo/reference/teesta_observed_2023.tif`), **Fit the water level** (CSI 0.49), landslide
risk, validation and the impact report.

To re-record the tour after a change, see [step 11](#11-record-the-walkthrough-video).

## Try it in 1 minute

| You have | Do this |
|---|---|
| A browser | Open **<https://terravista-depthwizard.onrender.com>**. It shows the 10 processed scenes. The free host sleeps when idle, so the first visit after a pause can take about a minute. It cannot process new uploads (no model on the server). |
| Windows | Install [Python 3.10+](https://www.python.org/downloads/) (tick *Add python.exe to PATH*), double-click **`Install.bat`** once (PyTorch, packages, the 1.4 GB model and a sample scene; needs internet once), then **`DepthWizard.bat`** every time. |
| Linux / macOS | Steps 1, 2, 5, 7 and 9 below (about 10 minutes plus the 1.4 GB download). |

How to use the app: [docs/USER_GUIDE.md](docs/USER_GUIDE.md).

## Step-by-step: from the dataset to the running app

The whole project in the order you would do it from scratch. **You can skip training:** the app ships with the
released RS3DAda weights (step 5), which is what every result in this README uses. Steps 3–4 are for reproducing
or improving the model.

| Step | What | Needs | Time |
|---|---|---|---|
| [1](#1-get-the-code) | Get the code | git | 1 min |
| [2](#2-install-python-packages) | Install Python packages | Python 3.10+ | 5 min |
| [3](#3-download-the-training-data-optional) | Download the training data (optional) | ~95 GB zipped SynRS3D + real target sets | hours |
| [4](#4-train-optional) | Train (optional) | NVIDIA GPU | tens of GPU-hours (full recipe) / one Kaggle session (small student) |
| [5](#5-download-the-released-weights) | Download the released weights | | 1.4 GB |
| [6](#6-evaluate-the-model) | Evaluate the model | internet for the benchmark data | 10 min – a few hours |
| [7](#7-get-scenes) | Get scenes | internet | 1 min per scene |
| [8](#8-build-the-web-interface-only-if-you-change-it) | Build the web interface (only if you change it) | Node.js 18+ | 1 min |
| [9](#9-run-the-app) | Run the app | | seconds per scene on a GPU, minutes on a CPU |
| [10](#10-publish-the-demo-online) | Publish the demo online | GitHub + Render accounts | 5 min |
| [11](#11-record-the-walkthrough-video) | Record the walkthrough video | Node.js, ffmpeg | 2 min |

All commands run in a terminal from the repository root unless they start with `cd`.

### 1. Get the code

```bash
git clone https://github.com/hima1323/terravista-depthwizard.git
cd terravista-depthwizard
```

### 2. Install Python packages

```bash
cd SynRS3D
python3 -m venv .venv
source .venv/bin/activate            # Windows: .venv\Scripts\activate
# PyTorch: pick ONE line
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu128   # NVIDIA GPU
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu     # CPU only (also Apple Silicon: uses MPS)
pip install -r requirements.txt
```

Keep the venv activated for every later step (`source SynRS3D/.venv/bin/activate` in a new terminal). On Windows,
`Install.bat` does steps 2, 5 and 7 for you.

### 3. Download the training data (optional)

Only needed to train (step 4). Everything goes in `SynRS3D/data/`, one folder per dataset.

**a. SynRS3D**: the synthetic training set, 17 subsets, about 95 GB zipped
([Hugging Face](https://huggingface.co/datasets/JTRNEO/SynRS3D), [Zenodo](https://zenodo.org/records/13905264)).
This downloads, unzips and deletes each zip in turn, so the disk peak stays near the unzipped size plus one zip:

```bash
cd SynRS3D
python - <<'EOF'
import os, zipfile
from huggingface_hub import hf_hub_download
SUBSETS = ['grid_g05_mid_v2', 'grid_g005_mid_v2', 'terrain_g05_low_v1', 'terrain_g005_low_v1', 'grid_g05_mid_v1',
           'grid_g005_mid_v1', 'terrain_g05_mid_v1', 'terrain_g005_mid_v1', 'grid_g05_low_v1', 'grid_g005_low_v1',
           'grid_g05_high_v1', 'grid_g005_high_v1', 'terrain_g05_high_v1', 'terrain_g005_high_v1', 'terrain_g1_low_v1',
           'terrain_g1_mid_v1', 'terrain_g1_high_v1']          # the 17 subsets RS3DAda.sh trains on
for s in SUBSETS:
    if os.path.isdir(f'data/{s}'):
        continue
    z = hf_hub_download('JTRNEO/SynRS3D', f'SynRS3D/{s}.zip', repo_type='dataset', local_dir='data/_zips')
    zipfile.ZipFile(z).extractall('data')
    os.remove(z)
    print(s, 'ok')
EOF
ls data/grid_g05_mid_v1          # expect: opt/ pre_opt/ gt_nDSM/ gt_ss_mask/ gt_cd_mask/ train.txt
```

For a quick experiment, download only a few subsets (the [training guide](docs/GPU_TRAINING.md#3-cells) uses a
15 GB subset of 7).

**b. Real-world target and test sets**: DFC18, DFC19 (Jacksonville, Omaha), GeoNRW (rural, urban) and Overhead
Geopose (Atlanta, Buenos Aires), preprocessed by the SynRS3D authors. Download them from the links in
[SynRS3D/README.md → Redistributable Datasets Download Links](SynRS3D/README.md#redistributable-datasets-download-links),
unzip into `SynRS3D/data/`, and create the `ln -s` links that section lists (DFC19 and GeoNRW share one image folder
between two splits). Each dataset folder must look like
[SynRS3D/README.md → Data Structure](SynRS3D/README.md#data-structure) (`opt/`, `gt_nDSM/`, `gt_ss_mask/`,
`train.txt`, `test.txt`).

**Never train on benchmark test images:** the GAMUS test tiles, the Overhead Geopose ATL / ARG test tiles and the
Indian scenes are the held-out test sets of step 6.

### 4. Train (optional)

Three ways, from the paper's full recipe to a small fast model. All need an NVIDIA GPU. The launchers read the data
from `SynRS3D/data/` (set `DATA_DIR` to use another folder) and pass any extra flags through.

**a. Source-only baseline**: trains on SynRS3D alone, no domain adaptation (the paper's lower bound):

```bash
cd SynRS3D
bash sourceonly.sh                       # checkpoints -> SynRS3D/snapshot_src_only/  (SNAPSHOT_DIR to change)
```

**b. RS3DAda, the full recipe**: SynRS3D plus unlabelled real target images, with Fourier / histogram / pixel
domain adaptation, pseudo-labels and the DINOv2 feature loss; 40,000 steps, batch 1, learning rate 1e-6:

```bash
cd SynRS3D
bash RS3DAda.sh                          # checkpoints -> SynRS3D/snapshot_rs3dada/  (best one kept)
```

This is what produced the released weights of step 5. It needs all of step 3 and tens of GPU-hours, so a university
or paid GPU with about 200 GB of disk is the realistic home for it.

**c. Distil a small student**: copies the RS3DAda teacher into DINOv2 ViT-S (about 12× smaller, about 40× faster on a
CPU, exports to ONNX) on unlabelled images. It fits a free Kaggle or Colab GPU with a 15 GB SynRS3D subset:

```bash
cd SynRS3D
python train_distill.py --images data --student vits --steps 20000 --batch 8 --out pretrain/student_vits.pth
python export_onnx.py pretrain/student_vits.pth            # optional: ONNX for CPU, with a parity check
```

Step-by-step notebook cells, the MambaVision student and how to decide whether a student is good enough to ship:
[docs/GPU_TRAINING.md](docs/GPU_TRAINING.md). A student copies the teacher's faults (tall objects about 15–18 m too
low): distillation buys speed, not accuracy.

### 5. Download the released weights

```bash
cd SynRS3D
python -c "from huggingface_hub import hf_hub_download; hf_hub_download('JTRNEO/RS3DAda', 'RS3DAda_vitl_DPT_height.pth', local_dir='pretrain')"
```

That is `SynRS3D/pretrain/RS3DAda_vitl_DPT_height.pth` (1.4 GB, DINOv2 ViT-L + DPT, height and 8 land-cover
classes). **To use your own model from step 4 instead**, copy its `.pth` into `SynRS3D/pretrain/` and set
`DW_WEIGHTS=pretrain/<file>.pth` before any later command. Benchmark results for other weights go to
`demo/benchmark/by_weights/<name>/`, so they never overwrite RS3DAda's.

### 6. Evaluate the model

**a. The paper's own test sets** (needs the real-world sets of step 3b):

```bash
cd SynRS3D
bash evaluation.sh                       # MODEL=snapshot_rs3dada/<best>.pth to test your own; results -> eval_results/
```

**b. DepthWizard's benchmarks.** Each downloads its own data the first time, caches every prediction, and writes a
report under `SynRS3D/demo/benchmark/` (v2 reports in `demo/benchmark/v2/`). The numbers in [Accuracy](#accuracy)
come from these, in this order:

```bash
cd SynRS3D
# GAMUS aerial LiDAR, Washington DC / New York / Philadelphia (zero-shot)
python demo/gamus_benchmark.py 50                 # 150 test tiles: download + predict
python demo/gamus_v2.py                           # report with 95% CIs -> v2/gamus_v2.md
# the building error bars the app shows (90% conformal intervals)
python demo/uncertainty_calibration.py --predict  # land cover for the same tiles (~10 min)
python demo/uncertainty_calibration.py            # -> calibration/conformal.json, used by the app
# Overhead Geopose satellite tiles, Atlanta / Buenos Aires (reproduces the published numbers)
python demo/geopose_benchmark.py fetch
python demo/geopose_benchmark.py predict
python demo/geopose_benchmark.py report           # -> v2/geopose_v2.md
# 8 Indian landscapes vs NASA ICESat-2 and GEDI lasers
python demo/india_eval_v2.py prepare
python demo/india_eval_v2.py predict
python demo/india_eval_v2.py terrain
python demo/india_eval_v2.py evaluate             # -> v2/india_v2.md
python demo/dtm_compare.py build && python demo/dtm_compare.py evaluate && python demo/dtm_compare.py report   # terrain bases
# DFC2019 (needs data/DFC19 from step 3b) and the learned height correction (shipped only if it passes every split)
python demo/benchmark.py
python demo/height_correction.py
```

Every script has a `--selftest` (offline asserts) and a usage note at the top of the file. What each number means
and how it is measured: [docs/TECHNICAL.md → Accuracy](docs/TECHNICAL.md#7-accuracy-how-it-is-measured-protocol-v2).
Record any new number in [docs/CLAIMS.md](docs/CLAIMS.md) before quoting it.

### 7. Get scenes

The app processes any image in `SynRS3D/demo/samples/` (PNG, JPG, TIFF, GeoTIFF). To fetch a georeferenced 0.5 m
image of any place (Esri World Imagery, 1024 × 1024):

```bash
cd SynRS3D
python demo/fetch_scene.py iit_ropar 30.9694 76.4717          # name, latitude, longitude -> demo/samples/iit_ropar.tif
python demo/event_teesta_2023.py                              # the Teesta flood case study: pre-flood Maxar scene
                                                              # + the observed Sentinel-2 flood map (public AWS data)
```

Or drag an image onto the app's upload box in step 9.

### 8. Build the web interface (only if you change it)

The built interface is committed in `SynRS3D/web/app/`, so this is only for changes to `SynRS3D/frontend/src/`:

```bash
cd SynRS3D/frontend
npm install
npm run build          # -> SynRS3D/web/app/
npm run dev            # or: live-reloading dev server while app.py runs on port 8000
```

### 9. Run the app

```bash
cd SynRS3D
python app.py                          # open http://127.0.0.1:8000
python app.py --lan                    # also the phone field page (/field) on the same Wi-Fi
```

On start the app processes every new image in `demo/samples/` in the background: heights, land cover, buildings,
terrain (Copernicus GLO-30, downloaded once per area) and ICESat-2 levelling. Results are cached in `demo/results/`,
so each scene is processed once. A scene shows **Ready** in **Scenes** when done; Explore, Validate and the disaster
pages then work on it. Command-line inference without the app:

```bash
python infer_height.py --data_dir demo/samples/iit_ropar.tif --output_path out/iit_ropar_height.tif --use_tta --fp16 \
    --dsm_path out/iit_ropar_dsm.tif --uncertainty_path out/iit_ropar_unc.tif
```

After the app has processed the Porto Alegre `*_before` scenes, `python demo/flood_test.py` runs the May 2024 flood test.

### 10. Publish the demo online

The hosted demo serves scenes that were already processed, so the server needs no GPU, PyTorch or weights
(`requirements-demo.txt`: five small packages). Details in [Host your own copy](#host-your-own-copy).

1. **Add the scenes to git.** `demo/samples/` and `demo/results/` are git-ignored, so add each scene with `-f`
   (about 25 MB per scene):
   ```bash
   cd SynRS3D/demo
   git add -f samples/iit_ropar.tif results/iit_ropar.* results/iit_ropar_*
   git commit -m "Demo scene: IIT Ropar" && git push
   ```
   Commit every result file of a scene: a missing one makes the server rebuild it at start-up from online terrain
   data, which is slow on a free host.
2. **First time only:** on [render.com](https://render.com) sign in with GitHub, choose **New → Blueprint**, pick
   this repository and press **Apply**. `render.yaml` sets everything up.
3. **Every later push to `main` redeploys automatically** (about 2 minutes).

### 11. Record the walkthrough video

`docs/video/record_demo.mjs` drives a headless browser through every page with captions and records it:

```bash
cd SynRS3D && python app.py --port 8093 &          # the app, locally (faster than the free host)
cd ..
npm install playwright-core && npx playwright-core install webkit      # once
node docs/video/record_demo.mjs http://127.0.0.1:8093 video_out
ffmpeg -ss 2.7 -i video_out/*.webm -c:v libx264 -crf 25 -pix_fmt yuv420p -movflags +faststart docs/video/depthwizard_walkthrough.mp4
```

Change the tour by editing the steps in the script (pages are opened by demo links such as
`#/respond?scene=brazil_canoas_before&flood=3&timeline=1`).

## What SIH26175 asks for, and where it is

| Requirement | In DepthWizard |
|---|---|
| Single-view optical RGB input: PNG, JPG, TIFF | Upload in the app, or `infer_height.py` on the command line |
| PNG/JPG → relative DSM | `<scene>_height.tif`: height above ground |
| GeoTIFF → absolute DSM in metres from its coordinate system | `<scene>_dsm.tif`: m above mean sea level (EGM2008), same coordinate system as the input |
| Pre-trained monocular depth backbone | RS3DAda: DINOv2 ViT-L/14 + DPT, trained for remote sensing (Song et al., NeurIPS 2024); released weights, no fine-tuning |
| Scale calibration with a low-resolution DEM | Copernicus GLO-30, or CartoDEM / SRTM placed in `demo/terrain`; roofs and canopy removed with the model's heights and land cover; levelled to NASA ICESat-2 laser ground photons |
| Scale calibration with minimal GCPs | **Validate & calibrate → Ground control points**: 1 point fixes the level, 2+ the height scale, 4+ the tilt; leave-one-out error; calibrated DSM GeoTIFF. Also makes PNG/JPG absolute |
| Image projected on the 3D mesh (Three.js) | Explore → 3D view |
| First-person navigation from any aerial viewpoint | Orbit, free fly (WASD), street level, drawn-path flythrough, video recording |
| Analyse structural heights and slopes | Click any building: height with a 90% interval calibrated on GAMUS LiDAR (US cities; covers 83–97% per held-out city overall, but only 49–67% of real 10–20 m blocks in DC / NYC and 14–30% above 20 m; 71% on Indian ICESat-2 roofs), floors (3 m each, not validated). Slope layer with the BIS IS 14496 classes |
| Upload imagery → view terrain → **validate heights against reference datasets** | **Validate & calibrate** mode: reference raster (DSM / nDSM / DTM, any coordinate system and vertical datum), surveyed points, or ICESat-2 |
| RMSE, MAE, **correlation**; stability across **urban, sparse, hilly, forested** | In the app per scene (ICESat-2 also on held-out passes), and in the benchmarks below |
| Standalone deployment, one unified module | `Install.bat` + `DepthWizard.bat`; runs offline after installation; CPU fallback |
| Source code + technical documentation | This repository · [docs/TECHNICAL.md](docs/TECHNICAL.md) · [docs/USER_GUIDE.md](docs/USER_GUIDE.md) |

**Beyond the problem statement** (cards on each page; **Ctrl K** finds any of them):

| Page | Tools |
|---|---|
| Explore | line of sight · volume · drone flight plan (KML / QGroundControl) · rooftop solar · WMS map overlay (OSM, Bhuvan) · mosaics · GeoJSON / CityJSON LOD1 export |
| Validate | building heights from shadows · tall-object fixes (shadows, ICESat-2 canopy) · calibrated error bars (conformal) · your own DEM (CartoDEM, SRTM) · GNSS / GPX import · phone field app |
| Prepare · Respond · Relief · Assess | landslide risk · people at risk · flowing water (2D shallow water) · observed flood (Sentinel-1) · evacuation plan · before/after damage |
| All | 🔍 tool finder (Ctrl K) · 📄 printable situation report (Assess) |

**A real Indian event:** the Teesta glacial-lake outburst flood, Sikkim, 4 Oct 2023
(`python demo/event_teesta_2023.py`, public AWS data only). From Sentinel-2 a year apart it measures 1.28 km² of
flood-scoured or buried ground along 12 km of the Lachen Chu valley, and writes an observed flood map that the app's
Observed flood tool checks scenarios against, on a pre-event Maxar scene of the valley. Report:
[event_teesta_2023.md](SynRS3D/demo/benchmark/event_teesta_2023.md).

**Trees:** Meta's global canopy height map can replace the model's tree heights, and NASA GEDI laser shots check
trees, surface and terrain (Validate page).

## Accuracy

All numbers were measured on this code with the released RS3DAda weights. Nothing was trained or tuned on these test
sets. Each value is the **mean over tiles or scenes [95% bootstrap CI]**; "pooled" is all pixels or points together.
Every number has a row in the claims register, [docs/CLAIMS.md](docs/CLAIMS.md). The reports and the commands that
produce them are in `SynRS3D/demo/benchmark/v2/`.

### Height above ground vs airborne LiDAR: GAMUS (zero-shot)

150 frozen GAMUS test tiles, 50 each from Washington DC, New York and Philadelphia ([gamus_v2.md](SynRS3D/demo/benchmark/v2/gamus_v2.md)).
GAMUS images are **aerial orthophotos at 0.33 m, not satellite images**, and the DC and NYC trees are leafless.
RS3DAda never saw GAMUS. The baseline predicts flat ground (height 0) everywhere.

| | Ours: MAE | Flat-ground baseline: MAE |
|---|---|---|
| **All pixels** | **3.90 m [3.24, 4.66]** (pooled 3.88) | 5.65 m [4.88, 6.50] |
| Buildings, 90th-percentile height per building (1,450 buildings) | 3.57 m [3.08, 4.06], bias −1.37 m | 10.54 m |
| Urban (buildings, roads) | 2.90 m [2.34, 3.63] | 5.66 m |
| Forested (trees, mostly leafless) | 6.67 m [5.92, 7.45] | 8.70 m |
| Sparse / open ground | 0.96 m [0.85, 1.09] | **0.55 m** (the baseline is better) |
| Pixels with LiDAR height > 3 m | 6.65 m [5.90, 7.44], bias −5.27 m | 11.10 m |

The other metrics, all pixels: RMSE 5.58 m (pooled 7.39), bias −2.61 m, NMAD 2.52 m, and r on height above ground 0.61
(pooled 0.58). By city, MAE is 5.16 m in DC, 4.69 m in NYC and 1.86 m in Philadelphia.

**Tall objects come out too low.** The bias is +0.65 m at 0–3 m, −1.86 m at 3–10 m, −7.62 m at 10–20 m and −16.26 m
above 20 m.

### Satellite imagery: Overhead Geopose, Atlanta and Buenos Aires (zero-shot)

300 test tiles per city, with the authors' evaluation protocol ([geopose_v2.md](SynRS3D/demo/benchmark/v2/geopose_v2.md)).

| | Ours: whole-image MAE | Published RS3DAda | Published source-only |
|---|---|---|---|
| Atlanta (ATL) | 5.99 m [5.57, 6.43] | 5.67 m | 7.26 m |
| Buenos Aires (ARG) | 1.94 m [1.86, 2.03] | 2.01 m | 2.65 m |

- **The published numbers reproduce.** Both lie inside our 95% CIs.
- **DepthWizard's inference path is slightly better than the authors' script** (ATL 5.90 m, ARG 1.87 m), and the
  gain comes from the 4-flip TTA.
- **The same tall-object bias shows up here:** ATL −16.8 m and ARG −15.3 m above 20 m.

DFC2019 (Jacksonville, Omaha) is **not** zero-shot: RS3DAda adapted on its unlabelled images.

### Indian landscapes vs NASA ICESat-2 and GEDI lasers

The test set is 8 scenes, two per landscape: urban Chandigarh and Delhi, sparse Barmer and Anantapur, hilly Shimla and
Gangtok, forested Agumbe and Silent Valley ([india_v2.md](SynRS3D/demo/benchmark/v2/india_v2.md)). ICESat-2 passes are
split into levelling passes and validation passes, and **no photon is used for both**. Every result is shown next to a
baseline at the same points.

| Test | Ours: MAE | Baseline: MAE |
|---|---|---|
| Height model alone vs ICESat-2 20 m segment heights (8 scenes) | **4.85 m [3.04, 6.69]**, r 0.40 | height 0: 8.25 m |
| Height model alone vs GEDI rh98 canopy / roof height (7 scenes) | 9.93 m [4.86, 15.42] | height 0: 16.89 m |
| Terrain vs held-out ICESat-2 ground, as the app runs now (5 scenes) | 3.73 m [1.44, 6.69] | no levelling: 3.86 m |
| Terrain vs ICESat-2 ground, urban (2 scenes) | 2.36 m | raw GLO-30: 5.28 m, FABDEM: 2.80 m |
| Absolute DSM vs GEDI canopy / roof tops (7 scenes) | 5.97 m [4.16, 7.79] | raw GLO-30 DSM: 8.39 m |
| Absolute DSM vs all ICESat-2 photons, unlevelled (8 scenes) | 9.14 m [3.85, 17.56] | raw GLO-30 DSM: **8.06 m** |

**What the numbers say:**
- **The height model clearly beats "no height"** against both lasers. Tall objects are too low here as well: the bias
  is −18.3 m above 20 m.
- **Our building removal fixes the terrain in towns.** In hills FABDEM is better (5.74 vs 8.42 m). In forest every DEM
  is about 20 m off, and ours is the worst.
- **At laser footprints our absolute DSM is not more accurate than the 30 m Copernicus DSM**, except against GEDI
  canopy and roof tops. What the image adds is detail at 0.5 m.
- **Laser levelling removes the average offset, not the typical error.** The bias goes from +2.58 to −0.27 m, but
  MAE is 4.02 m against 3.86 m without levelling.
- **The old "r = 0.98 in hills" measured the hillside, not the model.** With the terrain plane removed, r is 0.26 for
  terrain and 0.43 for the surface.

**Silent Valley.** The old 46 m terrain offset came from a single laser pass running along one forested valley floor.
The 30 m radar DEMs fill that valley in, so the offset is correct on that line and wrong on the slopes. GEDI agrees
with ICESat-2 where they meet closely (+1.1 m). The app now refuses to level from one pass
([dtm_v2.md](SynRS3D/demo/benchmark/v2/dtm_v2.md)). This is a safety fix, not an accuracy gain. Its own laser check
there now shows the unlevelled terrain, 36.8 m surface MAE on that one line, while the DSM error against held-out GEDI
tops drops from 51.7 to 7.0 m.

### Uncertainty

- **Building blocks carry a 90% interval** calibrated by split-conformal on GAMUS LiDAR
  ([uncertainty_calibration.md](SynRS3D/demo/benchmark/v2/uncertainty_calibration.md)).
  - **On a held-out city it covers 83–97% of blocks**, which misses the ±3 pp target.
  - **It is about ±6 m wide**, and it misses most tall buildings: in DC / NYC only 67% / 49% of real 10–20 m blocks
    and 14–30% above 20 m.
  - **On Indian roofs it covers 71%.**
- **The per-pixel flip spread is a consistency score, not an error bar.** It ranks errors on flat ground (Spearman 0.44
  per tile), but not on tall objects (−0.03) or trees (0.03).
- **Not shipped:** an isotonic height recalibration made Philadelphia worse (MAE 1.86 → 2.87 m), and resampling the
  input to another resolution did not help.

### Flood scenario test

**Porto Alegre, May 2024.** A bathtub flood from the pre-flood image, in 4 small windows with laser ground points, was
compared with the IPH/UFRGS flood extent ([flood_test.md](SynRS3D/demo/benchmark/flood_test.md)).
- **CSI by terrain:** raw GLO-30 0.20, ours 0.30, FABDEM 0.32, ours with ICESat-2 levelling 0.79.
- **This is a scenario test, not a forecast.** The levelling was done before the single-pass guard; one of the 4
  windows has one laser pass and would not be levelled now.

### Not yet validated

- Cartosat imagery and CartoDEM ([data request](docs/DATA_REQUEST_cartosat.md));
- leaf-on tree canopy;
- interval coverage outside US cities and for buildings over 10 m;
- floor counts, GCP accuracy and processing times;
- the disaster tools, apart from the one flood test.

## Documentation

| Document | For | What is in it |
|---|---|---|
| [docs/USER_GUIDE.md](docs/USER_GUIDE.md) | Anyone using the app | Install, upload, every page and tool, the Teesta case study, shortcuts |
| [docs/TECHNICAL.md](docs/TECHNICAL.md) | Developers | Architecture, the processing pipeline, validation, GCP calibration, the viewer, the HTTP API, how accuracy is measured, manual installation, known limitations |
| [docs/GPU_TRAINING.md](docs/GPU_TRAINING.md) | Training a model | Distilling RS3DAda on a free Kaggle / Colab GPU, the MambaVision student, benchmarking a student |
| [docs/CLAIMS.md](docs/CLAIMS.md) | Reviewers | Every number in this README with its source, and the licence of everything used |
| [docs/DATA_REQUEST_cartosat.md](docs/DATA_REQUEST_cartosat.md) | ISRO / NRSC | The Cartosat and CartoDEM data we need to validate on Indian sensors |
| [SynRS3D/README.md](SynRS3D/README.md) | Training from scratch | The upstream SynRS3D / RS3DAda project: dataset structure, download links, training and inference scripts |
| `SynRS3D/demo/benchmark/` | Reviewers | Benchmark reports (`v2/*.md`) and the event and flood test reports |
| [report/DepthWizard_Research_Paper.pdf](report/DepthWizard_Research_Paper.pdf) | Everyone | The project report |
| [TEAMMATE_GUIDE.md](TEAMMATE_GUIDE.md) · `docs/updates/` | The team | Getting started as a contributor, dated progress notes |

## Host your own copy

The hosted demo runs on **Render's free plan** and serves the scenes that are committed to git
(`SynRS3D/demo/samples/` + `SynRS3D/demo/results/`). The server needs no GPU, PyTorch or model weights, only the five
packages in `requirements-demo.txt`. Uploading a new image there shows a message that processing needs the full
install of step 2.

- **Set up (once):** [render.com](https://render.com) → sign in with GitHub → **New → Blueprint** → pick the
  repository → **Apply**. [`render.yaml`](render.yaml) holds the whole setup: install `requirements-demo.txt`, start
  `replit_start.sh` (it serves on `0.0.0.0:$PORT`), health check on `/healthz`.
- **Update:** push to `main`; Render redeploys in about 2 minutes.
- **Add scenes:** [step 10](#10-publish-the-demo-online).
- **Any Linux server:** `bash replit_start.sh`, then open port 8000.

**Keeping it awake (a ping every 5 minutes).** A free Render service sleeps after 15 minutes without visits. Two
pings keep it up:

- **Built into the app:** `render.yaml` sets `KEEPALIVE_URL` to the service's own public URL, and the app requests
  its own `/healthz` every 5 minutes.
- **GitHub Actions:** [`.github/workflows/keepalive.yml`](.github/workflows/keepalive.yml) calls `$DEMO_URL/healthz`
  every 5 minutes. `DEMO_URL` is a repository variable (**Settings → Secrets and variables → Actions → Variables**),
  set to `https://terravista-depthwizard.onrender.com`. GitHub may delay scheduled runs when busy, so the app's own
  ping is the main one.

The free plan includes 750 hours a month (enough for one service all month) and 512 MB of memory.

**Replit** (`.replit`, `replit.nix`) is also set up, but Replit's free plan no longer runs or previews apps; it needs
a paid plan.

## Repository layout

```
Install.bat, install.ps1, DepthWizard.bat   setup and launcher (Windows)
docs/                                       user guide, technical documentation, training guide, claims register, data request
docs/video/                                 the walkthrough and case-study videos (MP4, GIF) and record_demo.mjs that records the tour
SynRS3D/
  app.py, infer_height.py, terrain.py, validate.py    the pipeline and local server
  tools.py, canopy.py                                 server side of the newer tools (damage, mosaics, exports, …); Meta canopy heights
  calibration/conformal.json                          the building-interval table (from demo/uncertainty_calibration.py)
  train_dpt_RS3DAda.py, train_dpt_sourceonly.py       training (upstream); launchers RS3DAda.sh, sourceonly.sh
  train_distill.py, export_onnx.py                    distil a small student; export it to ONNX
  evaluation.py, evaluation.sh                        the paper's evaluation
  models/, dataset/, utils/                           model, data loading and metric code (upstream)
  frontend/ → web/app/                                the glass UI (React); web/index.html = classic viewer at /classic
  web/field.html                                      the phone field page (/field)
  demo/                                               benchmarks, data helpers and the demo scenes; reports in demo/benchmark/
  data/, pretrain/                                    datasets and weights (git-ignored, see steps 3 and 5)
report/                                     the project report (PDF and LaTeX source), benchmark code, screenshots
deck_work/, DepthWizard_Deck_Spec.md        presentation deck
render.yaml                                 hosting on Render (the live demo)
.replit, replit.nix, replit_start.sh        hosting on Replit or any Linux server (requirements-demo.txt: its packages)
.github/workflows/keepalive.yml             pings the hosted demo every 5 minutes
```

## Credits and licences

The full licence table is in [docs/CLAIMS.md](docs/CLAIMS.md#licences-of-what-we-use).


- **Model code and weights:** RS3DAda / SynRS3D, J. Song et al., NeurIPS 2024, MIT licence (`SynRS3D/LICENSE`).
  The weights were trained on the SynRS3D dataset (CC BY-NC 4.0), so check that before any commercial use.
- **DINOv2:** Meta AI, Apache-2.0.
- **three.js:** MIT.
- **Data used at runtime:**
  - Copernicus GLO-30 DEM: © DLR / Airbus, provided by ESA;
  - NASA ICESat-2 ATL03 / ATL08 via SlideRule;
  - Open-Meteo forecasts;
  - demo imagery from Esri World Imagery and Maxar Open Data (CC BY-NC 4.0), for demonstration only.
- **Evaluation only:** GAMUS (CC BY 4.0), Overhead Geopose (CC BY 4.0), FABDEM (CC BY-NC-SA 4.0, never committed),
  NASA GEDI L2A, OpenStreetMap buildings (ODbL).
