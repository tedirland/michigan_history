"""Validate seed/stories.json against PRD taxonomy and word-count bounds."""
import json
from pathlib import Path

data = json.loads((Path(__file__).parent / "stories.json").read_text())
print(f"Total stories: {len(data)}")

ERAS = {"Pre-1900", "1900s\u20131910s", "1920s\u20131930s", "1940s\u20131950s",
        "1960s\u20131970s", "1980s\u20131990s", "2000s\u2013present"}
THEMES = {"Labor & Industry", "Immigration & Migration", "Civil Rights",
          "Military & War", "Environment & Land", "Religion & Faith",
          "Arts & Music", "Sports & Recreation", "Education",
          "Family & Domestic Life", "Crime & Justice", "Disaster & Tragedy"}
COMMUNITIES = {"Indigenous / Anishinaabe", "Black / African American",
               "Polish American", "Finnish American", "Dutch American",
               "Arab American", "Mexican American", "LGBTQ+", "Jewish",
               "Deaf community", "Appalachian migrants", "Other"}
EVENTS = {"Strike or labor action", "Natural disaster", "Political event",
          "Cultural celebration", "Personal milestone", "Wartime experience",
          "Workplace experience", "Community tradition",
          "Disaster or accident", "Everyday life"}

era_counts, theme_counts, comm_counts, event_counts = {}, {}, {}, {}
errors = []

def tag(d, k):
    d[k] = d.get(k, 0) + 1

for s in data:
    if s["era"] not in ERAS:
        errors.append(f"{s['id']}: bad era {s['era']!r}")
    tag(era_counts, s["era"])
    for t in s["themes"]:
        if t not in THEMES:
            errors.append(f"{s['id']}: bad theme {t!r}")
        tag(theme_counts, t)
    for c in s["communities"]:
        if c not in COMMUNITIES:
            errors.append(f"{s['id']}: bad community {c!r}")
        tag(comm_counts, c)
    for e in s["eventTypes"]:
        if e not in EVENTS:
            errors.append(f"{s['id']}: bad eventType {e!r}")
        tag(event_counts, e)
    wc = len(s["bodyText"].split())
    if wc < 300 or wc > 800:
        errors.append(f"{s['id']}: word count {wc} out of 300-800")

# required fields sanity
for s in data:
    for k in ("id", "title", "narrator", "location", "era", "themes",
              "communities", "eventTypes", "summary", "bodyText", "photos",
              "recordedDate", "sourceAttribution"):
        if k not in s:
            errors.append(f"{s['id']}: missing {k}")
    if "lat" not in s["location"] or "lng" not in s["location"]:
        errors.append(f"{s['id']}: missing lat/lng")
    if not (41.6 < s["location"]["lat"] < 48.4):
        errors.append(f"{s['id']}: lat out of Michigan range")
    if not (-90.5 < s["location"]["lng"] < -82.0):
        errors.append(f"{s['id']}: lng out of Michigan range")

print()
print("ERA counts:")
for k in sorted(era_counts):
    print(f"  {era_counts[k]:2d}  {k}")
print(f"\nThemes covered: {len(theme_counts)} / 12")
for k, v in sorted(theme_counts.items(), key=lambda x: -x[1]):
    print(f"  {v:2d}  {k}")
print(f"\nCommunities: {len(comm_counts)}")
for k, v in sorted(comm_counts.items(), key=lambda x: -x[1]):
    print(f"  {v:2d}  {k}")
print(f"\nEvent types: {len(event_counts)}")
for k, v in sorted(event_counts.items(), key=lambda x: -x[1]):
    print(f"  {v:2d}  {k}")
print()

# geographic buckets
def region_of(s):
    lat, lng = s["location"]["lat"], s["location"]["lng"]
    pn = s["location"]["placeName"]
    if lat >= 45.8:
        return "UP"
    if 44.5 <= lat < 45.8 and lng < -85.0:
        return "Traverse/Leelanau"
    if lat < 43.2 and lng > -83.5:
        return "Detroit/SE"
    if lat < 44.0 and lng > -84.2 and lng < -82.5 and "Bad Axe" in pn or "Port Huron" in pn:
        return "Thumb"
    if lng < -85.0:
        return "West MI"
    return "Other"

buckets = {}
for s in data:
    r = region_of(s)
    buckets.setdefault(r, []).append(s["id"])
print("Regions:")
for k, v in sorted(buckets.items(), key=lambda x: -len(x[1])):
    print(f"  {len(v):2d}  {k}: {', '.join(v)}")

print()
if errors:
    print("ERRORS:")
    for e in errors:
        print("  " + e)
else:
    print("OK - taxonomy valid; word counts in 300-800; coords in MI range")
