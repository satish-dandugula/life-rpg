export interface User {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

export interface Character {
  id: number;
  user_id: number;
  name: string;
  level: number;
  total_xp: number;
  current_xp: number;
  next_level_xp: number;
  gold: number;
  intellect: number;
  strength: number;
  health: number;
  discipline: number;
  created_at: string;
  updated_at: string;
}

export interface Streak {
  current_streak: number;
  longest_streak: number;
  last_completion_date: string | null;
  updated_at?: string;
  recent_7_days?: {
    date: string;
    completed: boolean;
  }[];
}

export interface Quest {
  id: number;
  user_id: number;
  title: string;
  description: string | null;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Epic';
  is_completed: boolean;
  expected_xp: number;
  expected_gold: number;
  expected_attribute: number;
  attribute_target: string;
  created_at: string;
  updated_at: string;
}

export interface QuestCompletionResult {
  quest: Quest;
  xp_gained: number;
  gold_gained: number;
  attribute_gained: number;
  attribute_name: string;
  previous_level: number;
  new_level: number;
  current_xp: number;
  total_xp: number;
  xp_required_for_next_level: number;
  current_streak: number;
  level_up_occurred: boolean;
  levels_gained: number;
  character: Character;
}

export interface ShopItem {
  id: number;
  name: string;
  description: string;
  price: number;
  rarity: 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary';
  icon: string;
  effect_type: string;
  effect_value: number;
}

export interface InventoryItem {
  id: number;
  item_id: number;
  item: ShopItem;
  quantity: number;
  purchased_at: string;
}

export interface HistoryItem {
  id: number;
  quest_id: number | null;
  quest_title: string;
  completed_at: string;
  xp_awarded: number;
  gold_awarded: number;
  attribute_awarded: string;
  streak_value: number;
}
