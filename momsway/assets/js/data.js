/* mom's way — 카테고리·상품 데이터 (시안용)
   실제 판매 상품 1종(phonics1) + 구조 예시 샘플 8종.
   USD 환산 기준: 1 USD = 1,337 KRW (기존 English 사이트 표시가 $9.65 와 동일). */
window.MW_RATE = 1337;

window.MW_CATS = [
  { id: 'alphabet', kr: '알파벳·파닉스', en: 'Alphabet & Phonics',
    krDesc: '알파벳 쓰기부터 기본 파닉스 소리까지', enDesc: 'From letter tracing to first phonics sounds',
    glyph: 'Aa', tint: '#FFE9EF', dot: '#E8275F' },
  { id: 'sight', kr: '사이트워드', en: 'Sight Words',
    krDesc: '자주 쓰는 단어를 눈으로 익히는 카드·문장', enDesc: 'High-frequency words on cards and in sentences',
    glyph: 'the', tint: '#FFF3D6', dot: '#FFD23F' },
  { id: 'vocab', kr: '어휘', en: 'Vocabulary',
    krDesc: '집·동물·색깔 같은 생활 주제 단어', enDesc: 'Everyday topics — home, animals and colours',
    glyph: 'cat', tint: '#E3F7FD', dot: '#22C3F3' },
  { id: 'color', kr: '색칠·활동', en: 'Coloring & Activity',
    krDesc: '색칠하며 복습하는 활동지', enDesc: 'Colour-and-review activity pages',
    glyph: 'C', tint: '#FFF1E4', dot: '#E8275F' },
  { id: 'bundle', kr: '세트', en: 'Bundles',
    krDesc: '단계별 세트를 한 번에', enDesc: 'Every level in one bundle',
    glyph: '1+2', tint: '#F4F1EA', dot: '#14205A' }
];

window.MW_PRODUCTS = [
  { id: 'phonics1', cat: 'alphabet', real: true, krw: 12900, kind: 'real',
    img: 'images/product-phonics-1.webp',
    kr: '알파벳·기본파닉스(1단계) 프린터블', en: 'Alphabet & Basic Phonics (Level 1) — Printable',
    krMeta: 'PDF · 약 180쪽 · 60일 홈스쿨', enMeta: 'PDF · about 180 pages · 60-day course',
    krNote: '현직 유아 영어 강사가 직접 제작', enNote: 'Made by a working early-years English teacher' },

  { id: 'trace', cat: 'alphabet', krw: 9900, kind: 'trace', letter: 'Aa', pages: 26,
    kr: '알파벳 대·소문자 따라쓰기', en: 'Alphabet Tracing A–Z',
    krMeta: 'PDF · 26쪽', enMeta: 'PDF · 26 pages',
    krNote: '대문자·소문자 획순 워크시트', enNote: 'Upper- and lower-case stroke practice' },

  { id: 'sight100', cat: 'sight', krw: 11900, kind: 'cards', pages: 25,
    kr: '사이트워드 100단어 카드', en: 'Sight Words 100 Flash Cards',
    krMeta: 'PDF · 25쪽', enMeta: 'PDF · 25 pages',
    krNote: '잘라 쓰는 플래시카드 100장', enNote: 'Cut-out flash cards, 100 words' },

  { id: 'sightsent', cat: 'sight', krw: 10900, kind: 'sentence', pages: 40,
    kr: '사이트워드 문장 만들기', en: 'Sight Word Sentence Builders',
    krMeta: 'PDF · 40쪽', enMeta: 'PDF · 40 pages',
    krNote: '단어 카드를 붙여 문장 완성', enNote: 'Build a sentence with word cards' },

  { id: 'vocabhome', cat: 'vocab', krw: 8900, kind: 'vocab', pages: 20,
    kr: '우리 집 어휘 그림카드', en: 'My Home Vocabulary Cards',
    krMeta: 'PDF · 20쪽', enMeta: 'PDF · 20 pages',
    krNote: '집 안 물건 40개 단어', enNote: '40 words around the house' },

  { id: 'vocabanimal', cat: 'vocab', krw: 8900, kind: 'words', pages: 18,
    kr: '동물·색깔 단어장', en: 'Animals & Colours Word Book',
    krMeta: 'PDF · 18쪽', enMeta: 'PDF · 18 pages',
    krNote: '동물 24종 · 색깔 11종', enNote: '24 animals · 11 colours' },

  { id: 'colorabc', cat: 'color', krw: 6900, kind: 'color', letter: 'C', pages: 26,
    kr: '알파벳 색칠공부', en: 'Alphabet Coloring Pages',
    krMeta: 'PDF · 26쪽', enMeta: 'PDF · 26 pages',
    krNote: 'A–Z 그림 색칠', enNote: 'A–Z pictures to colour' },

  { id: 'colormaze', cat: 'color', krw: 7900, kind: 'maze', pages: 30,
    kr: '파닉스 미로·찾기 활동지', en: 'Phonics Mazes & Word Finds',
    krMeta: 'PDF · 30쪽', enMeta: 'PDF · 30 pages',
    krNote: '미로 15 · 단어 찾기 15', enNote: '15 mazes · 15 word finds' },

  { id: 'bundle1', cat: 'bundle', krw: 24900, kind: 'bundle', pages: 360,
    kr: '파닉스 1·2단계 전체 세트', en: 'Phonics Level 1–2 Full Bundle',
    krMeta: 'PDF · 약 360쪽', enMeta: 'PDF · about 360 pages',
    krNote: '1단계 + 2단계 합본', enNote: 'Level 1 + Level 2 together' }
];
