// First content script, in every frame: it only sets things up. What costs something waits for the
// frames where dark mode goes on.
(() => {
  globalThis.sobrio = globalThis.sobrio || {};

  // sobrio's own messages. Not touched until there is one: the first touch of chrome.runtime makes
  // Firefox build that API there, and most frames send nothing.
  sobrio.send = (message) => chrome.runtime.sendMessage(message);

  // darkreader.js is the npm package as it comes: a bundle that hands its code to an AMD define, where
  // there is one, instead of running it. This one keeps the code and page.js runs it the first time
  // dark mode goes on in the frame (sobrio.darkReader). Many frames never do (a site with a dark theme
  // of its own, one that is turned off, a frame without area), and running it was half of what
  // sobrio costs each frame as it starts: 5 to 7 ms.
  globalThis.define = Object.assign((dependencies, factory) => {
    delete globalThis.define;
    let engine = null;
    sobrio.darkReader = () => {
      if (!engine) {
        const exported = {};
        factory(exported);
        engine = exported;
      }
      return engine;
    };
  }, { amd: {} });
})();
