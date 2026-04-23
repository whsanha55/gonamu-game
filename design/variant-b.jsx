// variant-b.jsx — Board-forward (now the primary flow)
// Screens: landing → home(game select) → room → game (+ chat overlay mode)

const { useState: useStateB, useEffect: useEffectB, useRef: useRefB } = React;

function VariantB() {
  const [screen, setScreen] = useStateB('landing'); // landing | home | room | game
  const [game, setGame] = useStateB('omok');
  const [mode, setMode] = useStateB('local'); // local | ai | friend | spectate

  return (
    <div className="ab" style={{ background:'var(--bg)' }}>
      {screen === 'landing' && <Landing onStart={() => setScreen('home')} />}
      {screen === 'home' && <Home game={game} setGame={setGame} onPick={() => setScreen('room')} onBack={() => setScreen('landing')} />}
      {screen === 'room' && <Room game={game} mode={mode} setMode={setMode} onStart={() => setScreen('game')} onBack={() => setScreen('home')} />}
      {screen === 'game' && <GameRoom game={game} onBack={() => setScreen('home')} />}
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// Shared chrome
// ─────────────────────────────────────────────────────────
function TopBar({ children, right }) {
  return (
    <div style={{
      padding:'14px 28px', borderBottom:'1px solid var(--line-2)',
      display:'flex', justifyContent:'space-between', alignItems:'center',
      background:'#fff', height: 60, flexShrink: 0,
    }}>
      <div className="row gap-20" style={{ alignItems:'center' }}>
        <Logo/>
        <div className="row gap-4">{children}</div>
      </div>
      <div className="row gap-8">{right}</div>
    </div>
  );
}

function Logo() {
  return (
    <div style={{ display:'flex', alignItems:'center', gap: 8 }}>
      <div style={{
        width: 28, height: 28, borderRadius: 6,
        background:'var(--ink)', color:'var(--bg)',
        display:'flex', alignItems:'center', justifyContent:'center',
        fontWeight: 700, fontSize: 13, fontFamily:'Fraunces, serif',
      }}>盤</div>
      <div style={{ fontSize: 16, fontWeight: 700, letterSpacing:'-0.01em' }}>고나무</div>
    </div>
  );
}

// Google Ads slot placeholder — striped pattern, monospace label
function AdSlot({ label = 'Google Ads', w, h, inline }) {
  const style = {
    background: `repeating-linear-gradient(135deg, var(--bg-2), var(--bg-2) 10px, var(--bg-3) 10px, var(--bg-3) 20px)`,
    border: '1px dashed oklch(0.8 0.008 70)',
    borderRadius: 6,
    display:'flex', alignItems:'center', justifyContent:'center',
    color: 'var(--ink-3)',
    fontFamily:'Inter, ui-monospace, monospace',
    fontSize: 11,
    letterSpacing:'0.08em',
    textTransform:'uppercase',
    flexShrink: 0,
    ...(w ? { width: w } : {}),
    ...(h ? { height: h } : {}),
    ...(inline ? {} : { width: '100%' }),
  };
  return (
    <div data-ad-slot style={style}>
      <div style={{ background:'var(--bg)', padding:'3px 8px', borderRadius: 3 }}>
        {label} · {w && h ? `${w}×${h}` : 'responsive'}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// 1) LANDING
// ─────────────────────────────────────────────────────────
function Landing({ onStart }) {
  return (
    <>
      <TopBar right={<>
        <button className="btn sm ghost">규칙</button>
        <button className="btn sm ghost">소개</button>
        <button className="btn sm primary" onClick={onStart}>시작하기 →</button>
      </>}>
        <button className="btn xs ghost" style={{ color:'var(--ink)' }}>홈</button>
        <button className="btn xs ghost">게임</button>
        <button className="btn xs ghost">관전</button>
      </TopBar>

      <div className="ab-scroll">
        {/* Hero */}
        <div style={{ padding: '72px 48px 48px', display:'grid', gridTemplateColumns:'1.1fr 1fr', gap: 48, alignItems:'center' }}>
          <div>
            <div className="caps muted" style={{ marginBottom: 18 }}>장기 · 오목 · 체스</div>
            <h1 style={{
              margin:0, fontSize: 68, lineHeight: 1.02, fontWeight: 700,
              letterSpacing: '-0.035em', textWrap:'balance',
            }}>
              반상(盤上)에서<br/>
              <span style={{ color:'var(--accent)' }}>천천히, 한 수.</span>
            </h1>
            <p style={{ fontSize: 17, lineHeight: 1.6, color:'var(--ink-2)', maxWidth: 460, marginTop: 22 }}>
              친구를 초대하거나, 같은 화면에서 번갈아 두거나, AI와 연습하거나, 진행 중인 판을 구경하세요. 가입 없이 바로 시작할 수 있습니다.
            </p>
            <div className="row gap-10" style={{ marginTop: 28 }}>
              <button className="btn lg primary" onClick={onStart}>바로 두기</button>
              <button className="btn lg">룸 만들고 초대</button>
            </div>
            <div className="row gap-20 small muted" style={{ marginTop: 20 }}>
              <span className="row gap-6"><span className="dot pulse" style={{ color:'var(--accent)' }}/>지금 접속 2,148</span>
              <span>진행중 317판</span>
              <span>관전 가능 14</span>
            </div>
          </div>

          <div style={{
            aspectRatio: '1', background:'var(--bg-2)', borderRadius: 10,
            position:'relative', overflow:'hidden',
            border:'1px solid var(--line-2)',
          }}>
            <div style={{ position:'absolute', inset: 32, display:'flex', alignItems:'center', justifyContent:'center' }}>
              <div style={{ width:'100%' }}>
                <OmokBoard
                  board={(() => {
                    const b = Array.from({length:15}, () => Array(15).fill(0));
                    [[6,6,1],[7,7,2],[6,7,1],[7,6,2],[7,5,1],[5,7,2],[6,8,1],[8,8,2]].forEach(([r,c,v]) => b[r][c]=v);
                    return b;
                  })()}
                  onPlay={() => {}} last={{ r:8, c:8 }}
                />
              </div>
            </div>
            <div style={{ position:'absolute', bottom: 14, left: 16, right: 16, display:'flex', justifyContent:'space-between' }} className="mono small muted">
              <span>OMOK · 5-IN-A-ROW</span>
              <span>TURN 8</span>
            </div>
          </div>
        </div>

        {/* Feature strip */}
        <div style={{
          display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap: 0,
          margin:'24px 48px', borderTop:'1px solid var(--line-2)', borderBottom:'1px solid var(--line-2)',
        }}>
          {[
            ['가입 없음', '바로 시작'],
            ['4가지 모드', '로컬 · AI · 친구 · 관전'],
            ['실시간 채팅', '판 위에서 대화'],
            ['3가지 게임', '장기 · 오목 · 체스'],
          ].map(([t, s], i) => (
            <div key={i} style={{ padding:'22px 20px', borderLeft: i === 0 ? 'none' : '1px solid var(--line-2)' }}>
              <div style={{ fontSize: 15, fontWeight: 700, letterSpacing:'-0.01em' }}>{t}</div>
              <div className="muted small" style={{ marginTop: 4 }}>{s}</div>
            </div>
          ))}
        </div>

        {/* Horizontal ad slot */}
        <div style={{ padding:'12px 48px' }}>
          <AdSlot label="Google Ads · Horizontal" w={970} h={90}/>
        </div>

        {/* Game preview tiles */}
        <div style={{ padding:'32px 48px 64px' }}>
          <div className="row" style={{ justifyContent:'space-between', alignItems:'baseline', marginBottom: 20 }}>
            <h2 style={{ margin:0, fontSize: 28, fontWeight: 700, letterSpacing:'-0.02em' }}>어떤 판을 펼칠까요</h2>
            <button className="btn sm ghost" onClick={onStart}>모두 보기 →</button>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap: 18 }}>
            {[
              { id:'janggi', ko:'장기', en:'Janggi', desc:'한국 전통 전략' },
              { id:'omok', ko:'오목', en:'Omok', desc:'가장 빠르게 배우는 수읽기' },
              { id:'chess', ko:'체스', en:'Chess', desc:'64칸 위의 고전' },
            ].map(g => (
              <div key={g.id} onClick={onStart}
                style={{
                  cursor:'pointer', background:'#fff', borderRadius: 10,
                  border:'1px solid var(--line-2)', overflow:'hidden',
                  transition:'transform .18s, box-shadow .18s',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
              >
                <div style={{ aspectRatio:'4/3', padding: 22, background:'var(--bg-2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <div style={{ width:'88%' }}>
                    {g.id === 'omok' && <OmokBoard board={tinyOmokBoard()} onPlay={()=>{}} last={null}/>}
                    {g.id === 'chess' && <ChessBoard compact/>}
                    {g.id === 'janggi' && <JanggiBoard/>}
                  </div>
                </div>
                <div style={{ padding:'14px 18px', borderTop:'1px solid var(--line-2)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <div>
                    <div style={{ fontSize: 17, fontWeight: 700, letterSpacing:'-0.01em' }}>{g.ko}</div>
                    <div className="muted small" style={{ marginTop: 2 }}>{g.desc}</div>
                  </div>
                  <div className="caps muted">{g.en}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ borderTop:'1px solid var(--line-2)', padding:'20px 48px', display:'flex', justifyContent:'space-between' }} className="small muted">
          <span>© 2026 판 PAN</span>
          <span className="mono">v0.1</span>
        </div>
      </div>
    </>
  );
}

function tinyOmokBoard() {
  const b = Array.from({length:15}, () => Array(15).fill(0));
  [[7,7,1],[7,8,2],[8,8,1],[8,7,2],[6,6,1],[9,9,2],[6,7,1]].forEach(([r,c,v]) => b[r][c]=v);
  return b;
}

// ─────────────────────────────────────────────────────────
// 2) HOME — game selection (sidebar + big board preview)
// ─────────────────────────────────────────────────────────
function Home({ game, setGame, onPick, onBack }) {
  const games = [
    { id:'janggi', ko:'장기', en:'Janggi', desc:'한(漢) vs 초(楚). 말을 운용해 왕을 지키는 한국의 고전.', tags:['전략','전통','2인'] },
    { id:'omok', ko:'오목', en:'Omok', desc:'15×15 판에서 먼저 다섯 개를 나란히 놓으면 승리.', tags:['수읽기','간단','2인'] },
    { id:'chess', ko:'체스', en:'Chess', desc:'세계에서 가장 널리 플레이되는 보드 게임.', tags:['전략','클래식','2인'] },
  ];
  const cur = games.find(g => g.id === game);

  return (
    <>
      <TopBar right={<>
        <button className="btn sm ghost" onClick={onBack}>← 랜딩</button>
      </>}>
        <button className="btn xs ghost">홈</button>
        <button className="btn xs ghost" style={{ background:'var(--bg-2)' }}>게임</button>
        <button className="btn xs ghost">관전</button>
      </TopBar>

      <div style={{ flex:1, display:'grid', gridTemplateColumns:'280px 1fr 260px', overflow:'hidden' }}>
        {/* Left sidebar: game list */}
        <div style={{ background:'oklch(0.18 0.008 60)', color:'oklch(0.92 0.003 80)', padding:'24px 20px', display:'flex', flexDirection:'column', gap: 22 }}>
          <div>
            <div className="caps" style={{ opacity: 0.5, marginBottom: 10 }}>GAMES</div>
            <div style={{ display:'flex', flexDirection:'column', gap: 4 }}>
              {games.map(g => (
                <button key={g.id} onClick={() => setGame(g.id)}
                  style={{
                    textAlign:'left', background: game === g.id ? 'rgba(255,255,255,0.08)' : 'transparent',
                    border:'none', color:'inherit', padding:'12px 14px', borderRadius: 6,
                    cursor:'pointer', display:'flex', flexDirection:'column', gap: 2,
                    fontFamily:'inherit',
                    borderLeft: game === g.id ? '2px solid var(--accent)' : '2px solid transparent',
                  }}>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{g.ko}</div>
                  <div style={{ fontSize: 11, opacity: 0.5, letterSpacing:'0.08em' }}>{g.en.toUpperCase()}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="caps" style={{ opacity: 0.5, marginBottom: 10 }}>열린 방 · 4</div>
            <div style={{ display:'flex', flexDirection:'column', gap: 6 }}>
              {[
                ['#A2K9','오목','1/2'],
                ['#B4J1','장기','1/2'],
                ['#C7L3','체스','진행'],
                ['#D9M2','오목','관전'],
              ].map(([r,g,s], i) => (
                <div key={i} style={{ display:'grid', gridTemplateColumns:'auto 1fr auto', gap: 10, padding:'8px 10px', background:'rgba(255,255,255,0.04)', borderRadius: 6, fontSize: 12 }}>
                  <span className="mono" style={{ opacity: 0.6 }}>{r}</span>
                  <span style={{ opacity: 0.8 }}>{g}</span>
                  <span style={{ opacity: 0.5 }}>{s}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop:'auto' }}>
            {/* In-sidebar vertical ad slot */}
            <AdSlot label="Google Ads · Sidebar" w={240} h={160}/>
          </div>
        </div>

        {/* Middle: preview */}
        <div style={{ display:'grid', gridTemplateRows:'auto 1fr auto', overflow:'hidden', background:'var(--bg)' }}>
          <div style={{ padding:'22px 32px', borderBottom:'1px solid var(--line-2)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div>
              <div className="caps muted">SELECTED</div>
              <div style={{ fontSize: 30, fontWeight: 700, letterSpacing:'-0.02em', marginTop: 2 }}>{cur.ko} <span className="muted" style={{ fontSize: 14, fontWeight: 400, marginLeft: 6 }}>{cur.en}</span></div>
            </div>
            <button className="btn lg primary" onClick={onPick}>이 게임으로 →</button>
          </div>
          <div style={{ padding: 40, display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg-2)', overflow:'auto' }}>
            <div style={{ width:'min(420px, 90%)' }}>
              {game === 'omok' && <OmokBoard board={tinyOmokBoard()} last={{r:9, c:9}} onPlay={() => {}}/>}
              {game === 'chess' && <ChessBoard/>}
              {game === 'janggi' && <JanggiBoard/>}
            </div>
          </div>
        </div>

        {/* Right sidebar: community + ad */}
        <div style={{ borderLeft:'1px solid var(--line-2)', padding: 20, display:'flex', flexDirection:'column', gap: 20, overflow:'auto' }}>
          <div>
            <div className="caps muted" style={{ marginBottom: 10 }}>LIVE 관전</div>
            <div style={{ display:'flex', flexDirection:'column', gap: 8 }}>
              {[
                ['오목','Guest_82 vs AI-H','11수', '2:03'],
                ['장기','민재 vs 진수','23수', '5:12'],
                ['체스','Anon vs AI-M','8수', '1:40'],
              ].map(([g, v, m, t], i) => (
                <div key={i} style={{ padding:'10px 12px', background:'#fff', borderRadius: 8, border:'1px solid var(--line-2)' }}>
                  <div className="row" style={{ justifyContent:'space-between' }}>
                    <span className="chip live"><span className="dot pulse"/>{g}</span>
                    <span className="mono small muted">{m}</span>
                  </div>
                  <div style={{ fontSize: 12, marginTop: 6 }}>{v}</div>
                  <div className="small muted mono" style={{ marginTop: 2 }}>{t}</div>
                </div>
              ))}
            </div>
          </div>
          <AdSlot label="Google Ads · Rect" w={240} h={200}/>
        </div>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────
// 3) ROOM — mode select
// ─────────────────────────────────────────────────────────
function Room({ game, mode, setMode, onStart, onBack }) {
  const gameKo = game === 'omok' ? '오목' : game === 'chess' ? '체스' : '장기';
  const modes = [
    { id:'local', title:'로컬 대전', desc:'같은 화면에서 번갈아 둡니다', tag:'바로', icon:'●●' },
    { id:'ai', title:'AI 대전', desc:'컴퓨터 상대와 연습', tag:'BOT', icon:'◆' },
    { id:'friend', title:'친구 초대', desc:'링크를 공유해 함께 두기', tag:'LINK', icon:'↗' },
    { id:'spectate', title:'관전', desc:'진행중인 대국을 지켜봅니다', tag:'LIVE', icon:'○' },
  ];
  return (
    <>
      <TopBar right={<>
        <button className="btn sm ghost" onClick={onBack}>← 게임 선택</button>
      </>}>
        <span className="small muted">게임 ›</span>
        <span className="small" style={{ fontWeight: 600 }}>{gameKo}</span>
        <span className="small muted">› 모드</span>
      </TopBar>

      <div style={{ flex:1, display:'grid', gridTemplateColumns:'1fr 300px', overflow:'hidden' }}>
        <div className="ab-scroll" style={{ padding:'40px 48px' }}>
          <div className="caps muted">{gameKo.toUpperCase()}</div>
          <h1 style={{ margin:'6px 0 6px', fontSize: 48, fontWeight: 700, letterSpacing:'-0.025em' }}>어떻게 두시겠어요?</h1>
          <p className="muted" style={{ fontSize: 15, marginTop: 0 }}>DB 없이 동작합니다 · 가입 불필요</p>

          <div style={{ display:'grid', gridTemplateColumns:'repeat(2, 1fr)', gap: 16, marginTop: 36 }}>
            {modes.map(m => (
              <div key={m.id} onClick={() => setMode(m.id)}
                style={{
                  cursor:'pointer', padding: 24,
                  border: mode === m.id ? '2px solid var(--ink)' : '1px solid var(--line-2)',
                  borderRadius: 10, background:'#fff',
                  position:'relative',
                  transition:'all .15s',
                }}>
                <div className="row" style={{ justifyContent:'space-between', alignItems:'flex-start' }}>
                  <div style={{ fontFamily:'Fraunces, serif', fontSize: 28, color:'var(--accent)' }}>{m.icon}</div>
                  <span className="chip">{m.tag}</span>
                </div>
                <div style={{ fontSize: 20, fontWeight: 700, marginTop: 14 }}>{m.title}</div>
                <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>{m.desc}</div>
              </div>
            ))}
          </div>

          {mode === 'friend' && (
            <div style={{ marginTop: 24, padding: 20, background:'var(--bg-2)', borderRadius: 10, border:'1px solid var(--line-2)' }}>
              <div className="caps muted" style={{ marginBottom: 8 }}>초대 링크</div>
              <div className="row gap-8">
                <input className="input mono" readOnly value="pan.games/r/A2K9-qx7m" style={{ flex: 1 }}/>
                <button className="btn">복사</button>
              </div>
              <div className="small muted" style={{ marginTop: 8 }}>상대가 링크로 입장하면 자동으로 시작됩니다</div>
            </div>
          )}

          {mode === 'ai' && (
            <div style={{ marginTop: 24, padding: 20, background:'var(--bg-2)', borderRadius: 10, border:'1px solid var(--line-2)' }}>
              <div className="caps muted" style={{ marginBottom: 10 }}>난이도</div>
              <div className="row gap-6">
                {['쉬움','보통','어려움'].map((d, i) => (
                  <button key={d} className={`btn sm ${i === 1 ? 'primary' : ''}`}>{d}</button>
                ))}
              </div>
            </div>
          )}

          <div style={{ marginTop: 40, display:'flex', justifyContent:'flex-end', gap: 8 }}>
            <button className="btn" onClick={onBack}>취소</button>
            <button className="btn lg primary" onClick={onStart}>대국 시작 →</button>
          </div>
        </div>

        <div style={{ borderLeft:'1px solid var(--line-2)', padding: 20, display:'flex', flexDirection:'column', gap: 16, background:'var(--bg-2)' }}>
          <div className="caps muted">설정 미리보기</div>
          <div style={{ padding: 16, background:'#fff', borderRadius: 10, border:'1px solid var(--line-2)', fontSize: 13 }}>
            <SettingRow k="게임" v={gameKo}/>
            <SettingRow k="모드" v={modes.find(m => m.id === mode).title}/>
            <SettingRow k="시간" v="3분 + 2초"/>
            <SettingRow k="채팅" v="켜짐"/>
          </div>
          <AdSlot label="Google Ads · Rect" w={260} h={260}/>
        </div>
      </div>
    </>
  );
}

function SettingRow({ k, v }) {
  return (
    <div style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid var(--line-2)' }}>
      <span className="muted">{k}</span>
      <span style={{ fontWeight: 600 }}>{v}</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// 4) GAME ROOM — board + right chat + top/bottom ad slots
// ─────────────────────────────────────────────────────────
function GameRoom({ game, onBack }) {
  const gameKo = game === 'omok' ? '오목' : game === 'chess' ? '체스' : '장기';

  return (
    <>
      <TopBar right={<>
        <button className="btn xs ghost">무르기</button>
        <button className="btn xs ghost">설정</button>
        <button className="btn xs">기권</button>
      </>}>
        <button className="btn xs ghost" onClick={onBack}>← 홈</button>
        <span className="chip" style={{ marginLeft: 8 }}>{gameKo}</span>
        <span className="chip mono">#A2K9</span>
        <span className="chip live"><span className="dot pulse"/>LIVE</span>
      </TopBar>

      {/* Slim ad bar under top nav */}
      <div style={{ padding:'8px 28px', background:'var(--bg-2)', borderBottom:'1px solid var(--line-2)' }}>
        <AdSlot label="Google Ads · Leaderboard" h={60}/>
      </div>

      <GamePlay game={game} gameKo={gameKo}/>
    </>
  );
}

// Per-game side info (공통 정보 + 게임별 특화)
const SIDE_INFO = {
  omok: {
    opponent: { name:'AI-Medium', side:'백', stone:'●', stoneColor:'#f5f5f5', rating:'1420', time:'13:47', captures: 0, wins: 38, losses: 24 },
    me:       { name:'Guest_3129', side:'흑', stone:'●', stoneColor:'#0a0a0a', rating:'1385', time:'14:02', captures: 0, wins: 12, losses: 9 },
    extras: [['현재 수','7수'],['선','흑']],
  },
  chess: {
    opponent: { name:'AI-Medium', side:'White', stone:'♔', stoneColor:'#1a1a1a', rating:'1580', time:'13:47', captures: 2, wins: 51, losses: 33 },
    me:       { name:'Guest_3129', side:'Black', stone:'♚', stoneColor:'#1a1a1a', rating:'1442', time:'14:02', captures: 1, wins: 18, losses: 14 },
    extras: [['총 수','12수'],['체크','없음']],
  },
  janggi: {
    opponent: { name:'AI-Medium', side:'초(楚)', stone:'楚', stoneColor:'var(--cho)', rating:'1510', time:'13:47', captures: 1, wins: 44, losses: 28 },
    me:       { name:'Guest_3129', side:'한(漢)', stone:'漢', stoneColor:'var(--han)', rating:'1398', time:'14:02', captures: 2, wins: 15, losses: 11 },
    extras: [['점수차','+2'],['현재 수','12수']],
  },
};

function PlayerPanel({ p, active, mine }) {
  return (
    <div style={{
      height:'100%', padding:'18px 16px', display:'flex', flexDirection:'column', gap: 14,
      background: '#fff',
      borderLeft: mine ? '1px solid var(--line-2)' : 'none',
      borderRight: mine ? 'none' : '1px solid var(--line-2)',
    }}>
      {/* header */}
      <div className="row" style={{ justifyContent:'space-between', alignItems:'center' }}>
        <span className="caps muted">{mine ? 'YOU' : 'OPP'}</span>
        {active && <span className="chip live"><span className="dot pulse"/>차례</span>}
      </div>

      {/* avatar + name */}
      <div style={{ textAlign:'center', padding:'4px 0' }}>
        <div style={{
          width: 56, height: 56, borderRadius:'50%',
          background: mine ? 'oklch(0.85 0.08 160)' : 'var(--bg-3)',
          margin:'0 auto 8px',
          display:'flex', alignItems:'center', justifyContent:'center',
          fontSize: 22, fontWeight: 700,
          color: p.stoneColor,
          fontFamily:'Fraunces, serif',
          border:'2px solid var(--line-2)',
        }}>{p.stone}</div>
        <div style={{ fontSize: 14, fontWeight: 700 }}>{p.name}</div>
        <div className="small muted" style={{ marginTop: 2 }}>{p.side}</div>
      </div>

      {/* timer — prominent */}
      <div style={{
        padding:'12px 14px', borderRadius: 10,
        background: active ? 'var(--ink)' : 'var(--bg-2)',
        color: active ? 'var(--bg)' : 'var(--ink)',
        textAlign:'center',
      }}>
        <div style={{ fontSize: 10, letterSpacing:'0.12em', textTransform:'uppercase', opacity: 0.6, fontWeight: 600 }}>남은 시간</div>
        <div className="mono num" style={{ fontSize: 28, fontWeight: 600, letterSpacing:'-0.02em', marginTop: 2 }}>{p.time}</div>
      </div>

      {/* stats */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap: 8 }}>
        <StatBox label="레이팅" value={p.rating}/>
        <StatBox label="잡은 말" value={p.captures}/>
        <StatBox label="승" value={p.wins}/>
        <StatBox label="패" value={p.losses}/>
      </div>
    </div>
  );
}

function StatBox({ label, value }) {
  return (
    <div style={{ padding:'8px 10px', background:'var(--bg-2)', borderRadius: 6, border:'1px solid var(--line-2)' }}>
      <div className="caps muted" style={{ fontSize: 9 }}>{label}</div>
      <div className="mono num" style={{ fontSize: 15, fontWeight: 600, marginTop: 2 }}>{value}</div>
    </div>
  );
}

function GamePlay({ game, gameKo }) {
  // Chat mute controls: 'all' = 전체 차단, 'spectators' = 관전자 차단, 'none' = 기본
  const [mute, setMute] = React.useState('none');
  const [menuOpen, setMenuOpen] = React.useState(false);
  const info = SIDE_INFO[game];

  return (
    <div style={{ flex:1, display:'grid', gridTemplateColumns:'220px 1fr 220px 320px', overflow:'hidden' }}>
      {/* Left: opponent info */}
      <PlayerPanel p={info.opponent} active={true} mine={false}/>

      {/* Center board */}
      <div style={{ display:'flex', flexDirection:'column', background:'var(--bg-2)', overflow:'hidden' }}>
        {/* shared info strip */}
        <div style={{ padding:'10px 20px', borderBottom:'1px solid var(--line-2)', display:'flex', justifyContent:'center', gap: 24, background:'#fff' }}>
          {info.extras.map(([k, v], i) => (
            <div key={i} className="row gap-6" style={{ alignItems:'baseline' }}>
              <span className="caps muted">{k}</span>
              <span className="mono num" style={{ fontSize: 13, fontWeight: 600 }}>{v}</span>
            </div>
          ))}
        </div>
        <div style={{ flex: 1, display:'flex', alignItems:'center', justifyContent:'center', padding: 24, overflow:'auto' }}>
          <div style={{ width:'min(520px, 92%)' }}>
            {game === 'omok' && <GameOmokB/>}
            {game === 'chess' && <ChessBoard/>}
            {game === 'janggi' && <JanggiBoard/>}
          </div>
        </div>
      </div>

      {/* Right: me info */}
      <PlayerPanel p={info.me} active={false} mine={true}/>

      {/* Right panel: moves + chat */}
      <div style={{ borderLeft:'1px solid var(--line-2)', display:'grid', gridTemplateRows:'auto auto 1fr', background:'#fff' }}>
        <div style={{ padding:'12px 16px', borderBottom:'1px solid var(--line-2)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div className="caps muted">MOVES</div>
          <div className="mono small muted">{gameKo === '오목' ? '7수' : '12수'}</div>
        </div>
        <div style={{ padding:'10px 16px', borderBottom:'1px solid var(--line-2)', maxHeight: 140, overflow:'auto' }}>
          <div className="mono small" style={{ display:'grid', gridTemplateColumns:'auto 1fr 1fr', gap:'4px 12px' }}>
            {[['1','H8','H7'],['2','I8','G7'],['3','H9','H10'],['4','G8','I9'],['5','F9','—']].map(([n,b,w], i) => (
              <React.Fragment key={i}>
                <span className="muted">{n}.</span>
                <span>{b}</span>
                <span className="muted">{w}</span>
              </React.Fragment>
            ))}
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateRows:'auto 1fr', overflow:'hidden' }}>
          <div style={{ padding:'10px 16px', borderBottom:'1px solid var(--line-2)', display:'flex', justifyContent:'space-between', alignItems:'center', position:'relative' }}>
            <div className="row gap-8" style={{ alignItems:'center' }}>
              <div className="caps muted">CHAT</div>
              {mute !== 'none' && (
                <span className="chip" style={{ background:'var(--bg-3)', color:'var(--ink-2)' }}>
                  {mute === 'all' ? '전체 차단' : '관전자 차단'}
                </span>
              )}
            </div>
            <button className="btn xs ghost" onClick={() => setMenuOpen(v => !v)} title="채팅 설정">⋯</button>
            {menuOpen && (
              <>
                <div onClick={() => setMenuOpen(false)} style={{ position:'fixed', inset: 0, zIndex: 10 }}/>
                <div style={{
                  position:'absolute', top:'100%', right: 10, marginTop: 4,
                  background:'#fff', border:'1px solid var(--line)', borderRadius: 8,
                  boxShadow:'var(--shadow-lg)', zIndex: 11, minWidth: 180, padding: 4,
                }}>
                  {[
                    { k:'none', label:'모두 허용', desc:'기본' },
                    { k:'spectators', label:'관전자 차단', desc:'플레이어만 표시' },
                    { k:'all', label:'전체 차단', desc:'채팅 숨김' },
                  ].map(o => (
                    <button key={o.k} onClick={() => { setMute(o.k); setMenuOpen(false); }}
                      style={{
                        display:'block', width:'100%', textAlign:'left',
                        background: mute === o.k ? 'var(--bg-2)' : 'transparent',
                        border:'none', padding:'8px 10px', borderRadius: 6,
                        cursor:'pointer', fontFamily:'inherit',
                      }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>
                        {mute === o.k ? '✓ ' : ''}{o.label}
                      </div>
                      <div className="small muted" style={{ fontSize: 11 }}>{o.desc}</div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          {mute === 'all' ? (
            <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding: 24, color:'var(--ink-3)', fontSize: 13, textAlign:'center', lineHeight: 1.5 }}>
              채팅이 차단되었습니다.<br/>
              <span className="small">⋯ 메뉴에서 해제할 수 있습니다</span>
            </div>
          ) : (
            <ChatPanel
              key={mute}
              seed={mute === 'spectators' ? [
                { sys: true, text: '대국이 시작되었습니다' },
                { name: '상대', text: '잘 부탁드립니다' },
                { name: '나', text: '잘 부탁합니다 :)' },
                { sys: true, text: '관전자 채팅이 차단되었습니다' },
              ] : [
                { sys: true, text: '대국이 시작되었습니다' },
                { name: '상대', text: '잘 부탁드립니다' },
                { name: '나', text: '잘 부탁합니다 :)' },
                { name: '관전:Kim', text: '멋진 수네요!' },
                { name: '상대', text: '오늘 컨디션 좋으시네요' },
              ]}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// (채팅방 전용 화면 제거 — 인라인 채팅만 사용)

// Dedicated chat room screen — chat as primary, board shrinks to side
function ChatRoom({ game, gameKo, onExit, onBack }) {
  return (
    <div style={{ flex:1, display:'grid', gridTemplateColumns:'320px 1fr 280px', overflow:'hidden' }}>
      {/* Left: miniaturized board + players */}
      <div style={{ borderRight:'1px solid var(--line-2)', padding: 18, display:'flex', flexDirection:'column', gap: 14, background:'var(--bg-2)', overflow:'auto' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div className="caps muted">대국판</div>
          <button className="btn xs ghost" onClick={onExit}>← 게임으로</button>
        </div>
        <PlayerMini name="상대 · AI-Medium" side="백" time="13:47" active={false}/>
        <div style={{ background:'#fff', padding: 10, borderRadius: 10, border:'1px solid var(--line-2)' }}>
          {game === 'omok' && <OmokBoard board={tinyOmokBoard()} onPlay={()=>{}} last={{r:8,c:7}}/>}
          {game === 'chess' && <ChessBoard compact/>}
          {game === 'janggi' && <JanggiBoard/>}
        </div>
        <PlayerMini name="나 · Guest_3129" side="흑" time="14:02" active={true}/>
        <div style={{ fontSize: 12, color:'var(--ink-2)', textAlign:'center', padding:'6px 0' }}>
          당신의 차례 · 클릭하여 게임으로 돌아가기
        </div>
      </div>

      {/* Center: expanded chat */}
      <div style={{ display:'grid', gridTemplateRows:'auto 1fr auto', overflow:'hidden', background:'#fff' }}>
        <div style={{ padding:'16px 24px', borderBottom:'1px solid var(--line-2)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>대국 채팅 · {gameKo} #A2K9</div>
            <div className="small muted" style={{ marginTop: 2 }}>플레이어 2 · 관전 3</div>
          </div>
          <div className="row gap-8">
            <button className="btn xs ghost">소리 끄기</button>
            <button className="btn xs ghost">신고</button>
          </div>
        </div>

        <ExpandedChat/>
      </div>

      {/* Right: spectators + ad */}
      <div style={{ borderLeft:'1px solid var(--line-2)', padding: 18, display:'flex', flexDirection:'column', gap: 16, background:'var(--bg)' }}>
        <div>
          <div className="caps muted" style={{ marginBottom: 10 }}>관전자 · 3</div>
          <div style={{ display:'flex', flexDirection:'column', gap: 8 }}>
            {[
              ['ObserverKim', 'oklch(0.85 0.08 40)'],
              ['watcher_12', 'oklch(0.85 0.08 160)'],
              ['기보수집가', 'oklch(0.85 0.08 290)'],
            ].map(([n, c], i) => (
              <div key={i} style={{ display:'flex', gap: 10, alignItems:'center' }}>
                <div style={{ width: 26, height: 26, borderRadius:'50%', background: c }}/>
                <span style={{ fontSize: 13 }}>{n}</span>
                <span className="dot" style={{ marginLeft:'auto', color:'oklch(0.65 0.15 150)' }}/>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="caps muted" style={{ marginBottom: 10 }}>퀵 리액션</div>
          <div className="row gap-6" style={{ flexWrap:'wrap' }}>
            {['잘부탁해요', 'GG', '👏', '아쉽네요', '한수', '굿게임'].map(t => (
              <button key={t} className="btn xs">{t}</button>
            ))}
          </div>
        </div>

        <AdSlot label="Google Ads · Rect" w={240} h={240}/>
      </div>
    </div>
  );
}

function ExpandedChat() {
  const [msgs, setMsgs] = useStateB(() => [
    { sys: true, text: '대국이 시작되었습니다', time: '19:02' },
    { name: '상대', text: '잘 부탁드립니다', time: '19:02', side:'white' },
    { name: '나', text: '잘 부탁합니다 :)', time: '19:02', me: true },
    { name: '관전', text: 'ObserverKim 님이 입장했습니다', sys: true, time: '19:03' },
    { name: '상대', text: '오목 자주 두시나요?', time: '19:04', side:'white' },
    { name: '나', text: '네, 저녁마다 한 판씩요', time: '19:04', me: true },
    { name: '상대', text: '저는 주말에만 두는데 실력 차이가 느껴지네요ㅎㅎ', time: '19:05', side:'white' },
    { name: '나', text: '과찬이세요, 지금 수가 날카로우신데요', time: '19:06', me: true },
  ]);
  const [val, setVal] = useStateB('');
  const listRef = useRefB(null);

  useEffectB(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [msgs]);

  const send = () => {
    const v = val.trim();
    if (!v) return;
    const now = new Date();
    const time = `${now.getHours()}:${String(now.getMinutes()).padStart(2,'0')}`;
    setMsgs(m => [...m, { name:'나', text: v, me: true, time }]);
    setVal('');
    setTimeout(() => {
      const replies = ['좋은 수네요', '한 수 배웠습니다', '다시 둘까요?', '👏', '집중…', 'GG', 'ㅎㅎ'];
      setMsgs(m => [...m, { name:'상대', text: replies[Math.floor(Math.random()*replies.length)], side:'white', time }]);
    }, 900);
  };

  return (
    <>
      <div ref={listRef} style={{ overflow:'auto', padding:'20px 24px', display:'flex', flexDirection:'column', gap: 14 }}>
        {msgs.map((m, i) => {
          if (m.sys) return (
            <div key={i} style={{ textAlign:'center', fontSize: 11, color:'var(--ink-3)', margin:'4px 0' }}>
              <span style={{ background:'var(--bg-2)', padding:'3px 10px', borderRadius: 999 }}>{m.text} · {m.time}</span>
            </div>
          );
          return (
            <div key={i} style={{ display:'flex', justifyContent: m.me ? 'flex-end' : 'flex-start' }}>
              <div style={{ maxWidth:'70%', display:'flex', flexDirection:'column', gap: 4, alignItems: m.me ? 'flex-end' : 'flex-start' }}>
                {!m.me && <div style={{ fontSize: 11, color:'var(--ink-3)', fontWeight: 600, marginLeft: 12 }}>{m.name}</div>}
                <div className="row gap-6" style={{ alignItems:'flex-end', flexDirection: m.me ? 'row-reverse' : 'row' }}>
                  <div style={{
                    padding:'9px 14px',
                    borderRadius: m.me ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                    background: m.me ? 'var(--ink)' : 'var(--bg-2)',
                    color: m.me ? 'var(--bg)' : 'var(--ink)',
                    fontSize: 14, lineHeight: 1.45,
                  }}>{m.text}</div>
                  <span className="small mono muted" style={{ fontSize: 10 }}>{m.time}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ padding:'14px 20px', borderTop:'1px solid var(--line-2)', display:'flex', gap: 10, background:'var(--bg)' }}>
        <button className="btn sm ghost" title="이모지">😊</button>
        <input
          className="input"
          placeholder="메시지를 입력하세요…"
          value={val}
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          style={{ flex: 1 }}
        />
        <button className="btn primary" onClick={send}>전송</button>
      </div>
    </>
  );
}

function PlayerMini({ name, side, time, active }) {
  return (
    <div style={{
      display:'flex', alignItems:'center', gap: 10,
      padding:'10px 12px', background:'#fff', borderRadius: 10,
      border: active ? '2px solid var(--ink)' : '1px solid var(--line-2)',
    }}>
      <div style={{ width: 32, height: 32, borderRadius:'50%', background:'var(--bg-3)' }}/>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>{name}</div>
        <div className="muted" style={{ fontSize: 10 }}>{side}</div>
      </div>
      <div className="mono" style={{ fontSize: 14, fontWeight: 600 }}>{time}</div>
    </div>
  );
}

function TimerBar({ name, time, active, side }) {
  return (
    <div style={{
      padding:'14px 24px', display:'flex', justifyContent:'space-between', alignItems:'center',
      background: active ? 'var(--ink)' : '#fff',
      color: active ? 'var(--bg)' : 'var(--ink)',
      borderBottom: '1px solid var(--line-2)',
    }}>
      <div className="row gap-12">
        <div style={{
          width: 36, height: 36, borderRadius:'50%',
          background: active ? 'rgba(255,255,255,0.15)' : 'var(--bg-3)',
        }}/>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700 }}>{name}</div>
          <div style={{ fontSize: 11, opacity: 0.65 }}>{side} · {active ? '당신 차례' : '대기중'}</div>
        </div>
      </div>
      <div className="mono num" style={{ fontSize: 30, fontWeight: 600, letterSpacing:'-0.02em' }}>{time}</div>
    </div>
  );
}

function GameOmokB() {
  const { board, last, play, winner, turn, reset } = useOmok({ vsAi: true });
  return (
    <div>
      <OmokBoard board={board} last={last} onPlay={play} winner={winner}/>
      <div style={{ marginTop: 14, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div className="small" style={{ color: winner ? 'var(--accent)' : 'var(--ink-2)' }}>
          {winner ? `${winner === 1 ? '흑' : '백'} 승리` : `${turn === 1 ? '흑(당신)' : '백(AI)'} 차례`}
        </div>
        <button className="btn xs" onClick={reset}>새 판</button>
      </div>
    </div>
  );
}

window.VariantB = VariantB;
