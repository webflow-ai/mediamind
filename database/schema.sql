-- MediaMind Database Schema
-- PostgreSQL with pgvector extension for AI-powered media library

-- Enable pgvector extension for vector similarity search
CREATE EXTENSION IF NOT EXISTS vector;

-- Create files table
CREATE TABLE IF NOT EXISTS files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL CHECK (file_type IN ('image', 'video', 'document', 'audio')),
  name TEXT NOT NULL,
  description TEXT,
  tags TEXT[],
  topics TEXT[],
  embedding vector(768), -- Gemini embedding-001 produces 768-dimensional vectors
  processing_status TEXT DEFAULT 'analyzing' CHECK (processing_status IN ('uploading', 'analyzing', 'ready', 'failed')),
  size BIGINT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS files_user_id_idx ON files(user_id);
CREATE INDEX IF NOT EXISTS files_created_at_idx ON files(created_at DESC);
CREATE INDEX IF NOT EXISTS files_processing_status_idx ON files(processing_status);
CREATE INDEX IF NOT EXISTS files_file_type_idx ON files(file_type);

-- Create vector index for similarity search (IVFFlat algorithm)
-- Note: This index is created after some data is inserted for better performance
CREATE INDEX IF NOT EXISTS files_embedding_idx ON files 
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- Enable Row Level Security
ALTER TABLE files ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own files" ON files;
DROP POLICY IF EXISTS "Users can insert own files" ON files;
DROP POLICY IF EXISTS "Users can update own files" ON files;
DROP POLICY IF EXISTS "Users can delete own files" ON files;

-- RLS Policy: Users can only view their own files
CREATE POLICY "Users can view own files" 
ON files FOR SELECT 
USING (auth.uid() = user_id);

-- RLS Policy: Users can only insert their own files
CREATE POLICY "Users can insert own files" 
ON files FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- RLS Policy: Users can only update their own files
CREATE POLICY "Users can update own files" 
ON files FOR UPDATE 
USING (auth.uid() = user_id);

-- RLS Policy: Users can only delete their own files
CREATE POLICY "Users can delete own files" 
ON files FOR DELETE 
USING (auth.uid() = user_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_files_updated_at ON files;
CREATE TRIGGER update_files_updated_at
BEFORE UPDATE ON files
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Create function for vector similarity search
CREATE OR REPLACE FUNCTION match_files(
  query_embedding vector(768),
  match_threshold float DEFAULT 0.5,
  match_count int DEFAULT 10,
  filter_user_id uuid DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  file_url text,
  file_type text,
  name text,
  description text,
  tags text[],
  topics text[],
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    files.id,
    files.file_url,
    files.file_type,
    files.name,
    files.description,
    files.tags,
    files.topics,
    1 - (files.embedding <=> query_embedding) as similarity
  FROM files
  WHERE 
    files.embedding IS NOT NULL
    AND (filter_user_id IS NULL OR files.user_id = filter_user_id)
    AND 1 - (files.embedding <=> query_embedding) > match_threshold
  ORDER BY files.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON files TO authenticated;
GRANT EXECUTE ON FUNCTION match_files TO authenticated;

-- Create storage bucket policies (run these in Supabase Storage UI or via SQL)
-- Note: Storage policies are managed separately in Supabase Storage

-- Insert sample data (optional - for testing)
-- Uncomment the following lines if you want to test with sample data
/*
INSERT INTO files (user_id, file_url, file_type, name, description, tags, topics, processing_status)
VALUES 
  (auth.uid(), 'https://example.com/sample.jpg', 'image', 'sample.jpg', 'A sample image', ARRAY['sample', 'test'], ARRAY['testing'], 'ready');
*/

-- Verify setup
SELECT 
  'Database schema created successfully!' as message,
  COUNT(*) as table_count
FROM information_schema.tables 
WHERE table_schema = 'public' AND table_name = 'files';
