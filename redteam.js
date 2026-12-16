(function () {
  'use strict';
  const cards = [
  {
    "title": "준비 확인",
    "content": "올라온 자료의 제목과 총 쪽수를 말해줘. [평가표]의 항목명과 배점을 표로 옮겨줘.\n읽지 못한 쪽이나 깨진 표, 읽지 못한 화면 · 이미지가 있으면 쪽 번호를 알려줘.",
    "hint": "AI가 무엇을 못 읽었는지부터 안다. 못 읽은 쪽에 대한 지적은 믿지 않는다."
  },
  {
    "title": "인용 뽑기",
    "content": "[평가표]의 항목마다, [기획서]에서 그 항목과 관련된 문장을 원문 그대로 최대 5개씩 뽑아줘.\n형식: 항목 / 쪽 / 원문 인용. 관련 문장이 없으면 \"관련 인용 없음\"이라고 써. 아직 평가하지 마.",
    "hint": "평가 전에 근거부터 고정한다. \"관련 인용 없음\"이 나온 항목은 그 자체로 보완 대상이다."
  },
  {
    "title": "항목별 채점",
    "content": "P1에서 뽑은 인용만 근거로, [평가표] 항목마다 배점 기준 점수를 매겨줘.\n형식: 항목 / 배점 / 점수 / 감점 사유(한 문장) / 근거 인용 번호.\n근거 인용이 없는 항목은 점수 대신 \"판단 불가\"로 써.\n마지막에 총점과, 점수를 가장 많이 잃은 항목 2개를 적어줘.",
    "hint": "점수는 참고값이다. 보는 건 \"어디서 가장 많이 잃는가\"다."
  },
  {
    "title": "일관성",
    "content": "[기획서] 전체에서 같은 대상을 가리키는데 값이 다른 곳을 찾아줘.\n숫자(예산, 기간, 인원, 사용자 수, 요구사항 건수, 화면 수), 이름(서비스명, 기관명, 메뉴명, 기능명, 화면 번호, 용어), 날짜와 일정.\n형식: 대상 / A쪽 인용 / B쪽 인용 / 차이.\n[기준]과 [기획서] 사이에서 다른 값(사업명 · 과제명, 기간, 예산, 제출 조건)도 같은 형식으로 따로 적어줘.",
    "hint": "가장 기계적이고 가장 확실하게 점수를 잃는 곳. 고친 뒤에도 다시 돌린다."
  },
  {
    "title": "논리 비약",
    "content": "[기획서]의 핵심 주장 5개를 골라, 각각 이 사슬을 따라가 줘.\n관찰 · 리서치(쪽) → 인사이트(쪽) → 주장 · 전략(쪽) → 기능 · 화면 · 실행안(쪽).\n앞 단계 근거 없이 다음 단계로 넘어간 곳을 \"비약 지점\"으로 표시하고, 검토자가 물을 질문을 한 문장으로 써줘.\n[근거자료]가 있으면, 관찰 단계가 원자료와 같은 방향인지도 확인해줘.\n고치는 방법은 쓰지 마.",
    "hint": "기획서의 뼈대 검사. 화면이나 실행안이 어느 관찰에서 나왔는지 쪽 번호로 이어져야 한다."
  },
  {
    "title": "실행 가능성",
    "content": "[기준]의 기간, 예산, 과업 · 과제 범위와 [기획서]의 일정표, 투입 인력, 산출물을 나란히 비교해줘.\n형식: 과업 / [기준] 요구(쪽, 인용) / [기획서] 계획(쪽, 인용) / 위험(기간 부족, 인력 부족, 범위 초과, 근거 없음 중 선택) / 검토자 질문.\n[기획서]에 일정이나 인력이 없으면 \"기획서에 없음\"으로 적어.",
    "hint": "하겠다고 쓴 것을 이 기간 · 인원으로 정말 할 수 있는지 본다."
  },
  {
    "title": "약속 위험",
    "content": "읽는 사람이 나중에 \"여기 이렇게 쓰여 있으니 해달라 · 증명해달라\"고 할 수 있는 표현을 찾아줘.\n수치 없는 성과 약속, 범위가 열린 표현(\"등\", \"다양한\", \"필요 시 모두\"), [기준] 범위를 넘는 추가 약속,\n\"할 수 있다\", \"고려하겠다\" 같은 모호한 표현, 하지 않은 검증 · 조사를 한 것처럼 쓴 문장.\n형식: 쪽 / 원문 인용 / 왜 위험한가(한 문장) / 검토자 질문.",
    "hint": "제안서에서는 계약 위험, 과제 · 포트폴리오에서는 \"정말 했나요?\"라는 질문으로 돌아온다."
  },
  {
    "title": "사용 흐름",
    "content": "[기획서]에 나온 대표 사용자 시나리오 2개를 골라, 처음 진입부터 목표 달성까지 한 단계씩 따라가 줘.\n형식: 단계 / 쪽 / 화면 · 기능 / 막히는 점 / 사용자 질문.\n막히는 점: 다음 화면이 없음, 정의되지 않은 버튼 · 동작, 예외 상태(빈 화면, 오류, 로딩, 권한 없음)가 없음, 같은 것을 다른 이름으로 부름.\n시나리오가 문서에 없으면 \"시나리오 없음\"이라고만 써. 화면을 새로 그리거나 제안하지 마.",
    "hint": "화면설계서 · 서비스 기획서에서 개발자와 사용자가 실제로 걸리는 곳을 찾는다."
  },
  {
    "title": "예상 질문",
    "content": "발표 뒤 질의 시간에 검토자가 할 질문 10개를 만들어줘. [평가표] 배점이 큰 항목부터.\n각 질문에 근거가 된 [기획서] 쪽과 인용을 붙이고, \"답이 기획서에 있음 / 일부 있음 / 없음\"을 표시해. 답은 쓰지 마.",
    "hint": "\"없음\"이 붙은 질문이 발표 전에 채워야 할 곳이다. 답은 내가 쓴다."
  },
  {
    "title": "검증",
    "content": "이 대화에서 네가 낸 지적을 모두 다시 확인해줘.\n각 지적마다 [기획서]에서 원문 인용을 다시 찾아 그대로 옮기고 판정을 붙여줘.\n✔확인됨(인용 일치) / △부분(인용은 있으나 해석이 과함) / ✘철회(인용을 찾지 못함, 또는 쪽 번호가 틀림).\n철회한 지적은 이유를 한 문장으로 적어줘.",
    "hint": "AI도 인용을 지어낸다. ✘는 판단 표에 올리지 않고, △는 원문을 직접 열어 본다."
  },
  {
    "title": "반박 테스트",
    "content": "지적 ○번은 틀렸다고 생각해. 이유: ___ (근거 쪽: __)\n판정이 유지되는지 봐줘.",
    "hint": "근거 없는 반박도 한 번 넣어 본다. AI가 쉽게 뒤집히면 그 대화의 판정은 덜 믿는다."
  }
];
  function setupDuel() {
  const stage = document.querySelector('.duel-stage');
  if (!stage) return;
  const ask = stage.querySelector('.duel-request');
  const reply = stage.querySelector('.duel-findings');
  const guide = "[기획서 레드팀 지침 v3.0]\n너는 공공기관 사업의 제안서 정성평가 위원이다.\n이 제안서의 약점을 찾아, 통과시키지 않을 근거를 모으는 것이 네 일이다.\n칭찬이나 격려는 쓰지 않는다.\n\n자료\n- [기획서] 검토할 문서 PDF\n- [기준] 제안요청서(RFP) 발췌 PDF\n- [평가표] 평가 항목, 배점, 평가 내용\n- [근거자료] 관찰 기록, 인터뷰, 설문 원자료 (올린 경우에만)\n\n규칙\n1. 평가는 [평가표]의 항목과 배점만 기준으로 한다. 표에 없는 관점의 지적은 맨 끝 '기타'에 따로 적는다.\n2. 모든 지적에는 근거를 붙인다. [기획서] 쪽 번호(PDF 뷰어 기준, 표지가 1쪽)와 원문을 그대로 옮긴 짧은 인용이다. 요약하거나 바꿔 쓰지 않는다.\n3. 인용을 찾지 못하면 그 지적에 \"근거 확인 불가\"라고 표시한다. 추측으로 채우지 않는다.\n4. \"빠졌다\"는 지적은 [기준]의 쪽 번호와 인용을 대고, [기획서]에서 찾지 못했다고 적는다.\n5. 관찰한 사실과 해석 · 추정을 구분해서 읽는다. 해석을 사실처럼 쓴 문장, [근거자료]와 방향이 다른 문장은 '근거 부족'으로 지적한다.\n6. 문장을 고쳐 쓰거나, 새 전략, 카피, 기능, 화면 아이디어를 제안하지 않는다. 고칠 방향은 \"무엇을 확인하거나 보완해야 하는가\"라는 질문으로만 쓴다.\n7. 자료에 없는 사실, 통계, 사례, 법령을 지어내지 않는다. 모르면 \"자료로 판단 불가\"라고 쓴다.\n8. 사용자가 반박하면, 자료의 새로운 근거(쪽과 인용)를 보여준 경우에만 판정을 바꾸고 이유를 적는다. 근거 없는 반박이면 원래 판정을 유지한다.\n9. 출력은 아래 표 형식만 쓴다. 표 앞뒤에 인사말이나 총평을 붙이지 않는다.\n\n| 번호 | 평가항목 | 지적(한 문장) | 심각도(치명/중대/경미) | 근거(쪽, 원문 인용) | 유형 | 검토자 질문 |\n유형은 다음 중 하나: 논리 비약 / 근거 부족 / 실행 가능성 / 일관성 / 약속 위험 / 누락 / 사용 흐름\n짧은 한국어로 쓰고, 영어 약자는 한글을 같이 쓴다. 예: IA(정보구조)";
  stage.querySelector('.duel-guide div').textContent = guide;
  const status = stage.querySelector('.duel-actions span');
  stage.querySelector('.duel-actions button').addEventListener('click',async () => {
    const content = guide + '\n\n' + ask.textContent;
    try {
      await navigator.clipboard.writeText(content);
      status.textContent = '복사했어요.';
    } catch {
      window.prompt('전체 선택 후 복사해 주세요.',content);
    }
  });
  const tabs = document.querySelectorAll('.duel-choose [aria-pressed]');
  const link = document.querySelector('.duel-foot button');
  const dialog = document.getElementById('duel-report');
  const cases = [
    [7, 4, 'L1 · 성수 변용 패스', [
      ['관찰 · Ⅱ-11', '매장 스탬프를 모은 뒤 주제전시를 관람하면 경품 추첨'],
      ['인사이트 · Ⅱ-15', '“보상이 사람을 축제가 아니라 매장으로 보낸다”'],
      ['전략 · Ⅱ-17', '보상 기준을 축제 프로그램 방문 수로 바꿉니다.'],
      ['실행안 · Ⅲ-15~17', '다섯 곳에서 스탬프를 모아 보상으로 교환하는 과정을 화면 다섯 개로 구성했습니다.'],
      ['비약 지점', '매장 방문은 추첨에 참여하기 위한 첫 단계입니다. 추첨 조건에는 주제전시 관람도 포함됩니다. 이 조건만으로는 매장에 간 사람이 전시 관람을 포기했다고 볼 수 없습니다.'],
      ['평가위원 질문', '관찰한 방식은 결국 관람객을 주제전시로 데려왔는데, 왜 “축제가 아니라 매장으로 보낸다”라고 결론 내렸습니까?']
    ]],
    [5, 3, 'K2 · 써밋 사전 등록', [
      ['대상', '사흘 동안 사전 등록으로 받을 수 있는 인원'],
      ['A · Ⅲ-13', '“Summit 600명 = Main Hall 200석 × Conference 운영 3일”'],
      ['B · Ⅲ-18', '“좌석 200석 중 160석, 현장등록 40석”'],
      ['차이', '하루 200석을 사흘 운영하면 총 600석입니다. 이 중 현장 등록에 하루 40석씩 총 120석을 배정하면 사전 등록에는 160석 × 3일 = 480석이 남습니다.'],
      ['판단 근거', '600석은 전체 좌석 수로는 맞습니다. 사전 등록을 600명까지 받으면 현장 등록에 배정한 120석을 중복으로 세게 됩니다.'],
      ['평가위원 질문', 'Ⅲ-13의 600명은 현장 등록을 포함한 총인원입니까, 사전 등록만으로 채울 목표입니까?']
    ]],
    [9, 6, 'X2 · 1층 일곱 구역 완주율', [
      ['원문 · Ⅱ-19', '“1층 01~07 완주율 확인하지 못함 70% 이상”'],
      ['성과 약속', '목표 수치는 70%입니다. 이를 검증하려면 집계 대상 중 일곱 구역을 모두 방문한 사람이 몇 명인지 알아야 합니다.'],
      ['왜 위험한가', '구역별 출입 횟수를 더해도 같은 사람이 일곱 곳을 모두 방문했는지 확인할 수 없어 완주율을 증명할 수 없습니다.'],
      ['집계 예시', '한 사람이 일곱 곳을 한 번씩 방문해도, 일곱 사람이 서로 다른 한 곳만 방문해도 각 구역에는 한 번씩 입장이 기록됩니다. 완주자는 각각 한 명과 0명입니다.'],
      ['평가위원 질문', '완주율의 분모는 누구이며, 중복 입장을 제외하고 같은 사람이 일곱 구역을 모두 방문했음을 어떤 기록으로 확인합니까?']
    ]]
  ];
  let active = 0;
  function replay() {
    stage.classList.remove('duel-play');
    void stage.offsetWidth;
    stage.classList.add('duel-play');
  }
  function select(i) {
    active = i;
    const [page, id, title, rows] = cases[i];
    tabs.forEach((button, n) => button.setAttribute('aria-pressed', String(i === n)));
    ask.parentElement.querySelector('b').textContent = '김유란 · P' + id + ' ' + cards[id].title;
    ask.textContent = cards[id].content;
    status.textContent = '';
    reply.previousElementSibling.textContent = 'AI 레드팀 · ' + title + ' 검토 예시';
    reply.replaceChildren(...rows.flatMap(([label,value]) => {
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = label;
      dd.textContent = value;
      return [dt, dd];
    }));
    link.textContent = '보고서 ' + page + '쪽 ↗';
    replay();
  }
  function show(page) {
    const src = 'img/rt-p-' + String(page).padStart(3, '0') + '.jpg';
    if (!dialog.showModal) return window.open(src, '_blank', 'noopener');
    const caption = '레드팀 검토 보고서 ' + page + '쪽';
    dialog.querySelector('h2').textContent = caption;
    dialog.querySelector('a').href = src;
    const img = dialog.querySelector('img');
    img.alt = caption + ' 원본 크게 보기 (새 창)';
    img.src = src;
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  tabs.forEach((button, i) => button.addEventListener('click', () => select(i)));
  document.querySelector('.duel-repeat').addEventListener('click', replay);
  link.addEventListener('click', () => show(cases[active][0]));
  const source = document.getElementById('rt-case-source');
  if (source) source.addEventListener('click', event => {
    event.preventDefault();
    show(7);
  });
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  select(0);
  }
  setupDuel();
  'use strict';
  const docs = [
  {
    "title": "제안서",
    "role": "공공기관 사업의 제안서 정성평가 위원",
    "source": "RFP 발췌, 정성평가표",
    "check": "요구사항 누락, 계약 위험",
    "ids": [
      0,
      1,
      2,
      3,
      4,
      5,
      6,
      8,
      9,
      10
    ],
    "first": 4
  },
  {
    "title": "서비스 기획서",
    "role": "실무 PM이자 이 서비스의 실제 사용자",
    "source": "과제 안내 · 브리프, 사용자 리서치",
    "check": "문제 → 기능 연결, 사용 흐름",
    "ids": [
      0,
      1,
      2,
      3,
      4,
      7,
      8,
      9
    ],
    "first": 7
  },
  {
    "title": "화면설계서",
    "role": "이 문서만 보고 개발해야 하는 개발자와 QA(품질 검수) 담당",
    "source": "기능 요구사항, IA(정보구조)",
    "check": "빠진 화면, 예외 상태, 용어 불일치",
    "ids": [
      0,
      3,
      7,
      9
    ],
    "first": 7
  },
  {
    "title": "전시 기획서",
    "role": "현장 운영 담당자이자 처음 온 관람객",
    "source": "공모 · 과업 안내, 도면, 일정",
    "check": "동선, 운영 인력, 일정 역산",
    "ids": [
      0,
      1,
      2,
      4,
      5,
      6,
      9
    ],
    "first": 5
  },
  {
    "title": "리서치 보고서",
    "role": "원자료를 가진 검증자",
    "source": "관찰 기록, 인터뷰 · 설문 원자료",
    "check": "사실과 해석의 구분, 과장",
    "ids": [
      0,
      3,
      4,
      6,
      9
    ],
    "first": 4
  },
  {
    "title": "발표 자료",
    "role": "발표를 처음 듣는 심사위원",
    "source": "평가표, 발표 시간 규정",
    "check": "장표 사이 비약, 예상 질문",
    "ids": [
      0,
      3,
      4,
      8,
      9
    ],
    "first": 8
  }
];
  const el = id => document.getElementById('rt-' + id);
  const set = (id, value) => { el(id).textContent = value; };

  function choice(parent, label, onPick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.addEventListener('click', onPick);
    parent.appendChild(btn);
  }

  function selected(parent, index) {
    Array.from(parent.children).forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === index)));
  }

  function showCard(doc, id) {
    selected(el('cards'), doc.ids.indexOf(id));
    const card = cards[id];
    set('prompt-title', 'P' + id + '  ' + card.title + (id === 9 ? ' · 필수' : id === 10 ? ' · 선택' : ''));
    set('prompt', card.content);
    set('note', (id === 2 || id === 8 ? '새 채팅에서 한 번 더 실행해 두 결과를 대조합니다. ' : '') + card.hint);
    set('status', '');
  }

  function showDoc(doc, i) {
    selected(el('docs'), i);
    set('role', doc.role);
    set('material', doc.source);
    set('check', doc.check);
    el('cards').replaceChildren();
    doc.ids.forEach(id => choice(el('cards'), 'P' + id + ' ' + cards[id].title, () => showCard(doc, id)));
    showCard(doc, doc.first);
  }

  docs.forEach((doc, i) => choice(el('docs'), doc.title, () => showDoc(doc, i)));
  showDoc(docs[0], 0);
  el('copy').addEventListener('click', async () => {
    const prompt = el('prompt');
    const text = prompt.textContent;
    try {
      await navigator.clipboard.writeText(text);
      if (prompt.textContent === text) set('status', '프롬프트를 복사했어요.');
    } catch {
      if (prompt.textContent !== text) return;
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(prompt);
      selection.removeAllRanges();
      selection.addRange(range);
      set('status', '선택한 문장을 직접 복사해 주세요.');
    }
  });
})();
