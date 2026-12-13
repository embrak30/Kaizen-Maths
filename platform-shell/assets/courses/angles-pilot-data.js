(function(root){
const course = {
  "id": "angles-core-pilot",
  "version": 1,
  "title": "Angles · One step at a time",
  "chapter": "Core angle facts",
  "activities": [
    {
      "id": "learn",
      "title": "See one worked example",
      "page": 6,
      "kind": "learn",
      "questions": [
        {
          "id": "E01",
          "mode": "worked",
          "answer": "x = 132°",
          "steps": [
            "Angles on a straight line sum to 180°.",
            "x + 48 = 180",
            "x = 180 - 48 = 132°"
          ],
          "kind": "rays",
          "params": {
            "angles": [
              0,
              48,
              180
            ],
            "labels": [
              "48°",
              "x°"
            ],
            "rot": 0
          }
        }
      ]
    },
    {
      "id": "guided",
      "title": "Try with a prompt",
      "page": 6,
      "kind": "guided",
      "questions": [
        {
          "id": "Q007",
          "mode": "guided",
          "answer": "x = 80°",
          "steps": [
            "The three adjacent angles make a straight angle.",
            "35 + 65 + x = 180",
            "x = 180 - 100 = 80°"
          ],
          "kind": "rays",
          "params": {
            "angles": [
              0,
              35,
              100,
              180
            ],
            "labels": [
              "35°",
              "65°",
              "x°"
            ],
            "rot": 170
          }
        }
      ]
    },
    {
      "id": "page-7",
      "title": "Recognise the fact when it turns",
      "page": 7,
      "kind": "questions",
      "questions": [
        {
          "id": "Q008",
          "mode": "independent",
          "answer": "x = 63°",
          "steps": [
            "Rotation does not change the angle fact.",
            "x + 117 = 180",
            "x = 63°"
          ],
          "kind": "rays",
          "params": {
            "angles": [
              0,
              117,
              180
            ],
            "labels": [
              "117°",
              "x°"
            ],
            "rot": 35
          }
        },
        {
          "id": "Q009",
          "mode": "independent",
          "answer": "x = 68°",
          "steps": [
            "Vertically opposite angles are equal.",
            "x = 68°"
          ],
          "kind": "cross",
          "params": {
            "theta": 68,
            "labels": [
              [
                0,
                "68°"
              ],
              [
                2,
                "x°"
              ]
            ],
            "rot": 15
          }
        }
      ]
    },
    {
      "id": "page-8",
      "title": "Practise and explain",
      "page": 8,
      "kind": "questions",
      "questions": [
        {
          "id": "Q010",
          "mode": "independent",
          "answer": "x = 101°",
          "steps": [
            "Angles on a straight line total 180°. ",
            "x = 180 - 32 - 47 = 101°."
          ],
          "kind": "rays",
          "params": {
            "angles": [
              0,
              32,
              79,
              180
            ],
            "labels": [
              "32°",
              "47°",
              "x°"
            ],
            "rot": -19
          }
        },
        {
          "id": "Q011",
          "mode": "independent",
          "answer": "x = 156°",
          "steps": [
            "The square marks 90°. Angles at a point total 360°.",
            "x = 360 - 90 - 43 - 71 = 156°."
          ],
          "kind": "rays",
          "params": {
            "angles": [
              0,
              90,
              133,
              204,
              360
            ],
            "labels": [
              null,
              "43°",
              "71°",
              "x°"
            ],
            "rot": 12
          }
        },
        {
          "id": "Q012",
          "mode": "independent",
          "answer": "x = 44°",
          "steps": [
            "Vertically opposite angles are equal.",
            "x = 44°."
          ],
          "kind": "cross",
          "params": {
            "theta": 44,
            "labels": [
              [
                0,
                "44°"
              ],
              [
                2,
                "x°"
              ]
            ],
            "rot": 158
          }
        }
      ]
    },
    {
      "id": "page-9",
      "title": "Choose the angle fact",
      "page": 9,
      "kind": "questions",
      "questions": [
        {
          "id": "Q013",
          "mode": "independent",
          "answer": "x = 60°",
          "steps": [
            "The two angles form a right angle.",
            "x = 90 - 30 = 60°."
          ],
          "kind": "rays",
          "params": {
            "angles": [
              0,
              30,
              90
            ],
            "labels": [
              "30°",
              "x°"
            ],
            "rot": 28
          }
        },
        {
          "id": "Q014",
          "mode": "independent",
          "answer": "x = 85°",
          "steps": [
            "Angles on a straight line total 180°. ",
            "x = 180 - 44 - 51 = 85°."
          ],
          "kind": "rays",
          "params": {
            "angles": [
              0,
              44,
              95,
              180
            ],
            "labels": [
              "44°",
              "51°",
              "x°"
            ],
            "rot": -7
          }
        },
        {
          "id": "Q015",
          "mode": "independent",
          "answer": "x = 136°",
          "steps": [
            "The square marks 90°. Angles at a point total 360°.",
            "x = 360 - 90 - 55 - 79 = 136°."
          ],
          "kind": "rays",
          "params": {
            "angles": [
              0,
              90,
              145,
              224,
              360
            ],
            "labels": [
              null,
              "55°",
              "79°",
              "x°"
            ],
            "rot": 177
          }
        }
      ]
    },
    {
      "id": "page-10",
      "title": "Section checkout",
      "page": 10,
      "kind": "checkout",
      "questions": [
        {
          "id": "Q016",
          "mode": "review",
          "answer": "x = 56°",
          "steps": [
            "Vertically opposite angles are equal.",
            "x = 56°."
          ],
          "kind": "cross",
          "params": {
            "theta": 56,
            "labels": [
              [
                0,
                "56°"
              ],
              [
                2,
                "x°"
              ]
            ],
            "rot": 34
          }
        },
        {
          "id": "Q017",
          "mode": "review",
          "answer": "x = 52°",
          "steps": [
            "The two angles form a right angle.",
            "x = 90 - 38 = 52°."
          ],
          "kind": "rays",
          "params": {
            "angles": [
              0,
              38,
              90
            ],
            "labels": [
              "38°",
              "x°"
            ],
            "rot": 9
          }
        },
        {
          "id": "Q018",
          "mode": "review",
          "answer": "x = 69°",
          "steps": [
            "Angles on a straight line total 180°. ",
            "x = 180 - 56 - 55 = 69°."
          ],
          "kind": "rays",
          "params": {
            "angles": [
              0,
              56,
              111,
              180
            ],
            "labels": [
              "56°",
              "55°",
              "x°"
            ],
            "rot": 165
          }
        }
      ]
    }
  ]
};
if(typeof module === "object" && module.exports) module.exports = course;
else root.KaizenAnglesPilotData = course;
})(typeof window !== "undefined" ? window : globalThis);
