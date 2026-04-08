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
      users: {
        Row: {
          id: string
          name: string
          email: string
          tokens: number
          rating: number
          completion_rate: number
          level: number
          skills: string[]
          avatar_url: string | null
          bio: string | null
          created_at: string
        }
        Insert: {
          id: string
          name: string
          email: string
          tokens?: number
          rating?: number
          completion_rate?: number
          level?: number
          skills?: string[]
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          tokens?: number
          rating?: number
          completion_rate?: number
          level?: number
          skills?: string[]
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
        }
      }
      tasks: {
        Row: {
          id: string
          title: string
          description: string
          reward_tokens: number
          status: 'open' | 'in_progress' | 'completed'
          creator_id: string
          worker_id: string | null
          deadline: string | null
          tags: string[]
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          reward_tokens: number
          status?: 'open' | 'in_progress' | 'completed'
          creator_id: string
          worker_id?: string | null
          deadline?: string | null
          tags?: string[]
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          reward_tokens?: number
          status?: 'open' | 'in_progress' | 'completed'
          creator_id?: string
          worker_id?: string | null
          deadline?: string | null
          tags?: string[]
          created_at?: string
        }
      }
      applications: {
        Row: {
          id: string
          task_id: string
          applicant_id: string
          status: 'pending' | 'accepted' | 'rejected'
          message: string | null
          created_at: string
        }
        Insert: {
          id?: string
          task_id: string
          applicant_id: string
          status?: 'pending' | 'accepted' | 'rejected'
          message?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          task_id?: string
          applicant_id?: string
          status?: 'pending' | 'accepted' | 'rejected'
          message?: string | null
          created_at?: string
        }
      }
      transactions: {
        Row: {
          id: string
          user_id: string
          amount: number
          type: 'earn' | 'spend' | 'lock' | 'release'
          task_id: string | null
          description: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          amount: number
          type: 'earn' | 'spend' | 'lock' | 'release'
          task_id?: string | null
          description?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          amount?: number
          type?: 'earn' | 'spend' | 'lock' | 'release'
          task_id?: string | null
          description?: string | null
          created_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          task_id: string
          sender_id: string
          content: string
          file_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          task_id: string
          sender_id: string
          content: string
          file_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          task_id?: string
          sender_id?: string
          content?: string
          file_url?: string | null
          created_at?: string
        }
      }
      reviews: {
        Row: {
          id: string
          task_id: string
          reviewer_id: string
          reviewee_id: string
          rating: number
          comment: string | null
          created_at: string
        }
        Insert: {
          id?: string
          task_id: string
          reviewer_id: string
          reviewee_id: string
          rating: number
          comment?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          task_id?: string
          reviewer_id?: string
          reviewee_id?: string
          rating?: number
          comment?: string | null
          created_at?: string
        }
      }
      store_items: {
        Row: {
          id: string
          title: string
          description: string
          cost: number
          category: string
          image_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          cost: number
          category: string
          image_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          cost?: number
          category?: string
          image_url?: string | null
          created_at?: string
        }
      }
      follows: {
        Row: {
          follower_id: string
          following_id: string
          created_at: string
        }
        Insert: {
          follower_id: string
          following_id: string
          created_at?: string
        }
        Update: {
          follower_id?: string
          following_id?: string
          created_at?: string
        }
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
  }
}
