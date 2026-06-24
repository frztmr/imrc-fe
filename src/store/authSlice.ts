import { createSlice, PayloadAction, nanoid } from "@reduxjs/toolkit";
import type { Account, Invitation } from "./types";

interface AuthState {
  accounts: Account[];
  invitations: Invitation[];
  currentUserId: string | null;
  hydrated: boolean;
}
const initialState: AuthState = { accounts: [], invitations: [], currentUserId: null, hydrated: false };

/*
ini danger zone
jangan ada proses auth di frontend
jangan ada proses id generation di frontend
nanoid() sebaiknya jangan dipakai di sini. 
ini hanya untuk di development

*/
const slice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    hydrateAuth(s, a: PayloadAction<{ accounts: Account[]; invitations: Invitation[]; currentUserId: string | null }>) {
      s.accounts = a.payload.accounts;
      s.invitations = a.payload.invitations;
      s.currentUserId = a.payload.currentUserId;
      s.hydrated = true;
    },
    addAccount: {
      reducer(s, a: PayloadAction<Account>) { s.accounts.push(a.payload); },
      prepare(input: { name: string; email: string; password: string; role?: "admin" | "user" }) {
        return { payload: { id: nanoid(), createdAt: new Date().toISOString(), role: input.role ?? "user", ...input } as Account };
      },
    },
    addInvitation: {
      reducer(s, a: PayloadAction<Invitation>) { s.invitations.unshift(a.payload); },
      prepare(input: { email: string }) {
        const pin = String(Math.floor(100000 + Math.random() * 900000));
        return { payload: { id: nanoid(), pin, email: input.email, createdAt: new Date().toISOString(), used: false } as Invitation };
      },
    },
    markInvitationUsed(s, a: PayloadAction<string>) {
      const inv = s.invitations.find((i) => i.id === a.payload);
      if (inv) inv.used = true;
    },
    deleteInvitation(s, a: PayloadAction<string>) {
      s.invitations = s.invitations.filter((i) => i.id !== a.payload);
    },
    setCurrentUser(s, a: PayloadAction<string | null>) { s.currentUserId = a.payload; },
  },
});

export const { hydrateAuth, addAccount, addInvitation, markInvitationUsed, deleteInvitation, setCurrentUser } = slice.actions;
export default slice.reducer;