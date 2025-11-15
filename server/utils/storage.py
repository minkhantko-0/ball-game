import json
from pathlib import Path

def load_json(file_path: Path) -> dict:
    if file_path.exists():
        with open(file_path, 'r') as f:
            return json.load(f)
    return {}

def save_json(file_path: Path, data: dict):
    with open(file_path, 'w') as f:
        json.dump(data, f)
