# Montagnes de l'ascension

Scripts qui ont produit `src/data_ascent.js` et `vendor/ascent-scenes.js`. Inutiles pour construire l'app.

```sh
python -m venv venv && venv/bin/pip install numpy tifffile imagecodecs pillow vtracer
venv/bin/python vec.py <dem> <sortie>                # relief et vue
venv/bin/python routes.py <dem> <osm> <sortie>       # voies et camps
venv/bin/python export_app.py <sortie> <forge_projet>
```

`<dem>` : tuiles Copernicus GLO-30 ; dans `<dem>/ch/`, tuiles swissALTI3D 2 m.

**Licences**
- swisstopo swissALTI3D (données ouvertes, citer « swisstopo »).
- Copernicus GLO-30 : © DLR e.V. 2010–2014 et © Airbus Defence and Space GmbH 2014–2018, fourni par l'Union européenne et l'ESA dans le cadre du programme Copernicus.
- © contributeurs OpenStreetMap (ODbL).
