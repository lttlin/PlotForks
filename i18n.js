'use strict'

const languageKey = 'plotforks.language.v1'
const messages = {
  en: {
    language: 'Language', auto: 'Auto', lab: 'Story lab',
    headline: 'Every path tells a story.',
    intro: 'Choose an ending to test its shortest route. Click a scene on the map or a warning to edit the right line.',
    play: 'Playtest', map: 'Story map', played: 'Your path', ending: 'Ending',
    mapHint: 'Select a scene to edit', current: 'Current scene', end: 'The end',
    back: 'Back', reset: 'Restart', choices: 'Choices', choice: 'Go to {name}',
    shortest: 'Shortest route', target: 'Choose a reachable ending',
    jump: 'Jump to a scene on this route', jumpTo: 'Play up to {name}',
    next: 'Next step', stepTo: 'Next step to {name}', replay: 'Replay from start',
    steps: ['{n} choice', '{n} choices'], none: 'No reachable endings',
    noRoute: 'Add a scene with no choices and link it to the start.',
    atStart: 'The story starts at this ending.',
    routeHint: 'Select a scene on the route to play from there.',
    story: 'Scenes and choices', scenes: ['{n} scene', '{n} scenes'],
    reachable: 'Reachable endings {n}/{total}',
    syntaxHint: 'The first scene starts the story. Use → or -> and commas. A name alone ends a path.',
    example: 'Example', save: 'Story file',
    overwrite: 'Replace your draft with the example? Any unsaved edits will be lost.',
    cancel: 'Cancel', replace: 'Replace draft',
    checks: 'Story checks', ok: 'All scenes are reachable and have a way to end.',
    unreachable: 'Unreachable', missing: 'Undefined choice', stuck: 'No way to end',
    unreachableHint: 'Link to this scene from a reachable scene.',
    missingHint: 'Correct the target name or add the missing scene.',
    stuckHint: 'Give this path a choice that leads to an ending.',
    line: 'Line {n}', edit: 'Edit line {n} · {name}',
    invalid: 'Fix the text to resume play.',
    empty: 'Write your first scene to begin.',
    syntax: 'Use a name without commas and at most one arrow per line.',
    longName: 'Shorten this scene name to 42 characters or fewer.',
    duplicate: 'This scene already exists. Rename it or merge its choices.',
    tooMany: 'Use up to 32 scenes.',
    local: 'Processed in this browser only · 32 scenes · 5,000 characters max',
    demo: 'Last ferry -> Board, Stay\nBoard -> Cabin, Deck\nStay -> Walk home\nCabin -> Sunrise\nDeck -> Sunrise, Storm\nWalk home\nSunrise\nStorm\nSecret cove',
  },
  'zh-Hans': {
    language: '语言', auto: '自动', lab: '故事实验室',
    headline: '给故事多一个结局',
    intro: '选一个结局，沿最短路线试玩。点击地图上的场景或检查提示，直接跳到对应行修改。',
    play: '试玩故事', map: '故事地图', played: '已走路线', ending: '结局',
    mapHint: '点场景去编辑', current: '当前场景', end: '完',
    back: '后退', reset: '重玩', choices: '可选场景', choice: '前往「{name}」',
    shortest: '最短路线', target: '选择可达结局',
    jump: '跳到路线中的场景', jumpTo: '沿路线试玩到「{name}」',
    next: '下一步', stepTo: '下一步前往「{name}」', replay: '从头重演',
    steps: '{n} 步', none: '没有可达结局',
    noRoute: '单独写一行场景名作为结局，再从起点接一条路线通向它。',
    atStart: '起点就是这个结局。',
    routeHint: '点路线中的场景，从那里继续试玩。',
    story: '场景与选择', scenes: '{n} 幕', reachable: '可达结局 {n}/{total}',
    syntaxHint: '首幕是起点。用 → 或 -> 指向下一幕，用逗号分隔选项。只写名字表示结局。',
    example: '示例', save: '导出故事',
    overwrite: '用示例替换当前草稿？未导出的修改将丢失。',
    cancel: '取消', replace: '替换草稿',
    checks: '故事检查', ok: '所有场景都能到达，也都能走到结局。',
    unreachable: '不可达', missing: '未定义跳转', stuck: '走不到结局',
    unreachableHint: '从可达场景添加一个选项，指向这里。',
    missingHint: '修正跳转名称，或另起一行补上目标场景。',
    stuckHint: '给这条路线加一个能通向结局的选项。',
    line: '第 {n} 行', edit: '编辑第 {n} 行 · {name}',
    invalid: '修正文本后即可继续试玩。', empty: '写下第一个场景，开始试玩。',
    syntax: '场景名不能留空或包含逗号，每行最多用一个箭头。',
    longName: '请把场景名缩短到 42 个字符以内。',
    duplicate: '场景名重复，请改名或合并选项。', tooMany: '最多可写 32 幕。',
    local: '仅在本机浏览器处理 · 最多 32 幕、5,000 个字符',
    demo: '末班渡船 -> 上船, 留下\n上船 -> 船舱, 甲板\n留下 -> 步行回家\n船舱 -> 日出\n甲板 -> 日出, 风暴\n步行回家\n日出\n风暴\n隐秘海湾',
  },
  'zh-Hant': {
    language: '語言', auto: '自動', lab: '故事實驗室',
    headline: '給故事多一個結局',
    intro: '選一個結局，沿最短路線試玩。點選地圖上的場景或檢查提示，直接跳到對應的那一行修改。',
    play: '試玩故事', map: '故事地圖', played: '走過的路線', ending: '結局',
    mapHint: '點選場景即可編輯', current: '目前場景', end: '完',
    back: '上一步', reset: '重玩', choices: '可選場景', choice: '前往「{name}」',
    shortest: '最短路線', target: '選擇可抵達的結局',
    jump: '跳到路線中的場景', jumpTo: '沿路線試玩到「{name}」',
    next: '下一步', stepTo: '下一步前往「{name}」', replay: '從頭重演',
    steps: '{n} 步', none: '沒有能抵達的結局',
    noRoute: '另起一行，只寫場景名稱作為結局，再從起點接一條路線通往那裡。',
    atStart: '起點就是這個結局。',
    routeHint: '點選路線中的場景，從那裡繼續試玩。',
    story: '場景與選擇', scenes: '{n} 幕', reachable: '可抵達的結局 {n}/{total}',
    syntaxHint: '首幕是起點。用 → 或 -> 指向下一幕，用逗號分隔選項。只寫名稱表示結局。',
    example: '範例', save: '匯出故事',
    overwrite: '要用範例取代目前的草稿嗎？尚未匯出的修改將會遺失。',
    cancel: '取消', replace: '取代草稿',
    checks: '故事檢查', ok: '所有場景都能抵達，也都能走到結局。',
    unreachable: '無法抵達', missing: '未定義的跳轉', stuck: '走不到結局',
    unreachableHint: '從能抵達的場景新增一個選項，指向這裡。',
    missingHint: '修正目標名稱，或另起一行補上目標場景。',
    stuckHint: '為這條路線加上一個能通往結局的選項。',
    line: '第 {n} 行', edit: '編輯第 {n} 行 · {name}',
    invalid: '修正文字後即可繼續試玩。', empty: '寫下第一個場景，開始試玩。',
    syntax: '場景名稱不能留空或包含逗號，每行最多用一個箭頭。',
    longName: '請把場景名稱縮短至 42 個字元以內。',
    duplicate: '場景名稱重複，請改名或合併選項。', tooMany: '最多可寫 32 幕。',
    local: '僅在本機瀏覽器處理 · 最多 32 幕、5,000 個字元',
    demo: '末班渡輪 -> 上船, 留下\n上船 -> 船艙, 甲板\n留下 -> 走路回家\n船艙 -> 日出\n甲板 -> 日出, 風暴\n走路回家\n日出\n風暴\n祕密海灣',
  },
  ja: {
    language: '言語', auto: '自動', lab: '物語ラボ',
    headline: '物語に、もうひとつの結末を。',
    intro: '結末を選んで最短ルートを試しましょう。マップのシーンや警告を選ぶと、該当する行を編集できます。',
    play: 'テストプレイ', map: '物語マップ', played: '通ったルート', ending: '結末',
    mapHint: 'シーンを選んで編集', current: '現在のシーン', end: 'おしまい',
    back: '戻る', reset: '最初から', choices: '選択肢', choice: '「{name}」へ進む',
    shortest: '最短ルート', target: 'たどり着ける結末を選択',
    jump: 'ルート上のシーンに移動', jumpTo: '「{name}」まで進む',
    next: '次へ', stepTo: '次のシーン「{name}」へ', replay: '最初から再生',
    steps: '選択 {n} 回', none: '到達できる結末なし',
    noRoute: 'シーン名だけの行を追加して結末を作り、開始地点からつなげましょう。',
    atStart: '最初のシーンがこの結末です。',
    routeHint: 'ルート上のシーンを選ぶと、そこからプレイできます。',
    story: 'シーンと選択肢', scenes: '{n} シーン', reachable: '到達できる結末 {n}/{total}',
    syntaxHint: '最初のシーンから始まります。→ または -> の後に選択肢をコンマで区切って書きます。名前だけの行は結末です。',
    example: '作例', save: '物語を保存',
    overwrite: '下書きを作例に置き換えますか？保存していない変更は失われます。',
    cancel: 'キャンセル', replace: '置き換える',
    checks: '物語のチェック', ok: 'すべてのシーンに到達でき、どこからでも結末に進めます。',
    unreachable: '到達できないシーン', missing: '移動先が未定義', stuck: '結末に進めないシーン',
    unreachableHint: '到達できるシーンから、ここへの選択肢を追加しましょう。',
    missingHint: '移動先の名前を直すか、新しい行にシーンを追加してください。',
    stuckHint: 'このルートに結末へつながる選択肢を追加しましょう。',
    line: '{n} 行目', edit: '{n} 行目を編集 · {name}',
    invalid: 'テキストを修正すると再開できます。', empty: '最初のシーンを書いてみましょう。',
    syntax: 'コンマを含まないシーン名を入力し、矢印は各行に 1 つまでにしてください。',
    longName: 'シーン名は 42 文字以内にしてください。',
    duplicate: '同じ名前のシーンがあります。名前を変えるか、選択肢をまとめてください。',
    tooMany: 'シーンは 32 個までです。',
    local: '処理はこのブラウザー内で完結 · 最大 32 シーン、5,000 文字',
    demo: '最終フェリー -> 乗る, 残る\n乗る -> 船室, 甲板\n残る -> 歩いて帰る\n船室 -> 日の出\n甲板 -> 日の出, 嵐\n歩いて帰る\n日の出\n嵐\n秘密の入り江',
  },
  ko: {
    language: '언어', auto: '자동', lab: '이야기 연구실',
    headline: '이야기에 또 하나의 결말을.',
    intro: '결말을 골라 최단 경로를 따라가 보세요. 지도의 장면이나 경고를 선택하면 해당 줄을 바로 수정할 수 있어요.',
    play: '시험 플레이', map: '이야기 지도', played: '지나온 경로', ending: '결말',
    mapHint: '장면을 선택해 편집', current: '현재 장면', end: '끝',
    back: '이전', reset: '처음부터', choices: '선택지', choice: '「{name}」 장면으로 이동',
    shortest: '최단 경로', target: '도달할 수 있는 결말 선택',
    jump: '경로에 있는 장면으로 이동', jumpTo: '「{name}」 장면까지 진행',
    next: '다음 단계', stepTo: '다음 장면 「{name}」으로 이동', replay: '처음부터 재생',
    steps: '선택 {n}회', none: '도달할 수 있는 결말 없음',
    noRoute: '한 줄에 장면 이름만 써서 결말을 만들고 시작 장면과 연결하세요.',
    atStart: '시작 장면이 바로 이 결말이에요.',
    routeHint: '경로에서 장면을 선택하면 그곳부터 플레이할 수 있어요.',
    story: '장면과 선택지', scenes: '장면 {n}개', reachable: '도달 가능한 결말 {n}/{total}',
    syntaxHint: '첫 장면에서 시작해요. → 또는 -> 뒤에 선택지를 쉼표로 구분해 쓰세요. 이름만 적으면 결말이 돼요.',
    example: '예시', save: '이야기 저장',
    overwrite: '현재 초안을 예시로 바꿀까요? 저장하지 않은 내용은 사라져요.',
    cancel: '취소', replace: '초안 바꾸기',
    checks: '이야기 점검', ok: '모든 장면에 도달할 수 있고 각 장면에서 결말로 갈 수 있어요.',
    unreachable: '도달할 수 없는 장면', missing: '정의되지 않은 이동 대상', stuck: '결말로 갈 수 없는 장면',
    unreachableHint: '도달 가능한 장면에서 이 장면으로 가는 선택지를 추가하세요.',
    missingHint: '이동할 장면의 이름을 고치거나 새 줄에 해당 장면을 추가하세요.',
    stuckHint: '이 경로에 결말로 이어지는 선택지를 추가하세요.',
    line: '{n}번째 줄', edit: '{n}번째 줄 편집 · {name}',
    invalid: '텍스트를 수정하면 다시 플레이할 수 있어요.', empty: '첫 장면을 써 보세요.',
    syntax: '쉼표가 없는 장면 이름을 쓰고 화살표는 한 줄에 하나만 사용하세요.',
    longName: '장면 이름을 42자 이내로 줄이세요.',
    duplicate: '같은 이름의 장면이 있어요. 이름을 바꾸거나 선택지를 합쳐 주세요.',
    tooMany: '장면은 최대 32개까지 쓸 수 있어요.',
    local: '이 브라우저에서만 처리 · 최대 32개 장면, 5,000자',
    demo: '마지막 배 -> 승선, 남기\n승선 -> 선실, 갑판\n남기 -> 걸어서 귀가\n선실 -> 일출\n갑판 -> 일출, 폭풍\n걸어서 귀가\n일출\n폭풍\n비밀의 만',
  },
  es: {
    language: 'Idioma', auto: 'Automático', lab: 'Taller de historias',
    headline: 'Cada camino cuenta una historia.',
    intro: 'Elige un final para probar la ruta más corta. Selecciona una escena del mapa o un aviso para editar la línea correspondiente.',
    play: 'Probar la historia', map: 'Mapa de la historia', played: 'Tu recorrido', ending: 'Final',
    mapHint: 'Selecciona una escena para editarla', current: 'Escena actual', end: 'Fin',
    back: 'Atrás', reset: 'Reiniciar', choices: 'Opciones', choice: 'Ir a «{name}»',
    shortest: 'Ruta más corta', target: 'Elige un final accesible',
    jump: 'Ir a una escena de esta ruta', jumpTo: 'Avanzar hasta «{name}»',
    next: 'Siguiente', stepTo: 'Siguiente paso a «{name}»', replay: 'Repetir desde el inicio',
    steps: ['{n} decisión', '{n} decisiones'], none: 'Sin finales accesibles',
    noRoute: 'Crea un final con una escena sin opciones y conéctala con el inicio.',
    atStart: 'La historia empieza en este final.',
    routeHint: 'Selecciona una escena de la ruta para jugar desde allí.',
    story: 'Escenas y opciones', scenes: ['{n} escena', '{n} escenas'],
    reachable: 'Finales accesibles {n}/{total}',
    syntaxHint: 'La primera escena abre la historia. Tras → o ->, separa las opciones con comas. Un nombre sin opciones indica un final.',
    example: 'Ejemplo', save: 'Descargar historia',
    overwrite: '¿Quieres sustituir el borrador por el ejemplo? Se perderán los cambios sin guardar.',
    cancel: 'Cancelar', replace: 'Sustituir borrador',
    checks: 'Revisión de la historia', ok: 'Todas las escenas son accesibles y conducen a algún final.',
    unreachable: 'Escena inaccesible', missing: 'Destino sin definir', stuck: 'Sin salida',
    unreachableHint: 'Añade una opción que lleve aquí desde una escena accesible.',
    missingHint: 'Corrige el nombre de destino o añade la escena que falta.',
    stuckHint: 'Añade a esta ruta una opción que lleve a un final.',
    line: 'Línea {n}', edit: 'Editar línea {n} · {name}',
    invalid: 'Corrige el texto para seguir jugando.', empty: 'Escribe una escena para empezar.',
    syntax: 'Escribe un nombre sin comas y usa como máximo una flecha por línea.',
    longName: 'Acorta el nombre de la escena a 42 caracteres o menos.',
    duplicate: 'Ya existe esta escena. Cámbiale el nombre o combina las opciones.',
    tooMany: 'El límite es de 32 escenas.',
    local: 'Solo se procesa en este navegador · Hasta 32 escenas y 5000 caracteres',
    demo: 'Último ferry -> Embarcar, Quedarse\nEmbarcar -> Camarote, Cubierta\nQuedarse -> Volver a pie\nCamarote -> Amanecer\nCubierta -> Amanecer, Tormenta\nVolver a pie\nAmanecer\nTormenta\nCala secreta',
  },
}

function detectLanguage(languages, language) {
  for (const tag of [...(languages || []), language]) {
    if (!tag || typeof tag !== 'string') continue
    const [base, ...parts] = tag.toLowerCase().replaceAll('_', '-').split('-')
    if (['en', 'ja', 'ko', 'es'].includes(base)) return base
    if (base !== 'zh') continue
    if (parts[0] === 'hans') return 'zh-Hans'
    if (parts[0] === 'hant') return 'zh-Hant'
    return ['hk', 'mo', 'tw'].includes(parts[0]) ? 'zh-Hant' : 'zh-Hans'
  }
  return 'en'
}

function readLanguage() {
  try {
    const saved = localStorage.getItem(languageKey)
    if (Object.hasOwn(messages, saved)) return saved
  } catch {
    // File URLs and private browsing can deny access to storage.
  }
  return 'auto'
}

function saveLanguage(value) {
  try {
    if (value === 'auto') localStorage.removeItem(languageKey)
    else localStorage.setItem(languageKey, value)
  } catch {
    // The select still holds the preference for the current session.
  }
}

function translate(lang, key, args = {}) {
  const value = messages[lang][key]
  const template = Array.isArray(value) ? value[args.n === 1 ? 0 : 1] : value
  return template.replace(/\{(\w+)\}/g, (_, name) => args[name])
}

if (typeof module !== 'undefined') {
  module.exports = { messages, detectLanguage, translate, readLanguage, saveLanguage, languageKey }
}
