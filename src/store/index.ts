import { configureStore } from "@reduxjs/toolkit";
import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
import tripsReducer, { hydrate } from "./tripsSlice";
import postsReducer, { hydratePosts } from "./postsSlice";
import authReducer, { hydrateAuth } from "./authSlice";
import { loadTrips, saveTrips, loadPosts, savePosts, loadAccounts, saveAccounts, loadInvitations, saveInvitations } from "@/db/sqlite";

export const store = configureStore({
  reducer: { trips: tripsReducer, posts: postsReducer, auth: authReducer },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

let booted = false;
export async function bootSqlite() {
  if (booted || typeof window === "undefined") return;
  booted = true;
  const [trips, posts, accounts, invitations] = await Promise.all([loadTrips(), loadPosts(), loadAccounts(), loadInvitations()]);
  store.dispatch(hydrate(trips));
  store.dispatch(hydratePosts(posts));
  const savedUserId = typeof localStorage !== "undefined" ? localStorage.getItem("imrc.currentUserId") : null;
  store.dispatch(hydrateAuth({ accounts, invitations, currentUserId: savedUserId }));
  let lastTrips = trips;
  let lastPosts = posts;
  let lastAccounts = accounts;
  let lastInvitations = invitations;
  let lastUserId = savedUserId;
  store.subscribe(() => {
    const s = store.getState();
    if (s.trips.trips !== lastTrips) {
      lastTrips = s.trips.trips;
      void saveTrips(lastTrips);
    }
    if (s.posts.posts !== lastPosts) {
      lastPosts = s.posts.posts;
      void savePosts(lastPosts);
    }
    if (s.auth.accounts !== lastAccounts) {
      lastAccounts = s.auth.accounts;
      void saveAccounts(lastAccounts);
    }
    if (s.auth.invitations !== lastInvitations) {
      lastInvitations = s.auth.invitations;
      void saveInvitations(lastInvitations);
    }
    if (s.auth.currentUserId !== lastUserId) {
      lastUserId = s.auth.currentUserId;
      if (typeof localStorage !== "undefined") {
        if (lastUserId) localStorage.setItem("imrc.currentUserId", lastUserId);
        else localStorage.removeItem("imrc.currentUserId");
      }
    }
  });
}
