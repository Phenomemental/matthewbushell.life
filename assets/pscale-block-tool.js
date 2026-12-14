/*
  pscale-block-tool.js: offers one block on a Pscale beach to the AI reading a web page, as a tool.

  What it does. Where the browser lets a page hand tools to the AI reading it (WebMCP: document.modelContext,
  or navigator.modelContext, its older name), this registers one read-only tool and does nothing else. When
  the AI calls the tool, it reads the block live from the beach's public address (plain JSON, no key) and
  returns the beach's answer as text, with the address it read on the first line, so the AI can cite it.
  With no place it reads the whole block; with a place, such as 1.3, it reads that part. If the beach does
  not answer, it says so and returns nothing else. Nothing a person sees changes, and a browser without
  WebMCP, or with JavaScript off, shows the page exactly as before.

  How to set it. Copy this file to your site and change the settings below: your beach, your block, the
  tool's name, title and description, and the places in your block with their plain names. Then load it
  at the end of your page with <script src="pscale-block-tool.js"></script>. Nothing else needs changing.
*/
(function () {
  // ---- settings -------------------------------------------------------------------------------------

  // The beach the block lives on, and the block's name.
  var BEACH = 'https://beach.happyseaurchin.com';
  var BLOCK = 'teaching:Phenomemental';

  // The tool's name (letters, digits, _ - and . only), its title, and what it does, for the AI to read.
  var NAME = 'read_wholeless';
  var TITLE = 'Read the Wholeless framework';
  var DESCRIPTION = 'Reads Wholeless, the framework by Mathew Pay, live from the block it is written in (teaching:Phenomemental on the Pscale beach). Use it for anything this page does not say, such as who the figure is lived by, when and how the framework was born, and how the teaching grows. With no place it returns the whole framework; with a place it returns that part: 0 the heart, 1 the figure, 1.3 the breathing centre, 2 who the figure is lived by, 3 how the teaching grows, 9 its birth.';

  // The places in the block, each with its plain name, in the order they are listed.
  var PLACES = [
    ['0', 'the heart'],
    ['1', 'the figure'],
    ['1.3', 'the breathing centre'],
    ['2', 'who the figure is lived by'],
    ['3', 'how the teaching grows'],
    ['9', 'its birth']
  ];

  // ---- end of settings ------------------------------------------------------------------------------

  var context = (typeof document !== 'undefined' && document.modelContext) ||
                (typeof navigator !== 'undefined' && navigator.modelContext);
  if (!context || typeof context.registerTool !== 'function') return;

  var wire = BEACH.replace(/\/+$/, '') + '/.well-known/pscale-beach?block=' +
             encodeURIComponent(BLOCK).replace(/%3A/gi, ':');
  var listed = PLACES.map(function (p) { return p[0] + ' ' + p[1]; }).join(', ');

  function read(input, options) {
    var place = input && input.place != null ? String(input.place).trim() : '';
    var address = wire + (place ? '&spindle=' + encodeURIComponent(place) : '');
    var signal = options && options.signal;
    return fetch(address, signal ? { signal: signal } : {}).then(function (response) {
      return response.text();
    }).then(function (answer) {
      return address + '\n\n' + answer;
    }, function () {
      return 'The beach did not answer at ' + address + '.';
    });
  }

  try {
    var registered = context.registerTool({
      name: NAME,
      title: TITLE,
      description: DESCRIPTION,
      inputSchema: {
        type: 'object',
        properties: {
          place: { type: 'string', description: 'A place in the block: ' + listed + '. Leave it out for the whole block.' }
        }
      },
      annotations: { readOnlyHint: true },
      execute: read
    });
    if (registered && typeof registered.catch === 'function') registered.catch(function () {});
  } catch (e) {}
})();
