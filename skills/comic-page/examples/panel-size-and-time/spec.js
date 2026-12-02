window.COMIC = {
  format: "9:16",
  theme: "paper",
  subtitle: "Comics 101 · Pacing",
  title: "Panel size controls time",
  grid: [1, 3, 1],
  rowHeights: [1.1, 0.8, 1.5],
  panels: [
    {
      label: "Wide: rooftop at dusk",
      caption: "A wide opening panel gives readers a moment to settle in and look around.",
      balloons: [
        { kind: "caption", text: "The city never slept. Neither did Maya.", at: [0.3, 0.2], w: 0.4 }
      ]
    },
    {
      label: "Close: eyes",
      caption: "Then three thin panels in a row. They read fast, like beats on a drum.",
      balloons: [ { text: "Wait...", at: [0.5, 0.22], tail: [0.5, 0.55], w: 0.8 } ]
    },
    {
      label: "Close: hand",
      caption: "Each one is a split second.",
      balloons: [ { kind: "shout", text: "Tap", at: [0.5, 0.25], w: 0.7, size: 0.9 } ]
    },
    {
      label: "Close: shadow",
      caption: "Small panels speed time up.",
      balloons: [ { kind: "thought", text: "Not alone.", at: [0.5, 0.22], tail: [0.4, 0.6], w: 0.8 } ]
    },
    {
      label: "Big: the leap",
      caption: "Then a big panel slows everything down. The bigger the panel, the longer readers linger.",
      balloons: [ { kind: "shout", text: "Now!", at: [0.28, 0.22], tail: [0.45, 0.55] } ]
    }
  ],
  outro: { text: "Plan panel sizes like a drummer plans a beat.", showPath: true }
};
