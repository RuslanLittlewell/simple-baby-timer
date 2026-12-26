

import { type RegimeAge } from './types';
import {
  FIVE_TO_SIX_MONTH_GAME_GROUPS,
  SEVEN_TO_NINE_MONTH_THREE_NAP_GAME_GROUPS,
  SEVEN_TO_NINE_MONTH_TWO_NAP_GAME_GROUPS,
  SIX_TO_TWELVE_WEEK_GAME_GROUPS,
  TEN_TO_TWELVE_MONTH_GAME_GROUPS,
  TEN_TO_TWELVE_MONTH_GUIDANCE_KEY,
  TWELVE_TO_FIFTEEN_MONTH_GAME_GROUPS,
  TWELVE_TO_FIFTEEN_MONTH_GUIDANCE_KEY,
  FIFTEEN_TO_EIGHTEEN_MONTH_GAME_GROUPS,
  FIFTEEN_TO_EIGHTEEN_MONTH_GUIDANCE_KEY,
  EIGHTEEN_TO_TWENTY_FOUR_MONTH_GAME_GROUPS,
  EIGHTEEN_TO_TWENTY_FOUR_MONTH_GUIDANCE_KEY,
  THREE_TO_FOUR_MONTH_GAME_GROUPS,
} from './developmental-games';

export const REGIMES: RegimeAge[] = [
  {
    "age": "regime.0.age",
    "timed": false,
    "summary": {
      "sleep24": "regime.0.summary.sleep24",
      "naps": "regime.0.summary.naps",
      "wakeWindow": "regime.0.summary.wakeWindow",
      "wakeUp": "regime.0.summary.wakeUp",
      "nightSleep": "regime.0.summary.nightSleep",
      "features": "regime.0.summary.features"
    },
    "source": "https://www.nhs.uk/best-start-in-life/baby/baby-basics/newborn-and-baby-sleeping-advice-for-parents/your-babys-sleep-patterns/",
    "variants": [
      {
        "name": "regime.0.variant.0.name",
        "steps": [
          {
            "time": "regime.0.variant.0.step.0.time",
            "startMin": null,
            "endMin": null,
            "action": "regime.0.variant.0.step.0.action",
            "note": "regime.0.variant.0.step.0.note",
            "kind": "meal"
          },
          {
            "time": "regime.0.variant.0.step.1.time",
            "startMin": null,
            "endMin": null,
            "action": "regime.0.variant.0.step.1.action",
            "note": "regime.0.variant.0.step.1.note",
            "kind": "other"
          },
          {
            "time": "regime.0.variant.0.step.2.time",
            "startMin": null,
            "endMin": null,
            "action": "regime.0.variant.0.step.2.action",
            "note": "regime.0.variant.0.step.2.note",
            "kind": "play"
          },
          {
            "time": "regime.0.variant.0.step.3.time",
            "startMin": null,
            "endMin": null,
            "action": "regime.0.variant.0.step.3.action",
            "note": "regime.0.variant.0.step.3.note",
            "kind": "sleep"
          },
          {
            "time": "regime.0.variant.0.step.4.time",
            "startMin": null,
            "endMin": null,
            "action": "regime.0.variant.0.step.4.action",
            "note": "regime.0.variant.0.step.4.note",
            "kind": "other"
          }
        ]
      }
    ]
  },
  {
    "age": "regime.1.age",
    "timed": true,
    "developmentalGameGroups": SIX_TO_TWELVE_WEEK_GAME_GROUPS,
    "summary": {
      "sleep24": "regime.1.summary.sleep24",
      "naps": "regime.1.summary.naps",
      "wakeWindow": "regime.1.summary.wakeWindow",
      "wakeUp": "regime.1.summary.wakeUp",
      "nightSleep": "regime.1.summary.nightSleep",
      "features": "regime.1.summary.features"
    },
    "source": "https://www.nhs.uk/best-start-in-life/baby/baby-basics/newborn-and-baby-sleeping-advice-for-parents/your-babys-sleep-patterns/",
    "variants": [
      {
        "name": "regime.1.variant.0.name",
        "steps": [
          {
            "time": "regime.1.variant.0.step.0.time",
            "startMin": 420,
            "endMin": null,
            "action": "regime.1.variant.0.step.0.action",
            "note": "regime.1.variant.0.step.0.note",
            "kind": "meal"
          },
          {
            "time": "regime.1.variant.0.step.1.time",
            "startMin": 440,
            "endMin": 480,
            "action": "regime.1.variant.0.step.1.action",
            "note": "regime.1.variant.0.step.1.note",
            "kind": "play"
          },
          {
            "time": "regime.1.variant.0.step.2.time",
            "startMin": 480,
            "endMin": 555,
            "action": "regime.1.variant.0.step.2.action",
            "note": "regime.1.variant.0.step.2.note",
            "kind": "sleep"
          },
          {
            "time": "regime.1.variant.0.step.3.time",
            "startMin": 555,
            "endMin": null,
            "action": "regime.1.variant.0.step.3.action",
            "note": "regime.1.variant.0.step.3.note",
            "kind": "meal"
          },
          {
            "time": "regime.1.variant.0.step.4.time",
            "startMin": 615,
            "endMin": 690,
            "action": "regime.1.variant.0.step.4.action",
            "note": "regime.1.variant.0.step.4.note",
            "kind": "sleep"
          },
          {
            "time": "regime.1.variant.0.step.5.time",
            "startMin": 690,
            "endMin": 720,
            "action": "regime.1.variant.0.step.5.action",
            "note": "regime.1.variant.0.step.5.note",
            "kind": "meal"
          },
          {
            "time": "regime.1.variant.0.step.6.time",
            "startMin": 765,
            "endMin": 840,
            "action": "regime.1.variant.0.step.6.action",
            "note": "regime.1.variant.0.step.6.note",
            "kind": "sleep"
          },
          {
            "time": "regime.1.variant.0.step.7.time",
            "startMin": 840,
            "endMin": 870,
            "action": "regime.1.variant.0.step.7.action",
            "note": "regime.1.variant.0.step.7.note",
            "kind": "meal"
          },
          {
            "time": "regime.1.variant.0.step.8.time",
            "startMin": 915,
            "endMin": 975,
            "action": "regime.1.variant.0.step.8.action",
            "note": "regime.1.variant.0.step.8.note",
            "kind": "sleep"
          },
          {
            "time": "regime.1.variant.0.step.9.time",
            "startMin": 990,
            "endMin": 1020,
            "action": "regime.1.variant.0.step.9.action",
            "note": "regime.1.variant.0.step.9.note",
            "kind": "meal"
          },
          {
            "time": "regime.1.variant.0.step.10.time",
            "startMin": 1065,
            "endMin": 1110,
            "action": "regime.1.variant.0.step.10.action",
            "note": "regime.1.variant.0.step.10.note",
            "kind": "sleep"
          },
          {
            "time": "regime.1.variant.0.step.11.time",
            "startMin": 1140,
            "endMin": null,
            "action": "regime.1.variant.0.step.11.action",
            "note": "regime.1.variant.0.step.11.note",
            "kind": "meal"
          },
          {
            "time": "regime.1.variant.0.step.12.time",
            "startMin": 1200,
            "endMin": 1290,
            "action": "regime.1.variant.0.step.12.action",
            "note": "regime.1.variant.0.step.12.note",
            "kind": "sleep"
          }
        ]
      }
    ]
  },
  {
    "age": "regime.2.age",
    "timed": true,
    "developmentalGameGroups": THREE_TO_FOUR_MONTH_GAME_GROUPS,
    "summary": {
      "sleep24": "regime.2.summary.sleep24",
      "naps": "regime.2.summary.naps",
      "wakeWindow": "regime.2.summary.wakeWindow",
      "wakeUp": "regime.2.summary.wakeUp",
      "nightSleep": "regime.2.summary.nightSleep",
      "features": "regime.2.summary.features"
    },
    "source": "https://www.cdc.gov/act-early/milestones/1-year.html",
    "variants": [
      {
        "name": "regime.2.variant.0.name",
        "steps": [
          {
            "time": "regime.2.variant.0.step.0.time",
            "startMin": 420,
            "endMin": null,
            "action": "regime.2.variant.0.step.0.action",
            "note": "regime.2.variant.0.step.0.note",
            "kind": "milk"
          },
          {
            "time": "regime.2.variant.0.step.1.time",
            "startMin": 500,
            "endMin": 570,
            "action": "regime.2.variant.0.step.1.action",
            "note": "regime.2.variant.0.step.1.note",
            "kind": "sleep"
          },
          {
            "time": "regime.2.variant.0.step.2.time",
            "startMin": 570,
            "endMin": 600,
            "action": "regime.2.variant.0.step.2.action",
            "note": "regime.2.variant.0.step.2.note",
            "kind": "meal"
          },
          {
            "time": "regime.2.variant.0.step.3.time",
            "startMin": 670,
            "endMin": 740,
            "action": "regime.2.variant.0.step.3.action",
            "note": "regime.2.variant.0.step.3.note",
            "kind": "sleep"
          },
          {
            "time": "regime.2.variant.0.step.4.time",
            "startMin": 750,
            "endMin": null,
            "action": "regime.2.variant.0.step.4.action",
            "note": "regime.2.variant.0.step.4.note",
            "kind": "meal"
          },
          {
            "time": "regime.2.variant.0.step.5.time",
            "startMin": 840,
            "endMin": 915,
            "action": "regime.2.variant.0.step.5.action",
            "note": "regime.2.variant.0.step.5.note",
            "kind": "sleep"
          },
          {
            "time": "regime.2.variant.0.step.6.time",
            "startMin": 915,
            "endMin": 945,
            "action": "regime.2.variant.0.step.6.action",
            "note": "regime.2.variant.0.step.6.note",
            "kind": "meal"
          },
          {
            "time": "regime.2.variant.0.step.7.time",
            "startMin": 1020,
            "endMin": 1060,
            "action": "regime.2.variant.0.step.7.action",
            "note": "regime.2.variant.0.step.7.note",
            "kind": "sleep"
          },
          {
            "time": "regime.2.variant.0.step.8.time",
            "startMin": 1080,
            "endMin": null,
            "action": "regime.2.variant.0.step.8.action",
            "note": "regime.2.variant.0.step.8.note",
            "kind": "meal"
          },
          {
            "time": "regime.2.variant.0.step.9.time",
            "startMin": 1140,
            "endMin": null,
            "action": "regime.2.variant.0.step.9.action",
            "note": "regime.2.variant.0.step.9.note",
            "kind": "ritual"
          },
          {
            "time": "regime.2.variant.0.step.10.time",
            "startMin": 1170,
            "endMin": 1200,
            "action": "regime.2.variant.0.step.10.action",
            "note": "regime.2.variant.0.step.10.note",
            "kind": "sleep"
          }
        ]
      }
    ]
  },
  {
    "age": "regime.3.age",
    "timed": true,
    "developmentalGameGroups": FIVE_TO_SIX_MONTH_GAME_GROUPS,
    "summary": {
      "sleep24": "regime.3.summary.sleep24",
      "naps": "regime.3.summary.naps",
      "wakeWindow": "regime.3.summary.wakeWindow",
      "wakeUp": "regime.3.summary.wakeUp",
      "nightSleep": "regime.3.summary.nightSleep",
      "features": "regime.3.summary.features"
    },
    "source": "https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/when-what-and-how-to-introduce-solid-foods.html",
    "variants": [
      {
        "name": "regime.3.variant.0.name",
        "steps": [
          {
            "time": "regime.3.variant.0.step.0.time",
            "startMin": 420,
            "endMin": null,
            "action": "regime.3.variant.0.step.0.action",
            "note": "regime.3.variant.0.step.0.note",
            "kind": "milk"
          },
          {
            "time": "regime.3.variant.0.step.1.time",
            "startMin": 550,
            "endMin": 620,
            "action": "regime.3.variant.0.step.1.action",
            "note": "regime.3.variant.0.step.1.note",
            "kind": "sleep"
          },
          {
            "time": "regime.3.variant.0.step.2.time",
            "startMin": 620,
            "endMin": null,
            "action": "regime.3.variant.0.step.2.action",
            "note": "regime.3.variant.0.step.2.note",
            "kind": "milk"
          },
          {
            "time": "regime.3.variant.0.step.3.time",
            "startMin": 660,
            "endMin": null,
            "action": "regime.3.variant.0.step.3.action",
            "note": "regime.3.variant.0.step.3.note",
            "kind": "meal"
          },
          {
            "time": "regime.3.variant.0.step.4.time",
            "startMin": 755,
            "endMin": 830,
            "action": "regime.3.variant.0.step.4.action",
            "note": "regime.3.variant.0.step.4.note",
            "kind": "sleep"
          },
          {
            "time": "regime.3.variant.0.step.5.time",
            "startMin": 830,
            "endMin": null,
            "action": "regime.3.variant.0.step.5.action",
            "note": "regime.3.variant.0.step.5.note",
            "kind": "milk"
          },
          {
            "time": "regime.3.variant.0.step.6.time",
            "startMin": 970,
            "endMin": 1010,
            "action": "regime.3.variant.0.step.6.action",
            "note": "regime.3.variant.0.step.6.note",
            "kind": "sleep"
          },
          {
            "time": "regime.3.variant.0.step.7.time",
            "startMin": 1010,
            "endMin": 1040,
            "action": "regime.3.variant.0.step.7.action",
            "note": "regime.3.variant.0.step.7.note",
            "kind": "meal"
          },
          {
            "time": "regime.3.variant.0.step.8.time",
            "startMin": 1110,
            "endMin": null,
            "action": "regime.3.variant.0.step.8.action",
            "note": "regime.3.variant.0.step.8.note",
            "kind": "ritual"
          },
          {
            "time": "regime.3.variant.0.step.9.time",
            "startMin": 1155,
            "endMin": null,
            "action": "regime.3.variant.0.step.9.action",
            "note": "regime.3.variant.0.step.9.note",
            "kind": "milk"
          },
          {
            "time": "regime.3.variant.0.step.10.time",
            "startMin": 1170,
            "endMin": 1200,
            "action": "regime.3.variant.0.step.10.action",
            "note": "regime.3.variant.0.step.10.note",
            "kind": "sleep"
          }
        ]
      },
      {
        "name": "regime.2.variant.0.name",
        "steps": [
          {
            "time": "regime.3.variant.1.step.0.time",
            "startMin": 420,
            "endMin": null,
            "action": "regime.3.variant.0.step.0.action",
            "note": "regime.3.variant.0.step.0.note",
            "kind": "milk"
          },
          {
            "time": "regime.3.variant.1.step.1.time",
            "startMin": 530,
            "endMin": 590,
            "action": "regime.3.variant.0.step.1.action",
            "note": "regime.3.variant.0.step.1.note",
            "kind": "sleep"
          },
          {
            "time": "regime.3.variant.1.step.2.time",
            "startMin": 590,
            "endMin": null,
            "action": "regime.3.variant.0.step.2.action",
            "note": "regime.3.variant.0.step.2.note",
            "kind": "milk"
          },
          {
            "time": "regime.3.variant.1.step.3.time",
            "startMin": 660,
            "endMin": null,
            "action": "regime.3.variant.0.step.3.action",
            "note": "regime.3.variant.0.step.3.note",
            "kind": "meal"
          },
          {
            "time": "regime.3.variant.1.step.4.time",
            "startMin": 705,
            "endMin": 765,
            "action": "regime.3.variant.0.step.4.action",
            "note": "regime.3.variant.0.step.4.note",
            "kind": "sleep"
          },
          {
            "time": "regime.3.variant.1.step.5.time",
            "startMin": 765,
            "endMin": null,
            "action": "regime.3.variant.0.step.5.action",
            "note": "regime.3.variant.0.step.5.note",
            "kind": "milk"
          },
          {
            "time": "regime.3.variant.1.step.6.time",
            "startMin": 880,
            "endMin": 925,
            "action": "regime.2.variant.0.step.5.action",
            "note": "regime.2.variant.0.step.5.note",
            "kind": "sleep"
          },
          {
            "time": "regime.3.variant.1.step.7.time",
            "startMin": 925,
            "endMin": null,
            "action": "regime.3.variant.0.step.7.action",
            "note": "regime.3.variant.0.step.7.note",
            "kind": "meal"
          },
          {
            "time": "regime.3.variant.1.step.8.time",
            "startMin": 1035,
            "endMin": 1065,
            "action": "regime.2.variant.0.step.7.action",
            "note": "regime.2.variant.0.step.7.note",
            "kind": "sleep"
          },
          {
            "time": "regime.3.variant.1.step.9.time",
            "startMin": 1110,
            "endMin": null,
            "action": "regime.3.variant.0.step.8.action",
            "note": "regime.3.variant.0.step.8.note",
            "kind": "ritual"
          },
          {
            "time": "regime.3.variant.1.step.10.time",
            "startMin": 1155,
            "endMin": null,
            "action": "regime.3.variant.0.step.9.action",
            "note": "regime.3.variant.0.step.9.note",
            "kind": "milk"
          },
          {
            "time": "regime.3.variant.1.step.11.time",
            "startMin": 1185,
            "endMin": 1200,
            "action": "regime.3.variant.0.step.10.action",
            "note": "regime.3.variant.0.step.10.note",
            "kind": "sleep"
          }
        ]
      }
    ]
  },
  {
    "age": "regime.4.age",
    "timed": true,
    "summary": {
      "sleep24": "regime.4.summary.sleep24",
      "naps": "regime.4.summary.naps",
      "wakeWindow": "regime.4.summary.wakeWindow",
      "wakeUp": "regime.4.summary.wakeUp",
      "nightSleep": "regime.4.summary.nightSleep",
      "features": "regime.4.summary.features"
    },
    "source": "https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/how-much-and-how-often-to-feed.html",
    "variants": [
      {
        "name": "regime.4.variant.0.name",
        "developmentalGameGroups": SEVEN_TO_NINE_MONTH_TWO_NAP_GAME_GROUPS,
        "steps": [
          {
            "time": "regime.4.variant.0.step.0.time",
            "startMin": 420,
            "endMin": null,
            "action": "regime.4.variant.0.step.0.action",
            "note": "regime.4.variant.0.step.0.note",
            "kind": "milk"
          },
          {
            "time": "regime.4.variant.0.step.1.time",
            "startMin": 480,
            "endMin": null,
            "action": "regime.4.variant.0.step.1.action",
            "note": "regime.4.variant.0.step.1.note",
            "kind": "meal"
          },
          {
            "time": "regime.4.variant.0.step.2.time",
            "startMin": 600,
            "endMin": 675,
            "action": "regime.4.variant.0.step.2.action",
            "note": "regime.4.variant.0.step.2.note",
            "kind": "sleep"
          },
          {
            "time": "regime.4.variant.0.step.3.time",
            "startMin": 675,
            "endMin": null,
            "action": "regime.4.variant.0.step.3.action",
            "note": "regime.4.variant.0.step.3.note",
            "kind": "milk"
          },
          {
            "time": "regime.4.variant.0.step.4.time",
            "startMin": 750,
            "endMin": null,
            "action": "regime.4.variant.0.step.4.action",
            "note": "regime.4.variant.0.step.4.note",
            "kind": "meal"
          },
          {
            "time": "regime.4.variant.0.step.5.time",
            "startMin": 870,
            "endMin": 945,
            "action": "regime.4.variant.0.step.5.action",
            "note": "regime.4.variant.0.step.5.note",
            "kind": "sleep"
          },
          {
            "time": "regime.4.variant.0.step.6.time",
            "startMin": 945,
            "endMin": 975,
            "action": "regime.4.variant.0.step.6.action",
            "note": "regime.4.variant.0.step.6.note",
            "kind": "milk"
          },
          {
            "time": "regime.4.variant.0.step.7.time",
            "startMin": 1050,
            "endMin": 1080,
            "action": "regime.4.variant.0.step.7.action",
            "note": "regime.4.variant.0.step.7.note",
            "kind": "meal"
          },
          {
            "time": "regime.4.variant.0.step.8.time",
            "startMin": 1125,
            "endMin": null,
            "action": "regime.4.variant.0.step.8.action",
            "note": "regime.4.variant.0.step.8.note",
            "kind": "ritual"
          },
          {
            "time": "regime.4.variant.0.step.9.time",
            "startMin": 1155,
            "endMin": null,
            "action": "regime.4.variant.0.step.9.action",
            "note": "regime.4.variant.0.step.9.note",
            "kind": "milk"
          },
          {
            "time": "regime.4.variant.0.step.10.time",
            "startMin": 1170,
            "endMin": 1200,
            "action": "regime.4.variant.0.step.10.action",
            "note": "regime.4.variant.0.step.10.note",
            "kind": "sleep"
          }
        ]
      },
      {
        "name": "regime.4.variant.1.name",
        "developmentalGameGroups": SEVEN_TO_NINE_MONTH_THREE_NAP_GAME_GROUPS,
        "steps": [
          {
            "time": "regime.4.variant.1.step.0.time",
            "startMin": 420,
            "endMin": null,
            "action": "regime.4.variant.1.step.0.action",
            "note": "regime.4.variant.1.step.0.note",
            "kind": "wake"
          },
          {
            "time": "regime.4.variant.1.step.1.time",
            "startMin": 570,
            "endMin": 630,
            "action": "regime.4.variant.1.step.1.action",
            "note": "regime.4.variant.1.step.1.note",
            "kind": "sleep"
          },
          {
            "time": "regime.4.variant.1.step.2.time",
            "startMin": 790,
            "endMin": 860,
            "action": "regime.4.variant.1.step.2.action",
            "note": "regime.4.variant.1.step.2.note",
            "kind": "sleep"
          },
          {
            "time": "regime.4.variant.1.step.3.time",
            "startMin": 1020,
            "endMin": 1050,
            "action": "regime.4.variant.1.step.3.action",
            "note": "regime.4.variant.1.step.3.note",
            "kind": "sleep"
          },
          {
            "time": "regime.4.variant.1.step.4.time",
            "startMin": 1200,
            "endMin": 1215,
            "action": "regime.4.variant.1.step.4.action",
            "note": "regime.4.variant.1.step.4.note",
            "kind": "sleep"
          }
        ]
      }
    ]
  },
  {
    "age": "regime.5.age",
    "timed": true,
    "developmentalGameGroups": TEN_TO_TWELVE_MONTH_GAME_GROUPS,
    "developmentalGamesGuidance": TEN_TO_TWELVE_MONTH_GUIDANCE_KEY,
    "summary": {
      "sleep24": "regime.5.summary.sleep24",
      "naps": "regime.5.summary.naps",
      "wakeWindow": "regime.5.summary.wakeWindow",
      "wakeUp": "regime.5.summary.wakeUp",
      "nightSleep": "regime.5.summary.nightSleep",
      "features": "regime.5.summary.features"
    },
    "source": "https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/how-much-and-how-often-to-feed.html",
    "variants": [
      {
        "name": "regime.5.variant.0.name",
        "steps": [
          {
            "time": "regime.5.variant.0.step.0.time",
            "startMin": 390,
            "endMin": 420,
            "action": "regime.5.variant.0.step.0.action",
            "note": "regime.5.variant.0.step.0.note",
            "kind": "milk"
          },
          {
            "time": "regime.5.variant.0.step.1.time",
            "startMin": 480,
            "endMin": null,
            "action": "regime.5.variant.0.step.1.action",
            "note": "regime.5.variant.0.step.1.note",
            "kind": "meal"
          },
          {
            "time": "regime.5.variant.0.step.2.time",
            "startMin": 630,
            "endMin": 705,
            "action": "regime.5.variant.0.step.2.action",
            "note": "regime.5.variant.0.step.2.note",
            "kind": "sleep"
          },
          {
            "time": "regime.5.variant.0.step.3.time",
            "startMin": 705,
            "endMin": null,
            "action": "regime.5.variant.0.step.3.action",
            "note": "regime.5.variant.0.step.3.note",
            "kind": "milk"
          },
          {
            "time": "regime.5.variant.0.step.4.time",
            "startMin": 750,
            "endMin": null,
            "action": "regime.5.variant.0.step.4.action",
            "note": "regime.5.variant.0.step.4.note",
            "kind": "meal"
          },
          {
            "time": "regime.5.variant.0.step.5.time",
            "startMin": 915,
            "endMin": 990,
            "action": "regime.5.variant.0.step.5.action",
            "note": "regime.5.variant.0.step.5.note",
            "kind": "sleep"
          },
          {
            "time": "regime.5.variant.0.step.6.time",
            "startMin": 990,
            "endMin": null,
            "action": "regime.5.variant.0.step.6.action",
            "note": "regime.5.variant.0.step.6.note",
            "kind": "milk"
          },
          {
            "time": "regime.5.variant.0.step.7.time",
            "startMin": 1080,
            "endMin": null,
            "action": "regime.5.variant.0.step.7.action",
            "note": "regime.5.variant.0.step.7.note",
            "kind": "meal"
          },
          {
            "time": "regime.5.variant.0.step.8.time",
            "startMin": 1140,
            "endMin": null,
            "action": "regime.5.variant.0.step.8.action",
            "note": "regime.5.variant.0.step.8.note",
            "kind": "ritual"
          },
          {
            "time": "regime.5.variant.0.step.9.time",
            "startMin": 1170,
            "endMin": null,
            "action": "regime.5.variant.0.step.9.action",
            "note": "regime.5.variant.0.step.9.note",
            "kind": "milk"
          },
          {
            "time": "regime.5.variant.0.step.10.time",
            "startMin": 1200,
            "endMin": 1215,
            "action": "regime.5.variant.0.step.10.action",
            "note": "regime.5.variant.0.step.10.note",
            "kind": "sleep"
          }
        ]
      }
    ]
  },
  {
    "age": "regime.6.age",
    "timed": true,
    "developmentalGameGroups": TWELVE_TO_FIFTEEN_MONTH_GAME_GROUPS,
    "developmentalGamesGuidance": TWELVE_TO_FIFTEEN_MONTH_GUIDANCE_KEY,
    "summary": {
      "sleep24": "regime.6.summary.sleep24",
      "naps": "regime.6.summary.naps",
      "wakeWindow": "regime.6.summary.wakeWindow",
      "wakeUp": "regime.6.summary.wakeUp",
      "nightSleep": "regime.6.summary.nightSleep",
      "features": "regime.6.summary.features"
    },
    "source": "https://www.cdc.gov/child-development/positive-parenting-tips/toddlers-1-2-years.html",
    "variants": [
      {
        "name": "regime.6.variant.0.name",
        "steps": [
          {
            "time": "regime.6.variant.0.step.0.time",
            "startMin": 420,
            "endMin": null,
            "action": "regime.6.variant.0.step.0.action",
            "note": "regime.6.variant.0.step.0.note",
            "kind": "wake"
          },
          {
            "time": "regime.6.variant.0.step.1.time",
            "startMin": 450,
            "endMin": null,
            "action": "regime.6.variant.0.step.1.action",
            "note": "regime.6.variant.0.step.1.note",
            "kind": "meal"
          },
          {
            "time": "regime.6.variant.0.step.3.time",
            "startMin": 570,
            "endMin": null,
            "action": "regime.6.variant.0.step.3.action",
            "note": "regime.6.variant.0.step.3.note",
            "kind": "meal"
          },
          {
            "time": "regime.6.variant.0.step.2.time",
            "startMin": 630,
            "endMin": 675,
            "action": "regime.6.variant.0.step.2.action",
            "note": "regime.6.variant.0.step.2.note",
            "kind": "sleep"
          },
          {
            "time": "regime.6.variant.0.step.4.time",
            "startMin": 750,
            "endMin": null,
            "action": "regime.6.variant.0.step.4.action",
            "note": "regime.6.variant.0.step.4.note",
            "kind": "meal"
          },
          {
            "time": "regime.6.variant.0.step.5.time",
            "startMin": 885,
            "endMin": 945,
            "action": "regime.6.variant.0.step.5.action",
            "note": "regime.6.variant.0.step.5.note",
            "kind": "sleep"
          },
          {
            "time": "regime.6.variant.0.step.6.time",
            "startMin": 960,
            "endMin": null,
            "action": "regime.6.variant.0.step.6.action",
            "note": "regime.6.variant.0.step.6.note",
            "kind": "meal"
          },
          {
            "time": "regime.6.variant.0.step.7.time",
            "startMin": 1110,
            "endMin": null,
            "action": "regime.6.variant.0.step.7.action",
            "note": "regime.6.variant.0.step.7.note",
            "kind": "meal"
          },
          {
            "time": "regime.6.variant.0.step.8.time",
            "startMin": 1170,
            "endMin": null,
            "action": "regime.6.variant.0.step.8.action",
            "note": "regime.6.variant.0.step.8.note",
            "kind": "ritual"
          },
          {
            "time": "regime.6.variant.0.step.9.time",
            "startMin": 1200,
            "endMin": null,
            "action": "regime.6.variant.0.step.9.action",
            "note": "regime.6.variant.0.step.9.note",
            "kind": "sleep"
          }
        ]
      },
      {
        "name": "regime.6.variant.1.name",
        "steps": [
          {
            "time": "regime.6.variant.1.step.0.time",
            "startMin": 420,
            "endMin": null,
            "action": "regime.6.variant.1.step.0.action",
            "note": "regime.6.variant.1.step.0.note",
            "kind": "wake"
          },
          {
            "time": "regime.6.variant.1.step.1.time",
            "startMin": 450,
            "endMin": null,
            "action": "regime.6.variant.1.step.1.action",
            "note": "regime.6.variant.1.step.1.note",
            "kind": "meal"
          },
          {
            "time": "regime.6.variant.1.step.2.time",
            "startMin": 570,
            "endMin": null,
            "action": "regime.6.variant.1.step.2.action",
            "note": "regime.6.variant.1.step.2.note",
            "kind": "meal"
          },
          {
            "time": "regime.6.variant.1.step.3.time",
            "startMin": 690,
            "endMin": null,
            "action": "regime.6.variant.1.step.3.action",
            "note": "regime.6.variant.1.step.3.note",
            "kind": "meal"
          },
          {
            "time": "regime.6.variant.1.step.4.time",
            "startMin": 720,
            "endMin": 840,
            "action": "regime.6.variant.1.step.4.action",
            "note": "regime.6.variant.1.step.4.note",
            "kind": "sleep"
          },
          {
            "time": "regime.6.variant.1.step.5.time",
            "startMin": 870,
            "endMin": null,
            "action": "regime.6.variant.1.step.5.action",
            "note": "regime.6.variant.1.step.5.note",
            "kind": "meal"
          },
          {
            "time": "regime.6.variant.1.step.6.time",
            "startMin": 1080,
            "endMin": null,
            "action": "regime.6.variant.1.step.6.action",
            "note": "regime.6.variant.1.step.6.note",
            "kind": "meal"
          },
          {
            "time": "regime.6.variant.1.step.7.time",
            "startMin": 1140,
            "endMin": null,
            "action": "regime.6.variant.1.step.7.action",
            "note": "regime.6.variant.1.step.7.note",
            "kind": "ritual"
          },
          {
            "time": "regime.6.variant.1.step.8.time",
            "startMin": 1170,
            "endMin": null,
            "action": "regime.6.variant.1.step.8.action",
            "note": "regime.6.variant.1.step.8.note",
            "kind": "sleep"
          }
        ]
      }
    ]
  },
  {
    "age": "regime.7.age",
    "timed": true,
    "developmentalGameGroups": FIFTEEN_TO_EIGHTEEN_MONTH_GAME_GROUPS,
    "developmentalGamesGuidance": FIFTEEN_TO_EIGHTEEN_MONTH_GUIDANCE_KEY,
    "summary": {
      "sleep24": "regime.7.summary.sleep24",
      "naps": "regime.7.summary.naps",
      "wakeWindow": "regime.7.summary.wakeWindow",
      "wakeUp": "regime.7.summary.wakeUp",
      "nightSleep": "regime.7.summary.nightSleep",
      "features": "regime.7.summary.features"
    },
    "source": "https://www.cdc.gov/child-development/positive-parenting-tips/toddlers-1-2-years.html",
    "variants": [
      {
        "name": "regime.7.variant.0.name",
        "steps": [
          {
            "time": "regime.7.variant.0.step.0.time",
            "startMin": 420,
            "endMin": null,
            "action": "regime.7.variant.0.step.0.action",
            "note": "regime.7.variant.0.step.0.note",
            "kind": "wake"
          },
          {
            "time": "regime.7.variant.0.step.1.time",
            "startMin": 450,
            "endMin": null,
            "action": "regime.7.variant.0.step.1.action",
            "note": "regime.7.variant.0.step.1.note",
            "kind": "meal"
          },
          {
            "time": "regime.7.variant.0.step.2.time",
            "startMin": 570,
            "endMin": 600,
            "action": "regime.7.variant.0.step.2.action",
            "note": "regime.7.variant.0.step.2.note",
            "kind": "meal"
          },
          {
            "time": "regime.7.variant.0.step.3.time",
            "startMin": 600,
            "endMin": 690,
            "action": "regime.7.variant.0.step.3.action",
            "note": "regime.7.variant.0.step.3.note",
            "kind": "play"
          },
          {
            "time": "regime.7.variant.0.step.4.time",
            "startMin": 705,
            "endMin": 720,
            "action": "regime.7.variant.0.step.4.action",
            "note": "regime.7.variant.0.step.4.note",
            "kind": "meal"
          },
          {
            "time": "regime.7.variant.0.step.5.time",
            "startMin": 750,
            "endMin": 870,
            "action": "regime.7.variant.0.step.5.action",
            "note": "regime.7.variant.0.step.5.note",
            "kind": "sleep"
          },
          {
            "time": "regime.7.variant.0.step.6.time",
            "startMin": 900,
            "endMin": null,
            "action": "regime.7.variant.0.step.6.action",
            "note": "regime.7.variant.0.step.6.note",
            "kind": "meal"
          },
          {
            "time": "regime.7.variant.0.step.7.time",
            "startMin": 930,
            "endMin": 1080,
            "action": "regime.7.variant.0.step.7.action",
            "note": "regime.7.variant.0.step.7.note",
            "kind": "play"
          },
          {
            "time": "regime.7.variant.0.step.8.time",
            "startMin": 1080,
            "endMin": 1110,
            "action": "regime.7.variant.0.step.8.action",
            "note": "regime.7.variant.0.step.8.note",
            "kind": "meal"
          },
          {
            "time": "regime.7.variant.0.step.9.time",
            "startMin": 1155,
            "endMin": null,
            "action": "regime.7.variant.0.step.9.action",
            "note": "regime.7.variant.0.step.9.note",
            "kind": "ritual"
          },
          {
            "time": "regime.7.variant.0.step.10.time",
            "startMin": 1185,
            "endMin": 1200,
            "action": "regime.7.variant.0.step.10.action",
            "note": "regime.7.variant.0.step.10.note",
            "kind": "sleep"
          }
        ]
      }
    ]
  },
  {
    "age": "regime.8.age",
    "timed": true,
    "developmentalGameGroups": EIGHTEEN_TO_TWENTY_FOUR_MONTH_GAME_GROUPS,
    "developmentalGamesGuidance": EIGHTEEN_TO_TWENTY_FOUR_MONTH_GUIDANCE_KEY,
    "summary": {
      "sleep24": "regime.8.summary.sleep24",
      "naps": "regime.8.summary.naps",
      "wakeWindow": "regime.8.summary.wakeWindow",
      "wakeUp": "regime.8.summary.wakeUp",
      "nightSleep": "regime.8.summary.nightSleep",
      "features": "regime.8.summary.features"
    },
    "source": "https://www.cdc.gov/child-development/positive-parenting-tips/toddlers-1-2-years.html",
    "variants": [
      {
        "name": "regime.8.variant.0.name",
        "steps": [
          {
            "time": "regime.8.variant.0.step.0.time",
            "startMin": 390,
            "endMin": 420,
            "action": "regime.8.variant.0.step.0.action",
            "note": "regime.8.variant.0.step.0.note",
            "kind": "wake"
          },
          {
            "time": "regime.8.variant.0.step.1.time",
            "startMin": 450,
            "endMin": null,
            "action": "regime.8.variant.0.step.1.action",
            "note": "regime.8.variant.0.step.1.note",
            "kind": "meal"
          },
          {
            "time": "regime.8.variant.0.step.2.time",
            "startMin": 600,
            "endMin": null,
            "action": "regime.8.variant.0.step.2.action",
            "note": "regime.8.variant.0.step.2.note",
            "kind": "meal"
          },
          {
            "time": "regime.8.variant.0.step.3.time",
            "startMin": 630,
            "endMin": 720,
            "action": "regime.8.variant.0.step.3.action",
            "note": "regime.8.variant.0.step.3.note",
            "kind": "play"
          },
          {
            "time": "regime.8.variant.0.step.4.time",
            "startMin": 720,
            "endMin": null,
            "action": "regime.8.variant.0.step.4.action",
            "note": "regime.8.variant.0.step.4.note",
            "kind": "meal"
          },
          {
            "time": "regime.8.variant.0.step.5.time",
            "startMin": 750,
            "endMin": 870,
            "action": "regime.8.variant.0.step.5.action",
            "note": "regime.8.variant.0.step.5.note",
            "kind": "sleep"
          },
          {
            "time": "regime.8.variant.0.step.6.time",
            "startMin": 900,
            "endMin": null,
            "action": "regime.8.variant.0.step.6.action",
            "note": "regime.8.variant.0.step.6.note",
            "kind": "meal"
          },
          {
            "time": "regime.8.variant.0.step.7.time",
            "startMin": 930,
            "endMin": 1080,
            "action": "regime.8.variant.0.step.7.action",
            "note": "regime.8.variant.0.step.7.note",
            "kind": "play"
          },
          {
            "time": "regime.8.variant.0.step.8.time",
            "startMin": 1080,
            "endMin": 1110,
            "action": "regime.8.variant.0.step.8.action",
            "note": "regime.8.variant.0.step.8.note",
            "kind": "meal"
          },
          {
            "time": "regime.8.variant.0.step.9.time",
            "startMin": 1140,
            "endMin": null,
            "action": "regime.8.variant.0.step.9.action",
            "note": "regime.8.variant.0.step.9.note",
            "kind": "play"
          },
          {
            "time": "regime.8.variant.0.step.10.time",
            "startMin": 1170,
            "endMin": null,
            "action": "regime.8.variant.0.step.10.action",
            "note": "regime.8.variant.0.step.10.note",
            "kind": "ritual"
          },
          {
            "time": "regime.8.variant.0.step.11.time",
            "startMin": 1200,
            "endMin": null,
            "action": "regime.8.variant.0.step.11.action",
            "note": "regime.8.variant.0.step.11.note",
            "kind": "sleep"
          }
        ]
      }
    ]
  }
];
