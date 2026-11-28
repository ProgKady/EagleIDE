import base64, os
r = os.path.dirname(os.path.abspath(__file__))
for key, f in {"bird": "bird.glb", "eagle": "bald-eagle.glb"}.items():
    p = os.path.join(r, "assets", "models", f)
    if os.path.exists(p):
        b = base64.b64encode(open(p, "rb").read()).decode()
        open(os.path.join(r, "js", f"model-{key}.js"), "w").write(f'window.KADY_MODELS=window.KADY_MODELS||{{}};window.KADY_MODELS["{key}"]="{b}";')
        print("updated", key)
