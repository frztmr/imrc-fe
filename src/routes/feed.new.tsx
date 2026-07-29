import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PhotoUploader } from "@/components/PhotoUploader";
import { useAppDispatch } from "@/store";
import { addPost } from "@/store/postsSlice";
import { useCurrentUser } from "@/lib/currentUser";
import { toast } from "sonner";
import type { Photo } from "@/store/types";
import { Sparkles } from "lucide-react";

export const Route = createFileRoute("/feed/new")({
  component: NewPost,
  head: () => ({ meta: [{ title: "New Post — IMRC Feed" }] }),
});

/*

harusnya bisa upload yang lain bukan cuma foto. bisa MOM


*/

function NewPost() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useCurrentUser();
  const [text, setText] = useState("");
  const [location, setLocation] = useState(""); // pertimbangkan untuk store long-lat
  const [tags, setTags] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() && photos.length === 0) {
      toast.error("Add some text or a photo first.");
      return;
    }
    dispatch(addPost({
      author: user.name,
      text: text.trim(),
      location: location.trim(),
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      photos,
    }));
    toast.success("Post published to the feed");
    navigate({ to: "/" });
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-xl">
        <h1 className="mb-4 flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <Sparkles className="h-5 w-5 text-primary" /> New Post
        </h1>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Share something with the team</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="text">What's on your mind?</Label>
                <Textarea // form untuk isi notes
                  id="text"
                  rows={5}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Quick note, observation, or thought from the field…"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="loc">Location (optional)</Label>
                  <Input id="loc" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Bangkok, Thailand" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="tags">Tags (comma separated)</Label>
                  <Input id="tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="noodles, retail, idea" />
                </div>
              </div>
              <PhotoUploader photos={photos} onChange={setPhotos} label="Photos" />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => navigate({ to: "/" })}>Cancel</Button>
                <Button type="submit">Publish</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
