import { supabase } from "./supabase";

/**
 * Example: Fetch data from a Supabase table
 * Make sure you have a table created in your Supabase dashboard
 */
export async function fetchTableData(tableName: string) {
  try {
    const { data, error } = await supabase.from(tableName).select("*");

    if (error) {
      console.error(`Error fetching from ${tableName}:`, error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Failed to fetch data:", error);
    throw error;
  }
}

/**
 * Example: Insert data into a Supabase table
 */
export async function insertData(tableName: string, record: Record<string, any>) {
  try {
    const { data, error } = await supabase
      .from(tableName)
      .insert([record])
      .select();

    if (error) {
      console.error(`Error inserting into ${tableName}:`, error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Failed to insert data:", error);
    throw error;
  }
}

/**
 * Example: Update data in a Supabase table
 */
export async function updateData(
  tableName: string,
  id: string | number,
  updates: Record<string, any>
) {
  try {
    const { data, error } = await supabase
      .from(tableName)
      .update(updates)
      .eq("id", id)
      .select();

    if (error) {
      console.error(`Error updating ${tableName}:`, error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Failed to update data:", error);
    throw error;
  }
}

/**
 * Example: Delete data from a Supabase table
 */
export async function deleteData(tableName: string, id: string | number) {
  try {
    const { error } = await supabase
      .from(tableName)
      .delete()
      .eq("id", id);

    if (error) {
      console.error(`Error deleting from ${tableName}:`, error);
      throw error;
    }

    return true;
  } catch (error) {
    console.error("Failed to delete data:", error);
    throw error;
  }
}

/**
 * Example: Listen to real-time changes in a table
 */
export function subscribeToTable(
  tableName: string,
  onData: (data: any) => void,
  onError?: (error: any) => void
) {
  const channel = supabase
    .channel(`${tableName}-changes`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: tableName,
      },
      (payload) => {
        onData(payload);
      }
    )
    .subscribe((status, err) => {
      if (err) {
        console.error("Subscription error:", err);
        onError?.(err);
      }
    });

  return () => {
    supabase.removeChannel(channel);
  };
}
