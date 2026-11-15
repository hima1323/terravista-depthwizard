#!/bin/bash
# Run from SynRS3D/. DATA_DIR (default ./data) holds the datasets; MODEL = the .pth to test; extra flags are passed through.
cd "$(dirname "$0")"
python evaluation.py \
--root_dir "${DATA_DIR:-$PWD/data}/" \
--restore_path "${MODEL:-pretrain/RS3DAda_vitl_DPT_height.pth}" \
--num_classes 8 \
--test_datasets DFC18 DFC19_JAX  \
--ood_datasets DFC19_JAX \
--multi_task \
--images_file train.txt test.txt test.txt \
--save_num_images 0 \
--snapshot_dir "${OUT_DIR:-$PWD/eval_results}" "$@"