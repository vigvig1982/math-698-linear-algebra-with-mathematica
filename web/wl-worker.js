/* The generated book embeds these fixed worker scripts as a single resource.
   The editor sends the student's source only as a string message. */
self.onmessage = event => {
  if (typeof event.data !== "string") return;
  self.postMessage(runWL(event.data));
};
