# Source-scoped calculation profiles

Zero-based branches Tý=0; forward increases index. No profile is selected by this packet.

## P7-C-CLASSICAL

```json
{
  "id": "P7-C-CLASSICAL",
  "runtimeId": "quanshu-classical-major-v1",
  "kind": "dai_han",
  "anchorOffset": 1,
  "evidence": [
    "W1-MAJOR",
    "Q-LIMITS"
  ],
  "startAge": "CUC_CLASSICAL_IMPLIED_W1_EXAMPLE_CHARTS",
  "direction": "YEAR_POLARITY_SEX",
  "duration": 10,
  "age": "NOMINAL_LUNAR_YEAR",
  "leap": "FOLLOWING_MONTH_ALL_DAYS; refuse inherited split-profile births on leap days 1–14; day15 requires explicit provenance",
  "limitation": "Start age and lunar-year age convention inherited from single AI visual reading of W1 卷六, not re-authenticated or independently reread here; one anomaly among nine"
}
```

## P7-C-T1-MENH

```json
{
  "id": "P7-C-T1-MENH",
  "runtimeId": null,
  "kind": "dai_han",
  "anchorOffset": 0,
  "evidence": [
    "T1-DAIHAN"
  ],
  "startAge": "CUC_T1_STATED",
  "direction": "YEAR_POLARITY_SEX",
  "duration": 10,
  "age": "NOMINAL_CONVENTION",
  "leap": "NATAL_PROFILE_REQUIRED",
  "limitation": "T1 preferred method; no classical-label substitution"
}
```

## P7-C-T1-ADJACENT

```json
{
  "id": "P7-C-T1-ADJACENT",
  "runtimeId": null,
  "kind": "dai_han",
  "anchorOffset": 1,
  "evidence": [
    "T1-DAIHAN",
    "Q-LIMITS"
  ],
  "startAge": "CUC_T1_STATED",
  "direction": "YEAR_POLARITY_SEX",
  "duration": 10,
  "age": "NOMINAL_CONVENTION",
  "leap": "NATAL_PROFILE_REQUIRED",
  "limitation": "T1 method2 names reverse Huynh Đệ example; forward Phụ Mẫu supplied by separately cited Quanshu, not silently attributed to T1"
}
```

## P7-C-IZTRO

```json
{
  "id": "P7-C-IZTRO",
  "runtimeId": "iztro-pinned-menh-cuc-decadal",
  "kind": "dai_han",
  "anchorOffset": 0,
  "evidence": [
    "SOFTWARE_MAJOR_PIN"
  ],
  "startAge": "CUC_SOFTWARE",
  "direction": "YEAR_POLARITY_SEX",
  "duration": 10,
  "age": "CALLER_NOMINAL_OR_EXPLICIT_DERIVATION",
  "leap": "NATAL_SPLIT_PROFILE_NOT_FULL_IZTRO_ASTROLABE",
  "limitation": "iztro commit2f00e2ab0c80b1632e55bc362f2ae26e121245cb; software equivalence is not classical evidence"
}
```

## P7-C-MINOR-CLASSICAL

```json
{
  "id": "P7-C-MINOR-CLASSICAL",
  "runtimeId": null,
  "kind": "tieu_han",
  "evidence": [
    "W1-MINOR",
    "Q-LIMITS"
  ],
  "anchors": [
    [
      0,
      4,
      8,
      10
    ],
    [
      2,
      6,
      10,
      4
    ],
    [
      1,
      5,
      9,
      7
    ],
    [
      3,
      7,
      11,
      1
    ]
  ],
  "direction": "MALE_FORWARD_FEMALE_REVERSE",
  "age": "AGE1_FROM_LATER_W1_EXAMPLE_STUDY_IMPLIED_ONLY",
  "limitation": "Four triad starts/direct sex direction; age1 consistent with four W1 charts, one inherited AI read; 童限 handover still unresolved; no new runtime capability claimed"
}
```

## P7-C-MINOR-T1

```json
{
  "id": "P7-C-MINOR-T1",
  "runtimeId": null,
  "kind": "tieu_han",
  "evidence": [
    "T1-TIEUHAN"
  ],
  "anchors": [
    [
      0,
      4,
      8,
      10
    ],
    [
      2,
      6,
      10,
      4
    ],
    [
      1,
      5,
      9,
      7
    ],
    [
      3,
      7,
      11,
      1
    ]
  ],
  "direction": "MALE_FORWARD_FEMALE_REVERSE",
  "age": "BIRTH_BRANCH_LABEL_EQUIVALENT_TO_AGE1_UNDER_NOMINAL_CONVENTION",
  "limitation": "T1 childhood to12/adult13 is a separate application question; labels do not authorize childhood readings"
}
```

## P7-C-MINOR-IZTRO

```json
{
  "id": "P7-C-MINOR-IZTRO",
  "runtimeId": "iztro-pinned-age1-sex-triad",
  "kind": "tieu_han",
  "evidence": [
    "SOFTWARE_MINOR_PIN"
  ],
  "anchors": [
    [
      0,
      4,
      8,
      10
    ],
    [
      2,
      6,
      10,
      4
    ],
    [
      1,
      5,
      9,
      7
    ],
    [
      3,
      7,
      11,
      1
    ]
  ],
  "direction": "MALE_FORWARD_FEMALE_REVERSE",
  "age": "AGE1_SOFTWARE_EXPLICIT",
  "limitation": "Ages1–120; present local opt-in, not classical interpretation"
}
```

## P7-C-TAISUI

```json
{
  "id": "P7-C-TAISUI",
  "runtimeId": "quanshu-ming-qing-year-branch-palace-v1",
  "kind": "luu_thai_tue",
  "evidence": [
    "Q-HEADINGS",
    "Q-TAISUI",
    "Q-ANNUAL"
  ],
  "formula": "viewYearBranch -> natal physical branch palace; no function rotation",
  "boundary": "TET_WITH_EXPLICIT_B3_UTC7_CONVENTION_OR_VALIDATED_YEAR_IDENTITY",
  "limitation": "Calendar V4 supports1960–2199 except uncertainty windows; older meridian/1925 reports historical, not current converter claims"
}
```

## P7-C-T1-ANNUAL

```json
{
  "id": "P7-C-T1-ANNUAL",
  "runtimeId": null,
  "kind": "annual_stars",
  "evidence": [
    "T1-ANNUAL"
  ],
  "locByViewingStem": [
    2,
    3,
    5,
    6,
    5,
    6,
    8,
    9,
    11,
    0
  ],
  "kinhOffset": 1,
  "daOffset": -1,
  "tangOffset": 2,
  "bachOffset": 8,
  "khoc": "mod(6-viewYearBranch)",
  "hu": "mod(6+viewYearBranch)",
  "maByTriad": [
    [
      0,
      4,
      8,
      2
    ],
    [
      2,
      6,
      10,
      8
    ],
    [
      1,
      5,
      9,
      11
    ],
    [
      3,
      7,
      11,
      5
    ]
  ],
  "limitation": "No T1 lưu Điếu Khách/Quan Phù rule in these pages; do not fill from natal ring; all meanings separately conditioned"
}
```

For valid sexagenary pillars, stem and branch parity agree; a month-stem polarity is not an alternative year polarity. Year identity near Tết remains convention dependent. See [chronology](CHRONOLOGY.md) and [source register](sources.authored.json).
