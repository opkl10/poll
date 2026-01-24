// ========================================
// Supabase Configuration
// ========================================
//
// הוראות התקנה:
// 1. צור חשבון חינמי ב-Supabase: https://supabase.com
// 2. צור פרויקט חדש
// 3. לך ל-Settings > API
// 4. העתק את ה-URL ואת ה-anon key
// 5. החלף את הערכים כאן למטה
// 6. לך ל-Table Editor וצור טבלה בשם "site_data" עם העמודות:
//    - id (int8, primary key, auto increment)
//    - key (text, unique)
//    - value (jsonb)
//
// SQL ליצירת הטבלה (הרץ ב-SQL Editor):
// CREATE TABLE site_data (
//   id BIGSERIAL PRIMARY KEY,
//   key TEXT UNIQUE NOT NULL,
//   value JSONB,
//   created_at TIMESTAMPTZ DEFAULT NOW(),
//   updated_at TIMESTAMPTZ DEFAULT NOW()
// );
//
// ALTER TABLE site_data ENABLE ROW LEVEL SECURITY;
// CREATE POLICY "Allow public read" ON site_data FOR SELECT USING (true);
// CREATE POLICY "Allow public insert" ON site_data FOR INSERT WITH CHECK (true);
// CREATE POLICY "Allow public update" ON site_data FOR UPDATE USING (true);
//
// ========================================

const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

// Check if Supabase is configured
const isSupabaseConfigured = () => {
    return SUPABASE_URL !== 'YOUR_SUPABASE_URL' &&
           SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY';
};

// Supabase client
let supabase = null;

function initFirebase() {
    // Keep the function name for compatibility
    if (!isSupabaseConfigured()) {
        console.log('Supabase not configured - using localStorage');
        return false;
    }

    try {
        supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        console.log('Supabase initialized successfully');
        return true;
    } catch (error) {
        console.error('Supabase initialization error:', error);
        return false;
    }
}

// ========================================
// Database Functions (works with both Supabase and localStorage)
// ========================================

// Save data
async function saveData(key, data) {
    // Always save to localStorage as backup
    localStorage.setItem(key, JSON.stringify(data));

    // If Supabase is configured, save there too
    if (supabase) {
        try {
            const { error } = await supabase
                .from('site_data')
                .upsert({
                    key: key,
                    value: data,
                    updated_at: new Date().toISOString()
                }, {
                    onConflict: 'key'
                });

            if (error) throw error;
            console.log(`Saved ${key} to Supabase`);
        } catch (error) {
            console.error(`Error saving ${key} to Supabase:`, error);
        }
    }
}

// Load data
async function loadData(key, defaultValue = null) {
    // Try Supabase first
    if (supabase) {
        try {
            const { data, error } = await supabase
                .from('site_data')
                .select('value')
                .eq('key', key)
                .single();

            if (error && error.code !== 'PGRST116') throw error; // PGRST116 = not found

            if (data && data.value !== null) {
                // Also update localStorage
                localStorage.setItem(key, JSON.stringify(data.value));
                return data.value;
            }
        } catch (error) {
            console.error(`Error loading ${key} from Supabase:`, error);
        }
    }

    // Fallback to localStorage
    const localData = localStorage.getItem(key);
    if (localData) {
        return JSON.parse(localData);
    }

    return defaultValue;
}

// Delete data
async function deleteData(key) {
    localStorage.removeItem(key);

    if (supabase) {
        try {
            await supabase
                .from('site_data')
                .delete()
                .eq('key', key);
        } catch (error) {
            console.error(`Error deleting ${key} from Supabase:`, error);
        }
    }
}

// Listen for real-time updates (optional)
function onDataChange(key, callback) {
    if (supabase) {
        supabase
            .channel('site_data_changes')
            .on('postgres_changes',
                { event: '*', schema: 'public', table: 'site_data', filter: `key=eq.${key}` },
                (payload) => {
                    if (payload.new && payload.new.value) {
                        callback(payload.new.value);
                    }
                }
            )
            .subscribe();
    }
}
