// ========================================
// Supabase Configuration
// ========================================

const SUPABASE_URL = 'https://ddvpwxfxxbmyejoqbnvo.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRkdnB3eGZ4eGJteWVqb3FibnZvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkxOTQxNTEsImV4cCI6MjA4NDc3MDE1MX0.uoEHBtQy1oFWRqyBvE2ikf71BA9WFZcK4L2u84r_k2c';

// Supabase client
let supabase = null;

function initFirebase() {
    // Keep the function name for compatibility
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
// Database Functions
// ========================================

// Save data
async function saveData(key, data) {
    // Always save to localStorage as backup
    localStorage.setItem(key, JSON.stringify(data));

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
    if (supabase) {
        try {
            const { data, error } = await supabase
                .from('site_data')
                .select('value')
                .eq('key', key)
                .single();

            if (error && error.code !== 'PGRST116') throw error;

            if (data && data.value !== null) {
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
