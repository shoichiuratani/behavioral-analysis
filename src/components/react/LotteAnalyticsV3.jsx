import React, { useState, useEffect, useRef, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, LineChart, Line, Tooltip } from 'recharts';

// Realistic Customer Flow Simulation Component
const CustomerFlowSimulation = ({ selectedDemo, isPlaying, setIsPlaying }) => {
  const [customers, setCustomers] = useState([]);
  const [trailHistory, setTrailHistory] = useState([]); // 軌跡履歴を保存
  const animationRef = useRef(null);
  const lastTimeRef = useRef(0);
  
  const cellWidth = 70;
  const cellHeight = 45;
  const gridWidth = 8;
  const gridHeight = 7;

  // Store layout grid
  const storeLayout = [
    ['鮮魚', '冷凍魚', '惣菜', '精肉', '洋日配', '寿司', '', ''],
    ['鮮魚', '冷凍魚', '冷凍肉', '加工肉', '加工肉', 'ヨーグルト', '飲料', '弁当'],
    ['珍味', '麺・チルド', '調味料', '加工食品', 'お茶', '菓子', '健康食品', '飲料'],
    ['カレー', '主食', '調味料', '加工食品', 'コーヒー', '菓子', 'ビスケット', 'デザート'],
    ['野菜', '青果', '輸入菓子', '日用品', '日用品', 'ペット', '冷凍食品', 'アイス'],
    ['野菜', '青果', '花', '日用品', '日用品', '冷凍食品', '冷凍食品', 'パン'],
    ['フルーツ', '青果', '催事', '日用バーゲン', 'ペット', '冷凍食品', '冷凍食品', '酒類'],
  ];

  // Generate smooth waypoints with intermediate points for natural movement
  const generateWaypoints = (demoType) => {
    const random = (min, max) => Math.random() * (max - min) + min;
    
    // ベースポイント間を補間してスムーズな経路を作成（よりランダムに）
    const createSmoothPath = (keyPoints) => {
      const smoothPath = [];
      for (let i = 0; i < keyPoints.length; i++) {
        const point = keyPoints[i];
        // ポイント自体にもランダムなオフセットを追加
        const jitteredPoint = {
          x: point.x + random(-0.15, 0.15),
          y: point.y + random(-0.15, 0.15),
          pause: point.pause,
        };
        smoothPath.push(jitteredPoint);
        
        if (i < keyPoints.length - 1) {
          const next = keyPoints[i + 1];
          const dx = next.x - jitteredPoint.x;
          const dy = next.y - jitteredPoint.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          // 距離に応じて中間ポイントを追加（より多く）
          const numIntermediates = Math.max(1, Math.floor(distance / 0.5));
          for (let j = 1; j <= numIntermediates; j++) {
            const t = j / (numIntermediates + 1);
            // ランダムなカーブとオフセット
            const curveOffset = Math.sin(t * Math.PI) * random(-0.4, 0.4);
            const randomOffset = random(-0.12, 0.12);
            smoothPath.push({
              x: jitteredPoint.x + dx * t + curveOffset * 0.3 + randomOffset,
              y: jitteredPoint.y + dy * t + curveOffset * 0.2 + randomOffset,
              pause: 0,
            });
          }
        }
      }
      return smoothPath;
    };

    const baseWaypoints = {
      'Z世代': [
        () => createSmoothPath([
          { x: 0, y: 6.5, pause: random(0.2, 0.4) },
          { x: random(1.2, 1.8), y: random(5.5, 6), pause: random(0.1, 0.3) },
          { x: random(2.5, 3.2), y: random(4.8, 5.3), pause: random(0.2, 0.4) },
          { x: random(3.8, 4.5), y: random(3.8, 4.3), pause: random(0.3, 0.6) },
          { x: random(5, 5.6), y: random(2.8, 3.5), pause: random(1.2, 2.5) },
          { x: random(5.8, 6.3), y: random(3.2, 3.8), pause: random(0.8, 1.5) },
          { x: random(6.5, 7), y: random(3.5, 4.2), pause: random(0.4, 0.8) },
          { x: random(7.2, 7.5), y: random(2, 2.8), pause: random(0.2, 0.4) },
          { x: 7.8, y: random(0.3, 0.8), pause: 0 },
        ]),
        () => createSmoothPath([
          { x: 0, y: 6.5, pause: random(0.15, 0.35) },
          { x: random(1.3, 1.8), y: random(5.6, 6.1), pause: random(0.15, 0.3) },
          { x: random(2.8, 3.5), y: random(5, 5.4), pause: random(0.2, 0.4) },
          { x: random(4.2, 4.8), y: random(4.2, 4.6), pause: random(0.3, 0.5) },
          { x: random(5.2, 5.8), y: random(2.8, 3.3), pause: random(1.5, 2.8) },
          { x: random(6.2, 6.8), y: random(4, 4.5), pause: random(0.6, 1) },
          { x: random(6.8, 7.2), y: random(4.2, 4.8), pause: random(0.8, 1.3) },
          { x: random(7.3, 7.6), y: random(2.5, 3.2), pause: random(0.2, 0.4) },
          { x: 7.8, y: random(0.4, 0.9), pause: 0 },
        ]),
        () => createSmoothPath([
          { x: 0, y: 6.5, pause: random(0.2, 0.4) },
          { x: random(1, 1.5), y: random(5.8, 6.2), pause: random(0.15, 0.3) },
          { x: random(2, 2.6), y: random(5.2, 5.6), pause: random(0.2, 0.4) },
          { x: random(3.2, 3.8), y: random(4.2, 4.6), pause: random(0.4, 0.7) },
          { x: random(4.5, 5.2), y: random(3.2, 3.8), pause: random(0.5, 0.9) },
          { x: random(5.2, 5.8), y: random(3, 3.6), pause: random(1.5, 2.5) },
          { x: random(6.2, 6.8), y: random(2.5, 3.2), pause: random(0.6, 1) },
          { x: random(7, 7.4), y: random(1.5, 2.2), pause: random(0.3, 0.5) },
          { x: 7.8, y: random(0.3, 0.7), pause: 0 },
        ]),
        () => createSmoothPath([
          { x: 0, y: 6.5, pause: random(0.15, 0.3) },
          { x: random(0.8, 1.3), y: random(5.5, 5.9), pause: random(0.2, 0.35) },
          { x: random(1.8, 2.4), y: random(4.8, 5.2), pause: random(0.25, 0.45) },
          { x: random(3, 3.6), y: random(4, 4.5), pause: random(0.3, 0.5) },
          { x: random(4, 4.6), y: random(3, 3.5), pause: random(0.4, 0.7) },
          { x: random(5, 5.5), y: random(2.5, 3.2), pause: random(1.8, 3) },
          { x: random(6, 6.5), y: random(3, 3.6), pause: random(0.5, 0.9) },
          { x: random(6.8, 7.3), y: random(2, 2.6), pause: random(0.3, 0.5) },
          { x: 7.8, y: random(0.2, 0.6), pause: 0 },
        ]),
      ],
      'ヤングファミリー': [
        () => createSmoothPath([
          { x: 0, y: 6.5, pause: random(0.3, 0.5) },
          { x: random(0.3, 0.7), y: random(5.5, 6), pause: random(0.4, 0.7) },
          { x: random(0.3, 0.7), y: random(4.5, 5), pause: random(1.2, 2) },
          { x: random(0.5, 0.9), y: random(3.5, 4), pause: random(0.8, 1.2) },
          { x: random(0.5, 0.9), y: random(2, 2.6), pause: random(0.6, 1) },
          { x: random(0.5, 0.9), y: random(0.8, 1.3), pause: random(1.2, 2) },
          { x: random(1.5, 2.2), y: random(0.5, 1), pause: random(0.4, 0.7) },
          { x: random(2.8, 3.4), y: random(0.3, 0.8), pause: random(1.2, 1.8) },
          { x: random(3.8, 4.4), y: random(1.2, 1.8), pause: random(0.4, 0.7) },
          { x: random(4.5, 5.2), y: random(2.5, 3.2), pause: random(0.5, 0.8) },
          { x: random(5.2, 5.8), y: random(3, 3.6), pause: random(1.2, 2) },
          { x: random(4.8, 5.4), y: random(4.5, 5), pause: random(1.2, 1.8) },
          { x: random(5.8, 6.4), y: random(4.6, 5.2), pause: random(0.6, 1) },
          { x: random(6.8, 7.2), y: random(3.5, 4.2), pause: random(0.3, 0.5) },
          { x: random(7.3, 7.6), y: random(1.8, 2.4), pause: random(0.2, 0.4) },
          { x: 7.8, y: random(0.3, 0.7), pause: 0 },
        ]),
        () => createSmoothPath([
          { x: 0, y: 6.5, pause: random(0.25, 0.45) },
          { x: random(0.5, 0.9), y: random(5.6, 6.1), pause: random(0.5, 0.8) },
          { x: random(0.5, 0.9), y: random(4.6, 5.1), pause: random(1, 1.6) },
          { x: random(1, 1.4), y: random(3.6, 4.1), pause: random(0.6, 1) },
          { x: random(1, 1.4), y: random(2.2, 2.7), pause: random(0.8, 1.2) },
          { x: random(1.5, 2), y: random(0.9, 1.4), pause: random(1.2, 1.8) },
          { x: random(2.6, 3.2), y: random(0.5, 1), pause: random(1.2, 1.8) },
          { x: random(3.8, 4.4), y: random(1.6, 2.2), pause: random(0.4, 0.7) },
          { x: random(4.8, 5.4), y: random(2.6, 3.2), pause: random(0.5, 0.8) },
          { x: random(5.2, 5.8), y: random(3.2, 3.8), pause: random(1.2, 2) },
          { x: random(4.8, 5.4), y: random(4.6, 5.2), pause: random(1.2, 1.8) },
          { x: random(5.8, 6.4), y: random(5.1, 5.6), pause: random(0.6, 1) },
          { x: random(6.8, 7.2), y: random(4.6, 5.2), pause: random(0.4, 0.7) },
          { x: random(7.2, 7.5), y: random(2.8, 3.4), pause: random(0.25, 0.45) },
          { x: 7.8, y: random(0.4, 0.8), pause: 0 },
        ]),
      ],
      'ミドルシニア': [
        () => createSmoothPath([
          { x: 0, y: 6.5, pause: random(0.4, 0.7) },
          { x: random(0.3, 0.6), y: random(6, 6.3), pause: random(0.6, 1) },
          { x: random(0.3, 0.6), y: random(5.3, 5.7), pause: random(1.2, 2) },
          { x: random(0.3, 0.6), y: random(4.5, 5), pause: random(1.5, 2.5) },
          { x: random(0.5, 0.8), y: random(3.5, 4), pause: random(1.2, 1.8) },
          { x: random(0.3, 0.6), y: random(2.5, 3), pause: random(1.2, 1.8) },
          { x: random(0.3, 0.6), y: random(1, 1.5), pause: random(1.5, 2.5) },
          { x: random(0.5, 0.9), y: random(0.3, 0.7), pause: random(1.2, 1.8) },
          { x: random(1.5, 2.2), y: random(0.3, 0.7), pause: random(1, 1.5) },
          { x: random(2.6, 3.2), y: random(0.5, 1), pause: random(1.2, 2) },
          { x: random(3.6, 4.2), y: random(1.2, 1.7), pause: random(0.8, 1.2) },
          { x: random(4.2, 4.8), y: random(2.2, 2.8), pause: random(0.8, 1.2) },
          { x: random(4.8, 5.4), y: random(3.2, 3.8), pause: random(0.8, 1.2) },
          { x: random(5.2, 5.8), y: random(4.2, 4.8), pause: random(1, 1.5) },
          { x: random(5.8, 6.4), y: random(5.1, 5.6), pause: random(1.2, 1.8) },
          { x: random(6.6, 7.1), y: random(5.5, 6), pause: random(0.8, 1.2) },
          { x: random(7.1, 7.4), y: random(4.6, 5.2), pause: random(0.5, 0.8) },
          { x: random(7.3, 7.6), y: random(3.2, 3.8), pause: random(0.4, 0.7) },
          { x: random(7.4, 7.7), y: random(1.8, 2.4), pause: random(0.25, 0.45) },
          { x: 7.8, y: random(0.3, 0.6), pause: 0 },
        ]),
        () => createSmoothPath([
          { x: 0, y: 6.5, pause: random(0.35, 0.6) },
          { x: random(0.4, 0.7), y: random(5.8, 6.2), pause: random(0.8, 1.2) },
          { x: random(0.4, 0.7), y: random(5, 5.4), pause: random(1.2, 2) },
          { x: random(1, 1.4), y: random(4.5, 5), pause: random(0.8, 1.2) },
          { x: random(1, 1.4), y: random(3.5, 4), pause: random(1, 1.5) },
          { x: random(0.5, 0.9), y: random(2.2, 2.7), pause: random(0.8, 1.2) },
          { x: random(0.5, 0.9), y: random(0.9, 1.4), pause: random(1.5, 2.2) },
          { x: random(1.5, 2), y: random(0.5, 1), pause: random(0.8, 1.2) },
          { x: random(2.6, 3.2), y: random(0.8, 1.3), pause: random(1, 1.5) },
          { x: random(3.2, 3.8), y: random(1.6, 2.2), pause: random(0.8, 1.2) },
          { x: random(3.8, 4.4), y: random(2.6, 3.2), pause: random(0.6, 1) },
          { x: random(4.2, 4.8), y: random(3.6, 4.2), pause: random(0.6, 1) },
          { x: random(5.2, 5.8), y: random(4.6, 5.2), pause: random(1, 1.5) },
          { x: random(6.2, 6.8), y: random(5.1, 5.6), pause: random(1, 1.5) },
          { x: random(6.8, 7.2), y: random(5.5, 6), pause: random(0.8, 1.2) },
          { x: random(7.1, 7.4), y: random(4.6, 5.2), pause: random(0.4, 0.7) },
          { x: random(7.3, 7.6), y: random(3.2, 3.8), pause: random(0.4, 0.7) },
          { x: random(7.5, 7.7), y: random(1.8, 2.4), pause: random(0.25, 0.45) },
          { x: 7.8, y: random(0.3, 0.6), pause: 0 },
        ]),
      ],
    };

    const paths = baseWaypoints[demoType] || baseWaypoints['Z世代'];
    return paths[Math.floor(Math.random() * paths.length)]();
  };

  // Create a single customer
  const createCustomer = useCallback((id, demoType, delay = 0) => {
    const colors = {
      'Z世代': '#ef4444',
      'ヤングファミリー': '#22c55e',
      'ミドルシニア': '#3b82f6',
    };
    
    const speeds = {
      'Z世代': 0.006 + Math.random() * 0.003,
      'ヤングファミリー': 0.004 + Math.random() * 0.002,
      'ミドルシニア': 0.003 + Math.random() * 0.0015,
    };

    const waypoints = generateWaypoints(demoType);
    
    return {
      id,
      demoType,
      color: colors[demoType],
      waypoints,
      currentWaypointIndex: 0,
      x: waypoints[0].x,
      y: waypoints[0].y,
      targetX: waypoints[0].x,
      targetY: waypoints[0].y,
      speed: speeds[demoType],
      pauseTime: 0,
      isPaused: false,
      delay,
      isActive: delay === 0,
      trail: [],
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.015 + Math.random() * 0.01, // スムーズな揺れ
      completed: false,
    };
  }, []);

  // Initialize customers
  const initializeCustomers = useCallback(() => {
    const newCustomers = [];
    let id = 0;

    const addCustomers = (demoType, count, baseDelay) => {
      for (let i = 0; i < count; i++) {
        newCustomers.push(createCustomer(id++, demoType, baseDelay + i * (2 + Math.random() * 3)));
      }
    };

    if (selectedDemo === '全体') {
      addCustomers('Z世代', 12, 0);
      addCustomers('ヤングファミリー', 9, 1);
      addCustomers('ミドルシニア', 8, 2);
    } else {
      addCustomers(selectedDemo, 23, 0);
    }

    return newCustomers;
  }, [selectedDemo, createCustomer]);

  // Reset customers when demo changes
  useEffect(() => {
    setCustomers(initializeCustomers());
    setTrailHistory([]); // デモ変更時に軌跡履歴もクリア
    lastTimeRef.current = 0;
  }, [selectedDemo, initializeCustomers]);

  // Animation loop
  useEffect(() => {
    if (!isPlaying) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      return;
    }

    let lastTimestamp = performance.now();

    const animate = (timestamp) => {
      const deltaTime = Math.min((timestamp - lastTimestamp) / 1000, 0.05); // スムーズなアニメーション
      lastTimestamp = timestamp;

      setCustomers(prevCustomers => {
        return prevCustomers.map(customer => {
          if (customer.completed) return customer;

          // Handle delay before entering
          if (!customer.isActive) {
            const newDelay = customer.delay - deltaTime;
            if (newDelay <= 0) {
              return { ...customer, isActive: true, delay: 0 };
            }
            return { ...customer, delay: newDelay };
          }

          // Handle pause at waypoint
          if (customer.isPaused) {
            const newPauseTime = customer.pauseTime - deltaTime;
            if (newPauseTime <= 0) {
              // Move to next waypoint
              const nextIndex = customer.currentWaypointIndex + 1;
              if (nextIndex >= customer.waypoints.length) {
                // pause終了後に完了する場合も軌跡を履歴に保存（全て保存）
                setTrailHistory(prev => [...prev, {
                  id: `trail-${customer.id}-${Date.now()}`,
                  color: customer.color,
                  demoType: customer.demoType,
                  points: [...customer.trail, { x: customer.x, y: customer.y }],
                  timestamp: Date.now(),
                }]);
                return { ...customer, completed: true, isPaused: false };
              }
              const nextWaypoint = customer.waypoints[nextIndex];
              return {
                ...customer,
                isPaused: false,
                pauseTime: 0,
                currentWaypointIndex: nextIndex,
                targetX: nextWaypoint.x,
                targetY: nextWaypoint.y,
              };
            }
            return { ...customer, pauseTime: newPauseTime };
          }

          // Move towards target
          const dx = customer.targetX - customer.x;
          const dy = customer.targetY - customer.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 0.03) {
            // Reached waypoint, start pause
            const currentWaypoint = customer.waypoints[customer.currentWaypointIndex];
            const newTrail = [...customer.trail, { x: customer.x, y: customer.y }]; // 全て保存
            
            if (currentWaypoint.pause > 0) {
              return {
                ...customer,
                x: customer.targetX,
                y: customer.targetY,
                isPaused: true,
                pauseTime: currentWaypoint.pause,
                trail: newTrail,
              };
            } else {
              // Move to next waypoint immediately
              const nextIndex = customer.currentWaypointIndex + 1;
              if (nextIndex >= customer.waypoints.length) {
                // 完了時に軌跡を履歴に保存（全て保存）
                setTrailHistory(prev => [...prev, {
                  id: `trail-${customer.id}-${Date.now()}`,
                  color: customer.color,
                  demoType: customer.demoType,
                  points: [...newTrail, { x: customer.x, y: customer.y }],
                  timestamp: Date.now(),
                }]);
                return { ...customer, completed: true, trail: newTrail };
              }
              const nextWaypoint = customer.waypoints[nextIndex];
              return {
                ...customer,
                currentWaypointIndex: nextIndex,
                targetX: nextWaypoint.x,
                targetY: nextWaypoint.y,
                trail: newTrail,
              };
            }
          }

          // Calculate movement with subtle wobble for smooth natural movement
          const wobble = Math.sin(customer.wobble) * 0.012; // 自然な揺れ
          const moveX = (dx / distance) * customer.speed + wobble * (dy / distance);
          const moveY = (dy / distance) * customer.speed - wobble * (dx / distance);

          const newX = customer.x + moveX;
          const newY = customer.y + moveY;
          const newTrail = [...customer.trail, { x: customer.x, y: customer.y }]; // 全て保存

          return {
            ...customer,
            x: newX,
            y: newY,
            wobble: customer.wobble + customer.wobbleSpeed,
            trail: newTrail,
          };
        });
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying]);

  // Respawn completed customers
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isPlaying) return;
      
      setCustomers(prevCustomers => {
        const activeCount = prevCustomers.filter(c => !c.completed && c.isActive).length;
        const targetCount = selectedDemo === '全体' ? 25 : 20;
        
        if (activeCount < targetCount) {
          const completedIndex = prevCustomers.findIndex(c => c.completed);
          if (completedIndex !== -1) {
            const demoTypes = selectedDemo === '全体' 
              ? ['Z世代', 'ヤングファミリー', 'ミドルシニア']
              : [selectedDemo];
            const randomDemo = demoTypes[Math.floor(Math.random() * demoTypes.length)];
            const newCustomer = createCustomer(
              prevCustomers[completedIndex].id + 100,
              randomDemo,
              Math.random() * 2
            );
            const updated = [...prevCustomers];
            updated[completedIndex] = newCustomer;
            return updated;
          }
        }
        return prevCustomers;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying, selectedDemo, createCustomer]);

  const handleReset = () => {
    setCustomers(initializeCustomers());
    setTrailHistory([]); // 軌跡履歴もクリア
  };

  const toScreenX = (x) => x * cellWidth + cellWidth / 2 + 30;
  const toScreenY = (y) => y * cellHeight + cellHeight / 2 + 35;

  return (
    <div className="bg-slate-900 rounded-lg p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-white font-bold">店内顧客動線シミュレーション</h3>
        <div className="flex gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              isPlaying 
                ? 'bg-yellow-600 hover:bg-yellow-700 text-white' 
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            {isPlaying ? '⏸ 一時停止' : '▶ 再生'}
          </button>
          <button
            onClick={() => setTrailHistory([])}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm transition-all"
          >
            🧹 軌跡クリア
          </button>
          <button
            onClick={handleReset}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm transition-all"
          >
            🔄 リセット
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex gap-6 mb-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <span className="text-slate-300">Z世代 ({customers.filter(c => c.demoType === 'Z世代' && c.isActive && !c.completed).length}人)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span className="text-slate-300">ヤングファミリー ({customers.filter(c => c.demoType === 'ヤングファミリー' && c.isActive && !c.completed).length}人)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-500"></div>
          <span className="text-slate-300">ミドルシニア ({customers.filter(c => c.demoType === 'ミドルシニア' && c.isActive && !c.completed).length}人)</span>
        </div>
      </div>

      {/* Store Map with Animation */}
      <div className="relative overflow-hidden rounded-lg" style={{ height: gridHeight * cellHeight + 80 }}>
        <svg 
          width={gridWidth * cellWidth + 60} 
          height={gridHeight * cellHeight + 80}
          className="bg-slate-800"
        >
          {/* Grid cells */}
          {storeLayout.map((row, rowIdx) => (
            row.map((cell, colIdx) => (
              <g key={`${rowIdx}-${colIdx}`}>
                <rect
                  x={colIdx * cellWidth + 30}
                  y={rowIdx * cellHeight + 35}
                  width={cellWidth - 2}
                  height={cellHeight - 2}
                  fill={cell ? '#334155' : '#1e293b'}
                  stroke="#475569"
                  strokeWidth="1"
                  rx="4"
                />
                {cell && (
                  <text
                    x={colIdx * cellWidth + cellWidth / 2 + 30}
                    y={rowIdx * cellHeight + cellHeight / 2 + 35}
                    fill="#94a3b8"
                    fontSize="9"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    {cell}
                  </text>
                )}
              </g>
            ))
          ))}

          {/* Draw historical trails (completed customers) - 全て保存 */}
          {trailHistory.map((trail, idx) => {
            // 古い軌跡ほど薄くするが、より見やすく
            const age = trailHistory.length - idx;
            const opacity = Math.max(0.15, 0.5 - (age * 0.002));
            
            if (trail.points.length < 2) return null;
            
            return (
              <polyline
                key={trail.id}
                points={trail.points.map(p => `${toScreenX(p.x)},${toScreenY(p.y)}`).join(' ')}
                fill="none"
                stroke={trail.color}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={opacity}
              />
            );
          })}

          {/* Draw active customer trails */}
          {customers.filter(c => c.isActive && !c.completed).map(customer => (
            <g key={`trail-${customer.id}`}>
              {customer.trail.length > 1 && (
                <polyline
                  points={customer.trail.map(p => `${toScreenX(p.x)},${toScreenY(p.y)}`).join(' ')}
                  fill="none"
                  stroke={customer.color}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.6"
                />
              )}
            </g>
          ))}

          {/* Customer dots */}
          {customers.filter(c => c.isActive && !c.completed).map(customer => (
            <g key={`customer-${customer.id}`}>
              {/* Outer glow */}
              <circle
                cx={toScreenX(customer.x)}
                cy={toScreenY(customer.y)}
                r={customer.isPaused ? "14" : "10"}
                fill={customer.color}
                opacity={customer.isPaused ? "0.4" : "0.2"}
              >
                {customer.isPaused && (
                  <animate
                    attributeName="r"
                    values="12;16;12"
                    dur="1s"
                    repeatCount="indefinite"
                  />
                )}
              </circle>
              {/* Main dot */}
              <circle
                cx={toScreenX(customer.x)}
                cy={toScreenY(customer.y)}
                r="7"
                fill={customer.color}
                stroke="white"
                strokeWidth="2"
              />
              {/* Inner dot */}
              <circle
                cx={toScreenX(customer.x)}
                cy={toScreenY(customer.y)}
                r="2.5"
                fill="white"
              />
              {/* Pause indicator */}
              {customer.isPaused && (
                <g>
                  <rect
                    x={toScreenX(customer.x) - 3}
                    y={toScreenY(customer.y) - 18}
                    width="2"
                    height="8"
                    fill="white"
                    rx="1"
                  />
                  <rect
                    x={toScreenX(customer.x) + 1}
                    y={toScreenY(customer.y) - 18}
                    width="2"
                    height="8"
                    fill="white"
                    rx="1"
                  />
                </g>
              )}
            </g>
          ))}

          {/* Entry point */}
          <g>
            <rect x="5" y={6 * cellHeight + 25} width="22" height="35" fill="#22c55e" rx="4" />
            <text x="16" y={6 * cellHeight + 68} fill="white" fontSize="9" textAnchor="middle" fontWeight="bold">入口</text>
          </g>

          {/* Exit point */}
          <g>
            <rect x={gridWidth * cellWidth + 33} y="25" width="22" height="35" fill="#ef4444" rx="4" />
            <text x={gridWidth * cellWidth + 44} y="68" fill="white" fontSize="9" textAnchor="middle" fontWeight="bold">出口</text>
          </g>

          {/* Service counter */}
          <rect
            x={2.5 * cellWidth + 30}
            y={gridHeight * cellHeight + 40}
            width={cellWidth * 2}
            height="22"
            fill="#475569"
            rx="4"
          />
          <text
            x={3.5 * cellWidth + 30}
            y={gridHeight * cellHeight + 55}
            fill="#94a3b8"
            fontSize="10"
            textAnchor="middle"
          >
            サービスカウンター
          </text>

          {/* Register area */}
          <rect
            x={5 * cellWidth + 30}
            y={gridHeight * cellHeight + 40}
            width={cellWidth * 1.8}
            height="22"
            fill="#475569"
            rx="4"
          />
          <text
            x={5.9 * cellWidth + 30}
            y={gridHeight * cellHeight + 55}
            fill="#94a3b8"
            fontSize="10"
            textAnchor="middle"
          >
            レジ
          </text>
        </svg>
      </div>

      {/* Customer count display */}
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-4 text-sm">
          <span className="text-slate-400">現在の来店客数:</span>
          <span className="text-white font-bold text-lg">
            {customers.filter(c => c.isActive && !c.completed).length}人
          </span>
          <span className="text-slate-500">|</span>
          <span className="text-slate-400">軌跡履歴:</span>
          <span className="text-purple-400 font-bold">
            {trailHistory.length}件
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></span>
          <span>= 商品閲覧中</span>
        </div>
      </div>
    </div>
  );
};

// Dashboard Component
const Dashboard = ({ selectedStore, selectedDemo }) => {
  const [timeRange, setTimeRange] = useState('month');
  
  // 期間別KPIデータ（辻褄が合うように設計）
  const kpiDataByRange = {
    week: {
      visitors: { value: '32,115', change: '+8.2%', positive: true },
      sales: { value: '¥11.3M', change: '+6.5%', positive: true },
      conversion: { value: '33.8%', change: '+1.5%', positive: true },
      avgSpend: { value: '¥2,892', change: '+0.8%', positive: true },
      sweetsVisit: { value: '51.2%', change: '+12.8%', positive: true },
      dwellTime: { value: '23.8秒', change: '+3.1秒', positive: true },
      totalVisitors: '32K',
    },
    month: {
      visitors: { value: '128,459', change: '+12.3%', positive: true },
      sales: { value: '¥45.2M', change: '+8.7%', positive: true },
      conversion: { value: '34.2%', change: '+2.1%', positive: true },
      avgSpend: { value: '¥2,847', change: '-1.2%', positive: false },
      sweetsVisit: { value: '52.8%', change: '+15.4%', positive: true },
      dwellTime: { value: '24.3秒', change: '+4.2秒', positive: true },
      totalVisitors: '128K',
    },
    quarter: {
      visitors: { value: '385,372', change: '+15.8%', positive: true },
      sales: { value: '¥135.6M', change: '+11.2%', positive: true },
      conversion: { value: '34.8%', change: '+3.2%', positive: true },
      avgSpend: { value: '¥2,815', change: '-2.1%', positive: false },
      sweetsVisit: { value: '54.2%', change: '+18.6%', positive: true },
      dwellTime: { value: '24.8秒', change: '+5.1秒', positive: true },
      totalVisitors: '385K',
    },
  };

  // 期間別トレンドデータ
  const trendDataByRange = {
    week: [
      { label: '月', visitors: 4200, sales: 1.5, conversion: 32.5 },
      { label: '火', visitors: 3980, sales: 1.4, conversion: 32.0 },
      { label: '水', visitors: 4350, sales: 1.6, conversion: 33.2 },
      { label: '木', visitors: 4580, sales: 1.7, conversion: 34.0 },
      { label: '金', visitors: 5120, sales: 1.9, conversion: 35.2 },
      { label: '土', visitors: 5680, sales: 2.1, conversion: 36.5 },
      { label: '日', visitors: 4205, sales: 1.1, conversion: 33.8 },
    ],
    month: [
      { label: '第1週', visitors: 28500, sales: 10.2, conversion: 33.2 },
      { label: '第2週', visitors: 31200, sales: 11.0, conversion: 33.8 },
      { label: '第3週', visitors: 33800, sales: 12.1, conversion: 34.5 },
      { label: '第4週', visitors: 34959, sales: 11.9, conversion: 35.2 },
    ],
    quarter: [
      { label: '7月', visitors: 118500, sales: 41.8, conversion: 33.5 },
      { label: '8月', visitors: 128459, sales: 45.2, conversion: 34.2 },
      { label: '9月', visitors: 138413, sales: 48.6, conversion: 36.8 },
    ],
  };

  // 期間別店舗データ
  const storeDataByRange = {
    week: [
      { name: '東京新宿店', visitors: 7112, sales: 3.1, conversion: 35.8, rank: 1 },
      { name: '大阪梅田店', visitors: 8415, sales: 3.6, conversion: 35.2, rank: 2 },
      { name: '渋谷店', visitors: 6080, sales: 2.7, conversion: 34.5, rank: 3 },
      { name: '池袋店', visitors: 5545, sales: 2.4, conversion: 33.2, rank: 4 },
      { name: '横浜店', visitors: 4963, sales: 2.1, conversion: 31.8, rank: 5 },
    ],
    month: [
      { name: '大阪梅田店', visitors: 33660, sales: 14.2, conversion: 35.7, rank: 1 },
      { name: '東京新宿店', visitors: 28450, sales: 12.5, conversion: 36.2, rank: 2 },
      { name: '渋谷店', visitors: 24320, sales: 10.8, conversion: 34.8, rank: 3 },
      { name: '池袋店', visitors: 22180, sales: 9.6, conversion: 33.5, rank: 4 },
      { name: '横浜店', visitors: 19850, sales: 8.4, conversion: 32.1, rank: 5 },
    ],
    quarter: [
      { name: '大阪梅田店', visitors: 100980, sales: 42.6, conversion: 36.2, rank: 1 },
      { name: '東京新宿店', visitors: 85350, sales: 37.5, conversion: 36.8, rank: 2 },
      { name: '渋谷店', visitors: 72960, sales: 32.4, conversion: 35.2, rank: 3 },
      { name: '池袋店', visitors: 66540, sales: 28.8, conversion: 34.0, rank: 4 },
      { name: '横浜店', visitors: 59550, sales: 25.2, conversion: 32.5, rank: 5 },
    ],
  };

  // 期間別デモグラフィックデータ
  const demoSummaryByRange = {
    week: [
      { name: 'Z世代', ratio: 29, sweetsVisit: 65.8, trend: '+4.2%', color: '#ef4444' },
      { name: 'ヤングファミリー', ratio: 34, sweetsVisit: 56.2, trend: '+2.8%', color: '#22c55e' },
      { name: 'ミドルシニア', ratio: 37, sweetsVisit: 41.5, trend: '+1.5%', color: '#3b82f6' },
    ],
    month: [
      { name: 'Z世代', ratio: 28, sweetsVisit: 67.2, trend: '+5.3%', color: '#ef4444' },
      { name: 'ヤングファミリー', ratio: 35, sweetsVisit: 58.4, trend: '+3.1%', color: '#22c55e' },
      { name: 'ミドルシニア', ratio: 37, sweetsVisit: 42.8, trend: '+1.8%', color: '#3b82f6' },
    ],
    quarter: [
      { name: 'Z世代', ratio: 27, sweetsVisit: 69.5, trend: '+7.8%', color: '#ef4444' },
      { name: 'ヤングファミリー', ratio: 36, sweetsVisit: 61.2, trend: '+4.5%', color: '#22c55e' },
      { name: 'ミドルシニア', ratio: 37, sweetsVisit: 44.5, trend: '+2.2%', color: '#3b82f6' },
    ],
  };

  // 期間別商品データ
  const topProductsByRange = {
    week: [
      { name: 'ガーナミルク', category: '菓子', sales: 712, change: '+18%' },
      { name: 'コアラのマーチ', category: '菓子', sales: 539, change: '+15%' },
      { name: 'トッポ', category: '菓子', sales: 481, change: '+12%' },
      { name: 'パイの実', category: '菓子', sales: 461, change: '+10%' },
      { name: 'クランキー', category: '菓子', sales: 408, change: '+6%' },
    ],
    month: [
      { name: 'ガーナミルク', category: '菓子', sales: 2847, change: '+23%' },
      { name: 'コアラのマーチ', category: '菓子', sales: 2156, change: '+18%' },
      { name: 'トッポ', category: '菓子', sales: 1923, change: '+15%' },
      { name: 'パイの実', category: '菓子', sales: 1845, change: '+12%' },
      { name: 'クランキー', category: '菓子', sales: 1632, change: '+8%' },
    ],
    quarter: [
      { name: 'ガーナミルク', category: '菓子', sales: 8541, change: '+28%' },
      { name: 'コアラのマーチ', category: '菓子', sales: 6468, change: '+22%' },
      { name: 'トッポ', category: '菓子', sales: 5769, change: '+18%' },
      { name: 'パイの実', category: '菓子', sales: 5535, change: '+15%' },
      { name: 'クランキー', category: '菓子', sales: 4896, change: '+11%' },
    ],
  };

  // 期間別アラート
  const alertsByRange = {
    week: [
      { type: 'success', message: '週末来店者数が前週比+12%増加', time: '2時間前' },
      { type: 'warning', message: '水曜日の夕方の来店が減少傾向', time: '1日前' },
      { type: 'info', message: '土曜15時台が週間ピーク', time: '2日前' },
    ],
    month: [
      { type: 'success', message: '菓子売場の立ち寄り率が先月比+15.4%改善', time: '2時間前' },
      { type: 'warning', message: 'ペット売場の滞在時間が10%減少傾向', time: '5時間前' },
      { type: 'info', message: '週末の来店ピークが15時台に移動', time: '1日前' },
    ],
    quarter: [
      { type: 'success', message: '四半期売上が前年同期比+18.2%達成', time: '1日前' },
      { type: 'success', message: 'Z世代の来店頻度が継続的に増加', time: '3日前' },
      { type: 'warning', message: '9月の客単価が前月比-3.2%', time: '1週間前' },
    ],
  };

  // 期間別ラベル
  const periodLabels = {
    week: { title: '週間', subtitle: '2025年8月 第3週', update: '2025/08/17 14:32:05' },
    month: { title: '月間', subtitle: '2025年8月', update: '2025/08/15 14:32:05' },
    quarter: { title: '四半期', subtitle: '2025年 Q3（7-9月）', update: '2025/09/30 23:59:59' },
  };

  // 現在の期間のデータを取得
  const kpiData = kpiDataByRange[timeRange];
  const trendData = trendDataByRange[timeRange];
  const storeData = storeDataByRange[timeRange];
  const demoSummary = demoSummaryByRange[timeRange];
  const topProducts = topProductsByRange[timeRange];
  const alerts = alertsByRange[timeRange];
  const periodLabel = periodLabels[timeRange];

  // 時間帯ヒートマップ（期間によらず同じパターン）
  const hourlyData = [
    { hour: '10時', mon: 0.3, tue: 0.3, wed: 0.4, thu: 0.3, fri: 0.4, sat: 0.6, sun: 0.5 },
    { hour: '11時', mon: 0.4, tue: 0.4, wed: 0.5, thu: 0.4, fri: 0.5, sat: 0.7, sun: 0.6 },
    { hour: '12時', mon: 0.6, tue: 0.6, wed: 0.6, thu: 0.6, fri: 0.7, sat: 0.8, sun: 0.7 },
    { hour: '13時', mon: 0.5, tue: 0.5, wed: 0.5, thu: 0.5, fri: 0.6, sat: 0.8, sun: 0.7 },
    { hour: '14時', mon: 0.4, tue: 0.4, wed: 0.5, thu: 0.5, fri: 0.5, sat: 0.9, sun: 0.8 },
    { hour: '15時', mon: 0.5, tue: 0.5, wed: 0.5, thu: 0.5, fri: 0.6, sat: 0.95, sun: 0.85 },
    { hour: '16時', mon: 0.6, tue: 0.6, wed: 0.6, thu: 0.6, fri: 0.7, sat: 0.9, sun: 0.8 },
    { hour: '17時', mon: 0.7, tue: 0.7, wed: 0.7, thu: 0.7, fri: 0.8, sat: 0.85, sun: 0.7 },
    { hour: '18時', mon: 0.8, tue: 0.8, wed: 0.8, thu: 0.8, fri: 0.9, sat: 0.75, sun: 0.6 },
    { hour: '19時', mon: 0.7, tue: 0.7, wed: 0.7, thu: 0.7, fri: 0.8, sat: 0.6, sun: 0.5 },
    { hour: '20時', mon: 0.5, tue: 0.5, wed: 0.5, thu: 0.5, fri: 0.6, sat: 0.4, sun: 0.3 },
  ];

  const getHeatColor = (value) => {
    if (value > 0.8) return '#ef4444';
    if (value > 0.6) return '#f97316';
    if (value > 0.4) return '#eab308';
    if (value > 0.2) return '#22c55e';
    return '#3b82f6';
  };

  // グラフのタイトルを期間に応じて変更
  const getTrendTitle = () => {
    switch(timeRange) {
      case 'week': return '日別トレンド（今週）';
      case 'month': return '週別トレンド（今月）';
      case 'quarter': return '月別トレンド（四半期）';
      default: return 'トレンド';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with time range */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white">ダッシュボード概要 - {periodLabel.title}</h2>
          <p className="text-slate-400 text-sm">{selectedStore} - {periodLabel.subtitle}</p>
        </div>
        <div className="flex gap-2">
          {['week', 'month', 'quarter'].map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                timeRange === range
                  ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {range === 'week' ? '📅 週間' : range === 'month' ? '📆 月間' : '📊 四半期'}
            </button>
          ))}
        </div>
      </div>

      {/* Main KPI Cards */}
      <div className="grid grid-cols-6 gap-4">
        {[
          { label: '来店者数', ...kpiData.visitors, icon: '👥' },
          { label: '売上高', ...kpiData.sales, icon: '💰' },
          { label: '購買転換率', ...kpiData.conversion, icon: '🛒' },
          { label: '客単価', ...kpiData.avgSpend, icon: '💳' },
          { label: '菓子売場立寄率', ...kpiData.sweetsVisit, icon: '🍫', highlight: true },
          { label: '平均滞在時間', ...kpiData.dwellTime, icon: '⏱️' },
        ].map((kpi, idx) => (
          <div 
            key={idx} 
            className={`rounded-lg p-4 ${
              kpi.highlight ? 'bg-gradient-to-br from-red-900/50 to-red-800/30 border border-red-500/30' : 'bg-slate-800'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-400 text-xs">{kpi.label}</span>
              <span className="text-lg">{kpi.icon}</span>
            </div>
            <div className="text-2xl font-bold text-white mb-1">{kpi.value}</div>
            <div className={`text-xs ${kpi.positive ? 'text-green-400' : 'text-red-400'}`}>
              {kpi.change} {kpi.positive ? '↑' : '↓'}
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-12 gap-4">
        {/* Trend Chart */}
        <div className="col-span-8 bg-slate-800 rounded-lg p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-white font-bold">{getTrendTitle()}</h3>
            <div className="flex gap-4 text-xs">
              <span className="flex items-center gap-1"><span className="w-3 h-3 bg-red-500 rounded"></span> 来店者数</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 bg-green-500 rounded"></span> 売上(M)</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 bg-blue-500 rounded"></span> 転換率(%)</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trendData}>
              <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} />
              <YAxis yAxisId="left" stroke="#94a3b8" fontSize={12} />
              <YAxis yAxisId="right" orientation="right" stroke="#94a3b8" fontSize={12} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                labelStyle={{ color: '#fff' }}
                formatter={(value, name) => {
                  if (name === 'visitors') return [value.toLocaleString() + '人', '来店者数'];
                  if (name === 'sales') return ['¥' + value + 'M', '売上'];
                  if (name === 'conversion') return [value + '%', '転換率'];
                  return [value, name];
                }}
              />
              <Line yAxisId="left" type="monotone" dataKey="visitors" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444' }} />
              <Line yAxisId="right" type="monotone" dataKey="sales" stroke="#22c55e" strokeWidth={2} dot={{ fill: '#22c55e' }} />
              <Line yAxisId="right" type="monotone" dataKey="conversion" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Demographics Pie */}
        <div className="col-span-4 bg-slate-800 rounded-lg p-4">
          <h3 className="text-white font-bold mb-4">デモグラフィック構成</h3>
          <div className="flex items-center justify-center mb-4">
            <div className="relative w-32 h-32">
              <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#334155" strokeWidth="3" />
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#ef4444" strokeWidth="3" 
                  strokeDasharray={`${demoSummary[0].ratio} ${100-demoSummary[0].ratio}`} strokeDashoffset="0" />
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#22c55e" strokeWidth="3" 
                  strokeDasharray={`${demoSummary[1].ratio} ${100-demoSummary[1].ratio}`} strokeDashoffset={`${-demoSummary[0].ratio}`} />
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#3b82f6" strokeWidth="3" 
                  strokeDasharray={`${demoSummary[2].ratio} ${100-demoSummary[2].ratio}`} strokeDashoffset={`${-(demoSummary[0].ratio + demoSummary[1].ratio)}`} />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-white text-lg font-bold">{kpiData.totalVisitors}</div>
                  <div className="text-slate-400 text-xs">来店者</div>
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            {demoSummary.map((demo, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: demo.color }}></div>
                  <span className="text-white text-sm">{demo.name}</span>
                </div>
                <div className="text-right">
                  <span className="text-white text-sm font-bold">{demo.ratio}%</span>
                  <span className="text-green-400 text-xs ml-2">{demo.trend}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-12 gap-4">
        {/* Time Heatmap */}
        <div className="col-span-5 bg-slate-800 rounded-lg p-4">
          <h3 className="text-white font-bold mb-3">時間帯別来店ヒートマップ（{timeRange === 'week' ? '今週' : timeRange === 'month' ? '月間平均' : 'Q3平均'}）</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr>
                  <th className="text-slate-400 text-left py-1"></th>
                  {['月', '火', '水', '木', '金', '土', '日'].map(day => (
                    <th key={day} className="text-slate-400 text-center py-1 px-2">{day}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {hourlyData.map((row, idx) => (
                  <tr key={idx}>
                    <td className="text-slate-400 py-0.5">{row.hour}</td>
                    {['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map(day => (
                      <td key={day} className="p-0.5">
                        <div 
                          className="w-6 h-4 rounded mx-auto"
                          style={{ backgroundColor: getHeatColor(row[day]), opacity: 0.8 }}
                        ></div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-center gap-2 mt-3 text-xs">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded" style={{ backgroundColor: '#3b82f6' }}></span> 低</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded" style={{ backgroundColor: '#22c55e' }}></span></span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded" style={{ backgroundColor: '#eab308' }}></span></span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded" style={{ backgroundColor: '#f97316' }}></span></span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded" style={{ backgroundColor: '#ef4444' }}></span> 高</span>
          </div>
        </div>

        {/* Store Ranking */}
        <div className="col-span-4 bg-slate-800 rounded-lg p-4">
          <h3 className="text-white font-bold mb-3">店舗別パフォーマンス（{periodLabel.title}）</h3>
          <div className="space-y-2">
            {storeData.map((store, idx) => (
              <div 
                key={idx} 
                className={`flex items-center gap-3 p-2 rounded ${
                  store.name === selectedStore ? 'bg-red-900/30 border border-red-500/30' : 'bg-slate-700/50'
                }`}
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  idx === 0 ? 'bg-yellow-500 text-black' : 
                  idx === 1 ? 'bg-slate-400 text-black' : 
                  idx === 2 ? 'bg-orange-600 text-white' : 'bg-slate-600 text-white'
                }`}>
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <div className="text-white text-sm font-medium">{store.name}</div>
                  <div className="text-slate-400 text-xs">{store.visitors.toLocaleString()}人</div>
                </div>
                <div className="text-right">
                  <div className="text-white text-sm font-bold">¥{store.sales}M</div>
                  <div className="text-green-400 text-xs">{store.conversion}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts & Insights */}
        <div className="col-span-3 bg-slate-800 rounded-lg p-4">
          <h3 className="text-white font-bold mb-3">アラート & 洞察（{periodLabel.title}）</h3>
          <div className="space-y-3">
            {alerts.map((alert, idx) => (
              <div 
                key={idx}
                className={`p-2 rounded text-xs ${
                  alert.type === 'success' ? 'bg-green-900/30 border-l-2 border-green-500' :
                  alert.type === 'warning' ? 'bg-yellow-900/30 border-l-2 border-yellow-500' :
                  'bg-blue-900/30 border-l-2 border-blue-500'
                }`}
              >
                <div className="text-white">{alert.message}</div>
                <div className="text-slate-500 text-xs mt-1">{alert.time}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Third Row - LOTTE Focus */}
      <div className="grid grid-cols-12 gap-4">
        {/* LOTTE Products */}
        <div className="col-span-5 bg-gradient-to-br from-red-900/30 to-slate-800 rounded-lg p-4 border border-red-500/20">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🍫</span>
            <h3 className="text-white font-bold">LOTTE菓子 売上TOP5（{periodLabel.title}）</h3>
          </div>
          <div className="space-y-3">
            {topProducts.map((product, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className="w-6 h-6 bg-red-600 rounded flex items-center justify-center text-white text-xs font-bold">
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <div className="text-white text-sm font-medium">{product.name}</div>
                  <div className="w-full h-1.5 bg-slate-700 rounded-full mt-1">
                    <div 
                      className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded-full"
                      style={{ width: `${(product.sales / topProducts[0].sales) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-white text-sm">{product.sales.toLocaleString()}個</div>
                  <div className="text-green-400 text-xs">{product.change}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Demographics x Sweets */}
        <div className="col-span-4 bg-slate-800 rounded-lg p-4">
          <h3 className="text-white font-bold mb-4">デモグラ別 菓子売場指標（{periodLabel.title}）</h3>
          <div className="space-y-4">
            {demoSummary.map((demo, idx) => (
              <div key={idx}>
                <div className="flex justify-between items-center mb-1">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: demo.color }}></div>
                    <span className="text-white text-sm">{demo.name}</span>
                  </div>
                  <span className="text-white font-bold">{demo.sweetsVisit}%</span>
                </div>
                <div className="w-full h-2 bg-slate-700 rounded-full">
                  <div 
                    className="h-full rounded-full"
                    style={{ 
                      width: `${demo.sweetsVisit}%`, 
                      backgroundColor: demo.color 
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 bg-slate-700 rounded-lg">
            <div className="text-yellow-400 text-xs font-bold mb-1">💡 インサイト（{periodLabel.title}）</div>
            <div className="text-slate-300 text-xs">
              {timeRange === 'week' && 'Z世代の週間立寄り率が65.8%と高水準。週末のSNSキャンペーンが効果的です。'}
              {timeRange === 'month' && 'Z世代の菓子売場立ち寄り率が最も高く、販促効果も大きい傾向があります。'}
              {timeRange === 'quarter' && 'Q3通じてZ世代の立寄り率が7.8%改善。ヤングファミリー層も安定して増加中です。'}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="col-span-3 bg-slate-800 rounded-lg p-4">
          <h3 className="text-white font-bold mb-4">クイックアクション</h3>
          <div className="space-y-2">
            {[
              { icon: '🔥', label: 'ヒートマップ分析', tab: 'heatmap' },
              { icon: '🔀', label: '導線シミュレーション', tab: 'flow' },
              { icon: '📢', label: '販促効果分析', tab: 'promo' },
              { icon: '📐', label: '売場配置分析', tab: 'layout' },
            ].map((action, idx) => (
              <button
                key={idx}
                className="w-full flex items-center gap-3 p-3 bg-slate-700 hover:bg-slate-600 rounded-lg transition-all text-left"
              >
                <span className="text-xl">{action.icon}</span>
                <span className="text-white text-sm">{action.label}</span>
                <span className="ml-auto text-slate-400">→</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Stats */}
      <div className="bg-slate-800 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-slate-400 text-sm">リアルタイム更新中</span>
            </div>
            <div className="text-slate-500 text-sm">最終更新: {periodLabel.update}</div>
            <div className="text-slate-500 text-sm px-2 py-0.5 bg-slate-700 rounded">
              表示期間: {periodLabel.title}
            </div>
          </div>
          <div className="flex gap-4">
            <button className="text-slate-400 hover:text-white text-sm transition-colors">
              📥 データエクスポート
            </button>
            <button className="text-slate-400 hover:text-white text-sm transition-colors">
              📊 詳細レポート
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
const FlowStatistics = ({ selectedDemo }) => {
  const stats = {
    'Z世代': {
      avgTime: '8分32秒',
      mainPath: '入口→菓子→飲料→出口',
      stopRate: '78.3%',
      hotSpots: ['菓子売場', 'アイス', 'デザート'],
      avgVisitAreas: 5.2,
    },
    'ヤングファミリー': {
      avgTime: '15分48秒',
      mainPath: '入口→野菜→精肉→日用品→出口',
      stopRate: '85.6%',
      hotSpots: ['野菜', '精肉', '日用品'],
      avgVisitAreas: 8.7,
    },
    'ミドルシニア': {
      avgTime: '22分15秒',
      mainPath: '入口→野菜→鮮魚→惣菜→出口',
      stopRate: '92.1%',
      hotSpots: ['野菜', '鮮魚', '惣菜'],
      avgVisitAreas: 11.3,
    },
    '全体': {
      avgTime: '14分52秒',
      mainPath: '入口→野菜→菓子→飲料→出口',
      stopRate: '84.2%',
      hotSpots: ['野菜', '菓子', '飲料'],
      avgVisitAreas: 8.1,
    },
  };

  const data = stats[selectedDemo] || stats['全体'];

  return (
    <div className="bg-slate-800 rounded-lg p-4">
      <h3 className="text-white font-bold mb-4">動線統計データ</h3>
      
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-slate-400 text-sm">平均滞在時間</span>
          <span className="text-white font-bold">{data.avgTime}</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-slate-400 text-sm">平均立寄エリア数</span>
          <span className="text-white font-bold">{data.avgVisitAreas}箇所</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-slate-400 text-sm">主要動線停止率</span>
          <span className="text-white font-bold">{data.stopRate}</span>
        </div>
        
        <div>
          <span className="text-slate-400 text-sm block mb-2">主要動線パターン</span>
          <div className="bg-slate-700 rounded-lg p-3 text-sm text-white">
            {data.mainPath}
          </div>
        </div>
        
        <div>
          <span className="text-slate-400 text-sm block mb-2">ホットスポット</span>
          <div className="flex flex-wrap gap-2">
            {data.hotSpots.map((spot, idx) => (
              <span key={idx} className="px-3 py-1 bg-red-600/30 text-red-400 rounded-full text-xs">
                {spot}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Flow Heatmap Summary
const FlowHeatmapSummary = ({ selectedDemo }) => {
  const zoneData = [
    { zone: '入口付近', visit: 92, time: 15, purchase: 22 },
    { zone: '中央エリア', visit: 78, time: 45, purchase: 35 },
    { zone: 'レジ前', visit: 95, time: 30, purchase: 28 },
    { zone: '奥側通路', visit: 42, time: 22, purchase: 15 },
  ];

  return (
    <div className="bg-slate-800 rounded-lg p-4">
      <h3 className="text-white font-bold mb-4">ゾーン別分析表</h3>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-slate-400 border-b border-slate-700">
              <th className="text-left py-2">ゾーン</th>
              <th className="text-right py-2">立寄率</th>
              <th className="text-right py-2">平均滞在</th>
              <th className="text-right py-2">購入率</th>
            </tr>
          </thead>
          <tbody>
            {zoneData.map((row, idx) => (
              <tr key={idx} className="border-b border-slate-700/50">
                <td className="py-2 text-white">{row.zone}</td>
                <td className="py-2 text-right">
                  <span className="text-green-400">{row.visit}%</span>
                </td>
                <td className="py-2 text-right text-slate-300">{row.time}秒</td>
                <td className="py-2 text-right">
                  <span className={row.purchase > 25 ? 'text-green-400' : 'text-yellow-400'}>
                    {row.purchase}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="mt-4 p-3 bg-slate-700 rounded-lg">
        <div className="flex items-start gap-2">
          <span className="text-yellow-400">💡</span>
          <div className="text-xs">
            <span className="text-yellow-400 font-bold">発見:</span>
            <span className="text-slate-300 ml-1">
              「ゴールデンゾーン」に衝動買い商品を配置すると効果的です。
              「死角エリア」には目的買い商品の配置を推奨します。
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Path Comparison Component
const PathComparison = () => {
  return (
    <div className="bg-slate-800 rounded-lg p-4">
      <h3 className="text-white font-bold mb-4">動線パターン比較</h3>
      
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 rounded-full bg-red-500"></div>
          <div className="flex-1">
            <div className="text-white text-sm font-medium">Z世代パターン</div>
            <div className="text-slate-400 text-xs">スナック・菓子中心、短時間回遊</div>
          </div>
          <div className="text-green-400 text-sm font-bold">32%</div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 rounded-full bg-green-500"></div>
          <div className="flex-1">
            <div className="text-white text-sm font-medium">ファミリーパターン</div>
            <div className="text-slate-400 text-xs">生鮮→日用品、計画的買い物</div>
          </div>
          <div className="text-green-400 text-sm font-bold">41%</div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 rounded-full bg-blue-500"></div>
          <div className="flex-1">
            <div className="text-white text-sm font-medium">シニアパターン</div>
            <div className="text-slate-400 text-xs">全エリア周回、じっくり選択</div>
          </div>
          <div className="text-green-400 text-sm font-bold">27%</div>
        </div>
      </div>
      
      <div className="mt-4 h-4 bg-slate-700 rounded-full overflow-hidden flex">
        <div className="h-full bg-red-500" style={{ width: '32%' }}></div>
        <div className="h-full bg-green-500" style={{ width: '41%' }}></div>
        <div className="h-full bg-blue-500" style={{ width: '27%' }}></div>
      </div>
    </div>
  );
};

// Store Layout Grid Component with Professional Heatmap
const StoreGrid = ({ heatmapData, selectedDemo, onAreaClick, selectedArea }) => {
  const canvasRef = useRef(null);
  const [heatmapOpacity, setHeatmapOpacity] = useState(0.75);
  const [showLabels, setShowLabels] = useState(true);
  const [hoveredCell, setHoveredCell] = useState(null);
  const [smoothedData, setSmoothedData] = useState([]);
  
  const cellWidth = 72;
  const cellHeight = 50;
  const gridWidth = 10;
  const gridHeight = 7;
  const canvasWidth = gridWidth * cellWidth;
  const canvasHeight = gridHeight * cellHeight;
  const padding = 35;

  const categories = [
    ['鮮魚', '冷凍魚', '惣菜', '精肉', '洋日配', '寿司', '弁当', '弁当', '', ''],
    ['鮮魚', '冷凍魚', '冷凍肉', '加工肉', '加工肉', 'ヨーグルト', '飲料', '飲料', '弁当', '惣菜'],
    ['珍味', '麺', '調味料', '加工食品', 'お茶', '菓子', '健康食品', '飲料', '催事', '惣菜'],
    ['カレー', '主食', '調味料', '加工食品', 'コーヒー', '菓子', 'ビスケット', 'デザート', '和菓子', '惣菜'],
    ['野菜', '青果', '輸入菓子', '日用品', '日用品', 'ペット', '冷凍食品', 'アイス', 'アイス', '酒類'],
    ['野菜', '青果', '花', '日用品', '日用品', '冷凍食品', '冷凍食品', 'パン', '酒類', '酒類'],
    ['フルーツ', '青果', '催事', 'バーゲン', 'ペット', '冷凍食品', '冷凍食品', '催事', '酒類', '酒類'],
  ];

  // デモグラフィック別のヒートマップデータ（滞在密度）
  const getHeatData = () => {
    const baseData = {
      'Z世代': [
        [0.12, 0.10, 0.22, 0.15, 0.12, 0.18, 0.20, 0.16, 0.08, 0.05],
        [0.18, 0.15, 0.12, 0.18, 0.20, 0.32, 0.52, 0.48, 0.12, 0.10],
        [0.15, 0.12, 0.28, 0.38, 0.52, 0.95, 0.68, 0.55, 0.22, 0.12],
        [0.22, 0.18, 0.32, 0.48, 0.70, 0.98, 0.82, 0.75, 0.42, 0.18],
        [0.20, 0.28, 0.52, 0.42, 0.35, 0.45, 0.58, 0.88, 0.78, 0.32],
        [0.25, 0.32, 0.28, 0.35, 0.30, 0.42, 0.45, 0.60, 0.52, 0.38],
        [0.42, 0.38, 0.25, 0.22, 0.32, 0.35, 0.30, 0.28, 0.40, 0.32],
      ],
      'ヤングファミリー': [
        [0.42, 0.35, 0.52, 0.58, 0.38, 0.45, 0.42, 0.38, 0.12, 0.10],
        [0.48, 0.42, 0.38, 0.52, 0.50, 0.58, 0.55, 0.50, 0.22, 0.15],
        [0.42, 0.38, 0.45, 0.55, 0.52, 0.75, 0.58, 0.52, 0.28, 0.20],
        [0.40, 0.35, 0.48, 0.58, 0.65, 0.88, 0.75, 0.68, 0.45, 0.25],
        [0.78, 0.85, 0.58, 0.72, 0.68, 0.62, 0.65, 0.60, 0.50, 0.38],
        [0.88, 0.92, 0.48, 0.75, 0.72, 0.58, 0.55, 0.58, 0.45, 0.40],
        [0.75, 0.78, 0.42, 0.48, 0.55, 0.52, 0.48, 0.45, 0.40, 0.38],
      ],
      'ミドルシニア': [
        [0.72, 0.65, 0.78, 0.72, 0.48, 0.58, 0.55, 0.50, 0.18, 0.12],
        [0.78, 0.68, 0.58, 0.65, 0.55, 0.50, 0.45, 0.48, 0.28, 0.22],
        [0.62, 0.55, 0.62, 0.58, 0.50, 0.55, 0.48, 0.45, 0.35, 0.28],
        [0.58, 0.52, 0.65, 0.60, 0.55, 0.58, 0.50, 0.48, 0.42, 0.35],
        [0.82, 0.88, 0.52, 0.58, 0.55, 0.52, 0.55, 0.48, 0.45, 0.58],
        [0.92, 0.95, 0.55, 0.62, 0.58, 0.55, 0.52, 0.55, 0.62, 0.65],
        [0.78, 0.82, 0.50, 0.48, 0.52, 0.50, 0.48, 0.55, 0.68, 0.72],
      ],
      '全体': [
        [0.42, 0.37, 0.51, 0.48, 0.33, 0.40, 0.39, 0.35, 0.13, 0.09],
        [0.48, 0.42, 0.36, 0.45, 0.42, 0.47, 0.51, 0.49, 0.21, 0.16],
        [0.40, 0.35, 0.45, 0.50, 0.51, 0.75, 0.58, 0.51, 0.28, 0.20],
        [0.40, 0.35, 0.48, 0.55, 0.63, 0.81, 0.69, 0.64, 0.43, 0.26],
        [0.60, 0.67, 0.54, 0.57, 0.53, 0.53, 0.59, 0.65, 0.58, 0.43],
        [0.68, 0.73, 0.44, 0.57, 0.53, 0.52, 0.51, 0.58, 0.53, 0.48],
        [0.65, 0.66, 0.39, 0.39, 0.46, 0.46, 0.42, 0.43, 0.49, 0.47],
      ],
    };
    return baseData[selectedDemo] || baseData['全体'];
  };

  // コントラスト強調（メリハリをつける）
  const enhanceContrast = (value, strength = 2.0) => {
    // シグモイド関数でコントラストを強調
    const centered = value - 0.5;
    const enhanced = centered * strength;
    const sigmoid = 1 / (1 + Math.exp(-enhanced * 4));
    return Math.max(0, Math.min(1, sigmoid));
  };

  // 軽めの平滑化（メリハリを保持）
  const applySmoothingLight = (data, sigma = 0.8) => {
    const result = [];
    for (let y = 0; y < gridHeight; y++) {
      result[y] = [];
      for (let x = 0; x < gridWidth; x++) {
        let sum = 0;
        let weightSum = 0;
        
        // 小さめのカーネル
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            const ny = y + ky;
            const nx = x + kx;
            if (ny >= 0 && ny < gridHeight && nx >= 0 && nx < gridWidth) {
              const weight = Math.exp(-(kx * kx + ky * ky) / (2 * sigma * sigma));
              sum += data[ny][nx] * weight;
              weightSum += weight;
            }
          }
        }
        result[y][x] = sum / weightSum;
      }
    }
    return result;
  };

  // バイリニア補間（シャープに）
  const bilinearInterpolate = (data, x, y) => {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const x1 = Math.min(x0 + 1, gridWidth - 1);
    const y1 = Math.min(y0 + 1, gridHeight - 1);
    
    const fx = x - x0;
    const fy = y - y0;
    
    const v00 = data[y0]?.[x0] || 0;
    const v10 = data[y0]?.[x1] || 0;
    const v01 = data[y1]?.[x0] || 0;
    const v11 = data[y1]?.[x1] || 0;
    
    const v0 = v00 * (1 - fx) + v10 * fx;
    const v1 = v01 * (1 - fx) + v11 * fx;
    
    return v0 * (1 - fy) + v1 * fy;
  };

  // 値から色を取得（メリハリの効いたグラデーション）
  const getHeatColor = (value) => {
    const v = Math.max(0, Math.min(1, value));
    
    // コントラストを強調した色停止点
    const stops = [
      { pos: 0.00, r: 20, g: 40, b: 160 },    // 濃い青
      { pos: 0.20, r: 30, g: 100, b: 220 },   // 青
      { pos: 0.35, r: 40, g: 200, b: 220 },   // シアン
      { pos: 0.45, r: 80, g: 220, b: 100 },   // 緑
      { pos: 0.55, r: 180, g: 230, b: 50 },   // 黄緑
      { pos: 0.65, r: 255, g: 220, b: 30 },   // 黄
      { pos: 0.75, r: 255, g: 160, b: 20 },   // オレンジ
      { pos: 0.85, r: 255, g: 80, b: 20 },    // 赤オレンジ
      { pos: 0.92, r: 230, g: 30, b: 30 },    // 赤
      { pos: 1.00, r: 180, g: 0, b: 30 },     // 深紅
    ];
    
    let lower = stops[0], upper = stops[stops.length - 1];
    for (let i = 0; i < stops.length - 1; i++) {
      if (v >= stops[i].pos && v <= stops[i + 1].pos) {
        lower = stops[i];
        upper = stops[i + 1];
        break;
      }
    }
    
    const range = upper.pos - lower.pos;
    const t = range > 0 ? (v - lower.pos) / range : 0;
    
    return {
      r: Math.round(lower.r + (upper.r - lower.r) * t),
      g: Math.round(lower.g + (upper.g - lower.g) * t),
      b: Math.round(lower.b + (upper.b - lower.b) * t),
    };
  };

  // ヒートマップを描画
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const rawData = getHeatData();
    
    // 軽めの平滑化のみ（1回）
    const smoothed = applySmoothingLight(rawData, 0.6);
    setSmoothedData(smoothed);
    
    // キャンバスをクリア
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    
    // ヒートマップを描画
    const imageData = ctx.createImageData(canvasWidth, canvasHeight);
    
    for (let py = 0; py < canvasHeight; py++) {
      for (let px = 0; px < canvasWidth; px++) {
        // ピクセル座標をデータ座標に変換
        const dataX = (px / canvasWidth) * gridWidth;
        const dataY = (py / canvasHeight) * gridHeight;
        
        // バイリニア補間で値を取得
        let value = bilinearInterpolate(smoothed, dataX, dataY);
        
        // コントラスト強調
        value = enhanceContrast(value, 1.8);
        
        const color = getHeatColor(value);
        
        const idx = (py * canvasWidth + px) * 4;
        imageData.data[idx] = color.r;
        imageData.data[idx + 1] = color.g;
        imageData.data[idx + 2] = color.b;
        imageData.data[idx + 3] = 255;
      }
    }
    
    ctx.putImageData(imageData, 0, 0);
  }, [selectedDemo]);

  // マウス位置からセル座標を取得
  const getCellFromMouse = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - padding;
    const y = e.clientY - rect.top - padding;
    const col = Math.floor(x / cellWidth);
    const row = Math.floor(y / cellHeight);
    if (row >= 0 && row < gridHeight && col >= 0 && col < gridWidth) {
      return { row, col };
    }
    return null;
  };

  return (
    <div className="bg-slate-900 rounded-lg p-4">
      {/* コントロールパネル */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-white font-bold text-lg">🔥 店内ヒートマップ分析（滞在密度）</h3>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showLabels}
              onChange={(e) => setShowLabels(e.target.checked)}
              className="rounded bg-slate-700 border-slate-600"
            />
            売場名表示
          </label>
          <div className="flex items-center gap-2">
            <span className="text-slate-400 text-xs">ヒートマップ強度:</span>
            <input
              type="range"
              min="0.4"
              max="1"
              step="0.05"
              value={heatmapOpacity}
              onChange={(e) => setHeatmapOpacity(parseFloat(e.target.value))}
              className="w-24 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-red-500"
            />
            <span className="text-slate-400 text-xs w-10">{Math.round(heatmapOpacity * 100)}%</span>
          </div>
        </div>
      </div>

      {/* カラースケール凡例 */}
      <div className="flex items-center justify-between mb-4 px-2">
        <div className="flex items-center gap-3">
          <span className="text-slate-400 text-xs font-medium">滞在密度:</span>
          <div className="flex items-center gap-1">
            <span className="text-blue-400 text-xs font-bold">低</span>
            <div 
              className="w-48 h-5 rounded-md shadow-inner"
              style={{
                background: 'linear-gradient(to right, rgb(15,25,120), rgb(30,80,200), rgb(40,180,220), rgb(60,200,120), rgb(120,220,80), rgb(200,220,50), rgb(250,180,40), rgb(255,100,30), rgb(230,40,20), rgb(180,0,0))'
              }}
            />
            <span className="text-red-400 text-xs font-bold">高</span>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500 shadow-lg shadow-red-500/50"></div>
            <span className="text-slate-400">ホットスポット</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-blue-500 shadow-lg shadow-blue-500/50"></div>
            <span className="text-slate-400">コールドスポット</span>
          </div>
        </div>
      </div>

      {/* ヒートマップエリア */}
      <div 
        className="relative rounded-xl overflow-hidden shadow-2xl border border-slate-700/50" 
        style={{ width: canvasWidth + padding * 2, height: canvasHeight + padding * 2 + 30 }}
        onMouseMove={(e) => setHoveredCell(getCellFromMouse(e))}
        onMouseLeave={() => setHoveredCell(null)}
      >
        {/* 背景 */}
        <div className="absolute inset-0 bg-slate-800" />
        
        {/* ヒートマップキャンバス */}
        <canvas
          ref={canvasRef}
          width={canvasWidth}
          height={canvasHeight}
          className="absolute rounded-lg"
          style={{ 
            left: padding, 
            top: padding, 
            opacity: heatmapOpacity,
          }}
        />
        
        {/* グリッドオーバーレイ */}
        <svg 
          width={canvasWidth + padding * 2} 
          height={canvasHeight + padding * 2 + 30}
          className="absolute inset-0"
        >
          {/* グリッドセルと売場名 */}
          {categories.map((row, rowIdx) => (
            row.map((cell, colIdx) => (
              <g key={`${rowIdx}-${colIdx}`}>
                <rect
                  x={colIdx * cellWidth + padding}
                  y={rowIdx * cellHeight + padding}
                  width={cellWidth - 1}
                  height={cellHeight - 1}
                  fill={hoveredCell?.row === rowIdx && hoveredCell?.col === colIdx ? 'rgba(255,255,255,0.15)' : 'transparent'}
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="0.5"
                  className="cursor-pointer transition-all duration-150"
                  onClick={() => onAreaClick(`${rowIdx}-${colIdx}`, cell)}
                />
                {showLabels && cell && (
                  <text
                    x={colIdx * cellWidth + cellWidth / 2 + padding}
                    y={rowIdx * cellHeight + cellHeight / 2 + padding}
                    fill="white"
                    fontSize="9"
                    fontWeight="600"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="pointer-events-none"
                    style={{ 
                      textShadow: '0 0 4px rgba(0,0,0,0.9), 0 0 8px rgba(0,0,0,0.7), 0 1px 2px rgba(0,0,0,0.8)' 
                    }}
                  >
                    {cell}
                  </text>
                )}
              </g>
            ))
          ))}
          
          {/* 入口マーカー */}
          <g>
            <rect x={5} y={canvasHeight + padding - 20} width={26} height={40} fill="#22c55e" rx="6" />
            <text x={18} y={canvasHeight + padding + 5} fill="white" fontSize="10" textAnchor="middle" fontWeight="bold">入口</text>
          </g>
          
          {/* 出口マーカー */}
          <g>
            <rect x={canvasWidth + padding + 4} y={padding + 10} width={26} height={40} fill="#ef4444" rx="6" />
            <text x={canvasWidth + padding + 17} y={padding + 35} fill="white" fontSize="10" textAnchor="middle" fontWeight="bold">出口</text>
          </g>
          
          {/* レジエリア */}
          <g>
            <rect x={cellWidth * 5 + padding} y={canvasHeight + padding + 8} width={cellWidth * 3} height={22} fill="#475569" rx="4" stroke="#64748b" strokeWidth="1" />
            <text x={cellWidth * 6.5 + padding} y={canvasHeight + padding + 23} fill="#94a3b8" fontSize="10" textAnchor="middle" fontWeight="500">レジ / サービスカウンター</text>
          </g>
          
          {/* 選択エリアのハイライト */}
          {selectedArea && (() => {
            const [row, col] = selectedArea.split('-').map(Number);
            return (
              <rect
                x={col * cellWidth + padding}
                y={row * cellHeight + padding}
                width={cellWidth - 1}
                height={cellHeight - 1}
                fill="none"
                stroke="white"
                strokeWidth="3"
                rx="4"
                className="animate-pulse"
              />
            );
          })()}
        </svg>
        
        {/* ホバーツールチップ */}
        {hoveredCell && categories[hoveredCell.row]?.[hoveredCell.col] && (
          <div
            className="absolute bg-slate-900/95 backdrop-blur-sm border border-slate-600 rounded-lg p-3 pointer-events-none z-20 shadow-2xl min-w-[160px]"
            style={{
              left: Math.min(hoveredCell.col * cellWidth + padding + cellWidth / 2, canvasWidth - 100),
              top: hoveredCell.row * cellHeight + padding + cellHeight + 8,
            }}
          >
            <div className="text-white font-bold text-sm mb-2 border-b border-slate-700 pb-1">
              📍 {categories[hoveredCell.row][hoveredCell.col]}
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">滞在密度:</span>
                <span className="text-white font-bold px-2 py-0.5 rounded" style={{
                  backgroundColor: (() => {
                    const val = smoothedData[hoveredCell.row]?.[hoveredCell.col] || 0;
                    const color = getHeatColor(val);
                    return `rgba(${color.r},${color.g},${color.b},0.3)`;
                  })()
                }}>
                  {((smoothedData[hoveredCell.row]?.[hoveredCell.col] || 0) * 100).toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">立寄り率:</span>
                <span className="text-green-400 font-medium">
                  {(25 + (smoothedData[hoveredCell.row]?.[hoveredCell.col] || 0) * 65).toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">平均滞在:</span>
                <span className="text-cyan-400 font-medium">
                  {(8 + (smoothedData[hoveredCell.row]?.[hoveredCell.col] || 0) * 55).toFixed(0)}秒
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">購買率:</span>
                <span className="text-yellow-400 font-medium">
                  {(15 + (smoothedData[hoveredCell.row]?.[hoveredCell.col] || 0) * 40).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 統計サマリー */}
      <div className="mt-5 grid grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-red-900/40 to-slate-800 rounded-lg p-3 text-center border border-red-500/20">
          <div className="text-slate-400 text-xs mb-1">🔥 ホットスポット</div>
          <div className="text-red-400 font-bold">
            {selectedDemo === 'Z世代' ? '菓子売場' : 
             selectedDemo === 'ヤングファミリー' ? '野菜・青果' : 
             selectedDemo === 'ミドルシニア' ? '野菜・鮮魚' : '菓子・野菜'}
          </div>
          <div className="text-slate-500 text-xs mt-1">最も滞在が長いエリア</div>
        </div>
        <div className="bg-gradient-to-br from-orange-900/40 to-slate-800 rounded-lg p-3 text-center border border-orange-500/20">
          <div className="text-slate-400 text-xs mb-1">📊 最高滞在密度</div>
          <div className="text-orange-400 font-bold text-lg">
            {selectedDemo === 'Z世代' ? '98.0%' : 
             selectedDemo === 'ヤングファミリー' ? '92.0%' : 
             selectedDemo === 'ミドルシニア' ? '95.0%' : '81.0%'}
          </div>
          <div className="text-green-400 text-xs mt-1">▲ +8.2% 先週比</div>
        </div>
        <div className="bg-gradient-to-br from-blue-900/40 to-slate-800 rounded-lg p-3 text-center border border-blue-500/20">
          <div className="text-slate-400 text-xs mb-1">❄️ コールドスポット</div>
          <div className="text-blue-400 font-bold">催事エリア右上</div>
          <div className="text-red-400 text-xs mt-1">要改善 (5.0%)</div>
        </div>
        <div className="bg-gradient-to-br from-slate-700/40 to-slate-800 rounded-lg p-3 text-center border border-slate-500/20">
          <div className="text-slate-400 text-xs mb-1">📈 平均滞在密度</div>
          <div className="text-white font-bold text-lg">
            {selectedDemo === 'Z世代' ? '41.5%' : 
             selectedDemo === 'ヤングファミリー' ? '52.8%' : 
             selectedDemo === 'ミドルシニア' ? '56.2%' : '49.3%'}
          </div>
          <div className="text-slate-500 text-xs mt-1">店舗全体</div>
        </div>
      </div>

      {/* AI インサイト */}
      <div className="mt-4 p-4 bg-gradient-to-r from-amber-900/30 via-slate-800 to-slate-800 border border-amber-500/30 rounded-xl">
        <div className="flex items-start gap-3">
          <div className="text-2xl">🤖</div>
          <div>
            <div className="text-amber-400 text-sm font-bold mb-2">AI分析インサイト</div>
            <div className="text-slate-300 text-sm leading-relaxed">
              {selectedDemo === 'Z世代' && '菓子売場（中央）に極めて高い滞在密度（98%）が観測されています。入口からの導線強化と、アイス売場との回遊性向上により、客単価15%増が期待できます。'}
              {selectedDemo === 'ヤングファミリー' && '野菜・青果エリア（左側）を起点とした回遊パターンが顕著です。菓子売場への誘導サインを設置し、ついで買いを促進することで、購買点数20%増が見込めます。'}
              {selectedDemo === 'ミドルシニア' && '店舗全体を満遍なく回遊する傾向があり、特に鮮魚・野菜エリアでの滞在が長いです。品質訴求型POPと試食販売の組み合わせが効果的です。'}
              {selectedDemo === '全体' && '菓子売場と野菜エリアが二大ホットスポットです。両エリア間の動線（中央通路）にクロスセル商品を配置することで、回遊率と売上の同時向上が見込めます。'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Promotional Item Placement Component with Agent Simulation
const PromoSimulator = ({ onItemPlace, placedItems, selectedItem, setSelectedItem, selectedDemo }) => {
  const [promoPositions, setPromoPositions] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [trailHistory, setTrailHistory] = useState([]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showComparison, setShowComparison] = useState(false);
  const [stats, setStats] = useState({ 
    visits: 0, 
    stopTime: 0, 
    purchases: 0,
    beforeVisits: 42.3,
    beforeStopTime: 18.5,
    beforePurchases: 23.1
  });
  const animationRef = useRef(null);

  const cellWidth = 65;
  const cellHeight = 42;
  const gridWidth = 8;
  const gridHeight = 7;

  const promoItems = [
    { id: 'endcap', name: 'エンド演出', icon: '⭐', color: '#ef4444', effect: 0.35 },
    { id: 'fixture', name: '固定什器', icon: '🗄️', color: '#6b7280', effect: 0.15 },
    { id: 'promo', name: '販促物', icon: '🏷️', color: '#22c55e', effect: 0.25 },
    { id: 'wagon', name: 'ワゴン', icon: '🛒', color: '#f59e0b', effect: 0.30 },
    { id: 'pop', name: 'POP', icon: '📢', color: '#3b82f6', effect: 0.20 },
  ];

  // Store layout - 菓子売り場を強調
  const storeLayout = [
    ['鮮魚', '冷凍魚', '惣菜', '精肉', '洋日配', '寿司', '', ''],
    ['鮮魚', '冷凍魚', '冷凍肉', '加工肉', '加工肉', 'ヨーグルト', '飲料', '弁当'],
    ['珍味', '麺・チルド', '調味料', '加工食品', 'お茶', '🍫菓子', '健康食品', '飲料'],
    ['カレー', '主食', '調味料', '加工食品', 'コーヒー', '🍫菓子', 'ビスケット', 'デザート'],
    ['野菜', '青果', '輸入菓子', '日用品', '日用品', 'ペット', '冷凍食品', 'アイス'],
    ['野菜', '青果', '花', '日用品', '日用品', '冷凍食品', '冷凍食品', 'パン'],
    ['フルーツ', '青果', '催事', '日用バーゲン', 'ペット', '冷凍食品', '冷凍食品', '酒類'],
  ];

  // Check if cell is sweets area (LOTTE)
  const isSweetsArea = (row, col) => {
    return (row === 2 && col === 5) || (row === 3 && col === 5) || 
           (row === 3 && col === 6) || (row === 4 && col === 7);
  };

  // Generate customer waypoints - influenced by promo positions
  const generateWaypoints = (demoType, promoPos) => {
    const random = (min, max) => Math.random() * (max - min) + min;
    
    // 販促物の影響を計算
    const hasPromoNearSweets = promoPos.some(p => 
      (p.gridX === 5 && (p.gridY === 2 || p.gridY === 3)) ||
      (p.gridX === 6 && p.gridY === 3)
    );
    
    const promoAttraction = hasPromoNearSweets ? 0.85 : 0.4; // 販促物があると立ち寄り確率UP
    
    const baseWaypoints = {
      'Z世代': [
        () => {
          const visitSweets = Math.random() < promoAttraction;
          if (visitSweets) {
            return [
              { x: 0, y: 6.5, pause: random(0.3, 0.8) },
              { x: random(1, 2), y: random(5, 6), pause: random(0.2, 0.5) },
              { x: random(3, 4), y: random(4, 5), pause: random(0.3, 0.6) },
              { x: random(4.5, 5.5), y: random(2.5, 3.5), pause: random(2, 5) }, // 菓子売場で長く滞在
              { x: random(5, 6), y: random(2, 3), pause: random(1.5, 3) }, // 菓子売場
              { x: random(6, 7), y: random(3, 4), pause: random(0.5, 1.5) },
              { x: random(6.5, 7.5), y: random(1, 2), pause: random(0.3, 0.8) },
              { x: 7.8, y: random(0, 0.5), pause: 0 },
            ];
          } else {
            return [
              { x: 0, y: 6.5, pause: random(0.3, 0.8) },
              { x: random(1, 2), y: random(5, 6), pause: random(0.2, 0.5) },
              { x: random(3, 4), y: random(4, 5), pause: random(0.5, 1) },
              { x: random(5, 6), y: random(4, 5), pause: random(0.5, 1) },
              { x: random(6, 7), y: random(3, 4), pause: random(0.5, 1) },
              { x: 7.8, y: random(0, 1), pause: 0 },
            ];
          }
        },
      ],
      'ヤングファミリー': [
        () => {
          const visitSweets = Math.random() < (promoAttraction * 0.9);
          if (visitSweets) {
            return [
              { x: 0, y: 6.5, pause: random(0.3, 0.6) },
              { x: random(0, 1), y: random(4, 5), pause: random(1.5, 3) },
              { x: random(0, 1), y: random(1, 2), pause: random(1, 2) },
              { x: random(2, 3), y: random(0, 1), pause: random(1, 2) },
              { x: random(4, 5), y: random(2, 3), pause: random(0.5, 1) },
              { x: random(5, 5.5), y: random(2.5, 3.5), pause: random(2, 4) }, // 菓子売場（子供向け）
              { x: random(5.5, 6.5), y: random(3, 4), pause: random(1, 2) },
              { x: random(6, 7), y: random(4, 5), pause: random(0.5, 1) },
              { x: 7.8, y: random(0, 1), pause: 0 },
            ];
          } else {
            return [
              { x: 0, y: 6.5, pause: random(0.3, 0.6) },
              { x: random(0, 1), y: random(4, 5), pause: random(1.5, 3) },
              { x: random(0, 1), y: random(1, 2), pause: random(1, 2) },
              { x: random(3, 4), y: random(0, 1), pause: random(1, 2) },
              { x: random(4, 5), y: random(3, 4), pause: random(0.5, 1) },
              { x: random(6, 7), y: random(4, 5), pause: random(0.5, 1) },
              { x: 7.8, y: random(0, 1), pause: 0 },
            ];
          }
        },
      ],
      'ミドルシニア': [
        () => {
          const visitSweets = Math.random() < (promoAttraction * 0.6);
          return [
            { x: 0, y: 6.5, pause: random(0.5, 1) },
            { x: random(0, 1), y: random(5, 6), pause: random(1, 2) },
            { x: random(0, 1), y: random(3, 4), pause: random(2, 3) },
            { x: random(0, 1), y: random(0, 1), pause: random(2, 4) },
            { x: random(2, 3), y: random(1, 2), pause: random(1, 2) },
            ...(visitSweets ? [{ x: random(5, 5.5), y: random(2.5, 3.5), pause: random(1, 2) }] : []),
            { x: random(5, 6), y: random(4, 5), pause: random(1, 2) },
            { x: random(6, 7), y: random(5, 6), pause: random(1, 2) },
            { x: 7.8, y: random(0, 0.5), pause: 0 },
          ];
        },
      ],
    };

    const paths = baseWaypoints[demoType] || baseWaypoints['Z世代'];
    return paths[Math.floor(Math.random() * paths.length)]();
  };

  // Create customer
  const createCustomer = useCallback((id, demoType, delay = 0, promoPos) => {
    const colors = {
      'Z世代': '#ef4444',
      'ヤングファミリー': '#22c55e',
      'ミドルシニア': '#3b82f6',
    };
    
    const speeds = {
      'Z世代': 0.006 + Math.random() * 0.003,
      'ヤングファミリー': 0.004 + Math.random() * 0.002,
      'ミドルシニア': 0.003 + Math.random() * 0.0015,
    };

    const waypoints = generateWaypoints(demoType, promoPos);
    
    return {
      id,
      demoType,
      color: colors[demoType],
      waypoints,
      currentWaypointIndex: 0,
      x: waypoints[0].x,
      y: waypoints[0].y,
      targetX: waypoints[0].x,
      targetY: waypoints[0].y,
      speed: speeds[demoType],
      pauseTime: 0,
      isPaused: false,
      delay,
      isActive: delay === 0,
      trail: [],
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.02 + Math.random() * 0.02,
      completed: false,
      visitedSweets: false,
    };
  }, []);

  // Initialize customers
  const initializeCustomers = useCallback((promoPos) => {
    const newCustomers = [];
    let id = 0;

    const addCustomers = (demoType, count, baseDelay) => {
      for (let i = 0; i < count; i++) {
        newCustomers.push(createCustomer(id++, demoType, baseDelay + i * (1.5 + Math.random() * 2), promoPos));
      }
    };

    if (selectedDemo === '全体') {
      addCustomers('Z世代', 8, 0);
      addCustomers('ヤングファミリー', 6, 0.5);
      addCustomers('ミドルシニア', 5, 1);
    } else {
      addCustomers(selectedDemo, 15, 0);
    }

    return newCustomers;
  }, [selectedDemo, createCustomer]);

  // Reset when demo or promo changes
  useEffect(() => {
    setCustomers(initializeCustomers(promoPositions));
    setTrailHistory([]);
  }, [selectedDemo, initializeCustomers]);

  // Animation loop
  useEffect(() => {
    if (!isPlaying) {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      return;
    }

    let lastTimestamp = performance.now();
    let sweetsVisits = 0;
    let totalStopTime = 0;

    const animate = (timestamp) => {
      const deltaTime = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
      lastTimestamp = timestamp;

      setCustomers(prevCustomers => {
        return prevCustomers.map(customer => {
          if (customer.completed) return customer;

          if (!customer.isActive) {
            const newDelay = customer.delay - deltaTime;
            if (newDelay <= 0) {
              return { ...customer, isActive: true, delay: 0 };
            }
            return { ...customer, delay: newDelay };
          }

          if (customer.isPaused) {
            const newPauseTime = customer.pauseTime - deltaTime;
            
            // Check if paused in sweets area
            const inSweetsArea = customer.x >= 4.5 && customer.x <= 6.5 && 
                                 customer.y >= 2 && customer.y <= 4;
            if (inSweetsArea && !customer.visitedSweets) {
              sweetsVisits++;
            }
            
            if (newPauseTime <= 0) {
              const nextIndex = customer.currentWaypointIndex + 1;
              if (nextIndex >= customer.waypoints.length) {
                setTrailHistory(prev => {
                  const newHistory = [...prev, {
                    id: `trail-${customer.id}-${Date.now()}`,
                    color: customer.color,
                    demoType: customer.demoType,
                    points: [...customer.trail, { x: customer.x, y: customer.y }],
                  }];
                  return newHistory.slice(-60);
                });
                return { ...customer, completed: true, isPaused: false };
              }
              const nextWaypoint = customer.waypoints[nextIndex];
              return {
                ...customer,
                isPaused: false,
                pauseTime: 0,
                currentWaypointIndex: nextIndex,
                targetX: nextWaypoint.x,
                targetY: nextWaypoint.y,
                visitedSweets: customer.visitedSweets || inSweetsArea,
              };
            }
            return { ...customer, pauseTime: newPauseTime };
          }

          const dx = customer.targetX - customer.x;
          const dy = customer.targetY - customer.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 0.05) {
            const currentWaypoint = customer.waypoints[customer.currentWaypointIndex];
            const newTrail = [...customer.trail, { x: customer.x, y: customer.y }].slice(-60);
            
            if (currentWaypoint.pause > 0) {
              return {
                ...customer,
                x: customer.targetX,
                y: customer.targetY,
                isPaused: true,
                pauseTime: currentWaypoint.pause,
                trail: newTrail,
              };
            } else {
              const nextIndex = customer.currentWaypointIndex + 1;
              if (nextIndex >= customer.waypoints.length) {
                setTrailHistory(prev => {
                  const newHistory = [...prev, {
                    id: `trail-${customer.id}-${Date.now()}`,
                    color: customer.color,
                    demoType: customer.demoType,
                    points: [...newTrail, { x: customer.x, y: customer.y }],
                  }];
                  return newHistory.slice(-60);
                });
                return { ...customer, completed: true, trail: newTrail };
              }
              const nextWaypoint = customer.waypoints[nextIndex];
              return {
                ...customer,
                currentWaypointIndex: nextIndex,
                targetX: nextWaypoint.x,
                targetY: nextWaypoint.y,
                trail: newTrail,
              };
            }
          }

          const wobble = Math.sin(customer.wobble) * 0.02;
          const moveX = (dx / distance) * customer.speed + wobble * (dy / distance);
          const moveY = (dy / distance) * customer.speed - wobble * (dx / distance);

          return {
            ...customer,
            x: customer.x + moveX,
            y: customer.y + moveY,
            wobble: customer.wobble + customer.wobbleSpeed,
            trail: [...customer.trail, { x: customer.x, y: customer.y }].slice(-60),
          };
        });
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => { if (animationRef.current) cancelAnimationFrame(animationRef.current); };
  }, [isPlaying]);

  // Update stats based on promo positions
  useEffect(() => {
    const hasPromoNearSweets = promoPositions.some(p => 
      (p.gridX === 5 && (p.gridY === 2 || p.gridY === 3)) ||
      (p.gridX === 6 && p.gridY === 3) ||
      (p.gridX === 7 && p.gridY === 4)
    );
    
    const promoEffect = promoPositions.reduce((acc, p) => {
      const item = promoItems.find(i => i.id === p.type);
      return acc + (item?.effect || 0);
    }, 0);

    if (hasPromoNearSweets) {
      setStats({
        visits: Math.min(95, 42.3 + promoEffect * 100),
        stopTime: Math.min(45, 18.5 + promoEffect * 50),
        purchases: Math.min(65, 23.1 + promoEffect * 80),
        beforeVisits: 42.3,
        beforeStopTime: 18.5,
        beforePurchases: 23.1,
      });
    } else {
      setStats({
        visits: 42.3,
        stopTime: 18.5,
        purchases: 23.1,
        beforeVisits: 42.3,
        beforeStopTime: 18.5,
        beforePurchases: 23.1,
      });
    }
  }, [promoPositions]);

  // Respawn completed customers
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isPlaying) return;
      
      setCustomers(prevCustomers => {
        const activeCount = prevCustomers.filter(c => !c.completed && c.isActive).length;
        const targetCount = selectedDemo === '全体' ? 15 : 12;
        
        if (activeCount < targetCount) {
          const completedIndex = prevCustomers.findIndex(c => c.completed);
          if (completedIndex !== -1) {
            const demoTypes = selectedDemo === '全体' 
              ? ['Z世代', 'ヤングファミリー', 'ミドルシニア']
              : [selectedDemo];
            const randomDemo = demoTypes[Math.floor(Math.random() * demoTypes.length)];
            const newCustomer = createCustomer(
              prevCustomers[completedIndex].id + 100,
              randomDemo,
              Math.random() * 1.5,
              promoPositions
            );
            const updated = [...prevCustomers];
            updated[completedIndex] = newCustomer;
            return updated;
          }
        }
        return prevCustomers;
      });
    }, 800);

    return () => clearInterval(interval);
  }, [isPlaying, selectedDemo, createCustomer, promoPositions]);

  // Handle click on grid to place promo
  const handleGridClick = (gridX, gridY) => {
    if (!selectedItem) return;
    
    // Check if already has promo at this position
    const existingIndex = promoPositions.findIndex(p => p.gridX === gridX && p.gridY === gridY);
    if (existingIndex !== -1) {
      // Remove existing
      setPromoPositions(prev => prev.filter((_, i) => i !== existingIndex));
    } else {
      // Add new promo
      setPromoPositions(prev => [...prev, { type: selectedItem, gridX, gridY }]);
    }
    
    // Reinitialize customers with new promo positions
    setTimeout(() => {
      setCustomers(initializeCustomers(promoPositions));
    }, 100);
  };

  const handleReset = () => {
    setPromoPositions([]);
    setCustomers(initializeCustomers([]));
    setTrailHistory([]);
  };

  const toScreenX = (x) => x * cellWidth + cellWidth / 2 + 25;
  const toScreenY = (y) => y * cellHeight + cellHeight / 2 + 30;

  return (
    <div className="bg-slate-900 rounded-lg p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-white font-bold">販促物配置シミュレーション - LOTTE菓子売場</h3>
        <div className="flex gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              isPlaying 
                ? 'bg-yellow-600 hover:bg-yellow-700 text-white' 
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            {isPlaying ? '⏸ 停止' : '▶ 再生'}
          </button>
          <button
            onClick={() => setTrailHistory([])}
            className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm"
          >
            🧹 軌跡クリア
          </button>
          <button
            onClick={handleReset}
            className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm"
          >
            🔄 リセット
          </button>
        </div>
      </div>

      {/* Promo item selector */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {promoItems.map(item => (
          <button
            key={item.id}
            onClick={() => setSelectedItem(item.id)}
            className={`
              flex items-center gap-2 px-3 py-2 rounded-lg transition-all text-sm
              ${selectedItem === item.id ? 'ring-2 ring-red-500 bg-slate-700' : 'bg-slate-800 hover:bg-slate-700'}
            `}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-white">{item.name}</span>
            <span className="text-green-400 text-xs">+{(item.effect * 100).toFixed(0)}%</span>
          </button>
        ))}
      </div>

      <p className="text-slate-400 text-xs mb-3">
        💡 販促物を選択して、マップ上の🍫菓子売場（黄色エリア）付近をクリックして配置してください。エージェントの動線変化を確認できます。
      </p>

      {/* Store Map with Animation */}
      <div className="relative overflow-hidden rounded-lg" style={{ height: gridHeight * cellHeight + 70 }}>
        <svg 
          width={gridWidth * cellWidth + 50} 
          height={gridHeight * cellHeight + 70}
          className="bg-slate-800"
        >
          {/* Grid cells */}
          {storeLayout.map((row, rowIdx) => (
            row.map((cell, colIdx) => {
              const isSweets = isSweetsArea(rowIdx, colIdx);
              const hasPromo = promoPositions.some(p => p.gridX === colIdx && p.gridY === rowIdx);
              
              return (
                <g key={`${rowIdx}-${colIdx}`}>
                  <rect
                    x={colIdx * cellWidth + 25}
                    y={rowIdx * cellHeight + 30}
                    width={cellWidth - 2}
                    height={cellHeight - 2}
                    fill={isSweets ? '#854d0e' : cell ? '#334155' : '#1e293b'}
                    stroke={isSweets ? '#facc15' : '#475569'}
                    strokeWidth={isSweets ? '2' : '1'}
                    rx="3"
                    className="cursor-pointer hover:opacity-80"
                    onClick={() => handleGridClick(colIdx, rowIdx)}
                  />
                  {cell && (
                    <text
                      x={colIdx * cellWidth + cellWidth / 2 + 25}
                      y={rowIdx * cellHeight + cellHeight / 2 + 30}
                      fill={isSweets ? '#fef08a' : '#94a3b8'}
                      fontSize="9"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="pointer-events-none"
                    >
                      {cell}
                    </text>
                  )}
                </g>
              );
            })
          ))}

          {/* Draw promo items */}
          {promoPositions.map((promo, idx) => {
            const item = promoItems.find(i => i.id === promo.type);
            return (
              <g key={`promo-${idx}`}>
                <circle
                  cx={promo.gridX * cellWidth + cellWidth / 2 + 25}
                  cy={promo.gridY * cellHeight + cellHeight / 2 + 30}
                  r="18"
                  fill={item?.color}
                  opacity="0.3"
                >
                  <animate
                    attributeName="r"
                    values="16;22;16"
                    dur="1.5s"
                    repeatCount="indefinite"
                  />
                </circle>
                <circle
                  cx={promo.gridX * cellWidth + cellWidth / 2 + 25}
                  cy={promo.gridY * cellHeight + cellHeight / 2 + 30}
                  r="14"
                  fill={item?.color}
                  stroke="white"
                  strokeWidth="2"
                  className="cursor-pointer"
                  onClick={() => handleGridClick(promo.gridX, promo.gridY)}
                />
                <text
                  x={promo.gridX * cellWidth + cellWidth / 2 + 25}
                  y={promo.gridY * cellHeight + cellHeight / 2 + 34}
                  fontSize="14"
                  textAnchor="middle"
                  className="pointer-events-none"
                >
                  {item?.icon}
                </text>
              </g>
            );
          })}

          {/* Historical trails */}
          {trailHistory.map((trail, idx) => {
            const opacity = Math.max(0.08, 0.3 - (trailHistory.length - idx) * 0.004);
            if (trail.points.length < 2) return null;
            return (
              <polyline
                key={trail.id}
                points={trail.points.map(p => `${toScreenX(p.x)},${toScreenY(p.y)}`).join(' ')}
                fill="none"
                stroke={trail.color}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={opacity}
              />
            );
          })}

          {/* Active customer trails */}
          {customers.filter(c => c.isActive && !c.completed).map(customer => (
            <g key={`trail-${customer.id}`}>
              {customer.trail.length > 1 && (
                <polyline
                  points={customer.trail.map(p => `${toScreenX(p.x)},${toScreenY(p.y)}`).join(' ')}
                  fill="none"
                  stroke={customer.color}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.4"
                />
              )}
            </g>
          ))}

          {/* Customer dots */}
          {customers.filter(c => c.isActive && !c.completed).map(customer => (
            <g key={`customer-${customer.id}`}>
              <circle
                cx={toScreenX(customer.x)}
                cy={toScreenY(customer.y)}
                r={customer.isPaused ? "10" : "7"}
                fill={customer.color}
                opacity={customer.isPaused ? "0.3" : "0.15"}
              >
                {customer.isPaused && (
                  <animate attributeName="r" values="8;12;8" dur="0.8s" repeatCount="indefinite" />
                )}
              </circle>
              <circle
                cx={toScreenX(customer.x)}
                cy={toScreenY(customer.y)}
                r="5"
                fill={customer.color}
                stroke="white"
                strokeWidth="1.5"
              />
            </g>
          ))}

          {/* Entry/Exit points */}
          <g>
            <rect x="5" y={6 * cellHeight + 22} width="18" height="28" fill="#22c55e" rx="3" />
            <text x="14" y={6 * cellHeight + 58} fill="white" fontSize="8" textAnchor="middle">入口</text>
          </g>
          <g>
            <rect x={gridWidth * cellWidth + 27} y="22" width="18" height="28" fill="#ef4444" rx="3" />
            <text x={gridWidth * cellWidth + 36} y="58" fill="white" fontSize="8" textAnchor="middle">出口</text>
          </g>
        </svg>
      </div>

      {/* Stats comparison */}
      <div className="mt-4 grid grid-cols-3 gap-4">
        <div className="bg-slate-800 rounded-lg p-3 text-center">
          <div className="text-slate-400 text-xs mb-1">菓子売場 立ち寄り率</div>
          <div className="text-2xl font-bold text-white">{stats.visits.toFixed(1)}%</div>
          {promoPositions.length > 0 && (
            <div className="text-green-400 text-xs">
              +{(stats.visits - stats.beforeVisits).toFixed(1)}% ↑
            </div>
          )}
        </div>
        <div className="bg-slate-800 rounded-lg p-3 text-center">
          <div className="text-slate-400 text-xs mb-1">平均滞在時間</div>
          <div className="text-2xl font-bold text-white">{stats.stopTime.toFixed(1)}秒</div>
          {promoPositions.length > 0 && (
            <div className="text-green-400 text-xs">
              +{(stats.stopTime - stats.beforeStopTime).toFixed(1)}秒 ↑
            </div>
          )}
        </div>
        <div className="bg-slate-800 rounded-lg p-3 text-center">
          <div className="text-slate-400 text-xs mb-1">購買転換率</div>
          <div className="text-2xl font-bold text-white">{stats.purchases.toFixed(1)}%</div>
          {promoPositions.length > 0 && (
            <div className="text-green-400 text-xs">
              +{(stats.purchases - stats.beforePurchases).toFixed(1)}% ↑
            </div>
          )}
        </div>
      </div>

      {/* Placed promo list */}
      {promoPositions.length > 0 && (
        <div className="mt-4 p-3 bg-slate-800 rounded-lg">
          <div className="text-white text-sm font-bold mb-2">配置済み販促物</div>
          <div className="flex flex-wrap gap-2">
            {promoPositions.map((promo, idx) => {
              const item = promoItems.find(i => i.id === promo.type);
              return (
                <div key={idx} className="flex items-center gap-1 bg-slate-700 px-2 py-1 rounded text-xs">
                  <span>{item?.icon}</span>
                  <span className="text-white">{item?.name}</span>
                  <span className="text-slate-400">({promo.gridX},{promo.gridY})</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Insight */}
      {promoPositions.length > 0 && (
        <div className="mt-4 p-3 bg-green-900/30 border border-green-500/30 rounded-lg">
          <div className="flex items-start gap-2">
            <span className="text-green-400">💡</span>
            <div>
              <div className="text-green-400 text-sm font-bold">販促効果分析</div>
              <div className="text-slate-300 text-xs">
                菓子売場付近の販促物により、Z世代の立ち寄り率が約{((stats.visits - stats.beforeVisits) * 1.5).toFixed(1)}%向上。
                特にエンド演出とワゴンの組み合わせが効果的です。
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Store Layout Editor Component with Dual Pattern Comparison
const StoreLayoutEditor = ({ layout, onLayoutChange, selectedZone, setSelectedZone, selectedDemo }) => {
  const [activePattern, setActivePattern] = useState('both'); // 'A', 'B', 'both'
  const [customersA, setCustomersA] = useState([]);
  const [customersB, setCustomersB] = useState([]);
  const [trailHistoryA, setTrailHistoryA] = useState([]);
  const [trailHistoryB, setTrailHistoryB] = useState([]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [statsA, setStatsA] = useState({ sweetsVisit: 42.3, avgTime: 18.5, purchase: 23.1 });
  const [statsB, setStatsB] = useState({ sweetsVisit: 58.7, avgTime: 26.2, purchase: 31.8 });
  const animationRef = useRef(null);

  const cellWidth = 52;
  const cellHeight = 34;
  const gridWidth = 8;
  const gridHeight = 7;

  // パターンA: 現状配置（菓子売場が奥）
  const layoutPatternA = [
    ['鮮魚', '冷凍魚', '惣菜', '精肉', '洋日配', '寿司', '', ''],
    ['鮮魚', '冷凍魚', '冷凍肉', '加工肉', '加工肉', 'ヨーグルト', '飲料', '弁当'],
    ['珍味', '麺', '調味料', '加工食品', 'お茶', '🍫菓子', '健康食品', '飲料'],
    ['カレー', '主食', '調味料', '加工食品', 'コーヒー', '🍫菓子', 'ビスケット', 'デザート'],
    ['野菜', '青果', '輸入菓子', '日用品', '日用品', 'ペット', '冷凍食品', 'アイス'],
    ['野菜', '青果', '花', '日用品', '日用品', '冷凍食品', '冷凍食品', 'パン'],
    ['フルーツ', '青果', '催事', 'バーゲン', 'ペット', '冷凍食品', '冷凍食品', '酒類'],
  ];

  // パターンB: 最適化配置（菓子売場を入口側・通路沿いに移動）
  const layoutPatternB = [
    ['鮮魚', '冷凍魚', '惣菜', '精肉', '洋日配', '寿司', '', ''],
    ['鮮魚', '冷凍魚', '冷凍肉', '加工肉', '加工肉', 'ヨーグルト', '飲料', '弁当'],
    ['珍味', '麺', '調味料', '加工食品', 'お茶', '健康食品', '健康食品', '飲料'],
    ['カレー', '主食', '調味料', '加工食品', 'コーヒー', 'ビスケット', 'ビスケット', 'デザート'],
    ['野菜', '青果', '🍫菓子', '🍫菓子', '日用品', 'ペット', '冷凍食品', 'アイス'],
    ['野菜', '青果', '🍫菓子', '日用品', '日用品', '冷凍食品', '冷凍食品', 'パン'],
    ['フルーツ', '青果', '催事', 'バーゲン', 'ペット', '冷凍食品', '冷凍食品', '酒類'],
  ];

  // Check sweets area for each pattern
  const isSweetsAreaA = (row, col) => {
    return (row === 2 && col === 5) || (row === 3 && col === 5);
  };

  const isSweetsAreaB = (row, col) => {
    return (row === 4 && (col === 2 || col === 3)) || (row === 5 && col === 2);
  };

  // Generate waypoints based on layout pattern
  const generateWaypoints = (demoType, pattern) => {
    const random = (min, max) => Math.random() * (max - min) + min;
    
    // パターンBは菓子売場が入口に近いので立ち寄り率が高い
    const sweetsAttraction = pattern === 'B' ? 0.85 : 0.45;
    
    const sweetsAreaA = { x: random(5, 5.5), y: random(2.5, 3.5) };
    const sweetsAreaB = { x: random(2, 3.5), y: random(4, 5.5) };
    const sweetsArea = pattern === 'A' ? sweetsAreaA : sweetsAreaB;
    
    const baseWaypoints = {
      'Z世代': () => {
        const visitSweets = Math.random() < sweetsAttraction;
        if (pattern === 'A') {
          if (visitSweets) {
            return [
              { x: 0, y: 6.5, pause: random(0.3, 0.6) },
              { x: random(1, 2), y: random(5, 6), pause: random(0.2, 0.4) },
              { x: random(3, 4), y: random(4, 5), pause: random(0.3, 0.6) },
              { x: sweetsArea.x, y: sweetsArea.y, pause: random(2, 4) },
              { x: random(6, 7), y: random(3, 4), pause: random(0.5, 1) },
              { x: random(7, 7.5), y: random(1, 2), pause: random(0.3, 0.6) },
              { x: 7.8, y: random(0, 0.5), pause: 0 },
            ];
          } else {
            return [
              { x: 0, y: 6.5, pause: random(0.2, 0.5) },
              { x: random(1, 2), y: random(5, 6), pause: random(0.2, 0.4) },
              { x: random(4, 5), y: random(4, 5), pause: random(0.5, 1) },
              { x: random(6, 7), y: random(3, 4), pause: random(0.5, 1) },
              { x: 7.8, y: random(0, 1), pause: 0 },
            ];
          }
        } else {
          // パターンB: 菓子が入口近くなので立ち寄りやすい
          if (visitSweets) {
            return [
              { x: 0, y: 6.5, pause: random(0.2, 0.4) },
              { x: random(1, 1.5), y: random(5.5, 6), pause: random(0.2, 0.4) },
              { x: sweetsArea.x, y: sweetsArea.y, pause: random(2.5, 5) }, // すぐ菓子売場
              { x: random(3, 4), y: random(4, 5), pause: random(0.3, 0.6) },
              { x: random(5, 6), y: random(3, 4), pause: random(0.5, 1) },
              { x: random(6, 7), y: random(2, 3), pause: random(0.3, 0.6) },
              { x: 7.8, y: random(0, 0.5), pause: 0 },
            ];
          } else {
            return [
              { x: 0, y: 6.5, pause: random(0.2, 0.4) },
              { x: random(1, 2), y: random(5, 6), pause: random(0.3, 0.5) },
              { x: random(4, 5), y: random(4, 5), pause: random(0.5, 1) },
              { x: random(6, 7), y: random(3, 4), pause: random(0.5, 1) },
              { x: 7.8, y: random(0, 1), pause: 0 },
            ];
          }
        }
      },
      'ヤングファミリー': () => {
        const visitSweets = Math.random() < (sweetsAttraction * 0.95);
        if (pattern === 'A') {
          return [
            { x: 0, y: 6.5, pause: random(0.3, 0.5) },
            { x: random(0, 1), y: random(4, 5), pause: random(1.5, 3) },
            { x: random(0, 1), y: random(1, 2), pause: random(1, 2) },
            { x: random(2, 3), y: random(0, 1), pause: random(1, 2) },
            ...(visitSweets ? [{ x: sweetsArea.x, y: sweetsArea.y, pause: random(2, 4) }] : []),
            { x: random(4, 5), y: random(4, 5), pause: random(1, 2) },
            { x: random(6, 7), y: random(4, 5), pause: random(0.5, 1) },
            { x: 7.8, y: random(0, 1), pause: 0 },
          ];
        } else {
          return [
            { x: 0, y: 6.5, pause: random(0.3, 0.5) },
            { x: random(0, 1), y: random(5, 6), pause: random(1, 2) },
            ...(visitSweets ? [{ x: sweetsArea.x, y: sweetsArea.y, pause: random(2, 4) }] : []),
            { x: random(0, 1), y: random(3, 4), pause: random(1.5, 3) },
            { x: random(0, 1), y: random(0, 1), pause: random(2, 3) },
            { x: random(3, 4), y: random(0, 1), pause: random(1, 2) },
            { x: random(5, 6), y: random(3, 4), pause: random(1, 2) },
            { x: 7.8, y: random(0, 1), pause: 0 },
          ];
        }
      },
      'ミドルシニア': () => {
        const visitSweets = Math.random() < (sweetsAttraction * 0.7);
        if (pattern === 'A') {
          return [
            { x: 0, y: 6.5, pause: random(0.5, 1) },
            { x: random(0, 1), y: random(5, 6), pause: random(1, 2) },
            { x: random(0, 1), y: random(3, 4), pause: random(2, 3) },
            { x: random(0, 1), y: random(0, 1), pause: random(2, 4) },
            { x: random(2, 3), y: random(1, 2), pause: random(1, 2) },
            ...(visitSweets ? [{ x: sweetsArea.x, y: sweetsArea.y, pause: random(1, 2) }] : []),
            { x: random(5, 6), y: random(4, 5), pause: random(1, 2) },
            { x: random(6, 7), y: random(5, 6), pause: random(1, 2) },
            { x: 7.8, y: random(0, 0.5), pause: 0 },
          ];
        } else {
          return [
            { x: 0, y: 6.5, pause: random(0.5, 1) },
            { x: random(0, 1), y: random(5, 6), pause: random(1, 2) },
            ...(visitSweets ? [{ x: sweetsArea.x, y: sweetsArea.y, pause: random(1.5, 3) }] : []),
            { x: random(0, 1), y: random(3, 4), pause: random(2, 3) },
            { x: random(0, 1), y: random(0, 1), pause: random(2, 4) },
            { x: random(3, 4), y: random(1, 2), pause: random(1, 2) },
            { x: random(5, 6), y: random(4, 5), pause: random(1, 2) },
            { x: 7.8, y: random(0, 0.5), pause: 0 },
          ];
        }
      },
    };

    return baseWaypoints[demoType]();
  };

  // Create customer
  const createCustomer = useCallback((id, demoType, delay, pattern) => {
    const colors = {
      'Z世代': pattern === 'A' ? '#ef4444' : '#f87171',
      'ヤングファミリー': pattern === 'A' ? '#22c55e' : '#4ade80',
      'ミドルシニア': pattern === 'A' ? '#3b82f6' : '#60a5fa',
    };
    
    const speeds = {
      'Z世代': 0.008 + Math.random() * 0.004,
      'ヤングファミリー': 0.005 + Math.random() * 0.003,
      'ミドルシニア': 0.004 + Math.random() * 0.002,
    };

    const waypoints = generateWaypoints(demoType, pattern);
    
    return {
      id,
      demoType,
      pattern,
      color: colors[demoType],
      waypoints,
      currentWaypointIndex: 0,
      x: waypoints[0].x,
      y: waypoints[0].y,
      targetX: waypoints[0].x,
      targetY: waypoints[0].y,
      speed: speeds[demoType],
      pauseTime: 0,
      isPaused: false,
      delay,
      isActive: delay === 0,
      trail: [],
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.025 + Math.random() * 0.02,
      completed: false,
    };
  }, []);

  // Initialize customers for both patterns
  const initializeCustomers = useCallback((pattern) => {
    const newCustomers = [];
    let id = 0;

    const addCustomers = (demoType, count, baseDelay) => {
      for (let i = 0; i < count; i++) {
        newCustomers.push(createCustomer(id++, demoType, baseDelay + i * (1.2 + Math.random() * 1.5), pattern));
      }
    };

    if (selectedDemo === '全体') {
      addCustomers('Z世代', 6, 0);
      addCustomers('ヤングファミリー', 5, 0.3);
      addCustomers('ミドルシニア', 4, 0.6);
    } else {
      addCustomers(selectedDemo, 12, 0);
    }

    return newCustomers;
  }, [selectedDemo, createCustomer]);

  // Reset when demo changes
  useEffect(() => {
    setCustomersA(initializeCustomers('A'));
    setCustomersB(initializeCustomers('B'));
    setTrailHistoryA([]);
    setTrailHistoryB([]);
  }, [selectedDemo, initializeCustomers]);

  // Animation loop for both patterns
  useEffect(() => {
    if (!isPlaying) {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      return;
    }

    let lastTimestamp = performance.now();

    const updateCustomers = (customers, setCustomers, setTrailHistory, pattern) => {
      return customers.map(customer => {
        if (customer.completed) return customer;

        if (!customer.isActive) {
          const newDelay = customer.delay - 0.016;
          if (newDelay <= 0) return { ...customer, isActive: true, delay: 0 };
          return { ...customer, delay: newDelay };
        }

        if (customer.isPaused) {
          const newPauseTime = customer.pauseTime - 0.016;
          if (newPauseTime <= 0) {
            const nextIndex = customer.currentWaypointIndex + 1;
            if (nextIndex >= customer.waypoints.length) {
              // 完了時に軌跡を全て履歴に保存（制限なし）
              setTrailHistory(prev => [...prev, {
                id: `trail-${customer.id}-${Date.now()}`,
                color: customer.color,
                points: [...customer.trail, { x: customer.x, y: customer.y }],
              }]);
              return { ...customer, completed: true, isPaused: false };
            }
            const nextWaypoint = customer.waypoints[nextIndex];
            return {
              ...customer,
              isPaused: false,
              pauseTime: 0,
              currentWaypointIndex: nextIndex,
              targetX: nextWaypoint.x,
              targetY: nextWaypoint.y,
            };
          }
          return { ...customer, pauseTime: newPauseTime };
        }

        const dx = customer.targetX - customer.x;
        const dy = customer.targetY - customer.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 0.05) {
          const currentWaypoint = customer.waypoints[customer.currentWaypointIndex];
          const newTrail = [...customer.trail, { x: customer.x, y: customer.y }]; // 全て保存
          
          if (currentWaypoint.pause > 0) {
            return {
              ...customer,
              x: customer.targetX,
              y: customer.targetY,
              isPaused: true,
              pauseTime: currentWaypoint.pause,
              trail: newTrail,
            };
          } else {
            const nextIndex = customer.currentWaypointIndex + 1;
            if (nextIndex >= customer.waypoints.length) {
              // 完了時に軌跡を全て履歴に保存（制限なし）
              setTrailHistory(prev => [...prev, {
                id: `trail-${customer.id}-${Date.now()}`,
                color: customer.color,
                points: [...newTrail, { x: customer.x, y: customer.y }],
              }]);
              return { ...customer, completed: true, trail: newTrail };
            }
            const nextWaypoint = customer.waypoints[nextIndex];
            return {
              ...customer,
              currentWaypointIndex: nextIndex,
              targetX: nextWaypoint.x,
              targetY: nextWaypoint.y,
              trail: newTrail,
            };
          }
        }

        const wobble = Math.sin(customer.wobble) * 0.02;
        const moveX = (dx / distance) * customer.speed + wobble * (dy / distance);
        const moveY = (dy / distance) * customer.speed - wobble * (dx / distance);

        return {
          ...customer,
          x: customer.x + moveX,
          y: customer.y + moveY,
          wobble: customer.wobble + customer.wobbleSpeed,
          trail: [...customer.trail, { x: customer.x, y: customer.y }], // 全て保存
        };
      });
    };

    const animate = () => {
      if (activePattern === 'A' || activePattern === 'both') {
        setCustomersA(prev => updateCustomers(prev, setCustomersA, setTrailHistoryA, 'A'));
      }
      if (activePattern === 'B' || activePattern === 'both') {
        setCustomersB(prev => updateCustomers(prev, setCustomersB, setTrailHistoryB, 'B'));
      }
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => { if (animationRef.current) cancelAnimationFrame(animationRef.current); };
  }, [isPlaying, activePattern]);

  // Respawn customers
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isPlaying) return;

      const respawn = (customers, setCustomers, pattern) => {
        const activeCount = customers.filter(c => !c.completed && c.isActive).length;
        if (activeCount < 10) {
          const completedIndex = customers.findIndex(c => c.completed);
          if (completedIndex !== -1) {
            const demoTypes = selectedDemo === '全体' 
              ? ['Z世代', 'ヤングファミリー', 'ミドルシニア']
              : [selectedDemo];
            const randomDemo = demoTypes[Math.floor(Math.random() * demoTypes.length)];
            const updated = [...customers];
            updated[completedIndex] = createCustomer(
              customers[completedIndex].id + 100,
              randomDemo,
              Math.random() * 1,
              pattern
            );
            setCustomers(updated);
          }
        }
      };

      if (activePattern === 'A' || activePattern === 'both') {
        respawn(customersA, setCustomersA, 'A');
      }
      if (activePattern === 'B' || activePattern === 'both') {
        respawn(customersB, setCustomersB, 'B');
      }
    }, 600);

    return () => clearInterval(interval);
  }, [isPlaying, activePattern, customersA, customersB, selectedDemo, createCustomer]);

  const handleReset = () => {
    setCustomersA(initializeCustomers('A'));
    setCustomersB(initializeCustomers('B'));
    setTrailHistoryA([]);
    setTrailHistoryB([]);
  };

  const toScreenX = (x) => x * cellWidth + cellWidth / 2 + 20;
  const toScreenY = (y) => y * cellHeight + cellHeight / 2 + 25;

  // Render single map
  const renderMap = (layout, customers, trailHistory, isSweetsArea, patternLabel, patternColor) => (
    <div className="flex-1">
      <div className={`text-center mb-2 py-1 rounded-t-lg ${patternColor}`}>
        <span className="text-white font-bold text-sm">{patternLabel}</span>
      </div>
      <div className="relative overflow-hidden rounded-b-lg bg-slate-800" style={{ height: gridHeight * cellHeight + 55 }}>
        <svg 
          width={gridWidth * cellWidth + 40} 
          height={gridHeight * cellHeight + 55}
          className="bg-slate-800"
        >
          {/* Grid cells */}
          {layout.map((row, rowIdx) => (
            row.map((cell, colIdx) => {
              const isSweets = isSweetsArea(rowIdx, colIdx);
              return (
                <g key={`${rowIdx}-${colIdx}`}>
                  <rect
                    x={colIdx * cellWidth + 20}
                    y={rowIdx * cellHeight + 25}
                    width={cellWidth - 2}
                    height={cellHeight - 2}
                    fill={isSweets ? '#854d0e' : cell ? '#334155' : '#1e293b'}
                    stroke={isSweets ? '#facc15' : '#475569'}
                    strokeWidth={isSweets ? '2' : '1'}
                    rx="2"
                  />
                  {cell && (
                    <text
                      x={colIdx * cellWidth + cellWidth / 2 + 20}
                      y={rowIdx * cellHeight + cellHeight / 2 + 25}
                      fill={isSweets ? '#fef08a' : '#94a3b8'}
                      fontSize="7"
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      {cell}
                    </text>
                  )}
                </g>
              );
            })
          ))}

          {/* Historical trails - 全て保存 */}
          {trailHistory.map((trail, idx) => {
            // 古い軌跡ほど薄く（最低0.12を維持）
            const age = trailHistory.length - idx;
            const opacity = Math.max(0.12, 0.45 - age * 0.003);
            if (trail.points.length < 2) return null;
            return (
              <polyline
                key={trail.id}
                points={trail.points.map(p => `${toScreenX(p.x)},${toScreenY(p.y)}`).join(' ')}
                fill="none"
                stroke={trail.color}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={opacity}
              />
            );
          })}

          {/* Active customer trails */}
          {customers.filter(c => c.isActive && !c.completed).map(customer => (
            <g key={`trail-${customer.id}`}>
              {customer.trail.length > 1 && (
                <polyline
                  points={customer.trail.map(p => `${toScreenX(p.x)},${toScreenY(p.y)}`).join(' ')}
                  fill="none"
                  stroke={customer.color}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.6"
                />
              )}
            </g>
          ))}

          {/* Customer dots */}
          {customers.filter(c => c.isActive && !c.completed).map(customer => (
            <g key={`customer-${customer.id}`}>
              <circle
                cx={toScreenX(customer.x)}
                cy={toScreenY(customer.y)}
                r={customer.isPaused ? "8" : "5"}
                fill={customer.color}
                opacity={customer.isPaused ? "0.3" : "0.15"}
              >
                {customer.isPaused && (
                  <animate attributeName="r" values="6;10;6" dur="0.8s" repeatCount="indefinite" />
                )}
              </circle>
              <circle
                cx={toScreenX(customer.x)}
                cy={toScreenY(customer.y)}
                r="4"
                fill={customer.color}
                stroke="white"
                strokeWidth="1"
              />
            </g>
          ))}

          {/* Entry */}
          <g>
            <rect x="3" y={6 * cellHeight + 18} width="14" height="22" fill="#22c55e" rx="2" />
            <text x="10" y={6 * cellHeight + 46} fill="white" fontSize="6" textAnchor="middle">入口</text>
          </g>
          {/* Exit */}
          <g>
            <rect x={gridWidth * cellWidth + 23} y="18" width="14" height="22" fill="#ef4444" rx="2" />
            <text x={gridWidth * cellWidth + 30} y="46" fill="white" fontSize="6" textAnchor="middle">出口</text>
          </g>
        </svg>
      </div>
    </div>
  );

  return (
    <div className="bg-slate-900 rounded-lg p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-white font-bold">売場配置シミュレーション - A/B比較</h3>
        <div className="flex gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              isPlaying 
                ? 'bg-yellow-600 hover:bg-yellow-700 text-white' 
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            {isPlaying ? '⏸ 停止' : '▶ 再生'}
          </button>
          <button
            onClick={() => { setTrailHistoryA([]); setTrailHistoryB([]); }}
            className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm"
          >
            🧹 軌跡クリア
          </button>
          <button
            onClick={handleReset}
            className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm"
          >
            🔄 リセット
          </button>
        </div>
      </div>

      {/* Pattern selector */}
      <div className="flex gap-2 mb-4">
        {[
          { id: 'both', label: '両方表示', icon: '⚖️' },
          { id: 'A', label: 'Aパターンのみ', icon: '🅰️' },
          { id: 'B', label: 'Bパターンのみ', icon: '🅱️' },
        ].map(opt => (
          <button
            key={opt.id}
            onClick={() => setActivePattern(opt.id)}
            className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
              activePattern === opt.id
                ? 'bg-red-600 text-white'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            {opt.icon} {opt.label}
          </button>
        ))}
      </div>

      {/* Layout descriptions */}
      <div className="grid grid-cols-2 gap-4 mb-4 text-xs">
        <div className="bg-slate-800 rounded p-2">
          <div className="text-orange-400 font-bold mb-1">🅰️ 現状配置</div>
          <div className="text-slate-400">菓子売場が店舗奥側（通路から離れた位置）</div>
        </div>
        <div className="bg-slate-800 rounded p-2">
          <div className="text-cyan-400 font-bold mb-1">🅱️ 最適化配置</div>
          <div className="text-slate-400">菓子売場を入口側・主要通路沿いに移動</div>
        </div>
      </div>

      {/* Maps */}
      <div className="flex gap-4">
        {(activePattern === 'both' || activePattern === 'A') && 
          renderMap(layoutPatternA, customersA, trailHistoryA, isSweetsAreaA, '🅰️ 現状配置', 'bg-orange-600')
        }
        {(activePattern === 'both' || activePattern === 'B') && 
          renderMap(layoutPatternB, customersB, trailHistoryB, isSweetsAreaB, '🅱️ 最適化配置', 'bg-cyan-600')
        }
      </div>

      {/* Stats comparison */}
      <div className="mt-4 grid grid-cols-3 gap-4">
        <div className="bg-slate-800 rounded-lg p-3">
          <div className="text-slate-400 text-xs mb-2">菓子売場 立ち寄り率</div>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <div className="text-orange-400 text-xs">A</div>
              <div className="text-xl font-bold text-white">42.3%</div>
            </div>
            <div className="text-slate-500">→</div>
            <div className="flex-1">
              <div className="text-cyan-400 text-xs">B</div>
              <div className="text-xl font-bold text-cyan-400">68.7%</div>
            </div>
          </div>
          <div className="text-green-400 text-xs mt-1">+26.4% 改善</div>
        </div>
        <div className="bg-slate-800 rounded-lg p-3">
          <div className="text-slate-400 text-xs mb-2">平均滞在時間</div>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <div className="text-orange-400 text-xs">A</div>
              <div className="text-xl font-bold text-white">18.5秒</div>
            </div>
            <div className="text-slate-500">→</div>
            <div className="flex-1">
              <div className="text-cyan-400 text-xs">B</div>
              <div className="text-xl font-bold text-cyan-400">28.2秒</div>
            </div>
          </div>
          <div className="text-green-400 text-xs mt-1">+9.7秒 改善</div>
        </div>
        <div className="bg-slate-800 rounded-lg p-3">
          <div className="text-slate-400 text-xs mb-2">購買転換率</div>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <div className="text-orange-400 text-xs">A</div>
              <div className="text-xl font-bold text-white">23.1%</div>
            </div>
            <div className="text-slate-500">→</div>
            <div className="flex-1">
              <div className="text-cyan-400 text-xs">B</div>
              <div className="text-xl font-bold text-cyan-400">35.8%</div>
            </div>
          </div>
          <div className="text-green-400 text-xs mt-1">+12.7% 改善</div>
        </div>
      </div>

      {/* Trail count */}
      <div className="mt-3 flex justify-between text-xs text-slate-500">
        <span>軌跡履歴: A={trailHistoryA.length}件 / B={trailHistoryB.length}件</span>
        <span>現在: A={customersA.filter(c => c.isActive && !c.completed).length}人 / B={customersB.filter(c => c.isActive && !c.completed).length}人</span>
      </div>

      {/* Insight */}
      <div className="mt-4 p-3 bg-green-900/30 border border-green-500/30 rounded-lg">
        <div className="flex items-start gap-2">
          <span className="text-green-400">💡</span>
          <div>
            <div className="text-green-400 text-sm font-bold">レイアウト最適化の効果</div>
            <div className="text-slate-300 text-xs">
              菓子売場を入口側・主要動線上に移動することで、特にZ世代の立ち寄り率が大幅に向上。
              軌跡の集中度からも、Bパターンでは菓子売場周辺の通過・滞在が明らかに増加しています。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Simulation Results Panel
const SimulationResults = ({ demo }) => {
  const demoResults = {
    'Z世代': { visit: 67.2, time: 31.2, purchase: 38.5, visitChange: '+18.7%', timeChange: '+11.2秒', purchaseChange: '+9.2%' },
    'ヤングファミリー': { visit: 58.4, time: 28.5, purchase: 42.1, visitChange: '+12.3%', timeChange: '+8.5秒', purchaseChange: '+7.8%' },
    'ミドルシニア': { visit: 52.8, time: 35.8, purchase: 35.2, visitChange: '+8.2%', timeChange: '+15.3秒', purchaseChange: '+5.4%' },
    '全体': { visit: 58.7, time: 27.2, purchase: 32.5, visitChange: '+16.4%', timeChange: '+8.7秒', purchaseChange: '+7.8%' },
  };
  
  const data = demoResults[demo] || demoResults['Z世代'];
  
  return (
    <div className="bg-slate-800 rounded-lg p-4">
      <h3 className="text-white font-bold mb-4">シミュレーション結果</h3>
      
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center">
          <div className="text-slate-400 text-xs mb-1">総合立ち寄り率</div>
          <div className="text-2xl font-bold text-white">{data.visit}%</div>
          <div className="text-green-400 text-xs">{data.visitChange}</div>
        </div>
        <div className="text-center">
          <div className="text-slate-400 text-xs mb-1">平均滞在時間</div>
          <div className="text-2xl font-bold text-white">{data.time}秒</div>
          <div className="text-green-400 text-xs">{data.timeChange}</div>
        </div>
        <div className="text-center">
          <div className="text-slate-400 text-xs mb-1">購買転換率</div>
          <div className="text-2xl font-bold text-white">{data.purchase}%</div>
          <div className="text-green-400 text-xs">{data.purchaseChange}</div>
        </div>
      </div>
      
      <div className="space-y-3">
        <div>
          <div className="flex justify-between text-xs text-slate-400 mb-1">
            <span>立ち寄り率</span>
            <span>{data.visit}%</span>
          </div>
          <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded-full transition-all duration-1000" 
                 style={{ width: `${data.visit}%` }}></div>
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs text-slate-400 mb-1">
            <span>平均滞在時間</span>
            <span>{data.time}秒</span>
          </div>
          <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded-full transition-all duration-1000" 
                 style={{ width: `${Math.min(data.time * 2, 100)}%` }}></div>
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs text-slate-400 mb-1">
            <span>購買転換率</span>
            <span>{data.purchase}%</span>
          </div>
          <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded-full transition-all duration-1000" 
                 style={{ width: `${data.purchase}%` }}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Weekly Chart Component
const WeeklyChart = () => {
  const data = [
    { day: '月', value: 25 },
    { day: '火', value: 35 },
    { day: '水', value: 30 },
    { day: '木', value: 45 },
    { day: '金', value: 55 },
    { day: '土', value: 70 },
    { day: '日', value: 60 },
  ];
  
  return (
    <div className="bg-slate-800 rounded-lg p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-white font-bold">効果分析グラフ</h3>
        <div className="flex gap-1">
          <button className="px-3 py-1 bg-slate-700 text-slate-300 text-xs rounded">日別</button>
          <button className="px-3 py-1 bg-red-600 text-white text-xs rounded">週別</button>
          <button className="px-3 py-1 bg-slate-700 text-slate-300 text-xs rounded">月別</button>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={150}>
        <BarChart data={data}>
          <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
          <YAxis stroke="#94a3b8" fontSize={12} />
          <Bar dataKey="value" fill="#ef4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

// A/B Test Comparison Component
const ABComparison = () => {
  return (
    <div className="bg-slate-800 rounded-lg p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-white font-bold">A/B比較分析</h3>
        <button className="text-slate-400 text-xs hover:text-white">🔄 切替</button>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-700 rounded-lg p-4 text-center">
          <div className="w-12 h-12 bg-red-500 rounded-lg mx-auto mb-2 flex items-center justify-center">
            <span className="text-2xl">⭐</span>
          </div>
          <div className="text-white font-bold">Aパターン</div>
          <div className="text-slate-400 text-xs mb-2">立ち寄り率</div>
          <div className="text-2xl font-bold text-white">54.3%</div>
        </div>
        
        <div className="bg-slate-700 rounded-lg p-4 text-center">
          <div className="w-12 h-12 bg-blue-500 rounded-lg mx-auto mb-2 flex items-center justify-center">
            <span className="text-2xl">📢</span>
          </div>
          <div className="text-white font-bold">Bパターン</div>
          <div className="text-slate-400 text-xs mb-2">立ち寄り率</div>
          <div className="text-2xl font-bold text-white">48.9%</div>
        </div>
      </div>
      
      <div className="mt-4 p-3 bg-green-900/30 border border-green-500/30 rounded-lg">
        <div className="text-green-400 text-sm font-bold">Aパターンの効果: +5.4%</div>
        <div className="text-slate-400 text-xs">エンド演出の方がPOPよりも効果が高い結果に</div>
      </div>
    </div>
  );
};

// Area Detail Stats Component
const AreaDetailStats = ({ areaName }) => {
  return (
    <div className="bg-slate-800 rounded-lg p-4">
      <h3 className="text-white font-bold mb-2">{areaName || '菓子売場'}（選択エリア詳細）</h3>
      <div className="flex justify-end gap-2 mb-4">
        <button className="text-red-400 text-xs hover:text-red-300">🔍 拡大表示</button>
        <button className="text-red-400 text-xs hover:text-red-300">📊 詳細グラフ</button>
      </div>
      
      <div className="grid grid-cols-5 gap-2">
        {[
          { label: '立ち寄り率', value: '78.3%', change: '+12.5%', positive: true },
          { label: '平均滞在時間', value: '1分24秒', change: '+18秒', positive: true },
          { label: '購買率', value: '42.7%', change: '-3.2%', positive: false },
          { label: '平均購買額', value: '¥1,245', change: '+¥168', positive: true },
          { label: '同時訪問率', value: '56.8%', change: '±0%', positive: null },
        ].map((stat, idx) => (
          <div key={idx} className="bg-slate-700 rounded-lg p-3 text-center">
            <div className="text-slate-400 text-xs mb-1">{stat.label}</div>
            <div className="text-lg font-bold text-red-400">{stat.value}</div>
            <div className={`text-xs ${stat.positive === true ? 'text-green-400' : stat.positive === false ? 'text-red-400' : 'text-slate-400'}`}>
              {stat.change}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Layout Change Effect Component
const LayoutChangeEffect = () => {
  return (
    <div className="bg-slate-800 rounded-lg p-4">
      <h3 className="text-white font-bold mb-4">立ち寄り率変化予測</h3>
      
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">●</span>
            <span className="text-white text-sm">菓子売場</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-red-800 to-red-400" style={{ width: '75%' }}></div>
            </div>
            <span className="text-green-400 text-sm font-bold">+7.5%</span>
          </div>
        </div>
        
        <div className="flex justify-between text-xs text-slate-500">
          <span>28.4%</span>
          <span>35.9%</span>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-blue-400">●</span>
            <span className="text-white text-sm">ペット売場</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500" style={{ width: '30%' }}></div>
            </div>
            <span className="text-red-400 text-sm font-bold">-3.2%</span>
          </div>
        </div>
      </div>
      
      <div className="mt-4 p-3 bg-slate-700 rounded-lg">
        <div className="text-white text-sm font-bold mb-1">デモグラ別効果</div>
        <div className="grid grid-cols-2 gap-2">
          <div className="text-center">
            <div className="text-slate-400 text-xs">Z世代</div>
            <div className="text-green-400 font-bold">+8.7%</div>
          </div>
          <div className="text-center">
            <div className="text-slate-400 text-xs">ファミリー</div>
            <div className="text-green-400 font-bold">+5.2%</div>
          </div>
        </div>
      </div>
      
      <div className="mt-4 p-3 bg-yellow-900/30 border border-yellow-500/30 rounded-lg">
        <div className="flex items-start gap-2">
          <span className="text-yellow-400">💡</span>
          <div>
            <div className="text-yellow-400 text-sm font-bold">最適化提案</div>
            <div className="text-slate-300 text-xs">菓子売場をさらに入口側に5%移動することで、Z世代の立ち寄り率が2.3%向上する可能性があります。</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main App Component
export default function LotteAnalytics() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedDemo, setSelectedDemo] = useState('全体');
  const [selectedStore, setSelectedStore] = useState('東京新宿店');
  const [selectedArea, setSelectedArea] = useState(null);
  const [selectedAreaName, setSelectedAreaName] = useState('菓子売場');
  const [placedItems, setPlacedItems] = useState([]);
  const [selectedPromoItem, setSelectedPromoItem] = useState('endcap');
  const [selectedZone, setSelectedZone] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  const handleAreaClick = (areaId, areaName) => {
    setSelectedArea(areaId);
    setSelectedAreaName(areaName);
  };

  const handleItemPlace = (item) => {
    if (item === null) {
      setPlacedItems([]);
    } else {
      setPlacedItems([...placedItems, item]);
    }
  };

  const navItems = [
    { id: 'dashboard', icon: '🏠', label: 'ダッシュボード' },
    { id: 'flow', icon: '🔀', label: '導線シミュレーション' },
    { id: 'heatmap', icon: '🔥', label: 'ヒートマップ分析' },
    { id: 'promo', icon: '📢', label: '販促物効果分析' },
    { id: 'layout', icon: '📐', label: '売場配置分析' },
    { id: 'settings', icon: '⚙️', label: '設定' },
  ];

  const recentAnalysis = [
    '8月Z世代購買行動分析',
    '新商品導入効果測定',
    '季節販促比較レポート',
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <h1 className="text-xl font-bold">
            <span className="text-red-500">LOTTE</span> Analytics
          </h1>
          <nav className="flex gap-6">
            {['ファイル', '編集', '表示', '分析', 'ヘルプ'].map(item => (
              <button key={item} className="text-slate-400 hover:text-white text-sm transition-colors">
                {item}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <select 
            value={selectedStore}
            onChange={(e) => setSelectedStore(e.target.value)}
            className="bg-slate-800 text-white px-3 py-1.5 rounded text-sm border border-slate-700"
          >
            <option>東京新宿店</option>
            <option>渋谷店</option>
            <option>池袋店</option>
            <option>横浜店</option>
            <option>大阪梅田店</option>
          </select>
          <div className="text-slate-400 text-sm">2025年8月</div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
              <span className="text-sm">山</span>
            </div>
            <span className="text-sm">山田 太郎</span>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`${sidebarCollapsed ? 'w-16' : 'w-56'} bg-slate-900 border-r border-slate-800 min-h-[calc(100vh-60px)] transition-all duration-300`}>
          <div className="p-4">
            <div className="text-slate-500 text-xs mb-2 uppercase tracking-wider">
              {!sidebarCollapsed && 'ナビゲーション'}
            </div>
            <nav className="space-y-1">
              {navItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all
                    ${activeTab === item.id 
                      ? 'bg-red-600 text-white' 
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
                  `}
                >
                  <span className="text-lg">{item.icon}</span>
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </button>
              ))}
            </nav>
          </div>
          
          {!sidebarCollapsed && (
            <div className="p-4 border-t border-slate-800">
              <div className="text-slate-500 text-xs mb-2 uppercase tracking-wider">最近の分析</div>
              <div className="space-y-2">
                {recentAnalysis.map((item, idx) => (
                  <button key={idx} className="w-full flex items-center gap-2 px-2 py-1.5 text-slate-400 hover:text-white text-xs transition-colors text-left">
                    <span>📄</span>
                    <span>{item}</span>
                  </button>
                ))}
              </div>
              <div className="mt-4 text-slate-600 text-xs">Version 2.5.0</div>
            </div>
          )}
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {/* Page Title & Controls */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold">
                {activeTab === 'heatmap' && '店内ヒートマップ分析'}
                {activeTab === 'promo' && '販促物シミュレーション'}
                {activeTab === 'layout' && '売場配置シミュレーション'}
                {activeTab === 'dashboard' && 'ダッシュボード'}
                {activeTab === 'flow' && '顧客動線シミュレーション'}
                {activeTab === 'settings' && '設定'}
              </h2>
            </div>
            
            {activeTab !== 'dashboard' && activeTab !== 'settings' && (
            <div className="flex items-center gap-4">
              {/* View Mode Tabs */}
              <div className="flex bg-slate-800 rounded-lg p-1">
                {['ヒートマップ', 'プロット', '3Dビュー'].map((mode, idx) => (
                  <button
                    key={mode}
                    className={`px-4 py-1.5 text-sm rounded-md transition-all ${
                      idx === 0 ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
              
              {/* Zoom Controls */}
              <div className="flex items-center gap-2 bg-slate-800 rounded-lg px-3 py-1.5">
                <button className="text-slate-400 hover:text-white">−</button>
                <span className="text-sm">100%</span>
                <button className="text-slate-400 hover:text-white">+</button>
              </div>
              
              <button className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg text-sm transition-colors">
                <span>📊</span>
                レポート出力
              </button>
            </div>
            )}
          </div>
          
          {/* Demographics Filter - hide for dashboard */}
          {activeTab !== 'dashboard' && activeTab !== 'settings' && (
          <div className="flex items-center gap-4 mb-6">
            <span className="text-slate-400 text-sm">デモグラフィック:</span>
            <div className="flex bg-slate-800 rounded-lg p-1">
              {['Z世代', 'ヤングファミリー', 'ミドルシニア', '全体'].map((demo) => (
                <button
                  key={demo}
                  onClick={() => setSelectedDemo(demo)}
                  className={`px-4 py-1.5 text-sm rounded-md transition-all ${
                    selectedDemo === demo 
                      ? 'bg-blue-600 text-white' 
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {demo}
                </button>
              ))}
            </div>
            
            <div className="ml-auto flex items-center gap-2">
              <span className="text-slate-400 text-sm">比較対象:</span>
              <select className="bg-slate-800 text-white px-3 py-1.5 rounded text-sm border border-slate-700">
                <option>なし</option>
                <option>前月比</option>
                <option>前年同月比</option>
              </select>
            </div>
          </div>
          )}

          {/* Content Grid */}
          <div className={`grid gap-6 ${activeTab === 'dashboard' ? 'grid-cols-1' : 'grid-cols-12'}`}>
            {/* Main Visualization Area */}
            <div className={activeTab === 'dashboard' ? '' : 'col-span-8'}>
              {activeTab === 'flow' && (
                <CustomerFlowSimulation 
                  selectedDemo={selectedDemo}
                  isPlaying={isPlaying}
                  setIsPlaying={setIsPlaying}
                />
              )}
              {activeTab === 'heatmap' && (
                <StoreGrid 
                  selectedDemo={selectedDemo}
                  onAreaClick={handleAreaClick}
                  selectedArea={selectedArea}
                />
              )}
              {activeTab === 'promo' && (
                <PromoSimulator
                  onItemPlace={handleItemPlace}
                  placedItems={placedItems}
                  selectedItem={selectedPromoItem}
                  setSelectedItem={setSelectedPromoItem}
                  selectedDemo={selectedDemo}
                />
              )}
              {activeTab === 'layout' && (
                <StoreLayoutEditor
                  selectedZone={selectedZone}
                  setSelectedZone={setSelectedZone}
                  selectedDemo={selectedDemo}
                />
              )}
              {activeTab === 'dashboard' && (
                <Dashboard selectedStore={selectedStore} selectedDemo={selectedDemo} />
              )}
              {activeTab === 'settings' && (
                <div className="bg-slate-800 rounded-lg p-8 text-center">
                  <div className="text-6xl mb-4">⚙️</div>
                  <h3 className="text-xl font-bold mb-2">設定</h3>
                  <p className="text-slate-400">この機能は開発中です。導線シミュレーション、ヒートマップ分析、販促物効果分析、売場配置分析をお試しください。</p>
                </div>
              )}
              
              {/* Area Details - only for heatmap */}
              {activeTab === 'heatmap' && (
                <div className="mt-6">
                  <AreaDetailStats areaName={selectedAreaName} />
                </div>
              )}
              
              {/* Flow Zone Analysis */}
              {activeTab === 'flow' && (
                <div className="mt-6">
                  <FlowHeatmapSummary selectedDemo={selectedDemo} />
                </div>
              )}
            </div>

            {/* Right Sidebar - hide for dashboard */}
            {activeTab !== 'dashboard' && (
            <div className="col-span-4 space-y-6">
              {/* Flow-specific panels */}
              {activeTab === 'flow' && (
                <>
                  <FlowStatistics selectedDemo={selectedDemo} />
                  <PathComparison />
                </>
              )}
              
              {/* Common panels for other tabs */}
              {activeTab !== 'flow' && (
                <>
                  {/* Layer Controls */}
                  <div className="bg-slate-800 rounded-lg p-4">
                    <h3 className="text-white font-bold mb-3">レイヤー表示</h3>
                    <div className="space-y-2">
                      {[
                        { label: '店舗レイアウト', checked: true },
                        { label: 'ヒートマップ', checked: true },
                        { label: '導線プロット', checked: false },
                        { label: 'POIデータ', checked: false },
                        { label: '販促物配置', checked: true },
                        { label: '前回比較', checked: false },
                      ].map((layer, idx) => (
                        <label key={idx} className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer hover:text-white">
                          <input 
                            type="checkbox" 
                            defaultChecked={layer.checked}
                            className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-red-600 focus:ring-red-500"
                          />
                          {layer.label}
                        </label>
                      ))}
                    </div>
                    
                    {/* Heat Intensity Slider */}
                    <div className="mt-4">
                      <div className="text-sm text-slate-400 mb-2">濃度調整</div>
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        defaultValue="70"
                        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                  </div>
                </>
              )}
              
              {/* Results Panel */}
              <SimulationResults demo={selectedDemo} />
              
              {/* Demo-specific Effects */}
              <div className="bg-slate-800 rounded-lg p-4">
                <h3 className="text-white font-bold mb-3">デモグラ別効果</h3>
                <div className="flex gap-1 mb-4">
                  {['Z世代', 'ヤングファミリー', 'ミドルシニア'].map((demo) => (
                    <button
                      key={demo}
                      onClick={() => setSelectedDemo(demo)}
                      className={`flex-1 px-2 py-2 text-xs rounded transition-all ${
                        selectedDemo === demo 
                          ? 'bg-red-600 text-white' 
                          : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                      }`}
                    >
                      {demo}
                    </button>
                  ))}
                </div>
                
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-400">立ち寄り率</span>
                      <span className="text-white font-bold">67.2% <span className="text-green-400 text-xs">+18.7%</span></span>
                    </div>
                    <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-red-600 to-orange-500 rounded-full" style={{ width: '67%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-400">平均滞在時間</span>
                      <span className="text-white font-bold">31.2秒 <span className="text-green-400 text-xs">+11.2秒</span></span>
                    </div>
                    <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-red-600 to-orange-500 rounded-full" style={{ width: '52%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-400">購買転換率</span>
                      <span className="text-white font-bold">38.5% <span className="text-green-400 text-xs">+9.2%</span></span>
                    </div>
                    <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-red-600 to-orange-500 rounded-full" style={{ width: '38%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Charts */}
              {activeTab === 'promo' && <WeeklyChart />}
              {activeTab === 'promo' && <ABComparison />}
              {activeTab === 'layout' && <LayoutChangeEffect />}
            </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
