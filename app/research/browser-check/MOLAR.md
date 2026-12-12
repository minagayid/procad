# Reproduce the molar geometry control

[Innerscene molar study model](https://www.innerscene.com/tools/library/3d-parts/molar-tooth-study-model-39eacc26), original educational design dedicated to the public domain under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). No patient records.

Run from this folder with numpy and Pillow installed.

```sh
curl -fL https://www.innerscene.com/api/library/molar-tooth-study-model-39eacc26/download -o /tmp/molar.stl
python molar.py /tmp/molar.stl
git diff --exit-code -- molar.hex
```

The script checks the original SHA-256 before parsing. The committed bit mask contains 1,878 occupied cells on a normalized 32³ grid. The research browser workflow projects it at ±10° with uniform attenuation and checks the released model against the same mask and a centered sphere. Four poses of one object are correlated. Nominal-grid overlap includes any crop and alignment error. No fitted registration, physical units, training, diagnostic claims or clinical validation.
