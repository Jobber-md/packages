/*
 * For an app's `cn build --config` (README, "Classes in an app"): written by scripts/bridge.mjs
 * from src/styles/tokens.ts, never edited. The size namespaces of the theme (--height-*,
 * --size-*, --padding-*, --width-*, --container-*, --max-height-*, --transition-duration-*,
 * --opacity-*, --scale-*) aren't scales cn reads by itself, so their names join the class groups
 * of the utilities that read them: `h-control-md h-10` merges to `h-10`, as `p-3 p-4` does. A
 * background image (`bg-brand-glow`) joins `bg-image`, so it doesn't take a colour's place.
 */
export default {
  "extend": {
    "classGroups": {
      "h": [
        {
          "h": [
            "control-sm",
            "control-md",
            "control-lg",
            "control-xl",
            "tap",
            "nav",
            "nav-phone"
          ]
        }
      ],
      "min-h": [
        {
          "min-h": [
            "control-sm",
            "control-md",
            "control-lg",
            "control-xl",
            "tap",
            "nav",
            "nav-phone"
          ]
        }
      ],
      "max-h": [
        {
          "max-h": [
            "control-sm",
            "control-md",
            "control-lg",
            "control-xl",
            "tap",
            "nav",
            "nav-phone"
          ]
        },
        {
          "max-h": [
            "sheet"
          ]
        }
      ],
      "size": [
        {
          "size": [
            "control-sm",
            "control-md",
            "control-lg",
            "control-xl",
            "icon-xs",
            "icon-sm",
            "icon-md",
            "icon-lg"
          ]
        }
      ],
      "p": [
        {
          "p": [
            "control-sm",
            "control-md",
            "control-lg",
            "control-xl"
          ]
        }
      ],
      "px": [
        {
          "px": [
            "control-sm",
            "control-md",
            "control-lg",
            "control-xl"
          ]
        }
      ],
      "py": [
        {
          "py": [
            "control-sm",
            "control-md",
            "control-lg",
            "control-xl"
          ]
        }
      ],
      "ps": [
        {
          "ps": [
            "control-sm",
            "control-md",
            "control-lg",
            "control-xl"
          ]
        }
      ],
      "pe": [
        {
          "pe": [
            "control-sm",
            "control-md",
            "control-lg",
            "control-xl"
          ]
        }
      ],
      "pt": [
        {
          "pt": [
            "control-sm",
            "control-md",
            "control-lg",
            "control-xl"
          ]
        }
      ],
      "pb": [
        {
          "pb": [
            "control-sm",
            "control-md",
            "control-lg",
            "control-xl"
          ]
        }
      ],
      "pl": [
        {
          "pl": [
            "control-sm",
            "control-md",
            "control-lg",
            "control-xl"
          ]
        }
      ],
      "pr": [
        {
          "pr": [
            "control-sm",
            "control-md",
            "control-lg",
            "control-xl"
          ]
        }
      ],
      "w": [
        {
          "w": [
            "sidebar",
            "search"
          ]
        },
        {
          "w": [
            "measure"
          ]
        }
      ],
      "min-w": [
        {
          "min-w": [
            "sidebar",
            "search"
          ]
        },
        {
          "min-w": [
            "measure"
          ]
        }
      ],
      "max-w": [
        {
          "max-w": [
            "sidebar",
            "search"
          ]
        },
        {
          "max-w": [
            "measure"
          ]
        }
      ],
      "duration": [
        {
          "duration": [
            "fast",
            "normal",
            "slow"
          ]
        }
      ],
      "opacity": [
        {
          "opacity": [
            "disabled"
          ]
        }
      ],
      "scale": [
        {
          "scale": [
            "press"
          ]
        }
      ],
      "bg-image": [
        {
          "bg": [
            "brand-glow"
          ]
        }
      ]
    }
  }
};
