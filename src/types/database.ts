export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      nd_brain_profiles: {
        Row: {
          id: string
          user_id: string
          cognitive_type: string | null
          energy_patterns: Json | null
          focus_preferences: Json | null
          communication_style: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          cognitive_type?: string | null
          energy_patterns?: Json | null
          focus_preferences?: Json | null
          communication_style?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          cognitive_type?: string | null
          energy_patterns?: Json | null
          focus_preferences?: Json | null
          communication_style?: Json | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      cognitive_memories: {
        Row: {
          id: string
          user_id: string
          type: string
          content: string
          summary: string
          importance: number
          tags: string[] | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: string
          content: string
          summary: string
          importance?: number
          tags?: string[] | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: string
          content?: string
          summary?: string
          importance?: number
          tags?: string[] | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      adaptive_tasks: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          status: string
          priority: number
          energy_required: string
          cognitive_load: number
          estimated_duration: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          status?: string
          priority?: number
          energy_required?: string
          cognitive_load?: number
          estimated_duration?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string | null
          status?: string
          priority?: number
          energy_required?: string
          cognitive_load?: number
          estimated_duration?: number | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      project_universes: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          status: string
          progress: number
          health_score: number
          stage: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          status?: string
          progress?: number
          health_score?: number
          stage?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          status?: string
          progress?: number
          health_score?: number
          stage?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}