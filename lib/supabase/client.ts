export function createBrowserClient() {
  return {
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      getUser: async () => ({ data: { user: null }, error: null }),
      onAuthStateChange: (_event: string, _callback: any) => ({
        data: { subscription: { unsubscribe: () => {} } },
      }),
      signInWithPassword: async () => ({ data: {}, error: new Error("Migrated to local auth") }),
      signOut: async () => ({ error: null }),
      resetPasswordForEmail: async () => ({ error: null }),
      updateUser: async () => ({ data: {}, error: null }),
    },
    from: (_table: string) => ({
      select: (_cols?: string) => ({
        eq: (_col: string, _val: any) => ({
          single: async () => ({ data: null, error: null }),
          maybeSingle: async () => ({ data: null, error: null }),
          order: (_col: string, _opts?: any) => ({ data: [], error: null }),
          data: [],
          error: null,
        }),
        order: (_col: string, _opts?: any) => ({ data: [], error: null }),
        limit: (_n: number) => ({ data: [], error: null }),
        data: [],
        error: null,
        count: null,
      }),
      insert: (_data: any) => ({
        select: () => ({ single: async () => ({ data: null, error: null }) }),
        data: null,
        error: null,
      }),
      update: (_data: any) => ({
        eq: (_col: string, _val: any) => ({
          data: null,
          error: null,
          select: () => ({ single: async () => ({ data: null, error: null }) }),
        }),
      }),
      upsert: (_data: any) => ({ data: null, error: null }),
      delete: () => ({
        eq: (_col: string, _val: any) => ({ data: null, error: null }),
      }),
    }),
  }
}
