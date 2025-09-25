export interface User {
  id: string
  email: string
  created_at: string
}

export interface NDProfile {
  id: string
  user_id: string
  cognitive_type: string
  energy_patterns: EnergyPattern[]
  focus_preferences: FocusPreference[]
  communication_style: CommunicationStyle
}

export interface EnergyPattern {
  timeOfDay: string
  level: 'low' | 'medium' | 'high'
  duration: number
}

export interface FocusPreference {
  type: 'deep' | 'shallow' | 'hyperfocus'
  environment: string
  duration: number
}

export interface CommunicationStyle {
  directness: number
  detail_level: number
  emotional_context: boolean
  visual_aids: boolean
}

export interface Project {
  id: string
  user_id: string
  name: string
  description?: string
  status: 'planning' | 'active' | 'paused' | 'completed'
  progress: number
  health_score: number
  stage: string
  created_at: string
  updated_at: string
}

export interface Task {
  id: string
  user_id: string
  project_id?: string
  title: string
  description?: string
  status: 'todo' | 'in_progress' | 'completed'
  priority: number
  energy_required: 'low' | 'medium' | 'high'
  cognitive_load: number
  estimated_duration?: number
  created_at: string
  updated_at: string
}