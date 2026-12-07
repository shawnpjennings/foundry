// assistant-ui, the owner's set (foundry-d16): the specimens of his Generative section (./aui.tsx places them). Each of the 22
// is a generative-ui spec, the JSON tree a model emits (`{ $type, … }`), shown on its element page with its source and
// rendered with the `generative-ui` item's styled library (components/assistant-ui/elements/generative-ui: GenerativeUI,
// `renderGenerativeUI(spec, library, { status: "done" })` in `data-aui-theme="elements"`). The specs are the pages'
// own, taken as published, with two changes: each remote image (images.unsplash.com, i.pravatar.cc) is one of the sink's
// own files (../assets/kibo), so nothing is fetched; and the ride's pick-up, a street address, is a place name. Each root carries
// `foundry-aui-<slug>`. The vocabulary's look is the item's stylesheet, adapted to the theme (generative-ui.css).
import { GenerativeUI } from "@foundry/catalog/components/assistant-ui/elements/generative-ui";

const id = (slug: string) => ({ "data-testid": `foundry-aui-${slug}` });
const asset = (file: string) => new URL(`../assets/kibo/${file}`, import.meta.url).href;

// Riverside Loft (www.assistant-ui.com/elements/generative-stays)
const GENERATIVE_STAYS = {
  "$type": "Card",
  "title": "Riverside Loft",
  "children": [
    {
      "$type": "Image",
      "$key": "image",
      "src": asset("landscape-1.jpg"),
      "alt": "Cozy loft interior with an open kitchen and a red armchair"
    },
    {
      "$type": "Row",
      "$key": "meta",
      "justify": "between",
      "align": "center",
      "children": [
        {
          "$type": "Caption",
          "$key": "details",
          "value": "Alfama · 2 guests · 1 bed"
        },
        {
          "$type": "Badge",
          "$key": "rating",
          "value": "4.9",
          "variant": "success"
        }
      ]
    },
    {
      "$type": "Button",
      "$key": "book",
      "label": "Book for $142/night",
      "buttonStyle": "primary",
      "block": true,
      "$action": {
        "type": "book_stay",
        "stayId": "riverside-loft"
      }
    }
  ]
};

export function GenerativeStaysSpecimen() {
  return <GenerativeUI {...id("generative-stays")} spec={GENERATIVE_STAYS} />;
}

// Table reservation (www.assistant-ui.com/elements/generative-booking)
const GENERATIVE_BOOKING = {
  "$type": "Card",
  "asForm": true,
  "confirm": {
    "label": "Confirm reservation",
    "$action": {
      "type": "book_reservation"
    }
  },
  "cancel": {
    "label": "Cancel"
  },
  "children": [
    {
      "$type": "Header",
      "$key": "title",
      "text": "Reserve a table",
      "size": "md"
    },
    {
      "$type": "Text",
      "$key": "intro",
      "value": "We hold the table for 15 minutes past the reserved time.",
      "size": "sm",
      "color": "secondary"
    },
    {
      "$type": "Input",
      "$key": "name",
      "name": "guestName",
      "label": "Name",
      "placeholder": "Full name"
    },
    {
      "$type": "Select",
      "$key": "party",
      "name": "partySize",
      "label": "Party size",
      "placeholder": "Select party size",
      "options": [
        {
          "label": "1 guest",
          "value": "1"
        },
        {
          "label": "2 guests",
          "value": "2"
        },
        {
          "label": "3 guests",
          "value": "3"
        },
        {
          "label": "4+ guests",
          "value": "4"
        }
      ]
    },
    {
      "$type": "DatePicker",
      "$key": "date",
      "name": "date",
      "label": "Date"
    },
    {
      "$type": "RadioGroup",
      "$key": "seating",
      "name": "seating",
      "label": "Seating preference",
      "defaultValue": "indoor",
      "options": [
        {
          "label": "Indoor",
          "value": "indoor"
        },
        {
          "label": "Patio",
          "value": "patio"
        }
      ]
    },
    {
      "$type": "Checkbox",
      "$key": "reminder",
      "name": "reminder",
      "label": "Send a reminder 1 hour before"
    }
  ]
};

export function GenerativeBookingSpecimen() {
  return <GenerativeUI {...id("generative-booking")} spec={GENERATIVE_BOOKING} />;
}

// Order tracking (www.assistant-ui.com/elements/generative-order-status)
const GENERATIVE_ORDER_STATUS = {
  "$type": "Card",
  "title": "Order #48213",
  "children": [
    {
      "$type": "Alert",
      "$key": "alert",
      "tone": "success",
      "title": "Order confirmed",
      "description": "Your order is on its way and should arrive today."
    },
    {
      "$type": "ListView",
      "$key": "timeline",
      "children": [
        {
          "$type": "ListViewItem",
          "$key": "placed",
          "$action": {
            "type": "view_order_event",
            "eventId": "placed"
          },
          "children": {
            "$type": "Row",
            "justify": "between",
            "children": [
              {
                "$type": "Col",
                "$key": "label",
                "gap": 1,
                "children": [
                  {
                    "$type": "Text",
                    "$key": "title",
                    "value": "Order placed",
                    "weight": "medium"
                  },
                  {
                    "$type": "Caption",
                    "$key": "time",
                    "value": "Today at 9:02 AM"
                  }
                ]
              },
              {
                "$type": "Badge",
                "$key": "badge",
                "value": "Done",
                "variant": "success"
              }
            ]
          }
        },
        {
          "$type": "ListViewItem",
          "$key": "packed",
          "$action": {
            "type": "view_order_event",
            "eventId": "packed"
          },
          "children": {
            "$type": "Row",
            "justify": "between",
            "children": [
              {
                "$type": "Col",
                "$key": "label",
                "gap": 1,
                "children": [
                  {
                    "$type": "Text",
                    "$key": "title",
                    "value": "Packed",
                    "weight": "medium"
                  },
                  {
                    "$type": "Caption",
                    "$key": "time",
                    "value": "Today at 9:41 AM"
                  }
                ]
              },
              {
                "$type": "Badge",
                "$key": "badge",
                "value": "Done",
                "variant": "success"
              }
            ]
          }
        },
        {
          "$type": "ListViewItem",
          "$key": "transit",
          "$action": {
            "type": "view_order_event",
            "eventId": "transit"
          },
          "children": {
            "$type": "Row",
            "justify": "between",
            "children": [
              {
                "$type": "Col",
                "$key": "label",
                "gap": 1,
                "children": [
                  {
                    "$type": "Text",
                    "$key": "title",
                    "value": "Out for delivery",
                    "weight": "medium"
                  },
                  {
                    "$type": "Caption",
                    "$key": "time",
                    "value": "Estimated 2:00 to 4:00 PM"
                  }
                ]
              },
              {
                "$type": "Badge",
                "$key": "badge",
                "value": "In progress",
                "variant": "info"
              }
            ]
          }
        }
      ]
    },
    {
      "$type": "Divider",
      "$key": "divider"
    },
    {
      "$type": "Row",
      "$key": "actions",
      "justify": "end",
      "children": [
        {
          "$type": "Button",
          "$key": "track",
          "label": "Track package",
          "buttonStyle": "outline",
          "$action": {
            "type": "track_order",
            "orderId": "48213"
          }
        },
        {
          "$type": "Button",
          "$key": "support",
          "label": "Contact support",
          "buttonStyle": "ghost",
          "$action": {
            "type": "contact_support",
            "orderId": "48213"
          }
        }
      ]
    }
  ]
};

export function GenerativeOrderStatusSpecimen() {
  return <GenerativeUI {...id("generative-order-status")} spec={GENERATIVE_ORDER_STATUS} />;
}

// Flight tracker (www.assistant-ui.com/elements/generative-flight-tracker)
const GENERATIVE_FLIGHT_TRACKER = {
  "$type": "Card",
  "children": [
    {
      "$type": "Row",
      "$key": "airline-row",
      "justify": "between",
      "children": [
        {
          "$type": "Caption",
          "$key": "airline",
          "value": "United · UA 872"
        },
        {
          "$type": "Caption",
          "$key": "status",
          "value": "On time"
        }
      ]
    },
    {
      "$type": "Row",
      "$key": "cities",
      "justify": "between",
      "align": "center",
      "children": [
        {
          "$type": "Text",
          "$key": "origin",
          "value": "SFO",
          "size": "3xl",
          "weight": "bold"
        },
        {
          "$type": "Text",
          "$key": "arrow",
          "value": "",
          "color": "secondary",
          "children": {
            "$type": "Icon",
            "name": "plane",
            "size": "md"
          }
        },
        {
          "$type": "Text",
          "$key": "dest",
          "value": "NRT",
          "size": "3xl",
          "weight": "bold"
        }
      ]
    },
    {
      "$type": "Box",
      "$key": "track",
      "width": "100%",
      "height": 6,
      "radius": "full",
      "background": "color-mix(in oklab, var(--foreground) 8%, transparent)",
      "children": {
        "$type": "Box",
        "width": "62%",
        "height": 6,
        "radius": "full",
        "background": "var(--aui-live, #3b82f6)"
      }
    },
    {
      "$type": "Row",
      "$key": "meta",
      "justify": "between",
      "children": [
        {
          "$type": "Caption",
          "$key": "elapsed",
          "value": "6h 40m elapsed"
        },
        {
          "$type": "Caption",
          "$key": "remaining",
          "value": "4h 10m remaining"
        }
      ]
    }
  ]
};

export function GenerativeFlightTrackerSpecimen() {
  return <GenerativeUI {...id("generative-flight-tracker")} spec={GENERATIVE_FLIGHT_TRACKER} />;
}

// Portfolio overview (www.assistant-ui.com/elements/generative-portfolio)
const GENERATIVE_PORTFOLIO = {
  "$type": "Card",
  "title": "Portfolio overview",
  "children": [
    {
      "$type": "Row",
      "$key": "facts",
      "gap": 6,
      "children": [
        {
          "$type": "Fact",
          "$key": "value",
          "label": "Total value",
          "value": "$128,430"
        },
        {
          "$type": "Fact",
          "$key": "change",
          "label": "Today",
          "value": "+2.4%"
        },
        {
          "$type": "Fact",
          "$key": "positions",
          "label": "Positions",
          "value": "12"
        }
      ]
    },
    {
      "$type": "Header",
      "$key": "chart-header",
      "text": "Performance",
      "size": "sm"
    },
    {
      "$type": "Chart",
      "$key": "chart-bar",
      "variant": "bar",
      "showAxis": true,
      "data": [
        {
          "label": "Mon",
          "value": 120400
        },
        {
          "label": "Tue",
          "value": 121800
        },
        {
          "label": "Wed",
          "value": 119600
        },
        {
          "label": "Thu",
          "value": 124200
        },
        {
          "label": "Fri",
          "value": 128430
        }
      ]
    },
    {
      "$type": "Table",
      "$key": "holdings",
      "columns": [
        {
          "label": "Symbol"
        },
        {
          "label": "Shares"
        },
        {
          "label": "Price"
        },
        {
          "label": "Value"
        }
      ],
      "rows": [
        [
          "ACME",
          40,
          "$182.10",
          "$7,284.00"
        ],
        [
          "GLBX",
          25,
          "$94.55",
          "$2,363.75"
        ],
        [
          "NORT",
          15,
          "$310.20",
          "$4,653.00"
        ]
      ]
    },
    {
      "$type": "Markdown",
      "$key": "footnote",
      "value": "Prices delayed by 15 minutes."
    }
  ]
};

export function GenerativePortfolioSpecimen() {
  return <GenerativeUI {...id("generative-portfolio")} spec={GENERATIVE_PORTFOLIO} />;
}

// Create event (www.assistant-ui.com/elements/generative-create-event)
const GENERATIVE_CREATE_EVENT = {
  "$type": "Card",
  "confirm": {
    "label": "Add to calendar",
    "$action": {
      "type": "add_to_calendar"
    }
  },
  "cancel": {
    "label": "Discard"
  },
  "children": [
    {
      "$type": "Row",
      "$key": "date-header",
      "gap": 3,
      "align": "center",
      "children": [
        {
          "$type": "Text",
          "$key": "day",
          "value": "24",
          "size": "3xl",
          "weight": "bold"
        },
        {
          "$type": "Col",
          "$key": "date-meta",
          "gap": 0,
          "children": [
            {
              "$type": "Text",
              "$key": "month",
              "value": "July",
              "weight": "semibold"
            },
            {
              "$type": "Caption",
              "$key": "weekday",
              "value": "Friday"
            }
          ]
        }
      ]
    },
    {
      "$type": "Divider",
      "$key": "divider"
    },
    {
      "$type": "Col",
      "$key": "events",
      "gap": 3,
      "children": [
        {
          "$type": "Row",
          "$key": "event-1",
          "align": "center",
          "gap": 3,
          "children": [
            {
              "$type": "Box",
              "$key": "accent",
              "width": 3,
              "height": 32,
              "radius": "full",
              "background": "color-mix(in oklab, var(--foreground) 80%, transparent)"
            },
            {
              "$type": "Col",
              "$key": "info",
              "gap": 0,
              "children": [
                {
                  "$type": "Text",
                  "$key": "title",
                  "value": "Design review",
                  "weight": "medium"
                },
                {
                  "$type": "Caption",
                  "$key": "time",
                  "value": "9:00 to 9:30 AM"
                }
              ]
            },
            {
              "$type": "Spacer",
              "$key": "spacer"
            },
            {
              "$type": "Badge",
              "$key": "tag",
              "value": "Work",
              "variant": "info"
            }
          ]
        },
        {
          "$type": "Row",
          "$key": "event-2",
          "align": "center",
          "gap": 3,
          "children": [
            {
              "$type": "Box",
              "$key": "accent",
              "width": 3,
              "height": 32,
              "radius": "full",
              "background": "color-mix(in oklab, var(--foreground) 45%, transparent)"
            },
            {
              "$type": "Col",
              "$key": "info",
              "gap": 0,
              "children": [
                {
                  "$type": "Text",
                  "$key": "title",
                  "value": "Lunch with Sam",
                  "weight": "medium"
                },
                {
                  "$type": "Caption",
                  "$key": "time",
                  "value": "12:30 to 1:30 PM"
                }
              ]
            },
            {
              "$type": "Spacer",
              "$key": "spacer"
            },
            {
              "$type": "Badge",
              "$key": "tag",
              "value": "Personal",
              "variant": "warning"
            }
          ]
        },
        {
          "$type": "Row",
          "$key": "event-3",
          "align": "center",
          "gap": 3,
          "children": [
            {
              "$type": "Box",
              "$key": "accent",
              "width": 3,
              "height": 32,
              "radius": "full",
              "background": "color-mix(in oklab, var(--foreground) 25%, transparent)"
            },
            {
              "$type": "Col",
              "$key": "info",
              "gap": 0,
              "children": [
                {
                  "$type": "Text",
                  "$key": "title",
                  "value": "Flight to Tokyo",
                  "weight": "medium"
                },
                {
                  "$type": "Caption",
                  "$key": "time",
                  "value": "6:45 PM"
                }
              ]
            },
            {
              "$type": "Spacer",
              "$key": "spacer"
            },
            {
              "$type": "Badge",
              "$key": "tag",
              "value": "Travel",
              "variant": "success"
            }
          ]
        }
      ]
    }
  ]
};

export function GenerativeCreateEventSpecimen() {
  return <GenerativeUI {...id("generative-create-event")} spec={GENERATIVE_CREATE_EVENT} />;
}

// View event (www.assistant-ui.com/elements/generative-view-event)
const GENERATIVE_VIEW_EVENT = {
  "$type": "Card",
  "children": [
    {
      "$type": "Caption",
      "$key": "date",
      "value": "Friday, July 24"
    },
    {
      "$type": "Header",
      "$key": "title",
      "text": "Design review",
      "size": "md"
    },
    {
      "$type": "Caption",
      "$key": "time",
      "value": "9:00 to 9:30 AM · Conference Room B"
    }
  ]
};

export function GenerativeViewEventSpecimen() {
  return <GenerativeUI {...id("generative-view-event")} spec={GENERATIVE_VIEW_EVENT} />;
}

// Current weather (www.assistant-ui.com/elements/generative-weather-current)
const GENERATIVE_WEATHER_CURRENT = {
  "$type": "Card",
  "children": [
    {
      "$type": "Row",
      "$key": "header",
      "justify": "between",
      "align": "center",
      "children": [
        {
          "$type": "Text",
          "$key": "city",
          "value": "Austin, TX",
          "color": "secondary"
        },
        {
          "$type": "Icon",
          "$key": "icon",
          "name": "sun",
          "size": "lg"
        }
      ]
    },
    {
      "$type": "Text",
      "$key": "temp",
      "value": "94°F",
      "size": "3xl",
      "weight": "bold"
    },
    {
      "$type": "Text",
      "$key": "description",
      "value": "Sunny, feels like 98°F",
      "color": "secondary"
    }
  ]
};

export function GenerativeWeatherCurrentSpecimen() {
  return <GenerativeUI {...id("generative-weather-current")} spec={GENERATIVE_WEATHER_CURRENT} />;
}

// Ride status (www.assistant-ui.com/elements/generative-ride-status)
const GENERATIVE_RIDE_STATUS = {
  "$type": "Card",
  "children": [
    {
      "$type": "Header",
      "$key": "eta",
      "text": "Arriving in 4 min",
      "size": "3xl"
    },
    {
      "$type": "Text",
      "$key": "car",
      "value": "Toyota Camry · ABC 1234",
      "color": "secondary"
    },
    {
      "$type": "Divider",
      "$key": "divider"
    },
    {
      "$type": "Row",
      "$key": "facts",
      "gap": 6,
      "children": [
        {
          "$type": "Row",
          "$key": "pickup",
          "align": "start",
          "children": [
            {
              "$type": "Icon",
              "$key": "icon",
              "name": "map-pin",
              "size": "sm"
            },
            {
              "$type": "Fact",
              "$key": "fact",
              "label": "Pick up",
              "value": "Union Square"
            }
          ]
        },
        {
          "$type": "Fact",
          "$key": "driver",
          "label": "Driver",
          "value": "Alex · 4.98 ★"
        }
      ]
    }
  ]
};

export function GenerativeRideStatusSpecimen() {
  return <GenerativeUI {...id("generative-ride-status")} spec={GENERATIVE_RIDE_STATUS} />;
}

// Draft email (www.assistant-ui.com/elements/generative-draft-email)
const GENERATIVE_DRAFT_EMAIL = {
  "$type": "Card",
  "title": "New message",
  "children": {
    "$type": "Form",
    "$action": {
      "type": "send_email"
    },
    "children": [
      {
        "$type": "Row",
        "$key": "from-row",
        "align": "center",
        "children": [
          {
            "$type": "Caption",
            "$key": "from-label",
            "value": "From"
          },
          {
            "$type": "Text",
            "$key": "from-value",
            "value": "me@example.com",
            "size": "sm"
          }
        ]
      },
      {
        "$type": "Row",
        "$key": "to-row",
        "align": "center",
        "children": [
          {
            "$type": "Caption",
            "$key": "to-label",
            "value": "To"
          },
          {
            "$type": "Input",
            "$key": "to-input",
            "name": "to",
            "placeholder": "recipient@example.com"
          }
        ]
      },
      {
        "$type": "Input",
        "$key": "subject",
        "name": "subject",
        "label": "Subject",
        "placeholder": "Subject"
      },
      {
        "$type": "Input",
        "$key": "body",
        "name": "body",
        "label": "Message",
        "multiline": true,
        "placeholder": "Write your message..."
      },
      {
        "$type": "Row",
        "$key": "actions",
        "justify": "end",
        "children": [
          {
            "$type": "Button",
            "$key": "discard",
            "label": "Discard",
            "buttonStyle": "ghost",
            "$action": {
              "type": "discard_email"
            }
          },
          {
            "$type": "Button",
            "$key": "send",
            "label": "Send email",
            "buttonStyle": "primary",
            "submit": true
          }
        ]
      }
    ]
  }
};

export function GenerativeDraftEmailSpecimen() {
  return <GenerativeUI {...id("generative-draft-email")} spec={GENERATIVE_DRAFT_EMAIL} />;
}

// Shopping cart (www.assistant-ui.com/elements/generative-cart)
const GENERATIVE_CART = {
  "$type": "Card",
  "title": "Your cart",
  "children": [
    {
      "$type": "ListView",
      "$key": "items",
      "children": [
        {
          "$type": "ListViewItem",
          "$key": "item-1",
          "children": {
            "$type": "Row",
            "justify": "between",
            "children": [
              {
                "$type": "Text",
                "$key": "name",
                "value": "Wireless Headphones"
              },
              {
                "$type": "Caption",
                "$key": "price",
                "value": "$79.00"
              }
            ]
          }
        },
        {
          "$type": "ListViewItem",
          "$key": "item-2",
          "children": {
            "$type": "Row",
            "justify": "between",
            "children": [
              {
                "$type": "Text",
                "$key": "name",
                "value": "USB-C Cable (2m)"
              },
              {
                "$type": "Caption",
                "$key": "price",
                "value": "$12.00"
              }
            ]
          }
        },
        {
          "$type": "ListViewItem",
          "$key": "item-3",
          "children": {
            "$type": "Row",
            "justify": "between",
            "children": [
              {
                "$type": "Text",
                "$key": "name",
                "value": "Phone Case"
              },
              {
                "$type": "Caption",
                "$key": "price",
                "value": "$18.00"
              }
            ]
          }
        }
      ]
    },
    {
      "$type": "Divider",
      "$key": "divider"
    },
    {
      "$type": "Row",
      "$key": "totals",
      "justify": "between",
      "children": [
        {
          "$type": "Fact",
          "$key": "subtotal",
          "label": "Subtotal",
          "value": "$109.00"
        },
        {
          "$type": "Fact",
          "$key": "tax",
          "label": "Tax",
          "value": "$9.81"
        },
        {
          "$type": "Fact",
          "$key": "total",
          "label": "Total",
          "value": "$118.81"
        }
      ]
    },
    {
      "$type": "Row",
      "$key": "actions",
      "justify": "end",
      "children": [
        {
          "$type": "Button",
          "$key": "add",
          "label": "Add to cart",
          "buttonStyle": "outline",
          "$action": {
            "type": "add_to_cart"
          }
        },
        {
          "$type": "Button",
          "$key": "purchase",
          "label": "Purchase",
          "buttonStyle": "primary",
          "$action": {
            "type": "purchase_cart"
          }
        }
      ]
    }
  ]
};

export function GenerativeCartSpecimen() {
  return <GenerativeUI {...id("generative-cart")} spec={GENERATIVE_CART} />;
}

// Playlist (www.assistant-ui.com/elements/generative-playlist)
const GENERATIVE_PLAYLIST = {
  "$type": "Card",
  "children": [
    {
      "$type": "Image",
      "$key": "cover",
      "src": asset("landscape-2.jpg"),
      "alt": "Recording studio with guitars on the wall and a mixing console lit in warm neon"
    },
    {
      "$type": "Divider",
      "$key": "divider"
    },
    {
      "$type": "Header",
      "$key": "title",
      "text": "Focus Flow",
      "size": "md"
    },
    {
      "$type": "ListView",
      "$key": "tracks",
      "children": [
        {
          "$type": "ListViewItem",
          "$key": "t1",
          "$action": {
            "type": "play_track",
            "trackId": "t1"
          },
          "children": {
            "$type": "Row",
            "align": "center",
            "gap": 3,
            "children": [
              {
                "$type": "Text",
                "$key": "n",
                "value": "1",
                "size": "sm",
                "color": "secondary"
              },
              {
                "$type": "Image",
                "$key": "thumb",
                "src": asset("landscape-3.jpg"),
                "alt": "",
                "size": "sm",
                "round": true
              },
              {
                "$type": "Col",
                "$key": "info",
                "gap": 0,
                "children": [
                  {
                    "$type": "Text",
                    "$key": "title",
                    "value": "Morning Light",
                    "weight": "medium"
                  },
                  {
                    "$type": "Caption",
                    "$key": "artist",
                    "value": "Aria Sol"
                  }
                ]
              },
              {
                "$type": "Spacer",
                "$key": "spacer"
              },
              {
                "$type": "Button",
                "$key": "play",
                "label": "Play",
                "buttonStyle": "ghost",
                "$action": {
                  "type": "play_track",
                  "trackId": "t1"
                },
                "children": {
                  "$type": "Icon",
                  "name": "play",
                  "size": "sm"
                }
              }
            ]
          }
        },
        {
          "$type": "ListViewItem",
          "$key": "t2",
          "$action": {
            "type": "play_track",
            "trackId": "t2"
          },
          "children": {
            "$type": "Row",
            "align": "center",
            "gap": 3,
            "children": [
              {
                "$type": "Text",
                "$key": "n",
                "value": "2",
                "size": "sm",
                "color": "secondary"
              },
              {
                "$type": "Image",
                "$key": "thumb",
                "src": asset("portrait-1.jpg"),
                "alt": "",
                "size": "sm",
                "round": true
              },
              {
                "$type": "Col",
                "$key": "info",
                "gap": 0,
                "children": [
                  {
                    "$type": "Text",
                    "$key": "title",
                    "value": "Slow Static",
                    "weight": "medium"
                  },
                  {
                    "$type": "Caption",
                    "$key": "artist",
                    "value": "Field Notes"
                  }
                ]
              },
              {
                "$type": "Spacer",
                "$key": "spacer"
              },
              {
                "$type": "Button",
                "$key": "play",
                "label": "Play",
                "buttonStyle": "ghost",
                "$action": {
                  "type": "play_track",
                  "trackId": "t2"
                },
                "children": {
                  "$type": "Icon",
                  "name": "play",
                  "size": "sm"
                }
              }
            ]
          }
        },
        {
          "$type": "ListViewItem",
          "$key": "t3",
          "$action": {
            "type": "play_track",
            "trackId": "t3"
          },
          "children": {
            "$type": "Row",
            "align": "center",
            "gap": 3,
            "children": [
              {
                "$type": "Text",
                "$key": "n",
                "value": "3",
                "size": "sm",
                "color": "secondary"
              },
              {
                "$type": "Image",
                "$key": "thumb",
                "src": asset("portrait-2.jpg"),
                "alt": "",
                "size": "sm",
                "round": true
              },
              {
                "$type": "Col",
                "$key": "info",
                "gap": 0,
                "children": [
                  {
                    "$type": "Text",
                    "$key": "title",
                    "value": "Amber Hours",
                    "weight": "medium"
                  },
                  {
                    "$type": "Caption",
                    "$key": "artist",
                    "value": "Aria Sol"
                  }
                ]
              },
              {
                "$type": "Spacer",
                "$key": "spacer"
              },
              {
                "$type": "Button",
                "$key": "play",
                "label": "Play",
                "buttonStyle": "ghost",
                "$action": {
                  "type": "play_track",
                  "trackId": "t3"
                },
                "children": {
                  "$type": "Icon",
                  "name": "play",
                  "size": "sm"
                }
              }
            ]
          }
        }
      ]
    },
    {
      "$type": "Button",
      "$key": "view-all",
      "label": "View playlist",
      "buttonStyle": "outline",
      "block": true,
      "$action": {
        "type": "view_playlist"
      }
    }
  ]
};

export function GenerativePlaylistSpecimen() {
  return <GenerativeUI {...id("generative-playlist")} spec={GENERATIVE_PLAYLIST} />;
}

// Channel message (www.assistant-ui.com/elements/generative-channel-message)
const GENERATIVE_CHANNEL_MESSAGE = {
  "$type": "Card",
  "children": [
    {
      "$type": "Row",
      "$key": "meta",
      "justify": "between",
      "children": [
        {
          "$type": "Caption",
          "$key": "channel",
          "value": "#product-updates"
        },
        {
          "$type": "Caption",
          "$key": "timestamp",
          "value": "Today at 2:14 PM"
        }
      ]
    },
    {
      "$type": "Row",
      "$key": "author-row",
      "align": "center",
      "children": [
        {
          "$type": "Image",
          "$key": "avatar",
          "src": asset("portrait-1.jpg"),
          "alt": "Jordan Lee",
          "size": "sm",
          "round": true
        },
        {
          "$type": "Text",
          "$key": "author",
          "value": "Jordan Lee",
          "weight": "semibold"
        }
      ]
    },
    {
      "$type": "Markdown",
      "$key": "body",
      "value": "Shipping three things this week:\n\n1. **Faster search** across the whole workspace\n2. **Dark mode** for the mobile app\n3. A refreshed **onboarding flow**\n\nLet us know what you think!"
    }
  ]
};

export function GenerativeChannelMessageSpecimen() {
  return <GenerativeUI {...id("generative-channel-message")} spec={GENERATIVE_CHANNEL_MESSAGE} />;
}

// Purchase receipt (www.assistant-ui.com/elements/generative-receipt)
const GENERATIVE_RECEIPT = {
  "$type": "Card",
  "children": [
    {
      "$type": "Badge",
      "$key": "status",
      "value": "Purchase complete",
      "variant": "success",
      "children": {
        "$type": "Icon",
        "name": "check",
        "size": "sm"
      }
    },
    {
      "$type": "Row",
      "$key": "product",
      "gap": 3,
      "align": "center",
      "children": [
        {
          "$type": "Image",
          "$key": "thumb",
          "src": asset("portrait-3.jpg"),
          "alt": "Mechanical keyboard",
          "size": "sm"
        },
        {
          "$type": "Col",
          "$key": "info",
          "gap": 0,
          "children": [
            {
              "$type": "Text",
              "$key": "title",
              "value": "Mechanical Keyboard, Tactile",
              "weight": "medium"
            },
            {
              "$type": "Caption",
              "$key": "qty",
              "value": "Qty 1"
            }
          ]
        }
      ]
    },
    {
      "$type": "Divider",
      "$key": "divider"
    },
    {
      "$type": "Col",
      "$key": "facts",
      "gap": 2,
      "children": [
        {
          "$type": "Fact",
          "$key": "delivery",
          "label": "Estimated delivery",
          "value": "July 29 to August 1"
        },
        {
          "$type": "Fact",
          "$key": "seller",
          "label": "Sold by",
          "value": "Northwind Supply Co."
        },
        {
          "$type": "Fact",
          "$key": "paid",
          "label": "Paid",
          "value": "$149.00"
        }
      ]
    },
    {
      "$type": "Button",
      "$key": "details",
      "label": "View details",
      "buttonStyle": "outline",
      "$action": {
        "type": "view_order_details"
      }
    }
  ]
};

export function GenerativeReceiptSpecimen() {
  return <GenerativeUI {...id("generative-receipt")} spec={GENERATIVE_RECEIPT} />;
}

// Weekly active users (www.assistant-ui.com/elements/generative-chart-area)
const GENERATIVE_CHART_AREA = {
  "$type": "Card",
  "title": "Weekly active users",
  "children": [
    {
      "$type": "Chart",
      "$key": "chart",
      "variant": "area",
      "stacked": true,
      "showAxis": true,
      "showLegend": true,
      "series": [
        {
          "label": "New users",
          "data": [
            {
              "label": "Mon",
              "value": 320
            },
            {
              "label": "Tue",
              "value": 410
            },
            {
              "label": "Wed",
              "value": 380
            },
            {
              "label": "Thu",
              "value": 460
            },
            {
              "label": "Fri",
              "value": 520
            },
            {
              "label": "Sat",
              "value": 300
            },
            {
              "label": "Sun",
              "value": 260
            }
          ]
        },
        {
          "label": "Returning users",
          "data": [
            {
              "label": "Mon",
              "value": 890
            },
            {
              "label": "Tue",
              "value": 910
            },
            {
              "label": "Wed",
              "value": 940
            },
            {
              "label": "Thu",
              "value": 980
            },
            {
              "label": "Fri",
              "value": 1020
            },
            {
              "label": "Sat",
              "value": 760
            },
            {
              "label": "Sun",
              "value": 700
            }
          ]
        }
      ]
    }
  ]
};

export function GenerativeChartAreaSpecimen() {
  return <GenerativeUI {...id("generative-chart-area")} spec={GENERATIVE_CHART_AREA} />;
}

// Player card (www.assistant-ui.com/elements/generative-player-card)
const GENERATIVE_PLAYER_CARD = {
  "$type": "Card",
  "children": [
    {
      "$type": "Header",
      "$key": "name",
      "text": "Marcus Chen",
      "size": "lg"
    },
    {
      "$type": "Caption",
      "$key": "position",
      "value": "Point Guard · #23"
    },
    {
      "$type": "Row",
      "$key": "stats",
      "justify": "between",
      "children": [
        {
          "$type": "Col",
          "$key": "pts",
          "align": "center",
          "gap": 1,
          "children": [
            {
              "$type": "Text",
              "$key": "value",
              "value": "24.6",
              "size": "2xl",
              "weight": "bold"
            },
            {
              "$type": "Caption",
              "$key": "label",
              "value": "PPG"
            }
          ]
        },
        {
          "$type": "Col",
          "$key": "ast",
          "align": "center",
          "gap": 1,
          "children": [
            {
              "$type": "Text",
              "$key": "value",
              "value": "8.1",
              "size": "2xl",
              "weight": "bold"
            },
            {
              "$type": "Caption",
              "$key": "label",
              "value": "AST"
            }
          ]
        },
        {
          "$type": "Col",
          "$key": "reb",
          "align": "center",
          "gap": 1,
          "children": [
            {
              "$type": "Text",
              "$key": "value",
              "value": "5.3",
              "size": "2xl",
              "weight": "bold"
            },
            {
              "$type": "Caption",
              "$key": "label",
              "value": "REB"
            }
          ]
        },
        {
          "$type": "Col",
          "$key": "eff",
          "align": "center",
          "gap": 1,
          "children": [
            {
              "$type": "Text",
              "$key": "value",
              "value": "27.9",
              "size": "2xl",
              "weight": "bold"
            },
            {
              "$type": "Caption",
              "$key": "label",
              "value": "EFF"
            }
          ]
        }
      ]
    }
  ]
};

export function GenerativePlayerCardSpecimen() {
  return <GenerativeUI {...id("generative-player-card")} spec={GENERATIVE_PLAYER_CARD} />;
}

// Conference session (www.assistant-ui.com/elements/generative-event-session)
const GENERATIVE_EVENT_SESSION = {
  "$type": "Card",
  "children": [
    {
      "$type": "Caption",
      "$key": "kicker",
      "value": "TRACK 2 · AI ENGINEERING"
    },
    {
      "$type": "Header",
      "$key": "title",
      "text": "Building Reliable Agent Loops",
      "size": "md"
    },
    {
      "$type": "Text",
      "$key": "description",
      "value": "A practical look at retries, tool-call verification, and human-in-the-loop patterns for production agents.",
      "size": "sm",
      "color": "secondary"
    },
    {
      "$type": "Row",
      "$key": "meta",
      "gap": 3,
      "children": [
        {
          "$type": "Caption",
          "$key": "location",
          "value": "Hall B"
        },
        {
          "$type": "Caption",
          "$key": "time",
          "value": "2:30 PM to 3:15 PM"
        }
      ]
    },
    {
      "$type": "Divider",
      "$key": "divider"
    },
    {
      "$type": "Row",
      "$key": "speaker-1",
      "justify": "between",
      "align": "center",
      "children": [
        {
          "$type": "Row",
          "$key": "info",
          "align": "center",
          "children": [
            {
              "$type": "Image",
              "$key": "avatar",
              "src": asset("portrait-2.jpg"),
              "alt": "Priya Nair",
              "size": "sm",
              "round": true
            },
            {
              "$type": "Col",
              "$key": "text",
              "gap": 0,
              "children": [
                {
                  "$type": "Text",
                  "$key": "name",
                  "value": "Priya Nair",
                  "weight": "medium"
                },
                {
                  "$type": "Caption",
                  "$key": "title",
                  "value": "Staff Engineer, Agentbase"
                }
              ]
            }
          ]
        },
        {
          "$type": "Button",
          "$key": "view",
          "label": "View",
          "buttonStyle": "outline",
          "$action": {
            "type": "view_speaker",
            "speakerId": "priya-nair"
          }
        }
      ]
    },
    {
      "$type": "Row",
      "$key": "speaker-2",
      "justify": "between",
      "align": "center",
      "children": [
        {
          "$type": "Row",
          "$key": "info",
          "align": "center",
          "children": [
            {
              "$type": "Image",
              "$key": "avatar",
              "src": asset("portrait-3.jpg"),
              "alt": "Devon Brooks",
              "size": "sm",
              "round": true
            },
            {
              "$type": "Col",
              "$key": "text",
              "gap": 0,
              "children": [
                {
                  "$type": "Text",
                  "$key": "name",
                  "value": "Devon Brooks",
                  "weight": "medium"
                },
                {
                  "$type": "Caption",
                  "$key": "title",
                  "value": "Founding Engineer, Agentbase"
                }
              ]
            }
          ]
        },
        {
          "$type": "Button",
          "$key": "view",
          "label": "View",
          "buttonStyle": "outline",
          "$action": {
            "type": "view_speaker",
            "speakerId": "devon-brooks"
          }
        }
      ]
    }
  ]
};

export function GenerativeEventSessionSpecimen() {
  return <GenerativeUI {...id("generative-event-session")} spec={GENERATIVE_EVENT_SESSION} />;
}

// Confirm dialog (www.assistant-ui.com/elements/generative-notify-confirm)
const GENERATIVE_NOTIFY_CONFIRM = {
  "$type": "Card",
  "children": [
    {
      "$type": "Header",
      "$key": "title",
      "text": "Delete this file?",
      "size": "md"
    },
    {
      "$type": "Text",
      "$key": "question",
      "value": "This action cannot be undone. Are you sure you want to continue?",
      "size": "sm",
      "color": "secondary"
    },
    {
      "$type": "Row",
      "$key": "actions",
      "justify": "end",
      "children": [
        {
          "$type": "Button",
          "$key": "no",
          "label": "No",
          "buttonStyle": "outline",
          "$action": {
            "type": "cancel_delete"
          }
        },
        {
          "$type": "Button",
          "$key": "yes",
          "label": "Yes",
          "buttonStyle": "primary",
          "$action": {
            "type": "confirm_delete"
          }
        }
      ]
    }
  ]
};

export function GenerativeNotifyConfirmSpecimen() {
  return <GenerativeUI {...id("generative-notify-confirm")} spec={GENERATIVE_NOTIFY_CONFIRM} />;
}

// Response time (www.assistant-ui.com/elements/generative-chart-line)
const GENERATIVE_CHART_LINE = {
  "$type": "Card",
  "title": "Response time (p50)",
  "children": [
    {
      "$type": "Chart",
      "$key": "chart",
      "variant": "line",
      "showAxis": true,
      "data": [
        {
          "label": "12a",
          "value": 120
        },
        {
          "label": "4a",
          "value": 98
        },
        {
          "label": "8a",
          "value": 210
        },
        {
          "label": "12p",
          "value": 340
        },
        {
          "label": "4p",
          "value": 280
        },
        {
          "label": "8p",
          "value": 190
        }
      ]
    }
  ]
};

export function GenerativeChartLineSpecimen() {
  return <GenerativeUI {...id("generative-chart-line")} spec={GENERATIVE_CHART_LINE} />;
}

// Create task (www.assistant-ui.com/elements/generative-create-task)
const GENERATIVE_CREATE_TASK = {
  "$type": "Form",
  "$action": {
    "type": "create_task"
  },
  "children": [
    {
      "$type": "Input",
      "$key": "title",
      "name": "title",
      "label": "Title",
      "placeholder": "Task title"
    },
    {
      "$type": "Input",
      "$key": "description",
      "name": "description",
      "label": "Description",
      "multiline": true,
      "placeholder": "Add more detail..."
    },
    {
      "$type": "DatePicker",
      "$key": "due",
      "name": "dueDate",
      "label": "Due date"
    },
    {
      "$type": "Button",
      "$key": "create",
      "label": "Create task",
      "buttonStyle": "primary",
      "block": true,
      "submit": true
    }
  ]
};

export function GenerativeCreateTaskSpecimen() {
  return <GenerativeUI {...id("generative-create-task")} spec={GENERATIVE_CREATE_TASK} />;
}

// Software purchase (www.assistant-ui.com/elements/generative-software-purchase)
const GENERATIVE_SOFTWARE_PURCHASE = {
  "$type": "Card",
  "title": "Purchase Pro plan",
  "asForm": true,
  "confirm": {
    "label": "Confirm",
    "$action": {
      "type": "confirm_purchase"
    }
  },
  "cancel": {
    "label": "Discard"
  },
  "children": [
    {
      "$type": "Input",
      "$key": "purpose",
      "name": "purpose",
      "label": "What is it for?",
      "placeholder": "e.g. Engineering team"
    },
    {
      "$type": "Row",
      "$key": "dates",
      "gap": 3,
      "children": [
        {
          "$type": "DatePicker",
          "$key": "start",
          "name": "startDate",
          "label": "Start date"
        },
        {
          "$type": "DatePicker",
          "$key": "end",
          "name": "endDate",
          "label": "Renewal date"
        }
      ]
    },
    {
      "$type": "Row",
      "$key": "selects",
      "gap": 3,
      "children": [
        {
          "$type": "Select",
          "$key": "seats",
          "name": "seats",
          "label": "Volume",
          "placeholder": "Seats",
          "options": [
            {
              "label": "5 seats",
              "value": "5"
            },
            {
              "label": "10 seats",
              "value": "10"
            },
            {
              "label": "25 seats",
              "value": "25"
            },
            {
              "label": "50 seats",
              "value": "50"
            }
          ]
        },
        {
          "$type": "Select",
          "$key": "frequency",
          "name": "frequency",
          "label": "Frequency",
          "placeholder": "Billing",
          "options": [
            {
              "label": "Monthly",
              "value": "monthly"
            },
            {
              "label": "Annual",
              "value": "annual"
            }
          ]
        }
      ]
    },
    {
      "$type": "Divider",
      "$key": "divider"
    },
    {
      "$type": "Fact",
      "$key": "total",
      "label": "Total amount",
      "value": "$125 per month"
    }
  ]
};

export function GenerativeSoftwarePurchaseSpecimen() {
  return <GenerativeUI {...id("generative-software-purchase")} spec={GENERATIVE_SOFTWARE_PURCHASE} />;
}

// Support tickets (www.assistant-ui.com/elements/generative-chart-bars)
const GENERATIVE_CHART_BARS = {
  "$type": "Card",
  "title": "Support tickets by channel",
  "children": [
    {
      "$type": "Chart",
      "$key": "chart",
      "variant": "bar",
      "stacked": true,
      "showAxis": true,
      "showLegend": true,
      "series": [
        {
          "label": "Email",
          "data": [
            {
              "label": "W1",
              "value": 42
            },
            {
              "label": "W2",
              "value": 38
            },
            {
              "label": "W3",
              "value": 51
            },
            {
              "label": "W4",
              "value": 35
            }
          ]
        },
        {
          "label": "Chat",
          "data": [
            {
              "label": "W1",
              "value": 28
            },
            {
              "label": "W2",
              "value": 33
            },
            {
              "label": "W3",
              "value": 25
            },
            {
              "label": "W4",
              "value": 40
            }
          ]
        },
        {
          "label": "Phone",
          "data": [
            {
              "label": "W1",
              "value": 12
            },
            {
              "label": "W2",
              "value": 9
            },
            {
              "label": "W3",
              "value": 15
            },
            {
              "label": "W4",
              "value": 11
            }
          ]
        }
      ]
    }
  ]
};

export function GenerativeChartBarsSpecimen() {
  return <GenerativeUI {...id("generative-chart-bars")} spec={GENERATIVE_CHART_BARS} />;
}
