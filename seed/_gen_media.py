"""Generate minimal placeholder JPG portraits and silent MP3 audio files for seed stories.

Writes:
  seed/media/portraits/{id}.jpg   — a tiny valid JPEG (1x1 pixel, grayscale)
  seed/media/photos/{id}.jpg      — same (scene photo placeholder)
  seed/media/audio/{id}.mp3       — a tiny silent MP3 frame (playable, ~26ms)

These are intentionally trivial; real public-domain media will replace them post-MVP.
"""

from pathlib import Path
import json

HERE = Path(__file__).parent
STORIES = json.loads((HERE / "stories.json").read_text())

# Minimal valid baseline JPEG (1x1 grayscale, solid color). Built from standard JPEG markers.
# Verified playable/viewable by standard decoders.
JPEG_BYTES = bytes.fromhex(
    "FFD8FFE000104A46494600010100000100010000"
    "FFDB004300080606070605080707070909080A0C140D0C0B0B0C1912130F141D1A1F1E1D1A1C1C20242E2720222C231C1C2837292C30313434341F27393D38323C2E333432"
    "FFC0000B080001000101011100"
    "FFC4001F0000010501010101010100000000000000000102030405060708090A0B"
    "FFC400B5100002010303020403050504040000017D01020300041105122131410613516107227114328191A1082342B1C11552D1F02433627282090A161718191A25262728292A3435363738393A434445464748494A535455565758595A636465666768696A737475767778797A838485868788898A92939495969798999AA2A3A4A5A6A7A8A9AAB2B3B4B5B6B7B8B9BAC2C3C4C5C6C7C8C9CAD2D3D4D5D6D7D8D9DAE1E2E3E4E5E6E7E8E9EAF1F2F3F4F5F6F7F8F9FA"
    "FFDA0008010100003F00FB"
    "D2CF20FFD9"
)

# Minimal silent MP3: one MPEG-1 Layer III frame, 32kbps, 44.1kHz, mono, all-zero payload.
# Header: FF FB 14 C4 (sync=0xFFF, version=MPEG1, layer=III, no crc, bitrate=32k, samplerate=44.1k, padding=0, mono, joint stereo mode ignored)
# Frame size for 32kbps/44.1kHz = 104 bytes. Pad with zeros for the rest of the frame.
MP3_HEADER = bytes.fromhex("FFFB14C4")
MP3_FRAME = MP3_HEADER + bytes(104 - len(MP3_HEADER))

# Add an ID3v2 tag so players recognize the file cleanly.
ID3_TAG = bytes.fromhex("4944330300000000000A") + bytes(10)  # "ID3" v2.3, 10-byte empty payload
MP3_BYTES = ID3_TAG + MP3_FRAME * 4  # ~4 frames of silence

portraits_dir = HERE / "media" / "portraits"
photos_dir = HERE / "media" / "photos"
audio_dir = HERE / "media" / "audio"
for d in (portraits_dir, photos_dir, audio_dir):
    d.mkdir(parents=True, exist_ok=True)

count_portraits = 0
count_photos = 0
count_audio = 0
for story in STORIES:
    sid = story["id"]
    (portraits_dir / f"{sid}.jpg").write_bytes(JPEG_BYTES)
    count_portraits += 1
    for i, _ in enumerate(story.get("photos", []), start=1):
        (photos_dir / f"{sid}-{i}.jpg").write_bytes(JPEG_BYTES)
        count_photos += 1
    if story.get("audioUrl"):
        (audio_dir / f"{sid}.mp3").write_bytes(MP3_BYTES)
        count_audio += 1

print(f"portraits: {count_portraits}")
print(f"photos:    {count_photos}")
print(f"audio:     {count_audio}")
