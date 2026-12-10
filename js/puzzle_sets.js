// The four puzzles: the light, the chair, the tools, the X-ray machine. X, Y: each piece's middle in the finished machine, in the art's own px (y down).
// v: its voice clips (voice/<v>.mp3 = its name, voice/line_<v>.mp3 = what it does). cover: the pieces it hides (it stays see-through until they are in).
// Chair and tools pieces are the 91 app puzzle's (the chair's inside pieces, tank to computer, are cut from the movie by make_chair_inside.py); light and X-ray pieces are cut from the movie's drawings by make_pieces.py.
export const SETS = {
 "light": {
  "name": "dental light",
  "pieces": [
   {
    "key": "light-arm",
    "v": "light-arm",
    "name": "Arm",
    "line": "The arm holds the light up and lets it swing over you.",
    "X": 2191.5,
    "Y": 483.0,
    "w": 829,
    "h": 618,
    "z": 1
   },
   {
    "key": "light-hub",
    "v": "light-joint",
    "name": "Joint",
    "line": "The joint lets the light tip and turn.",
    "X": 1800.0,
    "Y": 730.0,
    "w": 260,
    "h": 208,
    "z": 2
   },
   {
    "key": "light-chip1",
    "v": "light-led",
    "name": "LED",
    "line": "An LED is a tiny chip. When electricity runs through it, it glows.",
    "X": 1632.0,
    "Y": 904.0,
    "w": 100,
    "h": 60,
    "z": 3
   },
   {
    "key": "light-chip2",
    "v": "light-led",
    "name": "LED",
    "line": "An LED is a tiny chip. When electricity runs through it, it glows.",
    "X": 1800.0,
    "Y": 904.0,
    "w": 100,
    "h": 60,
    "z": 3
   },
   {
    "key": "light-chip3",
    "v": "light-led",
    "name": "LED",
    "line": "An LED is a tiny chip. When electricity runs through it, it glows.",
    "X": 1968.0,
    "Y": 904.0,
    "w": 100,
    "h": 60,
    "z": 3
   },
   {
    "key": "light-shade",
    "v": "light-shade",
    "name": "Shade",
    "line": "The shade aims all the little lights at your teeth.",
    "X": 1800.0,
    "Y": 815.6,
    "w": 612,
    "h": 141,
    "z": 4
   },
   {
    "key": "light-rim",
    "v": "light-rim",
    "name": "Rim",
    "line": "The rim holds the lenses in a row.",
    "X": 1800.0,
    "Y": 892.0,
    "w": 644,
    "h": 68,
    "z": 5,
    "cover": [
     "light-chip1",
     "light-chip2",
     "light-chip3"
    ]
   },
   {
    "key": "light-lens1",
    "v": "light-lens",
    "name": "Lens",
    "line": "The lens spreads the light out, soft and even.",
    "X": 1632.0,
    "Y": 924.0,
    "w": 156,
    "h": 84,
    "z": 6,
    "cover": [
     "light-chip1"
    ]
   },
   {
    "key": "light-lens2",
    "v": "light-lens",
    "name": "Lens",
    "line": "The lens spreads the light out, soft and even.",
    "X": 1800.0,
    "Y": 924.0,
    "w": 156,
    "h": 84,
    "z": 6,
    "cover": [
     "light-chip2"
    ]
   },
   {
    "key": "light-lens3",
    "v": "light-lens",
    "name": "Lens",
    "line": "The lens spreads the light out, soft and even.",
    "X": 1968.0,
    "Y": 924.0,
    "w": 156,
    "h": 84,
    "z": 6,
    "cover": [
     "light-chip3"
    ]
   }
  ]
 },
 "chair": {
  "name": "dentist chair",
  "pieces": [
   {
    "key": "wires",
    "v": "wires",
    "name": "Wires",
    "line": "The wires carry the computer’s messages to the motor and the valve.",
    "X": -231.5,
    "Y": -117.3,
    "w": 797,
    "h": 147,
    "z": 6.5
   },
   {
    "key": "lift-piston",
    "v": "lift-piston",
    "name": "Lift piston",
    "line": "The lift piston pushes the whole chair up.",
    "X": -426.0,
    "Y": -237.8,
    "w": 166,
    "h": 398,
    "z": 7
   },
   {
    "key": "chair-base",
    "v": "chair-base",
    "name": "Chair base",
    "line": "The base holds the chair up. The piston hides inside it.",
    "X": -426.0,
    "Y": -284.8,
    "w": 308,
    "h": 308,
    "z": 8,
    "cover": [
     "lift-piston",
     "wires"
    ]
   },
   {
    "key": "pipe",
    "v": "pipe",
    "name": "Pipe",
    "line": "The pipe carries the oil from the tank to the piston.",
    "X": -593.0,
    "Y": -84.8,
    "w": 246,
    "h": 34,
    "z": 8.2
   },
   {
    "key": "oil-tank",
    "v": "oil-tank",
    "name": "Oil tank",
    "line": "The oil tank holds the oil that lifts the chair.",
    "X": -744.0,
    "Y": -100.8,
    "w": 108,
    "h": 108,
    "z": 8.5
   },
   {
    "key": "motor",
    "v": "motor",
    "name": "Motor",
    "line": "The motor spins the pump.",
    "X": -660.0,
    "Y": -122.8,
    "w": 96,
    "h": 52,
    "z": 8.5
   },
   {
    "key": "pump",
    "v": "pump",
    "name": "Pump",
    "line": "The pump pushes the oil along its pipe.",
    "X": -666.0,
    "Y": -84.8,
    "w": 64,
    "h": 64,
    "z": 8.5
   },
   {
    "key": "valve",
    "v": "valve",
    "name": "Valve",
    "line": "The valve opens to let the oil through.",
    "X": -546.0,
    "Y": -94.8,
    "w": 60,
    "h": 76,
    "z": 8.5
   },
   {
    "key": "computer",
    "v": "computer",
    "name": "Computer",
    "line": "The little computer listens to the foot pedal.",
    "X": -182.0,
    "Y": -116.8,
    "w": 132,
    "h": 68,
    "z": 8.5
   },
   {
    "key": "foot-plate",
    "v": "foot-plate",
    "name": "Foot plate",
    "line": "The foot plate keeps the chair steady on the floor.",
    "X": -426.0,
    "Y": -94.8,
    "w": 818,
    "h": 142,
    "z": 9,
    "cover": [
     "oil-tank",
     "motor",
     "pump",
     "valve",
     "computer",
     "pipe",
     "wires"
    ]
   },
   {
    "key": "foot-pedal",
    "v": "foot-pedal",
    "name": "Foot pedal",
    "line": "The foot pedal has three buttons: up, lean back, and down.",
    "X": 314.0,
    "Y": -70.8,
    "w": 332,
    "h": 88,
    "z": 10
   },
   {
    "key": "leg-rest",
    "v": "leg-rest",
    "name": "Leg rest",
    "line": "The leg rest holds your legs up.",
    "X": -73.4,
    "Y": -324.6,
    "w": 451,
    "h": 650,
    "z": 11
   },
   {
    "key": "seat",
    "v": "seat",
    "name": "Seat",
    "line": "The seat is where you sit.",
    "X": -446.0,
    "Y": -536.6,
    "w": 666,
    "h": 226,
    "z": 12
   },
   {
    "key": "backrest",
    "v": "backrest",
    "name": "Backrest",
    "line": "The backrest tips back so you can lie down.",
    "X": -738.5,
    "Y": -854.2,
    "w": 291,
    "h": 861,
    "z": 13
   },
   {
    "key": "headrest",
    "v": "headrest",
    "name": "Headrest",
    "line": "The headrest holds your head still.",
    "X": -796.4,
    "Y": -1221.7,
    "w": 253,
    "h": 416,
    "z": 14
   }
  ]
 },
 "tools": {
  "name": "dentist tools",
  "pieces": [
   {
    "key": "suction-tube",
    "v": "suction-tube",
    "name": "Tube",
    "line": "",
    "X": 621.0,
    "Y": -499.5,
    "w": 554,
    "h": 671,
    "z": 14.0
   },
   {
    "key": "stand-water",
    "v": "water-tube",
    "name": "Water tube",
    "line": "",
    "X": 492.0,
    "Y": -538.0,
    "w": 386,
    "h": 652,
    "z": 14.1
   },
   {
    "key": "stand-air",
    "v": "air-tube",
    "name": "Air tube",
    "line": "",
    "X": 518.0,
    "Y": -502.0,
    "w": 390,
    "h": 692,
    "z": 14.2
   },
   {
    "key": "water-bottle",
    "v": "water-bottle",
    "name": "Water bottle",
    "line": "",
    "X": 596.0,
    "Y": -268.5,
    "w": 88,
    "h": 133,
    "z": 14.3
   },
   {
    "key": "waste-bottle",
    "v": "waste-bottle",
    "name": "Waste bottle",
    "line": "",
    "X": 832.0,
    "Y": -268.5,
    "w": 88,
    "h": 133,
    "z": 14.4
   },
   {
    "key": "suction-pump",
    "v": "suction-pump",
    "name": "Suction pump",
    "line": "",
    "X": 803.0,
    "Y": -134.0,
    "w": 146,
    "h": 118,
    "z": 14.5
   },
   {
    "key": "compressor",
    "v": "compressor",
    "name": "Compressor",
    "line": "",
    "X": 632.0,
    "Y": -148.5,
    "w": 168,
    "h": 61,
    "z": 14.6
   },
   {
    "key": "tool-stand",
    "v": "tool-stand",
    "name": "Tool stand",
    "line": "",
    "X": 534.0,
    "Y": -436.5,
    "w": 748,
    "h": 821,
    "z": 15,
    "cover": [
     "suction-tube",
     "stand-water",
     "stand-air",
     "water-bottle",
     "waste-bottle",
     "suction-pump",
     "compressor"
    ]
   },
   {
    "key": "tool-tray",
    "v": "tool-tray",
    "name": "Tool tray",
    "line": "The tray keeps every tool in its place.",
    "X": 304.1,
    "Y": -826.7,
    "w": 862,
    "h": 334,
    "z": 16
   },
   {
    "key": "mirror",
    "v": "mirror",
    "name": "Mirror",
    "line": "The little mirror lets the dentist see behind your teeth.",
    "X": 105.0,
    "Y": -1012.7,
    "w": 390,
    "h": 156,
    "z": 17
   },
   {
    "key": "water-tube",
    "v": "water-tube",
    "name": "Water tube",
    "line": "",
    "X": 322.0,
    "Y": -1024.5,
    "w": 24,
    "h": 313,
    "z": 17.5
   },
   {
    "key": "air-tube",
    "v": "air-tube",
    "name": "Air tube",
    "line": "",
    "X": 296.0,
    "Y": -1024.5,
    "w": 24,
    "h": 313,
    "z": 17.5
   },
   {
    "key": "squirter",
    "v": "squirter",
    "name": "Squirter",
    "line": "The squirter sprays water and air.",
    "X": 313.5,
    "Y": -1099.1,
    "w": 139,
    "h": 471,
    "z": 18,
    "cover": [
     "water-tube",
     "air-tube"
    ]
   },
   {
    "key": "straw",
    "v": "straw",
    "name": "Straw",
    "line": "The straw drinks up the water.",
    "X": 462.0,
    "Y": -1104.7,
    "w": 138,
    "h": 482,
    "z": 19
   },
   {
    "key": "shaft",
    "v": "shaft",
    "name": "Shaft",
    "line": "",
    "X": 646.0,
    "Y": -1090.5,
    "w": 24,
    "h": 205,
    "z": 19.4
   },
   {
    "key": "pol-motor",
    "v": "motor",
    "name": "Motor",
    "line": "",
    "X": 646.0,
    "Y": -948.5,
    "w": 68,
    "h": 125,
    "z": 19.5
   },
   {
    "key": "gears",
    "v": "gears",
    "name": "Gears",
    "line": "",
    "X": 633.0,
    "Y": -1208.5,
    "w": 74,
    "h": 81,
    "z": 19.6
   },
   {
    "key": "polisher",
    "v": "polisher",
    "name": "Polisher",
    "line": "The polisher spins to make your teeth shiny.",
    "X": 600.5,
    "Y": -1111.2,
    "w": 197,
    "h": 495,
    "z": 20,
    "cover": [
     "pol-motor",
     "shaft",
     "gears"
    ]
   }
  ]
 },
 "xray": {
  "name": "X-ray machine",
  "pieces": [
   {
    "key": "xray-base",
    "v": "xray-base",
    "name": "Base",
    "line": "The heavy base keeps the machine from tipping over.",
    "X": 2260.0,
    "Y": 1636.0,
    "w": 356,
    "h": 124,
    "z": 2
   },
   {
    "key": "xray-wheel1",
    "v": "xray-wheel",
    "name": "Wheel",
    "line": "The wheels roll the machine over to the chair.",
    "X": 2100.0,
    "Y": 1708.0,
    "w": 92,
    "h": 92,
    "z": 1
   },
   {
    "key": "xray-wheel2",
    "v": "xray-wheel",
    "name": "Wheel",
    "line": "The wheels roll the machine over to the chair.",
    "X": 2420.0,
    "Y": 1708.0,
    "w": 92,
    "h": 92,
    "z": 1
   },
   {
    "key": "xray-column",
    "v": "xray-column",
    "name": "Column",
    "line": "The tall column carries the arm up high.",
    "X": 2260.0,
    "Y": 1028.0,
    "w": 156,
    "h": 1164,
    "z": 3
   },
   {
    "key": "xray-arm",
    "v": "xray-arm",
    "name": "Arm",
    "line": "The jointed arm reaches the head over to your cheek.",
    "X": 2321.6,
    "Y": 256.4,
    "w": 467,
    "h": 811,
    "z": 4
   },
   {
    "key": "xray-tube",
    "v": "xray-tube",
    "name": "X-ray tube",
    "line": "The X-ray tube makes the X-rays, a light our eyes can’t see.",
    "X": 2366.0,
    "Y": 152.0,
    "w": 194,
    "h": 204,
    "z": 5
   },
   {
    "key": "xray-head",
    "v": "xray-head",
    "name": "Head",
    "line": "The head aims the X-rays at just one spot.",
    "X": 2358.4,
    "Y": 164.4,
    "w": 341,
    "h": 351,
    "z": 6,
    "cover": [
     "xray-tube"
    ]
   },
   {
    "key": "xray-screen",
    "v": "xray-screen",
    "name": "Screen",
    "line": "The screen shows the picture of your teeth.",
    "X": 2936.0,
    "Y": 1218.0,
    "w": 488,
    "h": 1064,
    "z": 2
   },
   {
    "key": "xray-beam",
    "v": "xray-beam",
    "name": "X-ray beam",
    "line": "The X-ray beam shoots out of the head, straight at the tooth.",
    "X": 1989.0,
    "Y": 499.6,
    "w": 510,
    "h": 453,
    "z": 4.5
   }
  ]
 }
};
