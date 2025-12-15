
// //  定数の定義

// const BASE_URL = 'https://pokeapi.co/api/v2/';
// const POKEMON_URL = BASE_URL + 'pokemon/';
// const SPECIES_URL = BASE_URL + 'pokemon-species/';


// //1匹だけ取ってみる
// // ページが読み込まれたタイミングで実行
// document.addEventListener('DOMContentLoaded', () => {
//   console.log('ページ読み込み完了。APIテストを始めます。');
//   // まずは No.1 のポケモン（フシギダネ）のデータを取得してみる
//   fetchPokemonOnce(1);
// });

// // 1回だけ /pokemon/{id} を叩いてコンソールに結果を出す関数
// // asnycnoの中でしかawaitは動かない、javaは処理が待てないのでawaitをつけておいて、答えはpromiseに入れる
// // https://qiita.com/ta1m1kam/items/d60ab1ecdcb6aef82eca
// async function fetchPokemonOnce(id) {
//   const url = `${POKEMON_URL}${id}`;

//   try {
//     console.log('API にリクエスト:', url);
//     const res = await fetch(url);

//     // エラー検出して、JS側のエラーとして扱うためのお作法らしい
//     if (!res.ok) {
//       throw new Error(`HTTP エラー: ${res.status}`);
//     }

//     // レスポンスボディをJSONとして読み込み、JSのオブジェクトにする
//     const data = await res.json();
//     console.log('取得したポケモンデータ:', data);
//   } catch (error) {
//     console.error('ポケモン取得中にエラーが発生しました:', error);
//   }
// }

//  定数の定義
const BASE_URL = 'https://pokeapi.co/api/v2/';
const POKEMON_URL = BASE_URL + 'pokemon/';
const SPECIES_URL = BASE_URL + 'pokemon-species/';

// 出題範囲（あとで 1〜1025 に広げればOK）
const MIN_ID = 1;
const MAX_ID = 1025;
let correctAnswer = '';

// 出題管理
const TOTAL_QUESTIONS = 10;
let currentQuestion = 0;
let score = 0;

const scoreEl = document.getElementById('score');
const finalEl = document.getElementById('final');

// DOM要素（HTML側にすでにあるやつをJSから触る）
const imgEl = document.getElementById('pokemon-img');
const loadingEl = document.getElementById('loading');
const questionCountEl = document.getElementById('question-count');
const resultEl = document.getElementById('result');
const nextBtn = document.getElementById('next-btn');
const micBtn = document.getElementById('mic-btn');
const recognizedEl = document.getElementById('recognized-text');

// ランダムなIDを返す
function getRandomId() {
  return Math.floor(Math.random() * (MAX_ID - MIN_ID + 1)) + MIN_ID;
}

// ポケモン取得＆表示
async function loadPokemon() {
  // 10問終わったら終了
  if (currentQuestion >= TOTAL_QUESTIONS) {
    finalEl.textContent = `終了！あなたのスコアは ${score} / ${TOTAL_QUESTIONS}`;
    resultEl.textContent = '';
    imgEl.style.display = 'none';
    loadingEl.style.display = 'none';
    return;
  }

  // 次の問題へ（カウントを進める）
  currentQuestion++;
  questionCountEl.textContent = `Q ${currentQuestion} / ${TOTAL_QUESTIONS}`;
  loadingEl.style.display = 'block';
  imgEl.style.display = 'none';
  resultEl.textContent = '';
  if (recognizedEl) recognizedEl.textContent = 'マイクボタンをおして、こたえてね！（例：ピカチュウ）';

  const id = getRandomId();
  const url = `${POKEMON_URL}${id}`;

  try {
    console.log('APIにリクエスト:', url);
    const res = await fetch(url);

    if (!res.ok) {  // HTTPエラー時にここが走る
      throw new Error(`HTTPエラー: ${res.status}`);
    }

    console.log("レスポンス:", res);   // ← res をログに出す

    const data = await res.json();
    console.log("JSONデータ:", data);  // ← data をログに出す

    // species API で日本語名を取得して正解として保持
    const speciesUrl = `${SPECIES_URL}${id}`;
    console.log('species APIにリクエスト:', speciesUrl);
    const speciesRes = await fetch(speciesUrl);

    if (!speciesRes.ok) {
      throw new Error(`species取得エラー: ${speciesRes.status}`);
    }

    const speciesData = await speciesRes.json();
    const japaneseName = extractJapaneseName(speciesData);
    correctAnswer = japaneseName || '';
    console.log('日本語名（正解）:', correctAnswer);

    const imageUrl =
      data.sprites.other['official-artwork'].front_default ||
      data.sprites.front_default;

    imgEl.src = imageUrl;
    imgEl.classList.add('silhouette');
    imgEl.style.display = 'block';

    resultEl.textContent = '';
  } catch (error) {   //try 内でエラーが起きたときだけ走る
    console.error('ポケモン取得エラー:', error);
    resultEl.textContent = '取得に失敗しました';
  } finally {     //成功してもエラーでも必ず最後に走る
    loadingEl.style.display = 'none';
  }
}

document.addEventListener('DOMContentLoaded', function () {
  loadPokemon();
});

nextBtn.addEventListener('click', function () {
  loadPokemon();
});
// アロー関数というのでもっと短いのがかけるらしい。まずは基本どおり。

// 日本語名（ja-Hrkt）を species データから取得
function extractJapaneseName(speciesData) {
  const names = speciesData.names;

  // names の中から ja-Hrkt のものを探す
  const jp = names.find(n => n.language.name === 'ja-Hrkt');

  // 見つからない場合のフォールバック
  return jp ? jp.name : null;
}
const inputEl = document.getElementById('text-answer');

// 最低限の正規化、ある程度お決まりのパターンみたい.
// returnで処理した内容を変数textに戻している
function normalize(text) {
  return text
    .trim()
    .replace(/　/g, '')
    .replace(/\s+/g, '')
    .replace(/ー/g, '')
    .toUpperCase();
}

function checkAnswer(input) {
  const a = normalize(input);
  const b = normalize(correctAnswer || '');

  if (!b) return;

  if (a === b) {
  resultEl.textContent = '⭕ 正解！';
  imgEl.classList.remove('silhouette');
  score++;
  scoreEl.textContent = `Score ${score}`;
} else {
  resultEl.textContent = `❌ 不正解… 正解は「${correctAnswer}」`;
}
  inputEl.value = '';
}

// Enter で判定
inputEl.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  if (!inputEl.value) return;
  checkAnswer(inputEl.value);
});

function revealAndNext(delay = 2000) { //答えを見せてから次の時間に進む
  imgEl.classList.remove('silhouette');
  setTimeout(function () {
  loadPokemon();
}, delay);
}

