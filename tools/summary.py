import json,collections
d=json.load(open('data/raw/osm.json'))['elements']
print(collections.Counter(e['type'] for e in d))
for k in ['highway','building','landuse','natural','leisure','amenity','barrier']:
    print(k,collections.Counter(e['tags'][k] for e in d if e['type']!='node' and k in e.get('tags',{})).most_common(20))
print('nodes',collections.Counter((k,v) for e in d if e['type']=='node' for k,v in e.get('tags',{}).items() if k in('natural','highway','barrier','amenity')).most_common(20))
for e in d:
    t=e.get('tags',{})
    if t.get('name') and e['type']!='node': print(e['type'],e['id'],{k:v for k,v in t.items() if k in('name','building','building:levels','height','highway','amenity','leisure','landuse','natural')})
