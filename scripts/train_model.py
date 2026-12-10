"""
AnnadataAI - Multi-Crop Model Training, Checkpointing & Evaluation Engine
Author: Senior Deep Learning Engineer & Agricultural CV Specialist
"""

import os
import sys
import json
import time
from pathlib import Path
import numpy as np
import pandas as pd

# Enable oneDNN CPU acceleration unless explicitly overridden
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "2")
os.environ.setdefault("TF_ENABLE_ONEDNN_OPTS", "1")
os.environ["MPLCONFIGDIR"] = str(Path(__file__).resolve().parent.parent / "dataset" / "metadata")

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

import tensorflow as tf
from tensorflow import keras
from keras import layers, regularizers

import config
from augmentation import apply_training_augmentation

MODEL_DIR = config.BASE_DIR / "models"
MODEL_DIR.mkdir(parents=True, exist_ok=True)
CHECKPOINT_PATH = MODEL_DIR / "best_annadata_model.keras"


def set_deterministic_seeds(seed=config.RANDOM_SEED):
    """Enforces reproducibility across Python, NumPy, and TensorFlow."""
    np.random.seed(seed)
    tf.random.set_seed(seed)
    keras.utils.set_random_seed(seed)
    print(f"[INFO] Deterministic seeds set to {seed}.", flush=True)


def compute_class_weights_from_df(df):
    """
    Computes inverse frequency class weights to counteract class imbalance.
    Formula: weight_c = total_samples / (num_classes * count_c)
    """
    counts = df["class_id"].value_counts().to_dict()
    total = len(df)
    n_classes = len(counts)
    weights = {}
    for cid, cnt in sorted(counts.items()):
        weights[int(cid)] = float(total / (n_classes * cnt))
    return weights


def compute_class_weights(manifest_path):
    """Backward-compatible wrapper reading a manifest CSV."""
    df = pd.read_csv(manifest_path)
    return compute_class_weights_from_df(df)


def validate_manifests():
    """Reject stale manifests whose labels or paths do not match this dataset."""
    expected_classes = config.CLASS_MAPPING
    for split_name in ("train", "validation", "test"):
        manifest_path = config.METADATA_DIR / f"{split_name}_manifest.csv"
        if not manifest_path.is_file():
            raise FileNotFoundError(
                f"Missing {split_name} manifest: {manifest_path}. "
                "Run scripts/split_dataset.py before training."
            )

        manifest = pd.read_csv(manifest_path)
        required_columns = {"image_path", "disease_class", "class_id"}
        missing_columns = required_columns.difference(manifest.columns)
        if missing_columns:
            raise ValueError(
                f"{manifest_path.name} is missing columns: {sorted(missing_columns)}. "
                "Regenerate manifests with scripts/split_dataset.py."
            )

        actual_classes = set(manifest["disease_class"])
        mismatched_ids = manifest[
            manifest.apply(
                lambda row: expected_classes.get(row["disease_class"]) != int(row["class_id"]),
                axis=1
            )
        ]
        missing_classes = set(expected_classes).difference(actual_classes)
        if mismatched_ids.empty and not missing_classes:
            missing_paths = [
                image_path for image_path in manifest["image_path"].iloc[::max(1, len(manifest) // 500)]
                if not Path(image_path).is_file()
            ]
        else:
            missing_paths = []

        if not mismatched_ids.empty or missing_classes or missing_paths:
            problems = []
            if not mismatched_ids.empty:
                problems.append(f"{len(mismatched_ids)} class IDs do not match config.CLASS_MAPPING")
            if missing_classes:
                problems.append(f"{len(missing_classes)} configured classes are absent")
            if missing_paths:
                problems.append(f"{len(missing_paths)} sampled image paths do not exist")
            raise ValueError(
                f"{manifest_path.name} is stale: {'; '.join(problems)}. "
                "Run scripts/split_dataset.py to rebuild all manifests before training."
            )


def select_balanced_manifest_rows(manifest_path, max_per_class, seed=config.RANDOM_SEED):
    """
    Selects a stratified balanced subset per class:
    - Keeps 100% of real-world PlantDoc field images (up to max_per_class)
    - Prioritizes original non-rotated PlantVillage leaves before offline-augmented variants
    """
    df = pd.read_csv(manifest_path)
    if max_per_class is None or max_per_class <= 0:
        return df

    aug_pattern = r"_90deg|_180deg|_270deg|_flipTB|_new30degFlipLR"
    selected_chunks = []

    for cls_id, group in df.groupby("class_id"):
        if len(group) <= max_per_class:
            selected_chunks.append(group)
            continue

        is_pd = group["source_dataset"] == "PlantDoc"
        is_orig_pv = (~is_pd) & (~group["relative_path"].str.contains(aug_pattern, regex=True))
        is_aug_pv = (~is_pd) & (~is_orig_pv)

        pd_rows = group[is_pd]
        orig_rows = group[is_orig_pv].sample(frac=1.0, random_state=seed)
        aug_rows = group[is_aug_pv].sample(frac=1.0, random_state=seed)

        ordered = pd.concat([pd_rows, orig_rows, aug_rows], ignore_index=True)
        selected_chunks.append(ordered.iloc[:max_per_class])

    combined = pd.concat(selected_chunks, ignore_index=True)
    return combined.sample(frac=1.0, random_state=seed).reset_index(drop=True)


def parse_and_preprocess_tensor(file_path, label, is_training=False, target_size=(224, 224)):
    img_bytes = tf.io.read_file(file_path)
    img = tf.io.decode_image(img_bytes, channels=3, expand_animations=False, dtype=tf.float32)
    img = tf.image.resize_with_pad(img, target_size[0], target_size[1], method=tf.image.ResizeMethod.BILINEAR)
    img = img * 255.0
    if is_training:
        img = apply_training_augmentation(img)
    img = (img / 127.5) - 1.0
    return img, label


def make_tf_dataset_from_df(df, is_training=False, batch_size=64, shuffle_buffer=2000):
    file_paths = df["image_path"].tolist()
    labels = df["class_id"].astype(int).tolist()
    ds = tf.data.Dataset.from_tensor_slices((file_paths, labels))
    if is_training:
        ds = ds.shuffle(buffer_size=min(len(df), shuffle_buffer), seed=config.RANDOM_SEED, reshuffle_each_iteration=True)
    ds = ds.map(
        lambda fp, lbl: parse_and_preprocess_tensor(fp, lbl, is_training=is_training, target_size=config.INPUT_IMAGE_SIZE),
        num_parallel_calls=tf.data.AUTOTUNE
    )
    ds = ds.batch(batch_size, drop_remainder=False).prefetch(tf.data.AUTOTUNE)
    return ds


def build_annadata_classifier(input_shape=config.INPUT_SHAPE, num_classes=config.NUM_CLASSES):
    """
    Builds a MobileNetV2 transfer learning model with a custom agricultural classification head.
    """
    base_model = keras.applications.MobileNetV2(
        weights="imagenet",
        include_top=False,
        input_shape=input_shape
    )

    inputs = keras.Input(shape=input_shape, name="leaf_image_input")
    x = base_model(inputs, training=False)
    x = layers.GlobalAveragePooling2D(name="global_avg_pool")(x)
    x = layers.BatchNormalization(name="batch_norm")(x)
    x = layers.Dense(128, activation="relu", kernel_regularizer=regularizers.l2(1e-4), name="dense_features")(x)
    x = layers.Dropout(0.3, seed=config.RANDOM_SEED, name="dropout")(x)
    outputs = layers.Dense(num_classes, activation="softmax", dtype="float32", name="disease_prediction")(x)

    model = keras.Model(inputs=inputs, outputs=outputs, name="AnnadataAI_MobileNetV2")
    return model, base_model


def build_bottleneck_head(feature_dim=1280, num_classes=config.NUM_CLASSES):
    inputs = keras.Input(shape=(feature_dim,), name="bottleneck_features")
    x = layers.BatchNormalization(name="batch_norm")(inputs)
    x = layers.Dense(128, activation="relu", kernel_regularizer=regularizers.l2(1e-4), name="dense_features")(x)
    x = layers.Dropout(0.3, seed=config.RANDOM_SEED, name="dropout")(x)
    outputs = layers.Dense(num_classes, activation="softmax", dtype="float32", name="disease_prediction")(x)
    return keras.Model(inputs=inputs, outputs=outputs, name="AnnadataAI_Head")


def extract_features(feature_extractor, ds, total_samples, label="Split"):
    features_list = []
    labels_list = []
    seen = 0
    t0 = time.time()
    for batch_imgs, batch_lbls in ds:
        feats = feature_extractor(batch_imgs, training=False).numpy()
        features_list.append(feats)
        labels_list.append(batch_lbls.numpy())
        seen += len(batch_lbls)
        if seen % 1280 == 0 or seen == total_samples:
            elapsed = time.time() - t0
            print(f"  [{label}] Extracted {seen}/{total_samples} features ({elapsed:.1f}s)", flush=True)
    return np.concatenate(features_list, axis=0), np.concatenate(labels_list, axis=0)


def save_artifacts(model, val_loss, val_acc, total_history, stage1_epochs, stage2_epochs, class_weights):
    logs_path = MODEL_DIR / "training_logs.json"
    with open(logs_path, "w", encoding="utf-8") as f:
        json.dump({
            "stage1_epochs": stage1_epochs,
            "stage2_epochs": stage2_epochs,
            "final_val_loss": float(val_loss),
            "final_val_accuracy": float(val_acc),
            "history": total_history
        }, f, indent=2)
    print(f"[SUCCESS] Wrote training metrics to {logs_path}", flush=True)

    crops_sorted = sorted(list({
        cls_name.split("___")[0].replace("Corn_(maize)", "Maize").replace("Pepper,_bell", "Pepper (Bell)").replace("Cherry_(including_sour)", "Cherry").replace("_", " ")
        for cls_name in config.CLASS_MAPPING.keys()
    }))

    config_path = MODEL_DIR / "model_config.json"
    with open(config_path, "w", encoding="utf-8") as f:
        json.dump({
            "model_name": "AnnadataAI_CropDiseaseClassifier",
            "architecture": "MobileNetV2",
            "pretrained_weights": "imagenet",
            "input_shape": list(config.INPUT_SHAPE),
            "num_classes": config.NUM_CLASSES,
            "supported_crops": crops_sorted,
            "class_names": list(config.CLASS_MAPPING.keys()),
            "class_mapping": config.CLASS_MAPPING,
            "id_to_class": config.ID_TO_CLASS,
            "normalization": {
                "method": "mobilenet_v2",
                "formula": "(x / 127.5) - 1.0",
                "pixel_range": [-1.0, 1.0]
            },
            "training_parameters": {
                "optimizer": "Adam",
                "stage1_lr": 1e-3,
                "stage2_lr": 8e-5,
                "batch_size": 64,
                "random_seed": config.RANDOM_SEED,
                "class_weights": class_weights
            },
            "performance": {
                "validation_loss": float(val_loss),
                "validation_accuracy": float(val_acc)
            }
        }, f, indent=2)
    print(f"[SUCCESS] Wrote inference model config to {config_path}", flush=True)


def generate_training_graphs(history, split_epoch):
    """Plots Training vs Validation Loss and Accuracy with transition boundary."""
    epochs_range = range(1, len(history["loss"]) + 1)

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 5))

    ax1.plot(epochs_range, history["loss"], label="Training Loss", color="#1565C0", lw=2, marker='o')
    ax1.plot(epochs_range, history["val_loss"], label="Validation Loss", color="#D32F2F", lw=2, marker='s')
    ax1.axvline(x=split_epoch + 0.5, color="gray", linestyle="--", alpha=0.7, label="Fine-Tuning Start")
    ax1.set_title("AnnadataAI Multi-Crop - Training vs. Validation Loss", fontsize=12, fontweight="bold")
    ax1.set_xlabel("Epoch", fontsize=11)
    ax1.set_ylabel("Cross-Entropy Loss", fontsize=11)
    ax1.grid(True, linestyle="--", alpha=0.5)
    ax1.legend(fontsize=10)

    ax2.plot(epochs_range, history["accuracy"], label="Training Accuracy", color="#2E7D32", lw=2, marker='o')
    ax2.plot(epochs_range, history["val_accuracy"], label="Validation Accuracy", color="#F57C00", lw=2, marker='s')
    ax2.axvline(x=split_epoch + 0.5, color="gray", linestyle="--", alpha=0.7, label="Fine-Tuning Start")
    ax2.set_title("AnnadataAI Multi-Crop - Training vs. Validation Accuracy", fontsize=12, fontweight="bold")
    ax2.set_xlabel("Epoch", fontsize=11)
    ax2.set_ylabel("Accuracy", fontsize=11)
    ax2.grid(True, linestyle="--", alpha=0.5)
    ax2.legend(fontsize=10)

    plt.tight_layout()
    chart_path = config.VIZ_DIR / "training_history.png"
    config.VIZ_DIR.mkdir(parents=True, exist_ok=True)
    plt.savefig(chart_path, dpi=200)
    plt.close()
    print(f"[SUCCESS] Saved training graphs to {chart_path}", flush=True)


def train_model():
    print("=== Starting AnnadataAI 38-Class Multi-Crop Model Training ===", flush=True)
    start_time = time.time()
    set_deterministic_seeds(config.RANDOM_SEED)

    train_manifest = config.METADATA_DIR / "train_manifest.csv"
    val_manifest = config.METADATA_DIR / "validation_manifest.csv"

    print("\n[STEP 1/6] Validating 38-Class Multi-Crop Manifests...", flush=True)
    validate_manifests()

    # Configurable caps via env vars for flexible full/balanced CPU runs
    stage1_train_cap = int(os.environ.get("ANNADATA_STAGE1_TRAIN_CAP", "150"))
    val_cap = int(os.environ.get("ANNADATA_VAL_CAP", "40"))
    stage2_train_cap = int(os.environ.get("ANNADATA_STAGE2_TRAIN_CAP", "80"))
    stage2_epochs = int(os.environ.get("ANNADATA_STAGE2_EPOCHS", "2"))
    batch_size = int(os.environ.get("ANNADATA_BATCH_SIZE", "64"))

    train_s1_df = select_balanced_manifest_rows(train_manifest, max_per_class=stage1_train_cap)
    val_df = select_balanced_manifest_rows(val_manifest, max_per_class=val_cap)
    class_weights = compute_class_weights_from_df(train_s1_df)

    print(f"[INFO] Stage 1 Balanced Train Set: {len(train_s1_df)} images across {config.NUM_CLASSES} classes", flush=True)
    print(f"[INFO] Validation Set: {len(val_df)} images across {config.NUM_CLASSES} classes", flush=True)

    # 2. Build Full Model & Shared Feature Extractor
    print("\n[STEP 2/6] Building MobileNetV2 Architecture (38 Multi-Crop Classes)...", flush=True)
    model, base_model = build_annadata_classifier()
    base_model.trainable = False

    feat_in = keras.Input(shape=config.INPUT_SHAPE)
    feat_out = layers.GlobalAveragePooling2D()(base_model(feat_in, training=False))
    feature_extractor = keras.Model(feat_in, feat_out)

    # 3. Extract Bottleneck Features Once (Fast Stage 1 Warmup)
    print("\n[STEP 3/6] Extracting ImageNet MobileNetV2 Bottleneck Features Once...", flush=True)
    tr_s1_ds = make_tf_dataset_from_df(train_s1_df, is_training=False, batch_size=batch_size)
    va_ds = make_tf_dataset_from_df(val_df, is_training=False, batch_size=batch_size)

    X_train_feat, y_train = extract_features(feature_extractor, tr_s1_ds, len(train_s1_df), label="Train")
    X_val_feat, y_val = extract_features(feature_extractor, va_ds, len(val_df), label="Val")

    print("\n[STEP 4/6] Stage 1: Training 38-Class Classification Head (20 Epochs on Cached Features)...", flush=True)
    head_model = build_bottleneck_head(feature_dim=X_train_feat.shape[1], num_classes=config.NUM_CLASSES)
    head_model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=1e-3),
        loss=keras.losses.SparseCategoricalCrossentropy(),
        metrics=["accuracy"]
    )

    s1_callbacks = [
        keras.callbacks.EarlyStopping(monitor="val_loss", patience=4, restore_best_weights=True, verbose=1),
        keras.callbacks.ReduceLROnPlateau(monitor="val_loss", factor=0.5, patience=2, min_lr=1e-5, verbose=1)
    ]

    history_stage1 = head_model.fit(
        X_train_feat, y_train,
        validation_data=(X_val_feat, y_val),
        batch_size=64,
        epochs=20,
        class_weight=class_weights,
        callbacks=s1_callbacks,
        verbose=1
    )

    # Copy trained head weights into full end-to-end model
    for layer_name in ("batch_norm", "dense_features", "disease_prediction"):
        model.get_layer(layer_name).set_weights(head_model.get_layer(layer_name).get_weights())

    s1_val_loss, s1_val_acc = head_model.evaluate(X_val_feat, y_val, batch_size=64, verbose=0)
    print(f"\n[STAGE 1 RESULT] Val Loss: {s1_val_loss:.4f}, Val Accuracy: {s1_val_acc:.4%}", flush=True)

    # Save Stage 1 checkpoint right away so we always have a valid 38-class model on disk
    model.save(CHECKPOINT_PATH)
    best_val_acc = float(s1_val_acc)
    best_val_loss = float(s1_val_loss)
    save_artifacts(
        model, best_val_loss, best_val_acc,
        history_stage1.history, len(history_stage1.history["loss"]), 0, class_weights
    )

    # 4. Stage 2: End-to-End Fine-Tuning of Top 25 Convolutional Layers
    s2_history = {"loss": [], "accuracy": [], "val_loss": [], "val_accuracy": []}
    if stage2_epochs > 0:
        print(f"\n[STEP 5/6] Stage 2: Fine-Tuning Top 25 Convolutional Layers ({stage2_epochs} Epochs)...", flush=True)
        train_s2_df = select_balanced_manifest_rows(train_manifest, max_per_class=stage2_train_cap, seed=config.RANDOM_SEED + 1)
        tr_s2_ds = make_tf_dataset_from_df(train_s2_df, is_training=True, batch_size=batch_size)
        class_weights_s2 = compute_class_weights_from_df(train_s2_df)

        base_model.trainable = True
        for layer in base_model.layers[:-25]:
            layer.trainable = False

        model.compile(
            optimizer=keras.optimizers.Adam(learning_rate=8e-5),
            loss=keras.losses.SparseCategoricalCrossentropy(),
            metrics=["accuracy"]
        )

        callbacks = [
            keras.callbacks.ModelCheckpoint(
                filepath=str(CHECKPOINT_PATH),
                monitor="val_accuracy",
                initial_value_threshold=best_val_acc,
                save_best_only=True,
                verbose=1
            ),
            keras.callbacks.ReduceLROnPlateau(monitor="val_loss", factor=0.5, patience=1, min_lr=1e-6, verbose=1)
        ]

        history_stage2 = model.fit(
            tr_s2_ds,
            validation_data=va_ds,
            epochs=stage2_epochs,
            class_weight=class_weights_s2,
            callbacks=callbacks,
            verbose=1
        )
        s2_history = history_stage2.history

        # Reload best checkpoint and measure true val metrics
        best_model = keras.models.load_model(CHECKPOINT_PATH)
        best_model.compile(
            optimizer=keras.optimizers.Adam(learning_rate=8e-5),
            loss=keras.losses.SparseCategoricalCrossentropy(),
            metrics=["accuracy"]
        )
        val_loss, val_acc = best_model.evaluate(va_ds, verbose=0)
        best_val_loss = float(val_loss)
        best_val_acc = float(val_acc)
        print(f"\n[EVALUATION] Best Checkpoint Validation Loss: {best_val_loss:.4f}, Accuracy: {best_val_acc:.4%}", flush=True)
    else:
        best_model = model

    total_history = {
        "loss": history_stage1.history["loss"] + s2_history.get("loss", []),
        "accuracy": history_stage1.history["accuracy"] + s2_history.get("accuracy", []),
        "val_loss": history_stage1.history["val_loss"] + s2_history.get("val_loss", []),
        "val_accuracy": history_stage1.history["val_accuracy"] + s2_history.get("val_accuracy", [])
    }

    print("\n[STEP 6/6] Updating Final Model Artifacts & Training Graphs...", flush=True)
    save_artifacts(
        best_model,
        best_val_loss,
        best_val_acc,
        total_history,
        len(history_stage1.history["loss"]),
        len(s2_history.get("loss", [])),
        class_weights
    )
    generate_training_graphs(total_history, split_epoch=len(history_stage1.history["loss"]))

    elapsed = time.time() - start_time
    print(f"\n[COMPLETE] 38-Class Multi-Crop training finished in {elapsed/60:.2f} minutes.", flush=True)
    return total_history, best_val_loss, best_val_acc


if __name__ == "__main__":
    train_model()
