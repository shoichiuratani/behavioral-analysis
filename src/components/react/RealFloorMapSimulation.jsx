import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Trash2, Users, TrendingUp, Clock, ShoppingCart, MapPin, Eye, EyeOff } from 'lucide-react';
import { PERSONAS, BEHAVIOR_PATTERNS, PURCHASE_INTENT_LEVELS, DEMOGRAPHIC_STATS } from '../../data/personasData';
import { STORE_SECTIONS, GRID_LAYOUT, SECTION_POSITIONS, WALKABLE_NODES, CELL_SIZE, GRID_WIDTH, GRID_HEIGHT, AREA_COLORS } from '../../data/storeLayoutData';

// ===============================
// ユーティリティ関数
// ===============================

// 距離計算（ユークリッド距離）
const distance = (x1, y1, x2, y2) => {
  return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
};

// A*アルゴリズムによる経路探索（簡易版）
const findPath = (startX, startY, endX, endY, gridLayout) => {
  const openSet = [{ x: Math.floor(startX), y: Math.floor(startY), g: 0, h: 0, f: 0, parent: null }];
  const closedSet = new Set();
  const rows = gridLayout.length;
  const cols = gridLayout[0].length;

  while (openSet.length > 0) {
    openSet.sort((a, b) => a.f - b.f);
    const current = openSet.shift();
    
    if (current.x === Math.floor(endX) && current.y === Math.floor(endY)) {
      const path = [];
      let node = current;
      while (node) {
        path.unshift({ x: node.x + 0.5, y: node.y + 0.5 });
        node = node.parent;
      }
      return path;
    }

    closedSet.add(`${current.x},${current.y}`);

    const neighbors = [
      { x: current.x + 1, y: current.y },
      { x: current.x - 1, y: current.y },
      { x: current.x, y: current.y + 1 },
      { x: current.x, y: current.y - 1 },
    ];

    for (const neighbor of neighbors) {
      if (neighbor.x < 0 || neighbor.x >= cols || neighbor.y < 0 || neighbor.y >= rows) continue;
      if (closedSet.has(`${neighbor.x},${neighbor.y}`)) continue;
      
      const cell = gridLayout[neighbor.y][neighbor.x];
      if (cell === 1 || cell === 3) continue; // 壁と作業エリアは通行不可

      const g = current.g + 1;
      const h = distance(neighbor.x, neighbor.y, endX, endY);
      const f = g + h;

      const existing = openSet.find(n => n.x === neighbor.x && n.y === neighbor.y);
      if (!existing || g < existing.g) {
        if (!existing) {
          openSet.push({ ...neighbor, g, h, f, parent: current });
        } else {
          existing.g = g;
          existing.h = h;
          existing.f = f;
          existing.parent = current;
        }
      }
    }
  }

  return [{ x: startX, y: startY }, { x: endX, y: endY }];
};

// スムーズなパス生成（ウェイポイント間）
const createSmoothPath = (waypoints, smoothness = 3) => {
  if (waypoints.length < 2) return waypoints;
  
  const smoothPath = [];
  for (let i = 0; i < waypoints.length - 1; i++) {
    const start = waypoints[i];
    const end = waypoints[i + 1];
    
    for (let t = 0; t <= smoothness; t++) {
      const ratio = t / smoothness;
      smoothPath.push({
        x: start.x + (end.x - start.x) * ratio,
        y: start.y + (end.y - start.y) * ratio,
      });
    }
  }
  return smoothPath;
};

// ランダムな目的地選択（セクションから）
const getRandomDestination = (preferredSections, sectionPositions) => {
  if (preferredSections.length === 0) {
    return { x: GRID_WIDTH / 2, y: GRID_HEIGHT / 2 };
  }
  
  const section = preferredSections[Math.floor(Math.random() * preferredSections.length)];
  const positions = sectionPositions[section];
  
  if (!positions || positions.length === 0) {
    return { x: GRID_WIDTH / 2, y: GRID_HEIGHT / 2 };
  }
  
  const pos = positions[0];
  return {
    x: pos.x + Math.random() * pos.width,
    y: pos.y + Math.random() * pos.height,
  };
};

// エージェント状態
const AGENT_STATES = {
  ENTERING: 'entering',
  BROWSING: 'browsing',
  DWELLING: 'dwelling',
  CHECKOUT: 'checkout',
  PAYING: 'paying',
  EXITING: 'exiting',
  COMPLETED: 'completed',
};

// ===============================
// メインコンポーネント
// ===============================

const RealFloorMapSimulation = () => {
  // ======= State =======
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [showTrails, setShowTrails] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [showFloorMap, setShowFloorMap] = useState(true);
  const [selectedDemo, setSelectedDemo] = useState('all'); // 'all', 'Z世代', 'ヤングファミリー', 'ミドルシニア'
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [agents, setAgents] = useState([]);
  const [heatmapData, setHeatmapData] = useState([]);
  const [statistics, setStatistics] = useState({
    totalVisits: 0,
    avgDwellTime: 0,
    avgCartSize: 0,
    activeAgents: 0,
    completedAgents: 0,
  });
  
  const animationRef = useRef(null);
  const lastTimeRef = useRef(Date.now());
  const agentIdCounter = useRef(0);
  
  // ======= 初期化 =======
  useEffect(() => {
    initializeAgents();
    initializeHeatmap();
  }, [selectedDemo]);
  
  const initializeAgents = () => {
    let personas = PERSONAS;
    if (selectedDemo !== 'all') {
      personas = PERSONAS.filter(p => p.demographic === selectedDemo);
    }
    
    const newAgents = personas.map(persona => createAgent(persona));
    setAgents(newAgents);
    setStatistics(prev => ({ ...prev, totalVisits: prev.totalVisits + newAgents.length }));
  };
  
  const createAgent = (persona) => {
    const entrancePos = WALKABLE_NODES.find(n => n.type === 'entrance') || { x: 6, y: 19 };
    
    return {
      id: `agent-${agentIdCounter.current++}`,
      persona: persona,
      x: entrancePos.x,
      y: entrancePos.y,
      targetX: entrancePos.x,
      targetY: entrancePos.y,
      state: AGENT_STATES.ENTERING,
      path: [],
      currentPathIndex: 0,
      visitedSections: [],
      cartItems: 0,
      dwellTime: 0,
      totalTime: 0,
      trail: [],
      color: persona.color,
      speed: persona.speed,
    };
  };
  
  const initializeHeatmap = () => {
    const data = Array(GRID_HEIGHT).fill(0).map(() => Array(GRID_WIDTH).fill(0));
    setHeatmapData(data);
  };
  
  // ======= アニメーション =======
  useEffect(() => {
    if (isPlaying) {
      const animate = () => {
        const now = Date.now();
        const deltaTime = (now - lastTimeRef.current) * speed / 1000;
        lastTimeRef.current = now;
        
        updateAgents(deltaTime);
        animationRef.current = requestAnimationFrame(animate);
      };
      
      animationRef.current = requestAnimationFrame(animate);
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    }
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, speed, agents]);
  
  const updateAgents = (deltaTime) => {
    setAgents(prevAgents => {
      const updatedAgents = prevAgents.map(agent => {
        if (agent.state === AGENT_STATES.COMPLETED) return agent;
        
        let newAgent = { ...agent, totalTime: agent.totalTime + deltaTime };
        
        // 状態マシン
        switch (agent.state) {
          case AGENT_STATES.ENTERING:
            newAgent = handleEnteringState(newAgent, deltaTime);
            break;
          case AGENT_STATES.BROWSING:
            newAgent = handleBrowsingState(newAgent, deltaTime);
            break;
          case AGENT_STATES.DWELLING:
            newAgent = handleDwellingState(newAgent, deltaTime);
            break;
          case AGENT_STATES.CHECKOUT:
            newAgent = handleCheckoutState(newAgent, deltaTime);
            break;
          case AGENT_STATES.PAYING:
            newAgent = handlePayingState(newAgent, deltaTime);
            break;
          case AGENT_STATES.EXITING:
            newAgent = handleExitingState(newAgent, deltaTime);
            break;
        }
        
        // ヒートマップ更新
        const gridX = Math.floor(newAgent.x);
        const gridY = Math.floor(newAgent.y);
        if (gridX >= 0 && gridX < GRID_WIDTH && gridY >= 0 && gridY < GRID_HEIGHT) {
          setHeatmapData(prev => {
            const newData = [...prev];
            newData[gridY][gridX] = (newData[gridY][gridX] || 0) + deltaTime;
            return newData;
          });
        }
        
        return newAgent;
      });
      
      // 統計更新
      updateStatistics(updatedAgents);
      
      return updatedAgents;
    });
  };
  
  const handleEnteringState = (agent, deltaTime) => {
    // 入口から最初の目的地へ移動
    if (agent.path.length === 0) {
      const destination = getRandomDestination(agent.persona.preferredSections, SECTION_POSITIONS);
      const path = findPath(agent.x, agent.y, destination.x, destination.y, GRID_LAYOUT);
      agent.path = createSmoothPath(path, 5);
      agent.currentPathIndex = 0;
    }
    
    agent = moveAlongPath(agent, deltaTime);
    
    // パス完了 → ブラウジング状態へ
    if (agent.currentPathIndex >= agent.path.length) {
      agent.state = AGENT_STATES.BROWSING;
      agent.path = [];
    }
    
    return agent;
  };
  
  const handleBrowsingState = (agent, deltaTime) => {
    // 次の売り場へ移動
    if (agent.path.length === 0) {
      const behavior = BEHAVIOR_PATTERNS[agent.persona.behaviorPattern];
      
      // ランダムに立ち寄りを決定
      if (Math.random() < behavior.stopProbability) {
        agent.state = AGENT_STATES.DWELLING;
        agent.dwellTime = 0;
        return agent;
      }
      
      // 次の目的地を選択
      if (agent.visitedSections.length >= agent.persona.preferredSections.length * 0.8) {
        // 十分訪問した → チェックアウトへ
        const checkoutPos = WALKABLE_NODES.find(n => n.type === 'checkout') || { x: 3, y: 18 };
        agent.targetX = checkoutPos.x;
        agent.targetY = checkoutPos.y;
        agent.state = AGENT_STATES.CHECKOUT;
      } else {
        const destination = getRandomDestination(agent.persona.preferredSections, SECTION_POSITIONS);
        const path = findPath(agent.x, agent.y, destination.x, destination.y, GRID_LAYOUT);
        agent.path = createSmoothPath(path, 5);
        agent.currentPathIndex = 0;
      }
    }
    
    agent = moveAlongPath(agent, deltaTime);
    
    if (agent.currentPathIndex >= agent.path.length) {
      agent.path = [];
    }
    
    return agent;
  };
  
  const handleDwellingState = (agent, deltaTime) => {
    // 売り場で立ち止まる
    const dwellDuration = agent.persona.dwellTime.min + Math.random() * (agent.persona.dwellTime.max - agent.persona.dwellTime.min);
    agent.dwellTime += deltaTime;
    
    if (agent.dwellTime >= dwellDuration) {
      // 購入判定
      const behavior = BEHAVIOR_PATTERNS[agent.persona.behaviorPattern];
      if (Math.random() < behavior.purchaseProbability) {
        const intentLevel = PURCHASE_INTENT_LEVELS[agent.persona.purchaseIntent];
        const items = intentLevel.cartSize[0] + Math.random() * (intentLevel.cartSize[1] - intentLevel.cartSize[0]);
        agent.cartItems += Math.floor(items);
      }
      
      // セクション訪問記録
      const currentSection = getCurrentSection(agent.x, agent.y);
      if (currentSection && !agent.visitedSections.includes(currentSection)) {
        agent.visitedSections.push(currentSection);
      }
      
      agent.state = AGENT_STATES.BROWSING;
      agent.dwellTime = 0;
    }
    
    return agent;
  };
  
  const handleCheckoutState = (agent, deltaTime) => {
    // チェックアウトへ移動
    if (agent.path.length === 0) {
      const checkoutPos = WALKABLE_NODES.find(n => n.type === 'checkout') || { x: 3, y: 18 };
      const path = findPath(agent.x, agent.y, checkoutPos.x, checkoutPos.y, GRID_LAYOUT);
      agent.path = createSmoothPath(path, 5);
      agent.currentPathIndex = 0;
    }
    
    agent = moveAlongPath(agent, deltaTime);
    
    if (agent.currentPathIndex >= agent.path.length) {
      agent.state = AGENT_STATES.PAYING;
      agent.path = [];
      agent.dwellTime = 0;
    }
    
    return agent;
  };
  
  const handlePayingState = (agent, deltaTime) => {
    // 支払い処理（固定時間）
    agent.dwellTime += deltaTime;
    
    if (agent.dwellTime >= 3) { // 3秒
      agent.state = AGENT_STATES.EXITING;
      agent.dwellTime = 0;
    }
    
    return agent;
  };
  
  const handleExitingState = (agent, deltaTime) => {
    // 出口へ移動
    if (agent.path.length === 0) {
      const exitPos = WALKABLE_NODES.find(n => n.type === 'exit') || { x: 17, y: 18 };
      const path = findPath(agent.x, agent.y, exitPos.x, exitPos.y, GRID_LAYOUT);
      agent.path = createSmoothPath(path, 5);
      agent.currentPathIndex = 0;
    }
    
    agent = moveAlongPath(agent, deltaTime);
    
    if (agent.currentPathIndex >= agent.path.length) {
      agent.state = AGENT_STATES.COMPLETED;
      agent.path = [];
    }
    
    return agent;
  };
  
  const moveAlongPath = (agent, deltaTime) => {
    if (agent.path.length === 0) return agent;
    
    const moveSpeed = agent.speed * deltaTime * 2;
    
    while (agent.currentPathIndex < agent.path.length) {
      const target = agent.path[agent.currentPathIndex];
      const dx = target.x - agent.x;
      const dy = target.y - agent.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist <= moveSpeed) {
        agent.x = target.x;
        agent.y = target.y;
        agent.currentPathIndex++;
        
        // 軌跡記録
        if (agent.trail.length === 0 || distance(agent.x, agent.y, agent.trail[agent.trail.length - 1].x, agent.trail[agent.trail.length - 1].y) > 0.5) {
          agent.trail.push({ x: agent.x, y: agent.y });
          if (agent.trail.length > 200) agent.trail.shift();
        }
      } else {
        agent.x += (dx / dist) * moveSpeed;
        agent.y += (dy / dist) * moveSpeed;
        
        // 軌跡記録
        if (agent.trail.length === 0 || distance(agent.x, agent.y, agent.trail[agent.trail.length - 1].x, agent.trail[agent.trail.length - 1].y) > 0.5) {
          agent.trail.push({ x: agent.x, y: agent.y });
          if (agent.trail.length > 200) agent.trail.shift();
        }
        break;
      }
    }
    
    return agent;
  };
  
  const getCurrentSection = (x, y) => {
    const gridX = Math.floor(x);
    const gridY = Math.floor(y);
    
    for (const [sectionId, positions] of Object.entries(SECTION_POSITIONS)) {
      for (const pos of positions) {
        if (gridX >= pos.x && gridX < pos.x + pos.width && gridY >= pos.y && gridY < pos.y + pos.height) {
          return sectionId;
        }
      }
    }
    return null;
  };
  
  const updateStatistics = (agents) => {
    const activeAgents = agents.filter(a => a.state !== AGENT_STATES.COMPLETED).length;
    const completedAgents = agents.filter(a => a.state === AGENT_STATES.COMPLETED).length;
    const totalDwellTime = agents.reduce((sum, a) => sum + a.totalTime, 0);
    const avgDwellTime = agents.length > 0 ? totalDwellTime / agents.length : 0;
    const totalCartSize = agents.reduce((sum, a) => sum + a.cartItems, 0);
    const avgCartSize = agents.length > 0 ? totalCartSize / agents.length : 0;
    
    setStatistics({
      totalVisits: agents.length,
      avgDwellTime: Math.floor(avgDwellTime),
      avgCartSize: Math.round(avgCartSize * 10) / 10,
      activeAgents,
      completedAgents,
    });
  };
  
  // ======= ハンドラー =======
  const handleReset = () => {
    setAgents([]);
    initializeAgents();
    initializeHeatmap();
    setSelectedAgent(null);
    setStatistics({
      totalVisits: 0,
      avgDwellTime: 0,
      avgCartSize: 0,
      activeAgents: 0,
      completedAgents: 0,
    });
  };
  
  const handleClearTrails = () => {
    setAgents(prev => prev.map(a => ({ ...a, trail: [] })));
  };
  
  const handleAgentClick = (agent) => {
    setSelectedAgent(agent.id === selectedAgent?.id ? null : agent);
  };
  
  // ======= レンダリング =======
  const getHeatColor = (value, maxValue) => {
    if (maxValue === 0) return 'rgba(0,0,0,0)';
    const intensity = Math.min(value / maxValue, 1);
    return `rgba(255, 0, 0, ${intensity * 0.6})`;
  };
  
  const maxHeatValue = Math.max(...heatmapData.flat(), 1);
  
  return (
    <div className="flex flex-col h-screen bg-slate-900 text-white">
      {/* ヘッダー */}
      <div className="bg-slate-800 border-b border-slate-700 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">リアルフロアマップ顧客動線シミュレーション</h1>
            <p className="text-sm text-slate-400 mt-1">実際のスーパーマーケットフロアマップに基づく20名のペルソナエージェント</p>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-pink-500" />
            <span className="text-lg font-semibold">{statistics.activeAgents} / {statistics.totalVisits} 名</span>
          </div>
        </div>
      </div>
      
      {/* メインコンテンツ */}
      <div className="flex flex-1 overflow-hidden">
        {/* 左側：シミュレーションエリア */}
        <div className="flex-1 flex flex-col">
          {/* コントロールパネル */}
          <div className="bg-slate-800 border-b border-slate-700 p-4">
            <div className="flex items-center justify-between">
              {/* 再生コントロール */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    isPlaying
                      ? 'bg-pink-600 hover:bg-pink-700'
                      : 'bg-slate-700 hover:bg-slate-600'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4 inline mr-2" />
                      一時停止
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 inline mr-2" />
                      再生
                    </>
                  )}
                </button>
                <button
                  onClick={handleReset}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg font-medium transition-colors"
                >
                  <RotateCcw className="w-4 h-4 inline mr-2" />
                  リセット
                </button>
                <button
                  onClick={handleClearTrails}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg font-medium transition-colors"
                >
                  <Trash2 className="w-4 h-4 inline mr-2" />
                  軌跡クリア
                </button>
              </div>
              
              {/* 速度調整 */}
              <div className="flex items-center gap-4">
                <span className="text-sm text-slate-400">速度:</span>
                {[0.5, 1, 2, 5, 10].map(s => (
                  <button
                    key={s}
                    onClick={() => setSpeed(s)}
                    className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                      speed === s
                        ? 'bg-pink-600 text-white'
                        : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
              
              {/* 表示切替 */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowFloorMap(!showFloorMap)}
                  className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                    showFloorMap ? 'bg-blue-600' : 'bg-slate-700'
                  }`}
                >
                  {showFloorMap ? <Eye className="w-4 h-4 inline mr-1" /> : <EyeOff className="w-4 h-4 inline mr-1" />}
                  フロアマップ
                </button>
                <button
                  onClick={() => setShowTrails(!showTrails)}
                  className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                    showTrails ? 'bg-purple-600' : 'bg-slate-700'
                  }`}
                >
                  {showTrails ? <Eye className="w-4 h-4 inline mr-1" /> : <EyeOff className="w-4 h-4 inline mr-1" />}
                  軌跡
                </button>
                <button
                  onClick={() => setShowHeatmap(!showHeatmap)}
                  className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                    showHeatmap ? 'bg-red-600' : 'bg-slate-700'
                  }`}
                >
                  {showHeatmap ? <Eye className="w-4 h-4 inline mr-1" /> : <EyeOff className="w-4 h-4 inline mr-1" />}
                  ヒートマップ
                </button>
              </div>
            </div>
            
            {/* デモグラフィックフィルター */}
            <div className="mt-3 flex items-center gap-2">
              <span className="text-sm text-slate-400">デモグラフィック:</span>
              {['all', 'Z世代', 'ヤングファミリー', 'ミドルシニア'].map(demo => (
                <button
                  key={demo}
                  onClick={() => setSelectedDemo(demo)}
                  className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                    selectedDemo === demo
                      ? 'bg-pink-600 text-white'
                      : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                  }`}
                >
                  {demo === 'all' ? '全体' : demo}
                </button>
              ))}
            </div>
          </div>
          
          {/* シミュレーション表示エリア */}
          <div className="flex-1 bg-slate-900 p-4 overflow-auto">
            <div className="relative inline-block">
              <svg 
                width={GRID_WIDTH * CELL_SIZE} 
                height={GRID_HEIGHT * CELL_SIZE}
                className="border border-slate-700 rounded-lg shadow-lg"
              >
                {/* 背景グリッド */}
                <defs>
                  <pattern id="grid" width={CELL_SIZE} height={CELL_SIZE} patternUnits="userSpaceOnUse">
                    <path
                      d={`M ${CELL_SIZE} 0 L 0 0 0 ${CELL_SIZE}`}
                      fill="none"
                      stroke="#334155"
                      strokeWidth="0.5"
                    />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="#1e293b" />
                <rect width="100%" height="100%" fill="url(#grid)" />
                
                {/* フロアマップ画像（背景として表示） */}
                {showFloorMap && (
                  <image
                    href="/assets/supermarket-floor-original.jpg"
                    x="0"
                    y="0"
                    width={GRID_WIDTH * CELL_SIZE}
                    height={GRID_HEIGHT * CELL_SIZE}
                    opacity="0.3"
                    preserveAspectRatio="xMidYMid slice"
                  />
                )}
                
                {/* グリッドレイアウト（セクション表示） */}
                {!showFloorMap && GRID_LAYOUT.map((row, y) => 
                  row.map((cell, x) => {
                    let fillColor = AREA_COLORS.aisle;
                    if (cell === 1) fillColor = AREA_COLORS.wall;
                    if (cell === 2) fillColor = '#4a5568'; // 販売エリア
                    if (cell === 3) fillColor = '#2d3748'; // 作業エリア
                    if (cell === 4) fillColor = '#22c55e'; // 入口
                    if (cell === 5) fillColor = '#ef4444'; // 出口
                    if (cell === 6) fillColor = '#f59e0b'; // レジ
                    
                    return (
                      <rect
                        key={`cell-${x}-${y}`}
                        x={x * CELL_SIZE}
                        y={y * CELL_SIZE}
                        width={CELL_SIZE}
                        height={CELL_SIZE}
                        fill={fillColor}
                        opacity="0.6"
                      />
                    );
                  })
                )}
                
                {/* ヒートマップ */}
                {showHeatmap && heatmapData.map((row, y) =>
                  row.map((value, x) => (
                    <rect
                      key={`heat-${x}-${y}`}
                      x={x * CELL_SIZE}
                      y={y * CELL_SIZE}
                      width={CELL_SIZE}
                      height={CELL_SIZE}
                      fill={getHeatColor(value, maxHeatValue)}
                    />
                  ))
                )}
                
                {/* エージェント軌跡 */}
                {showTrails && agents.map(agent => (
                  agent.trail.length > 1 && (
                    <polyline
                      key={`trail-${agent.id}`}
                      points={agent.trail.map(p => `${p.x * CELL_SIZE},${p.y * CELL_SIZE}`).join(' ')}
                      fill="none"
                      stroke={agent.color}
                      strokeWidth="2"
                      strokeOpacity="0.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )
                ))}
                
                {/* エージェント */}
                {agents.map(agent => (
                  agent.state !== AGENT_STATES.COMPLETED && (
                    <g key={`agent-${agent.id}`}>
                      {/* エージェント本体 */}
                      <circle
                        cx={agent.x * CELL_SIZE}
                        cy={agent.y * CELL_SIZE}
                        r="8"
                        fill={agent.color}
                        stroke="white"
                        strokeWidth="2"
                        onClick={() => handleAgentClick(agent)}
                        style={{ cursor: 'pointer' }}
                        className="transition-all hover:r-10"
                      />
                      
                      {/* 選択インジケーター */}
                      {selectedAgent?.id === agent.id && (
                        <>
                          <circle
                            cx={agent.x * CELL_SIZE}
                            cy={agent.y * CELL_SIZE}
                            r="14"
                            fill="none"
                            stroke="#fff"
                            strokeWidth="2"
                            strokeDasharray="4 2"
                          >
                            <animateTransform
                              attributeName="transform"
                              type="rotate"
                              from={`0 ${agent.x * CELL_SIZE} ${agent.y * CELL_SIZE}`}
                              to={`360 ${agent.x * CELL_SIZE} ${agent.y * CELL_SIZE}`}
                              dur="3s"
                              repeatCount="indefinite"
                            />
                          </circle>
                          
                          {/* 名前ラベル */}
                          <text
                            x={agent.x * CELL_SIZE}
                            y={agent.y * CELL_SIZE - 20}
                            textAnchor="middle"
                            fill="white"
                            fontSize="12"
                            fontWeight="bold"
                            style={{ textShadow: '0 0 4px rgba(0,0,0,0.8)' }}
                          >
                            {agent.persona.name}
                          </text>
                        </>
                      )}
                    </g>
                  )
                ))}
                
                {/* 入口・出口マーカー */}
                <g>
                  <rect x="200" y="760" width="120" height="40" fill="#22c55e" opacity="0.7" rx="5" />
                  <text x="260" y="785" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">
                    入口
                  </text>
                  
                  <rect x="650" y="720" width="120" height="40" fill="#ef4444" opacity="0.7" rx="5" />
                  <text x="710" y="745" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">
                    出口
                  </text>
                </g>
              </svg>
            </div>
          </div>
        </div>
        
        {/* 右側：統計・詳細パネル */}
        <div className="w-96 bg-slate-800 border-l border-slate-700 overflow-y-auto">
          {/* 統計サマリー */}
          <div className="p-4 border-b border-slate-700">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-pink-500" />
              リアルタイム統計
            </h2>
            
            <div className="space-y-3">
              <div className="bg-slate-700 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">平均滞在時間</span>
                  <Clock className="w-4 h-4 text-blue-400" />
                </div>
                <div className="text-2xl font-bold mt-1">{statistics.avgDwellTime}秒</div>
              </div>
              
              <div className="bg-slate-700 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">平均購入点数</span>
                  <ShoppingCart className="w-4 h-4 text-green-400" />
                </div>
                <div className="text-2xl font-bold mt-1">{statistics.avgCartSize}点</div>
              </div>
              
              <div className="bg-slate-700 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">店内顧客数</span>
                  <Users className="w-4 h-4 text-pink-400" />
                </div>
                <div className="text-2xl font-bold mt-1">
                  {statistics.activeAgents} <span className="text-base text-slate-400">/ {statistics.totalVisits}名</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* デモグラフィック分布 */}
          <div className="p-4 border-b border-slate-700">
            <h3 className="text-md font-bold mb-3">デモグラフィック分布</h3>
            <div className="space-y-2">
              {Object.entries(DEMOGRAPHIC_STATS).map(([demo, stats]) => {
                const count = agents.filter(a => a.persona.demographic === demo && a.state !== AGENT_STATES.COMPLETED).length;
                const percentage = agents.length > 0 ? (count / agents.filter(a => a.state !== AGENT_STATES.COMPLETED).length * 100) : 0;
                
                return (
                  <div key={demo} className="bg-slate-700 rounded p-2">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{demo}</span>
                      <span className="text-sm text-slate-400">{count}名 ({Math.round(percentage)}%)</span>
                    </div>
                    <div className="w-full bg-slate-600 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: stats.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          {/* 選択エージェント詳細 */}
          {selectedAgent && (
            <div className="p-4 border-b border-slate-700 bg-slate-750">
              <h3 className="text-md font-bold mb-3 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-pink-500" />
                エージェント詳細
              </h3>
              
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-full border-2 border-white"
                    style={{ backgroundColor: selectedAgent.color }}
                  />
                  <div>
                    <div className="font-bold">{selectedAgent.persona.name}</div>
                    <div className="text-xs text-slate-400">
                      {selectedAgent.persona.age}歳 · {selectedAgent.persona.gender === 'male' ? '男性' : '女性'}
                    </div>
                  </div>
                </div>
                
                <div className="bg-slate-700 rounded p-2 text-sm">
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-400">デモグラフィック:</span>
                    <span className="font-medium">{selectedAgent.persona.demographic}</span>
                  </div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-400">状態:</span>
                    <span className="font-medium capitalize">{selectedAgent.state}</span>
                  </div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-400">カート:</span>
                    <span className="font-medium">{selectedAgent.cartItems}点</span>
                  </div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-400">訪問エリア:</span>
                    <span className="font-medium">{selectedAgent.visitedSections.length}箇所</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">滞在時間:</span>
                    <span className="font-medium">{Math.floor(selectedAgent.totalTime)}秒</span>
                  </div>
                </div>
                
                <div className="bg-slate-700 rounded p-2 text-sm">
                  <div className="text-slate-400 mb-1">説明:</div>
                  <div className="text-sm">{selectedAgent.persona.description}</div>
                </div>
                
                <div className="bg-slate-700 rounded p-2 text-sm">
                  <div className="text-slate-400 mb-1">行動パターン:</div>
                  <div className="text-sm">
                    {BEHAVIOR_PATTERNS[selectedAgent.persona.behaviorPattern].name}
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* ペルソナ一覧 */}
          <div className="p-4">
            <h3 className="text-md font-bold mb-3">ペルソナ一覧 ({PERSONAS.length}名)</h3>
            <div className="space-y-1 max-h-96 overflow-y-auto">
              {PERSONAS.map(persona => {
                const agent = agents.find(a => a.persona.id === persona.id);
                const isActive = agent && agent.state !== AGENT_STATES.COMPLETED;
                
                return (
                  <div
                    key={persona.id}
                    className={`flex items-center gap-2 p-2 rounded text-sm cursor-pointer transition-colors ${
                      selectedAgent?.persona.id === persona.id
                        ? 'bg-pink-600'
                        : isActive
                        ? 'bg-slate-700 hover:bg-slate-600'
                        : 'bg-slate-750 opacity-50'
                    }`}
                    onClick={() => agent && handleAgentClick(agent)}
                  >
                    <div
                      className="w-4 h-4 rounded-full border border-white"
                      style={{ backgroundColor: persona.color }}
                    />
                    <div className="flex-1">
                      <div className="font-medium">{persona.name}</div>
                      <div className="text-xs text-slate-400">
                        {persona.demographic} · {persona.age}歳
                      </div>
                    </div>
                    {isActive && (
                      <div className="text-xs px-2 py-1 bg-green-600 rounded">
                        Active
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RealFloorMapSimulation;
