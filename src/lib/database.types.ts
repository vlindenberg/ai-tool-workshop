// Generated from the live Supabase schema (Supabase MCP generate_typescript_types), trimmed to the
// Database type. Regenerate after a migration changes the tables.


export type Database = {
  __InternalSupabase: { PostgrestVersion: '17.1' }
  public: {
    Tables: {
      folder_items: {
        Row: { added_at: string; demo_look_id: string | null; folder_id: string; id: string; look_id: string | null }
        Insert: { added_at?: string; demo_look_id?: string | null; folder_id: string; id?: string; look_id?: string | null }
        Update: { added_at?: string; demo_look_id?: string | null; folder_id?: string; id?: string; look_id?: string | null }
        Relationships: [
          { foreignKeyName: 'folder_items_folder_id_fkey'; columns: ['folder_id']; isOneToOne: false; referencedRelation: 'folders'; referencedColumns: ['id'] },
          { foreignKeyName: 'folder_items_look_id_fkey'; columns: ['look_id']; isOneToOne: false; referencedRelation: 'looks'; referencedColumns: ['id'] },
        ]
      }
      folders: {
        Row: { created_at: string; id: string; name: string; owner_id: string }
        Insert: { created_at?: string; id?: string; name: string; owner_id: string }
        Update: { created_at?: string; id?: string; name?: string; owner_id?: string }
        Relationships: [
          { foreignKeyName: 'folders_owner_id_fkey'; columns: ['owner_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ]
      }
      follows: {
        Row: { created_at: string; demo_handle: string | null; followee_id: string | null; follower_id: string; id: string }
        Insert: { created_at?: string; demo_handle?: string | null; followee_id?: string | null; follower_id: string; id?: string }
        Update: { created_at?: string; demo_handle?: string | null; followee_id?: string | null; follower_id?: string; id?: string }
        Relationships: [
          { foreignKeyName: 'follows_followee_id_fkey'; columns: ['followee_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
          { foreignKeyName: 'follows_follower_id_fkey'; columns: ['follower_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ]
      }
      likes: {
        Row: { created_at: string; demo_look_id: string | null; id: string; look_id: string | null; user_id: string }
        Insert: { created_at?: string; demo_look_id?: string | null; id?: string; look_id?: string | null; user_id: string }
        Update: { created_at?: string; demo_look_id?: string | null; id?: string; look_id?: string | null; user_id?: string }
        Relationships: [
          { foreignKeyName: 'likes_look_id_fkey'; columns: ['look_id']; isOneToOne: false; referencedRelation: 'looks'; referencedColumns: ['id'] },
          { foreignKeyName: 'likes_user_id_fkey'; columns: ['user_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ]
      }
      look_pieces: {
        Row: { look_id: string; piece_id: string; slot: string }
        Insert: { look_id: string; piece_id: string; slot: string }
        Update: { look_id?: string; piece_id?: string; slot?: string }
        Relationships: [
          { foreignKeyName: 'look_pieces_look_id_fkey'; columns: ['look_id']; isOneToOne: false; referencedRelation: 'looks'; referencedColumns: ['id'] },
          { foreignKeyName: 'look_pieces_piece_id_fkey'; columns: ['piece_id']; isOneToOne: false; referencedRelation: 'pieces'; referencedColumns: ['id'] },
        ]
      }
      looks: {
        Row: { created_at: string; id: string; likes_count: number; name: string; occasion: string | null; owner_id: string; published: boolean; published_at: string | null }
        Insert: { created_at?: string; id?: string; likes_count?: number; name: string; occasion?: string | null; owner_id: string; published?: boolean; published_at?: string | null }
        Update: { created_at?: string; id?: string; likes_count?: number; name?: string; occasion?: string | null; owner_id?: string; published?: boolean; published_at?: string | null }
        Relationships: [
          { foreignKeyName: 'looks_owner_id_fkey'; columns: ['owner_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ]
      }
      measurements: {
        Row: { bust: number; height: number; hips: number; unit: string; updated_at: string; user_id: string; waist: number }
        Insert: { bust: number; height: number; hips: number; unit?: string; updated_at?: string; user_id: string; waist: number }
        Update: { bust?: number; height?: number; hips?: number; unit?: string; updated_at?: string; user_id?: string; waist?: number }
        Relationships: [
          { foreignKeyName: 'measurements_user_id_fkey'; columns: ['user_id']; isOneToOne: true; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ]
      }
      pieces: {
        Row: { back_image_path: string | null; category: string; created_at: string; from_note: string | null; id: string; image_path: string; is_sample: boolean; label: string | null; owner_id: string }
        Insert: { back_image_path?: string | null; category: string; created_at?: string; from_note?: string | null; id?: string; image_path: string; is_sample?: boolean; label?: string | null; owner_id: string }
        Update: { back_image_path?: string | null; category?: string; created_at?: string; from_note?: string | null; id?: string; image_path?: string; is_sample?: boolean; label?: string | null; owner_id?: string }
        Relationships: [
          { foreignKeyName: 'pieces_owner_id_fkey'; columns: ['owner_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ]
      }
      profiles: {
        Row: { bio: string; created_at: string; followers_count: number; handle: string; id: string; name: string }
        Insert: { bio?: string; created_at?: string; followers_count?: number; handle: string; id: string; name: string }
        Update: { bio?: string; created_at?: string; followers_count?: number; handle?: string; id?: string; name?: string }
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
