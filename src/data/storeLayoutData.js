// 実際のスーパーマーケットフロアマップから抽出したレイアウトデータ
// 画像: /public/assets/supermarket-floor-original.jpg

export const STORE_SECTIONS = {
  // 上部エリア
  FREEZER_STORAGE: { id: 'freezer-storage', name: '冷凍庫', category: 'storage', walkable: false },
  REFRIGERATOR: { id: 'refrigerator', name: '冷蔵庫', category: 'storage', walkable: false },
  SOFT_CREAMER: { id: 'soft-creamer', name: 'ソフトクリーマー', category: 'service', walkable: true },
  BAKERY_PREP: { id: 'bakery-prep', name: 'ベーカリー作業室', category: 'work', walkable: false },
  BAKERY: { id: 'bakery', name: 'ベーカリー', category: 'sales', walkable: true, color: '#FFE4B5' },
  
  // 左側エリア
  PROCESSED_MEAT: { id: 'processed-meat', name: '加工肉', category: 'sales', walkable: true, color: '#FFB6C1' },
  FRESH_MEAT: { id: 'fresh-meat', name: '精肉', category: 'sales', walkable: true, color: '#FFB6C1' },
  FRESH_FISH: { id: 'fresh-fish', name: '鮮魚', category: 'sales', walkable: true, color: '#87CEEB' },
  SUSHI: { id: 'sushi', name: '寿司', category: 'sales', walkable: true, color: '#87CEEB' },
  FISH_PREP: { id: 'fish-prep', name: '鮮魚作業室', category: 'work', walkable: false },
  SALT_DRY: { id: 'salt-dry', name: '塩干', category: 'sales', walkable: true, color: '#87CEEB' },
  
  // 中央エリア
  DAILY_PRODUCTS: { id: 'daily-products', name: '日配', category: 'sales', walkable: true, color: '#FFFACD' },
  PREPARED_FOODS: { id: 'prepared-foods', name: '惣菜', category: 'sales', walkable: true, color: '#FFDAB9' },
  ICE_CREAM: { id: 'ice-cream', name: 'アイスクリーム', category: 'sales', walkable: true, color: '#E0FFFF' },
  FROZEN_FOODS: { id: 'frozen-foods', name: '冷凍食品', category: 'sales', walkable: true, color: '#E0FFFF' },
  BEVERAGES: { id: 'beverages', name: '飲料', category: 'sales', walkable: true, color: '#B0E0E6' },
  SNACKS: { id: 'snacks', name: '菓子', category: 'sales', walkable: true, color: '#FFE4E1' },
  SAKE_BEER: { id: 'sake-beer', name: '酒・ビール', category: 'sales', walkable: true, color: '#F0E68C' },
  INSTANT_FOODS: { id: 'instant-foods', name: '即席', category: 'sales', walkable: true, color: '#FFF8DC' },
  
  // 下部エリア
  PRODUCE: { id: 'produce', name: '青果', category: 'sales', walkable: true, color: '#90EE90' },
  CUT_FRUITS: { id: 'cut-fruits', name: 'カットフルーツ', category: 'sales', walkable: true, color: '#90EE90' },
  VEGETABLES_PLATFORM: { id: 'vegetables-platform', name: '青果平台', category: 'sales', walkable: true, color: '#90EE90' },
  PRODUCE_WORKROOM: { id: 'produce-workroom', name: '青果作業室', category: 'work', walkable: false },
  SPECIAL_CORNER: { id: 'special-corner', name: 'こだわり農産物コーナー', category: 'sales', walkable: true, color: '#98FB98' },
  
  // その他
  CHECKOUT: { id: 'checkout', name: 'レジ', category: 'checkout', walkable: true, color: '#FFE4B5' },
  ENTRANCE: { id: 'entrance', name: '入口', category: 'entrance', walkable: true, color: '#FFFFFF' },
  EXIT: { id: 'exit', name: '出口', category: 'exit', walkable: true, color: '#FFFFFF' },
  AISLE: { id: 'aisle', name: '通路', category: 'aisle', walkable: true, color: '#F5F5F5' },
};

// グリッドベースのレイアウト（20x20グリッド）
// 0 = 通路, 1 = 壁/棚, 2 = 販売エリア, 3 = 作業エリア, 4 = 入口, 5 = 出口, 6 = レジ
export const GRID_LAYOUT = [
  // Row 0 - Top (Storage areas)
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  // Row 1
  [1,3,3,3,1,3,3,3,1,1,3,3,3,1,1,1,2,2,2,1],
  // Row 2
  [1,3,3,3,1,2,2,2,1,1,2,2,2,1,1,1,2,2,2,1],
  // Row 3
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  // Row 4
  [1,2,2,1,2,2,1,0,2,2,2,2,0,2,2,2,0,2,2,1],
  // Row 5
  [1,2,2,1,2,2,1,0,2,2,2,2,0,2,2,2,0,2,2,1],
  // Row 6
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  // Row 7
  [1,2,2,1,0,2,2,2,2,0,2,2,2,2,0,2,2,2,2,1],
  // Row 8
  [1,2,2,1,0,2,2,2,2,0,2,2,2,2,0,2,2,2,2,1],
  // Row 9
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  // Row 10
  [1,0,2,2,2,2,0,2,2,2,2,0,2,2,2,2,0,0,0,1],
  // Row 11
  [1,0,2,2,2,2,0,2,2,2,2,0,2,2,2,2,0,0,0,1],
  // Row 12
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  // Row 13
  [1,0,2,2,2,2,0,2,2,2,2,0,2,2,2,2,0,0,0,1],
  // Row 14
  [1,0,2,2,2,2,0,2,2,2,2,0,2,2,2,2,0,0,0,1],
  // Row 15
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  // Row 16 - Produce area
  [1,0,2,2,2,2,2,2,0,2,2,2,0,2,2,2,2,2,0,1],
  // Row 17
  [1,0,2,2,2,2,2,2,0,2,2,2,0,2,2,2,2,2,0,1],
  // Row 18 - Bottom (Checkout & Exit)
  [1,6,6,6,6,0,0,0,0,0,0,0,0,0,0,0,5,5,5,1],
  // Row 19
  [1,1,1,1,1,4,4,4,1,1,1,3,3,3,1,1,1,1,1,1],
];

// セクションとグリッド位置のマッピング
export const SECTION_POSITIONS = {
  'entrance': [{ x: 5, y: 19, width: 3, height: 1 }],
  'exit': [{ x: 16, y: 18, width: 3, height: 1 }],
  'checkout': [{ x: 1, y: 18, width: 4, height: 1 }],
  
  // 左側
  'processed-meat': [{ x: 1, y: 4, width: 2, height: 2 }],
  'fresh-meat': [{ x: 4, y: 4, width: 2, height: 2 }],
  'fresh-fish': [{ x: 1, y: 7, width: 2, height: 2 }],
  'sushi': [{ x: 1, y: 10, width: 1, height: 2 }],
  'salt-dry': [{ x: 1, y: 13, width: 1, height: 2 }],
  
  // 中央上部
  'daily-products': [{ x: 8, y: 4, width: 4, height: 2 }],
  'ice-cream': [{ x: 8, y: 7, width: 4, height: 2 }],
  'frozen-foods': [{ x: 8, y: 10, width: 4, height: 2 }],
  
  // 中央下部
  'beverages': [{ x: 13, y: 4, width: 3, height: 2 }],
  'snacks': [{ x: 13, y: 7, width: 3, height: 2 }],
  'sake-beer': [{ x: 13, y: 10, width: 3, height: 2 }],
  'instant-foods': [{ x: 13, y: 13, width: 3, height: 2 }],
  
  // 右側
  'bakery': [{ x: 16, y: 1, width: 3, height: 2 }],
  'prepared-foods': [{ x: 17, y: 4, width: 2, height: 2 }],
  
  // 下部
  'produce': [{ x: 2, y: 16, width: 6, height: 2 }],
  'cut-fruits': [{ x: 9, y: 16, width: 3, height: 2 }],
  'vegetables-platform': [{ x: 13, y: 16, width: 5, height: 2 }],
};

// 通路ノード（エージェントが移動可能な主要ポイント）
export const WALKABLE_NODES = [
  // 上部通路
  { x: 9, y: 3, type: 'aisle' },
  // メイン中央通路
  { x: 3, y: 6, type: 'aisle' },
  { x: 9, y: 6, type: 'aisle' },
  { x: 15, y: 6, type: 'aisle' },
  // 中央通路
  { x: 3, y: 9, type: 'aisle' },
  { x: 9, y: 9, type: 'aisle' },
  { x: 15, y: 9, type: 'aisle' },
  // 下部通路
  { x: 3, y: 12, type: 'aisle' },
  { x: 9, y: 12, type: 'aisle' },
  { x: 15, y: 12, type: 'aisle' },
  // 最下部通路
  { x: 3, y: 15, type: 'aisle' },
  { x: 9, y: 15, type: 'aisle' },
  { x: 15, y: 15, type: 'aisle' },
  // 青果エリア通路
  { x: 5, y: 17, type: 'aisle' },
  { x: 11, y: 17, type: 'aisle' },
  { x: 16, y: 17, type: 'aisle' },
  // 入口・出口エリア
  { x: 6, y: 19, type: 'entrance' },
  { x: 17, y: 18, type: 'exit' },
  { x: 3, y: 18, type: 'checkout' },
];

// セル寸法（ピクセル）
export const CELL_SIZE = 40;
export const GRID_WIDTH = 20;
export const GRID_HEIGHT = 20;

// 配色
export const AREA_COLORS = {
  meat: '#FFB6C1',       // ピンク（精肉・加工肉）
  fish: '#87CEEB',       // スカイブルー（鮮魚・寿司）
  produce: '#90EE90',    // ライトグリーン（青果）
  dairy: '#FFFACD',      // レモンシフォン（日配）
  frozen: '#E0FFFF',     // ライトシアン（冷凍・アイス）
  beverages: '#B0E0E6',  // パウダーブルー（飲料）
  snacks: '#FFE4E1',     // ミスティローズ（菓子）
  prepared: '#FFDAB9',   // ピーチパフ（惣菜）
  bakery: '#FFE4B5',     // モカシン（ベーカリー）
  alcohol: '#F0E68C',    // カーキ（酒類）
  aisle: '#F5F5F5',      // ホワイトスモーク（通路）
  wall: '#CCCCCC',       // グレー（壁・棚）
};

export default {
  STORE_SECTIONS,
  GRID_LAYOUT,
  SECTION_POSITIONS,
  WALKABLE_NODES,
  CELL_SIZE,
  GRID_WIDTH,
  GRID_HEIGHT,
  AREA_COLORS,
};
