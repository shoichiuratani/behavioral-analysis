import React, { useState, useEffect, useRef, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, LineChart, Line, Tooltip, Cell } from 'recharts';
import { Play, Pause, RotateCcw, Users, TrendingUp, Clock, MapPin, Zap, Settings } from 'lucide-react';

// 店舗レイアウト定義（グリッドベース 20x15）
const STORE_WIDTH = 20;
const STORE_HEIGHT = 15;
const CELL_SIZE = 40;

// エリア定義
const STORE_AREAS = [
  { id: 'entrance', name: '入口', x: 0, y: 7, width: 2, height: 2, color: '#4ade80', type: 'entry' },
  { id: 'exit', name: '出口', x: 0, y: 12, width: 2, height: 2, color: '#f87171', type: 'exit' },
  { id: 'checkout1', name: 'レジ1', x: 1, y: 9, width: 1, height: 2, color: '#fbbf24', type: 'checkout' },
  { id: 'checkout2', name: 'レジ2', x: 1, y: 11, width: 1, height: 2, color: '#fbbf24', type: 'checkout' },
  { id: 'frozen', name: '冷凍食品', x: 3, y: 1, width: 4, height: 3, color: '#60a5fa', type: 'shelf' },
  { id: 'dairy', name: '乳製品', x: 8, y: 1, width: 4, height: 3, color: '#c084fc', type: 'shelf' },
  { id: 'produce', name: '青果', x: 13, y: 1, width: 6, height: 3, color: '#34d399', type: 'shelf' },
  { id: 'meat', name: '精肉', x: 3, y: 5, width: 4, height: 3, color: '#f472b6', type: 'shelf' },
  { id: 'fish', name: '鮮魚', x: 8, y: 5, width: 4, height: 3, color: '#38bdf8', type: 'shelf' },
  { id: 'deli', name: '総菜', x: 13, y: 5, width: 6, height: 3, color: '#fb923c', type: 'shelf' },
  { id: 'snacks', name: '菓子', x: 3, y: 9, width: 4, height: 5, color: '#fde047', type: 'shelf' },
  { id: 'beverages', name: '飲料', x: 8, y: 9, width: 4, height: 5, color: '#22d3ee', type: 'shelf' },
  { id: 'instant', name: '即席食品', x: 13, y: 9, width: 3, height: 2, color: '#a78bfa', type: 'shelf' },
  { id: 'household', name: '日用品', x: 16, y: 9, width: 3, height: 2, color: '#94a3b8', type: 'shelf' },
  { id: 'bakery', name: 'パン', x: 13, y: 12, width: 3, height: 2, color: '#fdba74', type: 'shelf' },
  { id: 'promo1', name: '販促エンド1', x: 18, y: 5, width: 1, height: 2, color: '#ff0048', type: 'promo' },
  { id: 'promo2', name: '販促エンド2', x: 18, y: 12, width: 1, height: 2, color: '#ff0048', type: 'promo' },
];

// ペルソナ定義（20名）
const PERSONAS = [
  { id: 1, name: '田中花子', age: 24, type: 'Z世代', color: '#ff6b9d', speed: 1.2, interests: ['snacks', 'beverages', 'instant'] },
  { id: 2, name: '佐藤健太', age: 26, type: 'Z世代', color: '#ff6b9d', speed: 1.3, interests: ['frozen', 'instant', 'snacks'] },
  { id: 3, name: '鈴木愛', age: 28, type: 'Z世代', color: '#ff6b9d', speed: 1.1, interests: ['dairy', 'beverages', 'bakery'] },
  { id: 4, name: '高橋翔', age: 22, type: 'Z世代', color: '#ff6b9d', speed: 1.4, interests: ['snacks', 'beverages', 'frozen'] },
  { id: 5, name: '伊藤美咲', age: 32, type: 'ヤングファミリー', color: '#4ade80', speed: 0.8, interests: ['produce', 'meat', 'dairy', 'snacks', 'beverages'] },
  { id: 6, name: '渡辺大輔', age: 35, type: 'ヤングファミリー', color: '#4ade80', speed: 0.7, interests: ['frozen', 'meat', 'fish', 'produce', 'deli'] },
  { id: 7, name: '山本真理', age: 33, type: 'ヤングファミリー', color: '#4ade80', speed: 0.75, interests: ['dairy', 'produce', 'bakery', 'snacks', 'beverages'] },
  { id: 8, name: '中村健', age: 38, type: 'ヤングファミリー', color: '#4ade80', speed: 0.85, interests: ['meat', 'fish', 'deli', 'frozen', 'household'] },
  { id: 9, name: '小林恵子', age: 36, type: 'ヤングファミリー', color: '#4ade80', speed: 0.8, interests: ['produce', 'dairy', 'meat', 'snacks', 'bakery'] },
  { id: 10, name: '加藤拓也', age: 34, type: 'ヤングファミリー', color: '#4ade80', speed: 0.9, interests: ['frozen', 'beverages', 'snacks', 'instant', 'household'] },
  { id: 11, name: '吉田和子', age: 58, type: 'ミドルシニア', color: '#60a5fa', speed: 0.6, interests: ['produce', 'fish', 'deli', 'dairy'] },
  { id: 12, name: '田村正男', age: 62, type: 'ミドルシニア', color: '#60a5fa', speed: 0.55, interests: ['fish', 'produce', 'meat', 'beverages'] },
  { id: 13, name: '佐々木京子', age: 55, type: 'ミドルシニア', color: '#60a5fa', speed: 0.65, interests: ['produce', 'dairy', 'bakery', 'fish'] },
  { id: 14, name: '松本一郎', age: 60, type: 'ミドルシニア', color: '#60a5fa', speed: 0.6, interests: ['meat', 'fish', 'produce', 'deli'] },
  { id: 15, name: '井上節子', age: 56, type: 'ミドルシニア', color: '#60a5fa', speed: 0.65, interests: ['produce', 'dairy', 'fish', 'bakery'] },
  { id: 16, name: '木村太郎', age: 59, type: 'ミドルシニア', color: '#60a5fa', speed: 0.58, interests: ['fish', 'meat', 'produce', 'beverages'] },
  { id: 17, name: '斉藤美香', age: 25, type: 'Z世代', color: '#ff6b9d', speed: 1.25, interests: ['snacks', 'beverages', 'dairy'] },
  { id: 18, name: '前田浩二', age: 37, type: 'ヤングファミリー', color: '#4ade80', speed: 0.82, interests: ['frozen', 'meat', 'deli', 'beverages', 'household'] },
  { id: 19, name: '岡田千春', age: 57, type: 'ミドルシニア', color: '#60a5fa', speed: 0.62, interests: ['produce', 'fish', 'dairy', 'bakery'] },
  { id: 20, name: '藤田修', age: 27, type: 'Z世代', color: '#ff6b9d', speed: 1.15, interests: ['instant', 'snacks', 'beverages', 'frozen'] },
];

// パス計算（A*アルゴリズム簡易版）
const calculatePath = (start, end) => {
  const path = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = start.x + (end.x - start.x) * t;
    const y = start.y + (end.y - start.y) * t;
    path.push({ x, y });
  }
  return path;
};

// エージェント初期化
const initializeAgents = () => {
  const entrance = STORE_AREAS.find(a => a.id === 'entrance');
  return PERSONAS.map(persona => ({
    ...persona,
    x: entrance.x + entrance.width / 2,
    y: entrance.y + entrance.height / 2,
    targetX: entrance.x + entrance.width / 2,
    targetY: entrance.y + entrance.height / 2,
    state: 'entering',
    path: [],
    pathIndex: 0,
    visitedAreas: [],
    basket: [],
    dwellTime: 0,
    totalTime: 0,
    currentArea: 'entrance'
  }));
};

const CustomerFlowSimulation = ({ selectedDemo = '全体', isPlaying, setIsPlaying }) => {
  const [agents, setAgents] = useState(initializeAgents());
  const [simulationTime, setSimulationTime] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [showTrails, setShowTrails] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [trails, setTrails] = useState([]);
  const [heatmapData, setHeatmapData] = useState({});
  const [selectedAgent, setSelectedAgent] = useState(null);
  const animationRef = useRef(null);

  // 統計データ
  const [stats, setStats] = useState({
    avgDwellTime: 0,
    avgBasketSize: 0,
    totalVisitors: 20,
    activeVisitors: 0,
    popularAreas: []
  });

  // エージェント状態管理
  const updateAgentState = useCallback((agent) => {
    const newAgent = { ...agent };
    newAgent.totalTime += 0.1;

    // 状態マシン
    switch (newAgent.state) {
      case 'entering':
        // 入口から最初の興味エリアへ移動
        if (newAgent.path.length === 0) {
          const firstInterest = STORE_AREAS.find(a => a.id === newAgent.interests[0]);
          if (firstInterest) {
            newAgent.path = calculatePath(
              { x: newAgent.x, y: newAgent.y },
              { x: firstInterest.x + firstInterest.width / 2, y: firstInterest.y + firstInterest.height / 2 }
            );
            newAgent.pathIndex = 0;
            newAgent.state = 'browsing';
          }
        }
        break;

      case 'browsing':
        // パスに沿って移動
        if (newAgent.pathIndex < newAgent.path.length) {
          const point = newAgent.path[newAgent.pathIndex];
          newAgent.x = point.x;
          newAgent.y = point.y;
          newAgent.pathIndex++;
        } else {
          // 目的地到達、滞在開始
          newAgent.state = 'dwelling';
          newAgent.dwellTime = Math.random() * 30 + 20; // 20-50フレーム滞在
        }
        break;

      case 'dwelling':
        // エリアに滞在
        newAgent.dwellTime--;
        if (newAgent.dwellTime <= 0) {
          // 商品をバスケットに追加
          const currentArea = STORE_AREAS.find(a => 
            newAgent.x >= a.x && newAgent.x < a.x + a.width &&
            newAgent.y >= a.y && newAgent.y < a.y + a.height
          );
          if (currentArea && Math.random() > 0.3) {
            newAgent.basket.push(currentArea.id);
          }
          if (!newAgent.visitedAreas.includes(currentArea?.id)) {
            newAgent.visitedAreas.push(currentArea?.id);
          }

          // 次の興味エリアまたはレジへ
          const unvisited = newAgent.interests.filter(i => !newAgent.visitedAreas.includes(i));
          if (unvisited.length > 0 && Math.random() > 0.2) {
            const nextArea = STORE_AREAS.find(a => a.id === unvisited[Math.floor(Math.random() * unvisited.length)]);
            if (nextArea) {
              newAgent.path = calculatePath(
                { x: newAgent.x, y: newAgent.y },
                { x: nextArea.x + nextArea.width / 2, y: nextArea.y + nextArea.height / 2 }
              );
              newAgent.pathIndex = 0;
              newAgent.state = 'browsing';
            }
          } else {
            // レジへ移動
            const checkout = STORE_AREAS.find(a => a.type === 'checkout');
            newAgent.path = calculatePath(
              { x: newAgent.x, y: newAgent.y },
              { x: checkout.x + checkout.width / 2, y: checkout.y + checkout.height / 2 }
            );
            newAgent.pathIndex = 0;
            newAgent.state = 'checkout';
          }
        }
        break;

      case 'checkout':
        // レジへ移動
        if (newAgent.pathIndex < newAgent.path.length) {
          const point = newAgent.path[newAgent.pathIndex];
          newAgent.x = point.x;
          newAgent.y = point.y;
          newAgent.pathIndex++;
        } else {
          // レジ処理
          newAgent.state = 'paying';
          newAgent.dwellTime = 30; // レジ処理時間
        }
        break;

      case 'paying':
        newAgent.dwellTime--;
        if (newAgent.dwellTime <= 0) {
          // 出口へ
          const exit = STORE_AREAS.find(a => a.type === 'exit');
          newAgent.path = calculatePath(
            { x: newAgent.x, y: newAgent.y },
            { x: exit.x + exit.width / 2, y: exit.y + exit.height / 2 }
          );
          newAgent.pathIndex = 0;
          newAgent.state = 'exiting';
        }
        break;

      case 'exiting':
        if (newAgent.pathIndex < newAgent.path.length) {
          const point = newAgent.path[newAgent.pathIndex];
          newAgent.x = point.x;
          newAgent.y = point.y;
          newAgent.pathIndex++;
        } else {
          newAgent.state = 'completed';
        }
        break;

      case 'completed':
        // 完了
        break;
    }

    return newAgent;
  }, []);

  // アニメーションループ
  useEffect(() => {
    if (!isPlaying) return;

    const animate = () => {
      setAgents(prevAgents => {
        const updated = prevAgents.map(updateAgentState);
        
        // 軌跡記録
        if (showTrails) {
          setTrails(prev => {
            const newTrails = [...prev];
            updated.forEach(agent => {
              if (agent.state !== 'completed') {
                newTrails.push({ 
                  x: agent.x, 
                  y: agent.y, 
                  color: agent.color,
                  timestamp: Date.now() 
                });
              }
            });
            // 古い軌跡を削除（最新500点のみ保持）
            return newTrails.slice(-500);
          });
        }

        // ヒートマップデータ更新
        if (showHeatmap) {
          setHeatmapData(prev => {
            const newHeatmap = { ...prev };
            updated.forEach(agent => {
              const key = `${Math.floor(agent.x)}-${Math.floor(agent.y)}`;
              newHeatmap[key] = (newHeatmap[key] || 0) + 1;
            });
            return newHeatmap;
          });
        }

        return updated;
      });

      setSimulationTime(prev => prev + 0.1 * speed);
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, speed, showTrails, showHeatmap, updateAgentState]);

  // 統計更新
  useEffect(() => {
    const active = agents.filter(a => a.state !== 'completed').length;
    const avgDwell = agents.reduce((sum, a) => sum + a.totalTime, 0) / agents.length;
    const avgBasket = agents.reduce((sum, a) => sum + a.basket.length, 0) / agents.length;

    // エリア別訪問回数
    const areaVisits = {};
    agents.forEach(agent => {
      agent.visitedAreas.forEach(areaId => {
        areaVisits[areaId] = (areaVisits[areaId] || 0) + 1;
      });
    });
    const popularAreas = Object.entries(areaVisits)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, count]) => ({
        name: STORE_AREAS.find(a => a.id === id)?.name || id,
        count
      }));

    setStats({
      avgDwellTime: avgDwell.toFixed(1),
      avgBasketSize: avgBasket.toFixed(1),
      totalVisitors: agents.length,
      activeVisitors: active,
      popularAreas
    });
  }, [agents]);

  // フィルタリング（デモグラフィック別）
  const filteredAgents = selectedDemo === '全体' 
    ? agents 
    : agents.filter(a => a.type === selectedDemo);

  const handleReset = () => {
    setAgents(initializeAgents());
    setSimulationTime(0);
    setTrails([]);
    setHeatmapData({});
    setSelectedAgent(null);
  };

  const handleAgentClick = (agent) => {
    setSelectedAgent(agent.id === selectedAgent ? null : agent.id);
  };

  return (
    <div style={{ 
      display: 'flex', 
      width: '100%', 
      height: '100vh', 
      backgroundColor: '#0f172a',
      color: '#f1f5f9',
      fontFamily: 'Arial, sans-serif'
    }}>
      {/* メインエリア */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '20px', overflow: 'auto' }}>
        {/* ヘッダー */}
        <div style={{ marginBottom: '20px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Users size={28} color="#ff0048" />
            リアルタイム顧客動線シミュレーション
          </h1>
          <p style={{ color: '#94a3b8' }}>20名のペルソナエージェントが店舗内を移動し、購買行動をシミュレートします</p>
        </div>

        {/* コントロールパネル */}
        <div style={{ 
          display: 'flex', 
          gap: '15px', 
          marginBottom: '20px',
          flexWrap: 'wrap',
          alignItems: 'center'
        }}>
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            style={{
              padding: '10px 20px',
              backgroundColor: isPlaying ? '#ef4444' : '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            {isPlaying ? '一時停止' : '再生'}
          </button>

          <button
            onClick={handleReset}
            style={{
              padding: '10px 20px',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            <RotateCcw size={18} />
            リセット
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Zap size={18} color="#fbbf24" />
            <label style={{ fontSize: '14px' }}>速度:</label>
            <select
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              style={{
                padding: '8px 12px',
                backgroundColor: '#1e293b',
                color: '#f1f5f9',
                border: '1px solid #334155',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              <option value={0.5}>0.5x</option>
              <option value={1}>1x</option>
              <option value={2}>2x</option>
              <option value={5}>5x</option>
              <option value={10}>10x</option>
            </select>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={showTrails}
              onChange={(e) => setShowTrails(e.target.checked)}
              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
            />
            <span style={{ fontSize: '14px' }}>軌跡表示</span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={showHeatmap}
              onChange={(e) => setShowHeatmap(e.target.checked)}
              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
            />
            <span style={{ fontSize: '14px' }}>ヒートマップ</span>
          </label>

          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={18} color="#60a5fa" />
            <span style={{ fontSize: '14px', color: '#94a3b8' }}>
              経過時間: <strong style={{ color: '#f1f5f9' }}>{simulationTime.toFixed(1)}秒</strong>
            </span>
          </div>
        </div>

        {/* 店舗マップ */}
        <div style={{ 
          flex: 1,
          backgroundColor: '#1e293b',
          borderRadius: '12px',
          padding: '20px',
          overflow: 'auto'
        }}>
          <svg
            width={STORE_WIDTH * CELL_SIZE}
            height={STORE_HEIGHT * CELL_SIZE}
            style={{ border: '2px solid #334155', borderRadius: '8px', backgroundColor: '#0f172a' }}
          >
            {/* ヒートマップ */}
            {showHeatmap && Object.entries(heatmapData).map(([key, value]) => {
              const [x, y] = key.split('-').map(Number);
              const intensity = Math.min(value / 50, 1);
              return (
                <rect
                  key={key}
                  x={x * CELL_SIZE}
                  y={y * CELL_SIZE}
                  width={CELL_SIZE}
                  height={CELL_SIZE}
                  fill={`rgba(255, 0, 72, ${intensity * 0.5})`}
                />
              );
            })}

            {/* エリア */}
            {STORE_AREAS.map(area => (
              <g key={area.id}>
                <rect
                  x={area.x * CELL_SIZE}
                  y={area.y * CELL_SIZE}
                  width={area.width * CELL_SIZE}
                  height={area.height * CELL_SIZE}
                  fill={area.color}
                  opacity={0.3}
                  stroke={area.color}
                  strokeWidth={2}
                  rx={4}
                />
                <text
                  x={(area.x + area.width / 2) * CELL_SIZE}
                  y={(area.y + area.height / 2) * CELL_SIZE}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="white"
                  fontSize="12"
                  fontWeight="bold"
                >
                  {area.name}
                </text>
              </g>
            ))}

            {/* 軌跡 */}
            {showTrails && trails.map((point, idx) => (
              <circle
                key={`trail-${idx}`}
                cx={point.x * CELL_SIZE}
                cy={point.y * CELL_SIZE}
                r={2}
                fill={point.color}
                opacity={0.3}
              />
            ))}

            {/* エージェント */}
            {filteredAgents.filter(a => a.state !== 'completed').map(agent => (
              <g key={agent.id} onClick={() => handleAgentClick(agent)}>
                <circle
                  cx={agent.x * CELL_SIZE}
                  cy={agent.y * CELL_SIZE}
                  r={selectedAgent === agent.id ? 10 : 6}
                  fill={agent.color}
                  stroke="white"
                  strokeWidth={selectedAgent === agent.id ? 3 : 2}
                  style={{ cursor: 'pointer' }}
                />
                {selectedAgent === agent.id && (
                  <text
                    x={agent.x * CELL_SIZE}
                    y={agent.y * CELL_SIZE - 15}
                    textAnchor="middle"
                    fill="white"
                    fontSize="11"
                    fontWeight="bold"
                  >
                    {agent.name}
                  </text>
                )}
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* サイドパネル */}
      <div style={{ 
        width: '350px',
        backgroundColor: '#1e293b',
        padding: '20px',
        overflowY: 'auto',
        borderLeft: '2px solid #334155'
      }}>
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <TrendingUp size={20} color="#10b981" />
          リアルタイム統計
        </h2>

        {/* 統計カード */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
          <div style={{ backgroundColor: '#0f172a', padding: '15px', borderRadius: '8px', border: '1px solid #334155' }}>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '5px' }}>平均滞在時間</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#10b981' }}>{stats.avgDwellTime}秒</div>
          </div>
          <div style={{ backgroundColor: '#0f172a', padding: '15px', borderRadius: '8px', border: '1px solid #334155' }}>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '5px' }}>平均購入点数</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#3b82f6' }}>{stats.avgBasketSize}点</div>
          </div>
          <div style={{ backgroundColor: '#0f172a', padding: '15px', borderRadius: '8px', border: '1px solid #334155' }}>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '5px' }}>店内顧客数</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#fbbf24' }}>{stats.activeVisitors}/{stats.totalVisitors}</div>
          </div>
        </div>

        {/* 人気エリア */}
        <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '10px', color: '#f1f5f9' }}>人気エリア Top5</h3>
        <div style={{ marginBottom: '20px' }}>
          {stats.popularAreas.map((area, idx) => (
            <div key={idx} style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              padding: '8px 0',
              borderBottom: '1px solid #334155'
            }}>
              <span style={{ fontSize: '14px' }}>{area.name}</span>
              <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#ff0048' }}>{area.count}人</span>
            </div>
          ))}
        </div>

        {/* 選択エージェント詳細 */}
        {selectedAgent && (
          <>
            <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '10px', color: '#f1f5f9' }}>エージェント詳細</h3>
            {(() => {
              const agent = agents.find(a => a.id === selectedAgent);
              if (!agent) return null;
              return (
                <div style={{ backgroundColor: '#0f172a', padding: '15px', borderRadius: '8px', border: '1px solid #334155' }}>
                  <div style={{ marginBottom: '10px' }}>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: agent.color }}>{agent.name}</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>{agent.age}歳 / {agent.type}</div>
                  </div>
                  <div style={{ fontSize: '13px', marginBottom: '8px' }}>
                    <strong>状態:</strong> {
                      agent.state === 'entering' ? '入店中' :
                      agent.state === 'browsing' ? '移動中' :
                      agent.state === 'dwelling' ? '商品閲覧中' :
                      agent.state === 'checkout' ? 'レジへ移動' :
                      agent.state === 'paying' ? 'レジ処理中' :
                      agent.state === 'exiting' ? '退店中' : '完了'
                    }
                  </div>
                  <div style={{ fontSize: '13px', marginBottom: '8px' }}>
                    <strong>買い物かご:</strong> {agent.basket.length}点
                  </div>
                  <div style={{ fontSize: '13px', marginBottom: '8px' }}>
                    <strong>訪問エリア:</strong> {agent.visitedAreas.length}箇所
                  </div>
                  <div style={{ fontSize: '13px' }}>
                    <strong>滞在時間:</strong> {agent.totalTime.toFixed(1)}秒
                  </div>
                </div>
              );
            })()}
          </>
        )}

        {/* デモグラフィックフィルタ */}
        <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginTop: '20px', marginBottom: '10px', color: '#f1f5f9' }}>
          デモグラフィックフィルタ
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {['全体', 'Z世代', 'ヤングファミリー', 'ミドルシニア'].map(demo => (
            <button
              key={demo}
              onClick={() => {}}
              style={{
                padding: '10px',
                backgroundColor: selectedDemo === demo ? '#ff0048' : '#334155',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: selectedDemo === demo ? 'bold' : 'normal'
              }}
            >
              {demo}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CustomerFlowSimulation;
