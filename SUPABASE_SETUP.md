# Supabase Setup Instructions

## Step 1: Create a Supabase Account
1. Go to [https://supabase.com](https://supabase.com)
2. Click "Start your project" and sign up (free tier available)
3. Create a new project:
   - Give it a name (e.g., "finance-dashboard")
   - Set a strong database password (save it!)
   - Choose a region close to you

## Step 2: Get Your API Keys
1. In your Supabase project dashboard, go to **Settings** > **API**
2. Copy these two values:
   - **Project URL** (looks like: `https://xxxxxxxxxxxxx.supabase.co`)
   - **anon/public key** (long string starting with `eyJ...`)

## Step 3: Update `.env.local`
Replace the placeholder values in `.env.local` with your actual keys:
```
VITE_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...your_actual_key_here
```

## Step 4: Create Database Tables
1. In Supabase dashboard, go to **SQL Editor**
2. Run this SQL to create your tables:

```sql
-- Create transactions table
CREATE TABLE transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  amount DECIMAL(10, 2) NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create budgets table
CREATE TABLE budgets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  category TEXT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  spent DECIMAL(10, 2) DEFAULT 0,
  month TEXT NOT NULL,
  UNIQUE(category, month)
);

-- Enable Row Level Security (RLS)
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;

-- Create policies (allow all for now - adjust based on your auth needs)
CREATE POLICY "Allow all access to transactions" ON transactions
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all access to budgets" ON budgets
  FOR ALL USING (true) WITH CHECK (true);
```

**Note:** The financial stats are now calculated automatically from your transactions in real-time. No need for a separate `financial_stats` table!

## Step 5: Add Sample Data (Optional)
```sql
-- Add some sample transactions
INSERT INTO transactions (type, amount, category, description, date) VALUES
  ('income', 5000.00, 'Salary', 'Monthly salary', '2026-02-01'),
  ('expense', 1200.00, 'Rent', 'Apartment rent', '2026-02-01'),
  ('expense', 250.00, 'Groceries', 'Weekly shopping', '2026-02-02'),
  ('income', 500.00, 'Freelance', 'Design project', '2026-02-02');

-- Add sample budgets
INSERT INTO budgets (category, amount, spent, month) VALUES
  ('Groceries', 1000.00, 250.00, '2026-02'),
  ('Entertainment', 500.00, 120.00, '2026-02'),
  ('Transport', 300.00, 85.00, '2026-02');
```

## Step 6: Restart Your Dev Server
```bash
npm run dev
```

## Step 7: Test the Connection
1. Open your app in the browser
2. Check the Overview page - it should now load data from Supabase
3. Open browser DevTools Console to see any errors

## Troubleshooting
- **"Missing Supabase environment variables"**: Make sure `.env.local` has the correct keys
- **No data showing**: Check Supabase SQL Editor to verify tables were created
- **CORS errors**: This shouldn't happen with Supabase, but check your project URL is correct
- **RLS errors**: Make sure the policies were created (see SQL above)

## Next Steps
- Implement authentication with Supabase Auth
- Create functions to automatically update financial_stats when transactions change
- Add real-time subscriptions to auto-update the UI
- Secure your RLS policies based on user authentication
