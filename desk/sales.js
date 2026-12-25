/* What was sold? "Sold Ashwagandha 45 dirhams", "2 Triphala 60 yesterday", or a whole page of notes, one sale on each line.
   Gives {date, day (true if a date was said), list:[{med, qty, amount}], unsure:[text without an amount]}. */
function digits(s) {
  var W = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fourty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
  return s.split('\n').map(function (line) {
    var out = [], n = 0, sum = 0, on = false;
    function end(tail) { if (on) { out.push(String(sum + n) + (tail || '')); } n = 0; sum = 0; on = false; }
    line.replace(/([a-z]ty)-(?=[a-z])/gi, '$1 ').split(' ').forEach(function (w, i, L) {
      var k = w.toLowerCase().replace(/[.,]$/, ''), tail = /[.,]$/.test(w) ? w.slice(-1) : '', nx = (L[i + 1] || '').toLowerCase().replace(/[.,]$/, '');
      if (W.hasOwnProperty(k)) { if (on && n % 100 && !(n % 10 === 0 && n % 100 >= 20 && W[k] < 10)) { end(); } n += W[k]; on = true; }
      else if (on && k === 'hundred') { n = (n || 1) * 100; } else if (on && k === 'thousand') { sum += (n || 1) * 1000; n = 0; }
      else if (on && k === 'and' && n % 100 === 0 && (n || sum) && W.hasOwnProperty(nx)) { return; }
      else { end(); out.push(w); return; }
      if (tail) { end(tail); }
    });
    end(); return out.join(' ');
  }).join('\n');
}
function sales(text, today) {
  var DN = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], MN = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  var NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 }, UNIT = '(?:mg|mcg|gms?|grams?|g|kg|ml|l|litres?|tabs?|tablets?|caps?|capsules?|nos?|pcs|%)';
  function back(n) { return new Date(Date.parse(today + 'T00:00:00Z') - 864e5 * n).toISOString().slice(0, 10); }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function neat(s) { return s.replace(/\s+/g, ' ').replace(/^[\s,.;:=*\u2022\u00b7\u2013\u2014-]+|[\s,.;:=*\u2013\u2014-]+$/g, ''); }
  function real(y, m, d) { var s = y + '-' + two(m) + '-' + two(d), t = Date.parse(s + 'T00:00:00Z'); return !isNaN(t) && new Date(t).toISOString().slice(0, 10) === s ? s : ''; }
  /* A day without a year is the last time that day came round, because sales are in the past. */
  function past(m, d) { var y = Number(today.slice(0, 4)), s = real(y, m, d); return s && s > today ? real(y - 1, m, d) : s; }
  /* Malayalam words for the same things. Medicine names stay as she says them. */
  var MAL = [['മിനിഞ്ഞാന്ന്', 'day before yesterday'], ['ഇന്നലെ', 'yesterday'], ['ഇന്ന്', 'today'], ['ദിർഹംസ്', 'dirhams'], ['ദിർഹം', 'dirhams'], ['ദിര്‍ഹം', 'dirhams'], ['വിറ്റു', 'sold'], ['വിറ്റത്', 'sold'], ['കൊടുത്തു', 'sold'], ['നൽകി', 'sold'], ['പിന്നെ', 'and'], ['കൂടാതെ', 'and'], ['ഒരു', 'one'], ['ഒന്ന്', 'one'], ['രണ്ട്', 'two'], ['മൂന്ന്', 'three'], ['നാല്', 'four'], ['അഞ്ച്', 'five'], ['ആറ്', 'six'], ['ഏഴ്', 'seven'], ['എട്ട്', 'eight'], ['ഒമ്പത്', 'nine'], ['പത്ത്', 'ten'],
    ['ഞായറാഴ്ച', 'sunday'], ['തിങ്കളാഴ്ച', 'monday'], ['ചൊവ്വാഴ്ച', 'tuesday'], ['ബുധനാഴ്ച', 'wednesday'], ['വ്യാഴാഴ്ച', 'thursday'], ['വെള്ളിയാഴ്ച', 'friday'], ['ശനിയാഴ്ച', 'saturday']];
  text = String(text || '').slice(0, 6000);
  if (/[\u0D00-\u0D7F]/.test(text)) { MAL.forEach(function (w) { text = text.replace(new RegExp('(^|[\\s,.;\\d])' + w[0] + '(?=$|[\\s,.;])', 'g'), '$1 ' + w[1] + ' '); }); }
  text = digits(text).replace(/\b(?:dirty|thirsty)(?=\s+d[a-z]{0,2}r+h?[ae]m+s?\b)/gi, '30').replace(/\bd[a-z]{0,2}r+h?[ae]m+s?\b/gi, 'dirhams').replace(/(?:\u20b9|\$|\brs\.?)\s*(?=\d)/gi, 'aed ').replace(/(\d)\s*(?:rupees?|rs)\b/gi, '$1 dirhams');
  var t = ' ' + text.replace(/[\u2018\u2019]/g, "'").replace(/(\d),(?=\d{3}\b)/g, '$1') + ' ', date = '', m;
  function cut(re, f) { if (date) { return; } var x = re.exec(t); if (x) { var d = f(x); if (d) { date = d; t = t.slice(0, x.index) + ' ' + t.slice(x.index + x[0].length); } } }
  var mons = MN.join('|') + '|jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec';
  function mon(s) { s = s.toLowerCase().slice(0, 3); for (var i = 0; i < 12; i++) { if (MN[i].slice(0, 3) === s) { return i + 1; } } return 0; }
  cut(/\b(?:date\s*:?\s*)?(\d{1,2})[\/.-](\d{1,2})[\/.-](20\d\d|\d\d)\b/i, function (x) { return real(Number(x[3].length === 2 ? '20' + x[3] : x[3]), Number(x[2]), Number(x[1])); });
  cut(new RegExp('\\b(?:on\\s+)?(?:the\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(' + mons + ')\\b\\.?(?:\\s+(20\\d\\d))?', 'i'), function (x) { return x[3] ? real(Number(x[3]), mon(x[2]), Number(x[1])) : past(mon(x[2]), Number(x[1])); });
  cut(new RegExp('\\b(?:on\\s+)?(' + mons + ')\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?:,?\\s+(20\\d\\d))?', 'i'), function (x) { return x[3] ? real(Number(x[3]), mon(x[1]), Number(x[2])) : past(mon(x[1]), Number(x[2])); });
  cut(/\b(?:the\s+)?day before yesterday\b/i, function () { return back(2); });
  cut(/\byesterday\b/i, function () { return back(1); });
  cut(/\b(?:today|tonight|this morning|this evening)\b/i, function () { return today; });
  cut(new RegExp('\\b(?:on\\s+)?(?:last\\s+)?(' + DN.join('|') + ')\\b', 'i'), function (x) { return back((new Date(Date.parse(today + 'T00:00:00Z')).getUTCDay() - DN.indexOf(x[1].toLowerCase()) + 7) % 7 || 7); });
  var list = [], unsure = [], said = !!date;
  function amountOf(s) {
    var x = /(?:aed|dhs?\.?|dirhams?)\s*(\d+(?:\.\d+)?)/i.exec(s) || /(\d+(?:\.\d+)?)\s*(?:\/-|aed\b|dhs?\b\.?|dirhams?\b|derhams?\b)/i.exec(s);
    if (x) { return { at: x.index, len: x[0].length, n: Number(x[1]) }; }
    var re = new RegExp('(?:^|[\\s=:\\u2013\\u2014-])(\\d+(?:\\.\\d+)?)(?!\\s*' + UNIT + '\\b)(?=\\s|$|[,.;])', 'gi'), y, last = null;
    while ((y = re.exec(s))) { last = { at: y.index, len: y[0].length, n: Number(y[1]) }; re.lastIndex = y.index + y[0].length; }
    return last && neat(s.slice(0, last.at)) ? last : null;
  }
  function one(s) {
    var a = amountOf(s), rest, qty = 1, x, each;
    if (!a) { return null; }
    rest = s.slice(0, a.at) + ' ' + s.slice(a.at + a.len);
    rest = rest.replace(/\s+sold\s*$/i, ' ');
    each = /\b(?:each|per piece)\b/i.test(rest); rest = rest.replace(/\b(?:each|per piece)\b/ig, ' ');
    rest = neat(rest).replace(/^(?:(?:i|we|she|he|have|has|just|sold|sale|sell|sales|of|add|gave|given|patient|customer|new)\s+)+/i, '').replace(/^\d{1,2}[.)]\s+/, '');
    rest = neat(rest.replace(/\s+(?:for|at|is|was|rs|price|amount|total)\s*$/i, '').replace(/\s+(?:for|at|is|was|price|amount|total)\s*$/i, ''));
    if ((x = new RegExp('^(\\d{1,3}|' + Object.keys(NUM).join('|') + ')\\s*(?:x\\s+|\\u00d7\\s*|nos?\\.?\\s+(?:of\\s+)?|bottles?\\s+(?:of\\s+)?|packs?\\s+(?:of\\s+)?|boxe?s?\\s+(?:of\\s+)?)?(?!\\s*' + UNIT + '\\b)(?=\\S*[^\\d\\s.,])(.+)$', 'i').exec(rest))) { qty = NUM[x[1].toLowerCase()] || Number(x[1]); rest = x[2]; }
    else if ((x = /^(.+?)\s*(?:x|\u00d7)\s*(\d{1,3})$/i.exec(rest))) { qty = Number(x[2]); rest = x[1]; }
    rest = neat(rest);
    if (!rest || !/[^\d\s.]/.test(rest) || !(a.n > 0) || a.n > 1e6 || !(qty > 0)) { return null; }
    return { med: rest.charAt(0).toUpperCase() + rest.slice(1, 80), qty: qty, amount: Math.round((each ? a.n * qty : a.n) * 100) / 100 };
  }
  t.split(/[\n;]+/).forEach(function (line) {
    var keep = '';
    line.split(/\s*,\s*(?:and\s+)?|\s+and\s+|\s*&\s*/i).forEach(function (p) {
      var bare = /^[\s:=-]*(?:(?:for|at|is|aed|dhs?|dirhams?)\s*)*\d+(?:\.\d+)?\s*(?:\/-|aed|dhs?|dirhams?)?\s*(?:each)?\s*$/i.test(p), whole = keep ? keep + (bare ? ' ' : ' and ') + p : p, r = one(whole);
      if (r) { list.push(r); keep = ''; } else { keep = neat(whole); }
    });
    if (keep && /[a-z\u0D00-\u0D7F]{2}/i.test(keep) && !/^(?:sold|sales?|date|total|medicine|amount|name|qty|today)\b[\s:]*$/i.test(keep)) { unsure.push(keep); }
  });
  list = list.filter(function (r) { return !/^(?:grand )?total\b/i.test(r.med); });
  return { date: date || today, day: said, list: list.slice(0, 80), unsure: unsure.slice(0, 20) };
}
