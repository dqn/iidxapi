# iidxapi - beatmania IIDX API

This repository provides beatmania IIDX related data via GitHub Pages. Data is automatically scraped and updated using GitHub Actions.

## API

### INFINITAS Music List

Get the list of songs available in beatmania IIDX INFINITAS.

https://dqn.github.io/iidxapi/infinitas/music.json

```json
[
  {
    "title": "Song Title",
    "artist": "Artist Name",
    "packName": "楽曲パック名"
  }
]
```

### Difficulty Tables

Get the SP☆11/12 difficulty tables for Normal and Hard clear.

```json
[
  {
    "title": "Song Title",
    "tier": "地力S",
    "attributes": ["CN", "乱打", "ラス殺し"]
  }
]
```

#### SP☆11

Normal:

https://dqn.github.io/iidxapi/sp11/normal.json

Hard:

https://dqn.github.io/iidxapi/sp11/hard.json

#### SP☆12

Normal:

https://dqn.github.io/iidxapi/sp12/normal.json

Hard:

https://dqn.github.io/iidxapi/sp12/hard.json

### Dan Population

Get the number of players per dan (段位) in each arcade version, from the official 段位認定者総覧. Each player counts once, at their highest dan. Only versions whose official site serves the 段位認定者総覧 are included (27 HEROIC VERSE to 31 EPOLIS); later versions are added automatically if the official site starts serving it.

https://dqn.github.io/iidxapi/dan/population.json

```json
[
  {
    "version": 31,
    "sp": [{ "grade": "七級", "count": 498 }],
    "dp": [{ "grade": "七級", "count": 118 }]
  }
]
```

## Update Frequency

- INFINITAS Music List: Every hour at :00
- SP☆11/12 Difficulty Tables: Every hour at :30
- Dan Population: Every day at 22:15 UTC (07:15 JST)

## Data Sources

- https://p.eagate.573.jp/game/infinitas/2/music/index.html
- https://p.eagate.573.jp/game/2dx/31/ranking/dani.html (and the same page of each version)
- https://w.atwiki.jp/bemani2sp11/pages/22.html
- https://w.atwiki.jp/bemani2sp11/pages/21.html
- https://w.atwiki.jp/bemani2sp11/pages/19.html
- https://w.atwiki.jp/bemani2sp11/pages/18.html

## License

ISC
