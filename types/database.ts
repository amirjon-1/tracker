export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type ApplicationStatus = 'wishlist' | 'applied' | 'oa' | 'phone' | 'onsite' | 'offer' | 'rejected' | 'withdrawn'
export type LeetcodeDifficulty = 'easy' | 'medium' | 'hard'
export type LeetcodeOutcome = 'solved_clean' | 'solved_with_hints' | 'failed' | 'revisit'
export type PrepType = 'mock_interview' | 'behavioral' | 'system_design' | 'resume' | 'networking' | 'other'
export type UserRole = 'member' | 'admin'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          display_name: string
          role: UserRole
          avatar_color: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          display_name: string
          role?: UserRole
          avatar_color?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          display_name?: string
          role?: UserRole
          avatar_color?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      applications: {
        Row: {
          id: string
          user_id: string
          company: string
          role: string
          status: ApplicationStatus
          applied_date: string | null
          deadline: string | null
          link: string | null
          location: string | null
          referral: boolean
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          company: string
          role: string
          status?: ApplicationStatus
          applied_date?: string | null
          deadline?: string | null
          link?: string | null
          location?: string | null
          referral?: boolean
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          company?: string
          role?: string
          status?: ApplicationStatus
          applied_date?: string | null
          deadline?: string | null
          link?: string | null
          location?: string | null
          referral?: boolean
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      leetcode_entries: {
        Row: {
          id: string
          user_id: string
          problem_name: string
          problem_url: string | null
          difficulty: LeetcodeDifficulty
          topics: string[]
          solved_date: string
          time_minutes: number | null
          outcome: LeetcodeOutcome
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          problem_name: string
          problem_url?: string | null
          difficulty: LeetcodeDifficulty
          topics?: string[]
          solved_date?: string
          time_minutes?: number | null
          outcome: LeetcodeOutcome
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          problem_name?: string
          problem_url?: string | null
          difficulty?: LeetcodeDifficulty
          topics?: string[]
          solved_date?: string
          time_minutes?: number | null
          outcome?: LeetcodeOutcome
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      prep_sessions: {
        Row: {
          id: string
          user_id: string
          type: PrepType
          title: string
          duration_minutes: number | null
          session_date: string
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: PrepType
          title: string
          duration_minutes?: number | null
          session_date?: string
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: PrepType
          title?: string
          duration_minutes?: number | null
          session_date?: string
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      weekly_goals: {
        Row: {
          id: string
          user_id: string
          week_start: string
          target_problems: number
          target_applications: number
          target_prep_sessions: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          week_start: string
          target_problems?: number
          target_applications?: number
          target_prep_sessions?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          week_start?: string
          target_problems?: number
          target_applications?: number
          target_prep_sessions?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
  }
}
