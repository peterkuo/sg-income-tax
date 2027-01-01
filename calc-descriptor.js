'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "sg-income-tax",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "SG",
    "jurisdiction": "SG-National",
    "taxYear": "YA 2026 (2025 income)",
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Inland Revenue Authority of Singapore (IRAS) & CPF Board",
    "officialUrl": "https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-residency-and-tax-rates/individual-income-tax-rates",
    "checkedAt": "2027-01-01",
    "timeZone": "Asia/Singapore",
    "sources": [
      "Income Tax Act 1947 — IRAS Resident Individual Progressive Tax Rates (YA 2024–YA 2026: 0% to 24%)",
      "IRAS Personal Income Tax Relief Cap (S$80,000 overall limit per YA; no YA 2026 general personal tax rebate)",
      "CPF Board Annual Wage Ceiling (S$102,000 for 2024–2026) and Employee Contribution Rates: 2024 income/YA 2025 (20%/16%/10.5%/7.5%) and 2025 income/YA 2026 (20%/17%/11.5%/7.5%)",
      "IRAS Relief Rules: Earned Income ($1k/$6k/$8k), SRS ($15,300 SC/PR, $35,700 Foreigner), CPF Cash Top-Up RSTU ($8k self + $8k family), NSman Self ($1.5k/$3k/$5k), Parent ($9k/$5.5k, max 2 dependants), QCR ($4k) + WMCR ($50k/child cap)"
    ],
    "exclusions": [
      "Does not automatically deduct one-off YA 2025 Personal Income Tax Rebate (60%, capped at S$200) or MediSave/self-employed contributions",
      "For employees aged above 70, compulsory employee CPF rate is 5% (the >65 button models the 65–70 tier at 7.5%)",
      "NSman key command/staff appointment holders who did not perform active NS activities qualify for S$3,500 (button models active key holder S$5,000)"
    ],
    "assumptions": [
      "Annual assessable income in whole SGD before personal reliefs; Singapore tax uses preceding-year basis (YA 2026 taxes 2025 income; YA 2025 taxes 2024 income)",
      "Citizen/PR CPF assumes 3rd-year-and-onwards private-sector employee earning monthly wages above S$750"
    ]
  },
  "ruleSets": [
    {
      "id": "sg-iras-ya2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "sg2026"
    }
  ],
  "format": {
    "currency": "SGD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "ya",
      "type": "enum",
      "options": [
        "2025",
        "2026"
      ],
      "default": "2026",
      "privacy": "public",
      "required": true
    },
    {
      "id": "residency",
      "type": "enum",
      "options": [
        "scpr",
        "foreigner"
      ],
      "default": "scpr",
      "privacy": "public",
      "required": true
    },
    {
      "id": "ageGroup",
      "type": "enum",
      "options": [
        "under55",
        "55to59",
        "60to65",
        "over65"
      ],
      "default": "under55",
      "privacy": "private",
      "required": true
    },
    {
      "id": "income",
      "type": "integer",
      "min": "0",
      "max": "100000000",
      "default": "96000",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "srs",
      "type": "integer",
      "min": "0",
      "max": "35700",
      "default": "0",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "cpfTopUp",
      "type": "integer",
      "min": "0",
      "max": "16000",
      "default": "0",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "nsman",
      "type": "enum",
      "options": [
        "none",
        "inactive",
        "active",
        "key"
      ],
      "default": "none",
      "privacy": "private",
      "required": true
    },
    {
      "id": "parentCount",
      "type": "integer",
      "min": "0",
      "max": "2",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "parentLiving",
      "type": "enum",
      "options": [
        "stay",
        "apart"
      ],
      "default": "stay",
      "privacy": "private",
      "required": true
    },
    {
      "id": "childCount",
      "type": "integer",
      "min": "0",
      "max": "5",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "wmcrMode",
      "type": "enum",
      "options": [
        "none",
        "flat2024",
        "pctPre2024"
      ],
      "default": "none",
      "privacy": "private",
      "required": true
    },
    {
      "id": "otherRelief",
      "type": "integer",
      "min": "0",
      "max": "80000",
      "default": "0",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "resident-default-96k",
      "kind": "synthetic",
      "values": {
        "ya": "2026",
        "residency": "scpr",
        "ageGroup": "under55",
        "income": "96000",
        "srs": "0",
        "cpfTopUp": "0",
        "nsman": "none",
        "parentCount": "0",
        "parentLiving": "stay",
        "childCount": "0",
        "wmcrMode": "none",
        "otherRelief": "0"
      }
    },
    {
      "id": "foreigner-srs-max-150k",
      "kind": "synthetic",
      "values": {
        "ya": "2026",
        "residency": "foreigner",
        "ageGroup": "under55",
        "income": "150000",
        "srs": "35700",
        "cpfTopUp": "0",
        "nsman": "none",
        "parentCount": "0",
        "parentLiving": "stay",
        "childCount": "0",
        "wmcrMode": "none",
        "otherRelief": "0"
      }
    }
  ],
  "params": {
    "sg2026": {
      "maxIncome": "100000000",
      "personalReliefCap": "80000",
      "cpfAnnualWageCeiling": "102000",
      "srsCapScpr": "15300",
      "srsCapForeigner": "35700",
      "cpfTopUpMax": "16000",
      "parentCountMax": "2",
      "childCountMax": "5",
      "qcrPerChild": "4000",
      "childReliefCapPerChild": "50000",
      "wmcrFlat1": "8000",
      "wmcrFlat2": "10000",
      "wmcrFlat3": "12000",
      "wmcrPct1": "150",
      "wmcrPct2": "200",
      "wmcrPct3": "250",
      "parentUnitTable": {
        "stay": {
          "unit": "9000"
        },
        "apart": {
          "unit": "5500"
        }
      },
      "nsmanTable": {
        "none": {
          "amount": "0"
        },
        "inactive": {
          "amount": "1500"
        },
        "active": {
          "amount": "3000"
        },
        "key": {
          "amount": "5000"
        }
      },
      "ageSpecs": {
        "under55": {
          "earnedIncome": "1000",
          "cpf2025": "200",
          "cpf2026": "200"
        },
        "55to59": {
          "earnedIncome": "6000",
          "cpf2025": "160",
          "cpf2026": "170"
        },
        "60to65": {
          "earnedIncome": "8000",
          "cpf2025": "105",
          "cpf2026": "115"
        },
        "over65": {
          "earnedIncome": "8000",
          "cpf2025": "75",
          "cpf2026": "75"
        }
      },
      "taxBrackets": [
        {
          "upTo": "20000",
          "rateNum": "0"
        },
        {
          "upTo": "30000",
          "rateNum": "20"
        },
        {
          "upTo": "40000",
          "rateNum": "35"
        },
        {
          "upTo": "80000",
          "rateNum": "70"
        },
        {
          "upTo": "120000",
          "rateNum": "115"
        },
        {
          "upTo": "160000",
          "rateNum": "150"
        },
        {
          "upTo": "200000",
          "rateNum": "180"
        },
        {
          "upTo": "240000",
          "rateNum": "190"
        },
        {
          "upTo": "280000",
          "rateNum": "195"
        },
        {
          "upTo": "320000",
          "rateNum": "200"
        },
        {
          "upTo": "500000",
          "rateNum": "220"
        },
        {
          "upTo": "1000000",
          "rateNum": "230"
        },
        {
          "upTo": null,
          "rateNum": "240"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "checkedIncome",
      "op": "round.clamp",
      "args": [
        "$in.income"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxIncome"
    },
    {
      "id": "checkedSrs",
      "op": "round.clamp",
      "args": [
        "$in.srs"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.srsCapForeigner"
    },
    {
      "id": "checkedTopUp",
      "op": "round.clamp",
      "args": [
        "$in.cpfTopUp"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.cpfTopUpMax"
    },
    {
      "id": "checkedParentCount",
      "op": "round.clamp",
      "args": [
        "$in.parentCount"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.parentCountMax"
    },
    {
      "id": "checkedChildCount",
      "op": "round.clamp",
      "args": [
        "$in.childCount"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.childCountMax"
    },
    {
      "id": "checkedOtherRelief",
      "op": "round.clamp",
      "args": [
        "$in.otherRelief"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.personalReliefCap"
    },
    {
      "id": "isForeigner",
      "op": "logic.eq",
      "args": [
        "$in.residency",
        {
          "literal": "foreigner"
        }
      ]
    },
    {
      "id": "isYa2025",
      "op": "logic.eq",
      "args": [
        "$in.ya",
        {
          "literal": "2025"
        }
      ]
    },
    {
      "id": "isWmcrOff",
      "op": "logic.eq",
      "args": [
        "$in.wmcrMode",
        {
          "literal": "none"
        }
      ]
    },
    {
      "id": "isWmcrFlat",
      "op": "logic.eq",
      "args": [
        "$in.wmcrMode",
        {
          "literal": "flat2024"
        }
      ]
    },
    {
      "id": "earnedCap",
      "op": "lookup.exact",
      "args": [
        "$p.ageSpecs",
        "$in.ageGroup"
      ],
      "field": "earnedIncome"
    },
    {
      "id": "earnedIncomeDollars",
      "op": "math.min",
      "args": [
        "$n.checkedIncome",
        "$n.earnedCap"
      ]
    },
    {
      "id": "cpfRate2025",
      "op": "lookup.exact",
      "args": [
        "$p.ageSpecs",
        "$in.ageGroup"
      ],
      "field": "cpf2025"
    },
    {
      "id": "cpfRate2026",
      "op": "lookup.exact",
      "args": [
        "$p.ageSpecs",
        "$in.ageGroup"
      ],
      "field": "cpf2026"
    },
    {
      "id": "cpfRateResident",
      "op": "logic.if",
      "args": [
        "$n.isYa2025",
        "$n.cpfRate2025",
        "$n.cpfRate2026"
      ]
    },
    {
      "id": "cpfRatePermille",
      "op": "logic.if",
      "args": [
        "$n.isForeigner",
        {
          "int": "0"
        },
        "$n.cpfRateResident"
      ]
    },
    {
      "id": "cpfWageSubject",
      "op": "math.min",
      "args": [
        "$n.checkedIncome",
        "$p.cpfAnnualWageCeiling"
      ]
    },
    {
      "id": "cpfReliefDollars",
      "op": "math.mulDivRound",
      "args": [
        "$n.cpfWageSubject",
        "$n.cpfRatePermille",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "srsCapDollars",
      "op": "logic.if",
      "args": [
        "$n.isForeigner",
        "$p.srsCapForeigner",
        "$p.srsCapScpr"
      ]
    },
    {
      "id": "srsReliefDollars",
      "op": "math.min",
      "args": [
        "$n.checkedSrs",
        "$n.srsCapDollars"
      ]
    },
    {
      "id": "cpfTopUpReliefDollars",
      "op": "logic.if",
      "args": [
        "$n.isForeigner",
        {
          "int": "0"
        },
        "$n.checkedTopUp"
      ]
    },
    {
      "id": "nsmanBaseDollars",
      "op": "lookup.exact",
      "args": [
        "$p.nsmanTable",
        "$in.nsman"
      ],
      "field": "amount"
    },
    {
      "id": "nsmanReliefDollars",
      "op": "logic.if",
      "args": [
        "$n.isForeigner",
        {
          "int": "0"
        },
        "$n.nsmanBaseDollars"
      ]
    },
    {
      "id": "parentUnitDollars",
      "op": "lookup.exact",
      "args": [
        "$p.parentUnitTable",
        "$in.parentLiving"
      ],
      "field": "unit"
    },
    {
      "id": "parentReliefDollars",
      "op": "math.mul",
      "args": [
        "$n.checkedParentCount",
        "$n.parentUnitDollars"
      ]
    },
    {
      "id": "c1On",
      "op": "logic.gte",
      "args": [
        "$n.checkedChildCount",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "c2On",
      "op": "logic.gte",
      "args": [
        "$n.checkedChildCount",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "c3On",
      "op": "logic.gte",
      "args": [
        "$n.checkedChildCount",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "c4On",
      "op": "logic.gte",
      "args": [
        "$n.checkedChildCount",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "c5On",
      "op": "logic.gte",
      "args": [
        "$n.checkedChildCount",
        {
          "int": "5"
        }
      ]
    },
    {
      "id": "c1Pct",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedIncome",
        "$p.wmcrPct1",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "c2Pct",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedIncome",
        "$p.wmcrPct2",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "c3Pct",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedIncome",
        "$p.wmcrPct3",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "c1WmcrOn",
      "op": "logic.if",
      "args": [
        "$n.isWmcrFlat",
        "$p.wmcrFlat1",
        "$n.c1Pct"
      ]
    },
    {
      "id": "c2WmcrOn",
      "op": "logic.if",
      "args": [
        "$n.isWmcrFlat",
        "$p.wmcrFlat2",
        "$n.c2Pct"
      ]
    },
    {
      "id": "c3WmcrOn",
      "op": "logic.if",
      "args": [
        "$n.isWmcrFlat",
        "$p.wmcrFlat3",
        "$n.c3Pct"
      ]
    },
    {
      "id": "c1Wmcr",
      "op": "logic.if",
      "args": [
        "$n.isWmcrOff",
        {
          "int": "0"
        },
        "$n.c1WmcrOn"
      ]
    },
    {
      "id": "c2Wmcr",
      "op": "logic.if",
      "args": [
        "$n.isWmcrOff",
        {
          "int": "0"
        },
        "$n.c2WmcrOn"
      ]
    },
    {
      "id": "c3Wmcr",
      "op": "logic.if",
      "args": [
        "$n.isWmcrOff",
        {
          "int": "0"
        },
        "$n.c3WmcrOn"
      ]
    },
    {
      "id": "c1Raw",
      "op": "math.add",
      "args": [
        "$p.qcrPerChild",
        "$n.c1Wmcr"
      ]
    },
    {
      "id": "c2Raw",
      "op": "math.add",
      "args": [
        "$p.qcrPerChild",
        "$n.c2Wmcr"
      ]
    },
    {
      "id": "c3Raw",
      "op": "math.add",
      "args": [
        "$p.qcrPerChild",
        "$n.c3Wmcr"
      ]
    },
    {
      "id": "c1Cap",
      "op": "math.min",
      "args": [
        "$p.childReliefCapPerChild",
        "$n.c1Raw"
      ]
    },
    {
      "id": "c2Cap",
      "op": "math.min",
      "args": [
        "$p.childReliefCapPerChild",
        "$n.c2Raw"
      ]
    },
    {
      "id": "c3Cap",
      "op": "math.min",
      "args": [
        "$p.childReliefCapPerChild",
        "$n.c3Raw"
      ]
    },
    {
      "id": "c1Amt",
      "op": "logic.if",
      "args": [
        "$n.c1On",
        "$n.c1Cap",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "c2Amt",
      "op": "logic.if",
      "args": [
        "$n.c2On",
        "$n.c2Cap",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "c3Amt",
      "op": "logic.if",
      "args": [
        "$n.c3On",
        "$n.c3Cap",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "c4Amt",
      "op": "logic.if",
      "args": [
        "$n.c4On",
        "$n.c3Cap",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "c5Amt",
      "op": "logic.if",
      "args": [
        "$n.c5On",
        "$n.c3Cap",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "c12Sum",
      "op": "math.add",
      "args": [
        "$n.c1Amt",
        "$n.c2Amt"
      ]
    },
    {
      "id": "c34Sum",
      "op": "math.add",
      "args": [
        "$n.c3Amt",
        "$n.c4Amt"
      ]
    },
    {
      "id": "c1234Sum",
      "op": "math.add",
      "args": [
        "$n.c12Sum",
        "$n.c34Sum"
      ]
    },
    {
      "id": "childReliefDollars",
      "op": "math.add",
      "args": [
        "$n.c1234Sum",
        "$n.c5Amt"
      ]
    },
    {
      "id": "autoReliefSum",
      "op": "math.add",
      "args": [
        "$n.earnedIncomeDollars",
        "$n.cpfReliefDollars"
      ]
    },
    {
      "id": "volReliefSum",
      "op": "math.add",
      "args": [
        "$n.srsReliefDollars",
        "$n.cpfTopUpReliefDollars"
      ]
    },
    {
      "id": "famReliefSum",
      "op": "math.add",
      "args": [
        "$n.nsmanReliefDollars",
        "$n.parentReliefDollars"
      ]
    },
    {
      "id": "childOtherSum",
      "op": "math.add",
      "args": [
        "$n.childReliefDollars",
        "$n.checkedOtherRelief"
      ]
    },
    {
      "id": "reliefLeftSum",
      "op": "math.add",
      "args": [
        "$n.autoReliefSum",
        "$n.volReliefSum"
      ]
    },
    {
      "id": "reliefRightSum",
      "op": "math.add",
      "args": [
        "$n.famReliefSum",
        "$n.childOtherSum"
      ]
    },
    {
      "id": "rawTotalReliefDollars",
      "op": "math.add",
      "args": [
        "$n.reliefLeftSum",
        "$n.reliefRightSum"
      ]
    },
    {
      "id": "allowedReliefDollars",
      "op": "math.min",
      "args": [
        "$p.personalReliefCap",
        "$n.rawTotalReliefDollars"
      ]
    },
    {
      "id": "rawOverflowDollars",
      "op": "math.sub",
      "args": [
        "$n.rawTotalReliefDollars",
        "$p.personalReliefCap"
      ]
    },
    {
      "id": "reliefOverflowDollars",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawOverflowDollars"
      ]
    },
    {
      "id": "rawRemainingDollars",
      "op": "math.sub",
      "args": [
        "$p.personalReliefCap",
        "$n.rawTotalReliefDollars"
      ]
    },
    {
      "id": "reliefRemainingDollars",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawRemainingDollars"
      ]
    },
    {
      "id": "capHit",
      "op": "logic.gt",
      "args": [
        "$n.rawTotalReliefDollars",
        "$p.personalReliefCap"
      ]
    },
    {
      "id": "rawChargeableDollars",
      "op": "math.sub",
      "args": [
        "$n.checkedIncome",
        "$n.allowedReliefDollars"
      ]
    },
    {
      "id": "chargeableDollars",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawChargeableDollars"
      ]
    },
    {
      "id": "chargeableMinor",
      "op": "math.mul",
      "args": [
        "$n.chargeableDollars",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "mainTax",
      "op": "tier.progressive",
      "args": [
        "$n.chargeableMinor",
        "$p.taxBrackets"
      ],
      "thresholdScale": {
        "int": "100"
      },
      "rateDenominator": 1000,
      "roundAt": "perTier",
      "rounding": "HALF_UP"
    },
    {
      "id": "extraReliefDollars",
      "op": "math.min",
      "args": [
        {
          "int": "1000"
        },
        "$n.reliefRemainingDollars"
      ]
    },
    {
      "id": "rawNextChargeable",
      "op": "math.sub",
      "args": [
        "$n.chargeableDollars",
        "$n.extraReliefDollars"
      ]
    },
    {
      "id": "nextChargeableDollars",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawNextChargeable"
      ]
    },
    {
      "id": "nextChargeableMinor",
      "op": "math.mul",
      "args": [
        "$n.nextChargeableDollars",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "nextTax",
      "op": "tier.progressive",
      "args": [
        "$n.nextChargeableMinor",
        "$p.taxBrackets"
      ],
      "thresholdScale": {
        "int": "100"
      },
      "rateDenominator": 1000,
      "roundAt": "perTier",
      "rounding": "HALF_UP"
    },
    {
      "id": "rawSavingsMinor",
      "op": "math.sub",
      "args": [
        "$n.mainTax",
        "$n.nextTax"
      ]
    },
    {
      "id": "savingsPer1kReliefMinor",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawSavingsMinor"
      ]
    },
    {
      "id": "incomeMinor",
      "op": "math.mul",
      "args": [
        "$n.checkedIncome",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "cpfReliefMinor",
      "op": "math.mul",
      "args": [
        "$n.cpfReliefDollars",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "incomeAfterCpfMinor",
      "op": "math.sub",
      "args": [
        "$n.incomeMinor",
        "$n.cpfReliefMinor"
      ]
    },
    {
      "id": "rawNetAfterTaxMinor",
      "op": "math.sub",
      "args": [
        "$n.incomeAfterCpfMinor",
        "$n.mainTax"
      ]
    },
    {
      "id": "netAfterTaxAndCpfMinor",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawNetAfterTaxMinor"
      ]
    },
    {
      "id": "incomePositive",
      "op": "logic.gt",
      "args": [
        "$n.checkedIncome",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeIncomeDen",
      "op": "math.max",
      "args": [
        {
          "int": "1"
        },
        "$n.checkedIncome"
      ]
    },
    {
      "id": "effRateDivBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.mainTax",
        {
          "int": "100"
        },
        "$n.safeIncomeDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveRateBps",
      "op": "logic.if",
      "args": [
        "$n.incomePositive",
        "$n.effRateDivBps",
        {
          "int": "0"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "checkedIncome",
      "ref": "$n.checkedIncome",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "srsCapDollars",
      "ref": "$n.srsCapDollars",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "cpfRatePermille",
      "ref": "$n.cpfRatePermille",
      "type": "integer",
      "unit": "permille"
    },
    {
      "id": "earnedIncomeDollars",
      "ref": "$n.earnedIncomeDollars",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "cpfReliefDollars",
      "ref": "$n.cpfReliefDollars",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "srsReliefDollars",
      "ref": "$n.srsReliefDollars",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "cpfTopUpReliefDollars",
      "ref": "$n.cpfTopUpReliefDollars",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "nsmanReliefDollars",
      "ref": "$n.nsmanReliefDollars",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "parentReliefDollars",
      "ref": "$n.parentReliefDollars",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "childReliefDollars",
      "ref": "$n.childReliefDollars",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "otherReliefDollars",
      "ref": "$n.checkedOtherRelief",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "rawTotalReliefDollars",
      "ref": "$n.rawTotalReliefDollars",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "allowedReliefDollars",
      "ref": "$n.allowedReliefDollars",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "reliefOverflowDollars",
      "ref": "$n.reliefOverflowDollars",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "reliefRemainingDollars",
      "ref": "$n.reliefRemainingDollars",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "capHit",
      "ref": "$n.capHit",
      "type": "boolean"
    },
    {
      "id": "chargeableDollars",
      "ref": "$n.chargeableDollars",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "taxPayableMinor",
      "ref": "$n.mainTax",
      "type": "money"
    },
    {
      "id": "marginalRatePermille",
      "ref": "$n.mainTax.marginalRateNum",
      "type": "integer",
      "unit": "permille"
    },
    {
      "id": "effectiveRateBps",
      "ref": "$n.effectiveRateBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "netAfterTaxAndCpfMinor",
      "ref": "$n.netAfterTaxAndCpfMinor",
      "type": "money"
    },
    {
      "id": "savingsPer1kReliefMinor",
      "ref": "$n.savingsPer1kReliefMinor",
      "type": "money"
    },
    {
      "id": "bracketSlices",
      "ref": "$n.mainTax.breakdown",
      "type": "breakdown"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "taxPayableMinor",
          "chargeableDollars",
          "netAfterTaxAndCpfMinor",
          "savingsPer1kReliefMinor"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "SG-TAX-LAW-SPEC-20K",
      "SG-TAX-LAW-SPEC-40K",
      "SG-TAX-LAW-SPEC-80K",
      "SG-TAX-LAW-SPEC-120K",
      "SG-TAX-LAW-SPEC-1100K",
      "SG-TAX-SCPR-120K-YA2026",
      "SG-TAX-FOREIGNER-150K-SRS-MAX",
      "SG-TAX-SENIOR-55TO59-YA2025-16PCT",
      "SG-TAX-SENIOR-55TO59-YA2026-17PCT",
      "SG-TAX-SENIOR-60TO65-YA2025-10P5PCT",
      "SG-TAX-SENIOR-60TO65-YA2026-11P5PCT",
      "SG-TAX-RELIEF-CAP-80K-HIT",
      "SG-TAX-FLOAT-DRIFT-13-AT-11P5PCT",
      "SG-TAX-WMCR-PCT-50K-CHILD-CAP"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
