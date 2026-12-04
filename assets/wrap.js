/* 詳細ページの本文を「文」と「、のまとまり」に分け、まとまりの間でだけ折り返す。
   ① 文（。で終わる）は新しい行から始める：困りごと・できること・工夫したこと・今後の拡張
   ② 1つの文が1行に入らない時は「、」の後で折り返す：上の4つと表の中の文
   まとまりが1行に入らない時だけ、その中で文節で折り返す（style.css の .clause）。
   JavaScript が動かない時は、style.css のふつうの折り返し（「。」「、」は行の頭に来ない）のまま */
(function () {
  var main = document.querySelector("main.detail");
  if (!main) return;

  function wrap(el, sentenceMode) {
    var frag = document.createDocumentFragment();
    var sentence = null;
    var clause = null;

    function put(node) {
      if (!sentence) {
        sentence = document.createElement("span");
        sentence.className = sentenceMode ? "sentence" : "sentence-inline";
        frag.appendChild(sentence);
      }
      if (!clause) {
        clause = document.createElement("span");
        clause.className = "clause";
        sentence.appendChild(clause);
      }
      clause.appendChild(node);
    }

    Array.prototype.slice.call(el.childNodes).forEach(function (node) {
      if (node.nodeType !== 3) {
        put(node); // リンクなどはそのまま、今のまとまりに入れる
        return;
      }
      node.nodeValue.split(/([、。！？])/).forEach(function (text) {
        if (!text) return;
        if (!clause && !/\S/.test(text)) return; // まとまりの頭の空白・改行は捨てる
        put(document.createTextNode(text));
        if (text === "、") {
          clause = null;
        } else if (/^[。！？]$/.test(text)) {
          clause = null;
          sentence = null;
        }
      });
    });

    el.textContent = "";
    el.appendChild(frag);
  }

  // ① と ②：困りごと・できること
  main.querySelectorAll(".detail-summary dd").forEach(function (dd) {
    wrap(dd, true);
  });

  // ① と ②：「工夫したこと」と「今後の拡張」の文と箇条書き（次の h2 まで）
  ["ideas", "next"].forEach(function (id) {
    var h2 = document.getElementById(id);
    if (!h2) return;
    for (
      var el = h2.nextElementSibling;
      el && el.tagName !== "H2";
      el = el.nextElementSibling
    ) {
      if (el.tagName === "P") wrap(el, true);
      if (el.tagName === "UL" || el.tagName === "OL") {
        // すぐ下の li だけ（入れ子の箇条書きを二重に分けないため）
        Array.prototype.slice.call(el.children).forEach(function (li) {
          if (li.tagName === "LI") wrap(li, true);
        });
      }
    }
  });

  // ② だけ：表の中の文
  main.querySelectorAll("td").forEach(function (td) {
    wrap(td, false);
  });
})();
