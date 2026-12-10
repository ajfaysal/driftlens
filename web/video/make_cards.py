#!/usr/bin/env python3
"""Title / end cards for the DriftLens demo video (1920x1080, light theme)."""
from PIL import Image, ImageDraw, ImageFont

W, H = 1920, 1080
BG = (248, 250, 252)
BLUE = (37, 99, 235)
NAVY = (15, 23, 42)
GREY = (100, 116, 139)

def font(size, bold=False):
    path = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    return ImageFont.truetype(path, size)

def centered(draw, y, text, f, fill):
    w = draw.textlength(text, font=f)
    draw.text(((W - w) / 2, y), text, font=f, fill=fill)

def card(path, lines):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.rectangle([760, 300, 1160, 312], fill=BLUE)
    y = 360
    for text, f, fill in lines:
        centered(d, y, text, f, fill)
        y += f.size + 28
    img.save(path)

card("title.png", [
    ("DRIFTLENS", font(110, True), BLUE),
    ("Is this sprint actually going to ship?", font(52), NAVY),
    ("Jira sprint drift  ·  Stale work  ·  Focus guard — as MCP tools", font(34), GREY),
    ("Codegeist 2026  ·  Apps for Software Teams  ·  Best Atlassian MCP", font(34), GREY),
])
card("end.png", [
    ("DRIFTLENS", font(96, True), BLUE),
    ("Deterministic — no language model,", font(44), NAVY),
    ("no invented numbers, nothing written to Jira.", font(44), NAVY),
    ("github.com/ajfaysal/driftlens", font(36), GREY),
    ("Forge app + MCP server + skill.md — all in the repo", font(36), GREY),
])
print("cards done")
