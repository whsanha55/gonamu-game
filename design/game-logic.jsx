// game-logic.jsx — shared game logic + board components
// Exports to window: useOmok, useChess, useJanggi, OmokBoard, ChessBoard, JanggiBoard, ChatPanel

const { useState, useEffect, useRef, useMemo, useCallback } = React;

// ──────────────────────────────────────────────────────────
// OMOK (15x15 Gomoku)
// ──────────────────────────────────────────────────────────
const OMOK_SIZE = 15;

function makeOmokBoard() {
  return Array.from({ length: OMOK_SIZE }, () => Array(OMOK_SIZE).fill(0));
}

function omokCheckWin(board, r, c, player) {
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (const [dr, dc] of dirs) {
    let count = 1;
    for (let i = 1; i < 5; i++) {
      const nr = r + dr * i, nc = c + dc * i;
      if (nr < 0 || nr >= OMOK_SIZE || nc < 0 || nc >= OMOK_SIZE) break;
      if (board[nr][nc] !== player) break;
      count++;
    }
    for (let i = 1; i < 5; i++) {
      const nr = r - dr * i, nc = c - dc * i;
      if (nr < 0 || nr >= OMOK_SIZE || nc < 0 || nc >= OMOK_SIZE) break;
      if (board[nr][nc] !== player) break;
      count++;
    }
    if (count >= 5) return true;
  }
  return false;
}

// Very simple heuristic AI — look for own wins/blocks, prefer center
function omokAiMove(board, aiPlayer) {
  const opp = aiPlayer === 1 ? 2 : 1;
  const score = (r, c, p) => {
    if (board[r][c] !== 0) return -Infinity;
    let s = 0;
    const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (const [dr, dc] of dirs) {
      let run = 1;
      for (let i = 1; i < 5; i++) {
        const nr = r + dr * i, nc = c + dc * i;
        if (nr < 0 || nr >= OMOK_SIZE || nc < 0 || nc >= OMOK_SIZE) break;
        if (board[nr][nc] === p) run++; else break;
      }
      for (let i = 1; i < 5; i++) {
        const nr = r - dr * i, nc = c - dc * i;
        if (nr < 0 || nr >= OMOK_SIZE || nc < 0 || nc >= OMOK_SIZE) break;
        if (board[nr][nc] === p) run++; else break;
      }
      s += run === 1 ? 1 : run === 2 ? 10 : run === 3 ? 100 : run === 4 ? 1000 : 100000;
    }
    return s;
  };
  let best = { r: 7, c: 7, s: -Infinity };
  for (let r = 0; r < OMOK_SIZE; r++) {
    for (let c = 0; c < OMOK_SIZE; c++) {
      if (board[r][c] !== 0) continue;
      // only consider moves adjacent to existing stones (or near center when empty)
      let adj = false;
      for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < OMOK_SIZE && nc >= 0 && nc < OMOK_SIZE && board[nr][nc] !== 0) adj = true;
      }
      if (!adj && !(r === 7 && c === 7)) continue;
      const own = score(r, c, aiPlayer);
      const block = score(r, c, opp);
      const s = own + block * 0.9 - (Math.abs(r - 7) + Math.abs(c - 7)) * 0.5;
      if (s > best.s) best = { r, c, s };
    }
  }
  return { r: best.r, c: best.c };
}

function useOmok({ vsAi = false } = {}) {
  const [board, setBoard] = useState(makeOmokBoard);
  const [turn, setTurn] = useState(1); // 1 black, 2 white
  const [winner, setWinner] = useState(0);
  const [last, setLast] = useState(null);
  const [moves, setMoves] = useState(0);

  const play = useCallback((r, c) => {
    setBoard(b => {
      if (winner || b[r][c] !== 0) return b;
      const nb = b.map(row => row.slice());
      nb[r][c] = turn;
      if (omokCheckWin(nb, r, c, turn)) setWinner(turn);
      else setTurn(t => t === 1 ? 2 : 1);
      setLast({ r, c });
      setMoves(m => m + 1);
      return nb;
    });
  }, [turn, winner]);

  // AI plays white (2)
  useEffect(() => {
    if (vsAi && turn === 2 && !winner) {
      const t = setTimeout(() => {
        const { r, c } = omokAiMove(board, 2);
        play(r, c);
      }, 450);
      return () => clearTimeout(t);
    }
  }, [turn, winner, vsAi, board, play]);

  const reset = () => { setBoard(makeOmokBoard()); setTurn(1); setWinner(0); setLast(null); setMoves(0); };
  return { board, turn, winner, last, moves, play, reset };
}

function OmokBoard({ board, last, onPlay, winner, size = OMOK_SIZE }) {
  // Draw grid lines via background gradient
  const gridStyle = useMemo(() => {
    const step = 100 / (size - 1);
    return {
      backgroundImage: `
        repeating-linear-gradient(0deg, transparent 0, transparent calc(${step}% - 0.5px), rgba(0,0,0,0.35) calc(${step}% - 0.5px), rgba(0,0,0,0.35) calc(${step}% + 0.5px), transparent calc(${step}% + 0.5px)),
        repeating-linear-gradient(90deg, transparent 0, transparent calc(${step}% - 0.5px), rgba(0,0,0,0.35) calc(${step}% - 0.5px), rgba(0,0,0,0.35) calc(${step}% + 0.5px), transparent calc(${step}% + 0.5px))
      `,
      backgroundSize: `calc(100% - 0px) calc(100% - 0px)`,
      backgroundPosition: '0 0',
    };
  }, [size]);

  const inset = 100 / (size - 1) / 2; // half step inset for padding
  return (
    <div className="omok-board" style={{ padding: `${inset}%` }}>
      <div style={{ position: 'relative', width: '100%', height: '100%', ...gridStyle }}>
        {/* star points */}
        {[[3,3],[3,7],[3,11],[7,3],[7,7],[7,11],[11,3],[11,7],[11,11]].map(([r,c]) => (
          <div key={`sp-${r}-${c}`} style={{
            position: 'absolute',
            left: `${(c/(size-1))*100}%`,
            top: `${(r/(size-1))*100}%`,
            width: 5, height: 5,
            background: 'rgba(0,0,0,0.6)',
            borderRadius: '50%',
            transform: 'translate(-50%, -50%)',
          }}/>
        ))}
        {board.map((row, r) => row.map((cell, c) => {
          const cls = ['omok-cell'];
          if (cell === 1) cls.push('black');
          else if (cell === 2) cls.push('white');
          if (last && last.r === r && last.c === c) cls.push('last');
          return (
            <div
              key={`${r}-${c}`}
              className={cls.join(' ')}
              style={{
                left: `${(c/(size-1))*100}%`,
                top: `${(r/(size-1))*100}%`,
              }}
              onClick={() => !winner && cell === 0 && onPlay(r, c)}
            />
          );
        }))}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────
// CHESS — clickable piece mover (not rule-enforcing; great for demo)
// ──────────────────────────────────────────────────────────
const CHESS_INIT = [
  ['♜','♞','♝','♛','♚','♝','♞','♜'],
  ['♟','♟','♟','♟','♟','♟','♟','♟'],
  ['','','','','','','',''],
  ['','','','','','','',''],
  ['','','','','','','',''],
  ['','','','','','','',''],
  ['♙','♙','♙','♙','♙','♙','♙','♙'],
  ['♖','♘','♗','♕','♔','♗','♘','♖'],
];

function ChessBoard({ compact = false }) {
  const [board, setBoard] = useState(CHESS_INIT.map(r => r.slice()));
  const [sel, setSel] = useState(null);

  const click = (r, c) => {
    if (sel) {
      if (sel.r === r && sel.c === c) { setSel(null); return; }
      const nb = board.map(row => row.slice());
      nb[r][c] = nb[sel.r][sel.c];
      nb[sel.r][sel.c] = '';
      setBoard(nb);
      setSel(null);
    } else if (board[r][c]) {
      setSel({ r, c });
    }
  };
  return (
    <div className="chess-board" style={compact ? { fontSize: '22px' } : {}}>
      {board.map((row, r) => row.map((p, c) => (
        <div
          key={`${r}-${c}`}
          className={`chess-cell ${(r + c) % 2 === 0 ? 'light' : 'dark'} ${sel && sel.r === r && sel.c === c ? 'sel' : ''}`}
          onClick={() => click(r, c)}
        >{p}</div>
      )))}
    </div>
  );
}

// ──────────────────────────────────────────────────────────
// JANGGI — simplified visual (9×10 grid, pieces on intersections)
// ──────────────────────────────────────────────────────────
// Korean Janggi initial setup (Han bottom-red, Cho top-blue), simplified.
// Positions: {row, col, label, side}
const JANGGI_INIT = [
  // Cho (top, blue) — row 0
  { r:0, c:0, k:'車', s:'cho' }, { r:0, c:1, k:'馬', s:'cho' }, { r:0, c:2, k:'象', s:'cho' }, { r:0, c:3, k:'士', s:'cho' }, { r:0, c:5, k:'士', s:'cho' }, { r:0, c:6, k:'象', s:'cho' }, { r:0, c:7, k:'馬', s:'cho' }, { r:0, c:8, k:'車', s:'cho' },
  { r:1, c:4, k:'楚', s:'cho' },
  { r:2, c:1, k:'包', s:'cho' }, { r:2, c:7, k:'包', s:'cho' },
  { r:3, c:0, k:'卒', s:'cho' }, { r:3, c:2, k:'卒', s:'cho' }, { r:3, c:4, k:'卒', s:'cho' }, { r:3, c:6, k:'卒', s:'cho' }, { r:3, c:8, k:'卒', s:'cho' },
  // Han (bottom, red)
  { r:6, c:0, k:'兵', s:'han' }, { r:6, c:2, k:'兵', s:'han' }, { r:6, c:4, k:'兵', s:'han' }, { r:6, c:6, k:'兵', s:'han' }, { r:6, c:8, k:'兵', s:'han' },
  { r:7, c:1, k:'砲', s:'han' }, { r:7, c:7, k:'砲', s:'han' },
  { r:8, c:4, k:'漢', s:'han' },
  { r:9, c:0, k:'車', s:'han' }, { r:9, c:1, k:'馬', s:'han' }, { r:9, c:2, k:'象', s:'han' }, { r:9, c:3, k:'士', s:'han' }, { r:9, c:5, k:'士', s:'han' }, { r:9, c:6, k:'象', s:'han' }, { r:9, c:7, k:'馬', s:'han' }, { r:9, c:8, k:'車', s:'han' },
];

function JanggiBoard() {
  const [pieces, setPieces] = useState(JANGGI_INIT);
  const [sel, setSel] = useState(null);
  const COLS = 9, ROWS = 10;

  const move = (idx, r, c) => {
    setPieces(ps => {
      const np = ps.filter((p, i) => !(p.r === r && p.c === c && i !== idx));
      return np.map((p, i) => i === (idx < np.length ? idx : np.findIndex(x => x === ps[idx])) ? { ...p, r, c } : p);
    });
    setSel(null);
  };

  const clickCell = (r, c) => {
    const hit = pieces.findIndex(p => p.r === r && p.c === c);
    if (sel !== null) {
      if (hit === sel) { setSel(null); return; }
      move(sel, r, c);
    } else if (hit >= 0) {
      setSel(hit);
    }
  };

  return (
    <div className="janggi-board">
      {/* grid lines via SVG for accuracy */}
      <svg viewBox={`0 0 ${COLS-1} ${ROWS-1}`} preserveAspectRatio="none" style={{ position:'absolute', inset:'5%', width:'90%', height:'90%', overflow:'visible' }}>
        {Array.from({length: ROWS}).map((_, r) => (
          <line key={`h${r}`} x1={0} y1={r} x2={COLS-1} y2={r} stroke="rgba(30,20,10,0.8)" strokeWidth="0.02"/>
        ))}
        {Array.from({length: COLS}).map((_, c) => {
          // skip middle river lines in center 2 rows (between row 4 and 5) for visual — keep for simplicity
          return <line key={`v${c}`} x1={c} y1={0} x2={c} y2={ROWS-1} stroke="rgba(30,20,10,0.8)" strokeWidth="0.02"/>;
        })}
        {/* palace diagonals top */}
        <line x1={3} y1={0} x2={5} y2={2} stroke="rgba(30,20,10,0.8)" strokeWidth="0.02"/>
        <line x1={5} y1={0} x2={3} y2={2} stroke="rgba(30,20,10,0.8)" strokeWidth="0.02"/>
        {/* palace diagonals bottom */}
        <line x1={3} y1={7} x2={5} y2={9} stroke="rgba(30,20,10,0.8)" strokeWidth="0.02"/>
        <line x1={5} y1={7} x2={3} y2={9} stroke="rgba(30,20,10,0.8)" strokeWidth="0.02"/>
      </svg>
      {/* click catcher */}
      <div style={{ position:'absolute', inset:'5%', width:'90%', height:'90%' }}>
        {Array.from({length: ROWS}).map((_, r) => Array.from({length: COLS}).map((_, c) => (
          <div key={`${r}-${c}`}
            onClick={() => clickCell(r, c)}
            style={{
              position:'absolute',
              left: `${(c/(COLS-1))*100}%`,
              top: `${(r/(ROWS-1))*100}%`,
              width: '11%', height: '10%',
              transform: 'translate(-50%, -50%)',
              cursor: 'pointer',
            }}
          />
        )))}
        {pieces.map((p, i) => (
          <div key={i}
            className={`janggi-piece ${p.s} ${sel === i ? 'sel' : ''}`}
            style={{
              left: `${(p.c/(COLS-1))*100}%`,
              top: `${(p.r/(ROWS-1))*100}%`,
              fontSize: p.k === '楚' || p.k === '漢' ? '120%' : '100%',
            }}
            onClick={(e) => { e.stopPropagation(); clickCell(p.r, p.c); }}
          >{p.k}</div>
        ))}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────
// CHAT PANEL
// ──────────────────────────────────────────────────────────
function ChatPanel({ seed = [], compact = false }) {
  const [msgs, setMsgs] = useState(() => seed);
  const [val, setVal] = useState('');
  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [msgs]);

  const send = () => {
    const v = val.trim();
    if (!v) return;
    setMsgs(m => [...m, { name: '나', text: v }]);
    setVal('');
    // Simple canned reply
    setTimeout(() => {
      const replies = ['좋은 수네요', 'ㅎㅎ', '한 수 배웠습니다', '다시 둘까요?', '👏', '집중...', 'GG'];
      setMsgs(m => [...m, { name: '상대', text: replies[Math.floor(Math.random() * replies.length)] }]);
    }, 900 + Math.random() * 800);
  };

  return (
    <div className="chat">
      <div className="chat-msgs" ref={listRef}>
        {msgs.map((m, i) => (
          <div key={i} className={`chat-msg ${m.sys ? 'sys' : ''}`}>
            {!m.sys && <span className="name">{m.name}</span>}
            {m.text}
          </div>
        ))}
      </div>
      <div className="chat-input">
        <input
          placeholder="메시지…"
          value={val}
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
        />
        <button className="btn sm" onClick={send}>보내기</button>
      </div>
    </div>
  );
}

Object.assign(window, {
  useOmok, OmokBoard, ChessBoard, JanggiBoard, ChatPanel,
  OMOK_SIZE,
});
