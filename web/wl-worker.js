/* The generated book embeds these fixed worker scripts as a single resource.
   The editor sends the student's source only as a string message. */
self.onmessage = event => {
  const msg=event.data;
  if(typeof msg==="string") self.postMessage(runWL(msg));
  else if(typeof msg?.source==="string")self.postMessage(runWL(msg.source,msg.controls));
};
