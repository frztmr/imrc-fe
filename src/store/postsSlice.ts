import { createSlice, PayloadAction, nanoid } from "@reduxjs/toolkit";
import type { FeedPost, Photo } from "./types";

interface PostsState { posts: FeedPost[]; hydrated: boolean; }
const initialState: PostsState = { posts: [], hydrated: false };

const slice = createSlice({
  name: "posts",
  initialState,
  reducers: {
    hydratePosts(s, a: PayloadAction<FeedPost[]>) { s.posts = a.payload; s.hydrated = true; },
    addPost: {
      reducer(s, a: PayloadAction<FeedPost>) { s.posts.unshift(a.payload); },
      prepare(input: { author: string; text: string; location: string; tags: string[]; photos: Photo[] }) {
        return { payload: { id: nanoid(), createdAt: new Date().toISOString(), ...input } as FeedPost };
      },
    },
    updatePost(s, a: PayloadAction<FeedPost>) {
      const i = s.posts.findIndex((p) => p.id === a.payload.id);
      if (i >= 0) s.posts[i] = a.payload;
    },
    deletePost(s, a: PayloadAction<string>) {
      s.posts = s.posts.filter((p) => p.id !== a.payload);
    },
  },
});

export const { hydratePosts, addPost, updatePost, deletePost } = slice.actions;
export default slice.reducer;
