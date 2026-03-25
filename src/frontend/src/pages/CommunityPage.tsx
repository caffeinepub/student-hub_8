import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Heart,
  Loader2,
  MessageCircle,
  Paperclip,
  Send,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import type { CommunityPost, UserProfile } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddComment,
  useCreatePost,
  useGetAllPosts,
  useToggleLike,
} from "../hooks/useQueries";
import { formatTimestamp, getInitials } from "../utils/helpers";

interface Props {
  profile: UserProfile;
}

function PostCard({
  post,
  myPrincipal,
  authorName,
}: { post: CommunityPost; myPrincipal: string; authorName: string }) {
  const toggleLike = useToggleLike();
  const addComment = useAddComment();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  const isLiked = post.likers.some((p) => p.toString() === myPrincipal);

  const handleLike = () => {
    toggleLike.mutate(post.id);
  };

  const handleComment = async () => {
    if (!commentText.trim()) return;
    setSubmittingComment(true);
    try {
      await addComment.mutateAsync({
        postId: post.id,
        commentId: crypto.randomUUID(),
        authorName,
        text: commentText.trim(),
      });
      setCommentText("");
    } catch {
      toast.error("Failed to post comment.");
    } finally {
      setSubmittingComment(false);
    }
  };

  const hasImage =
    post.blobId &&
    typeof post.blobId === "object" &&
    "getDirectURL" in post.blobId;

  return (
    <div className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
      {/* Post header */}
      <div className="flex items-start gap-3 p-4">
        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
          <span className="text-xs font-bold text-primary">
            {getInitials(post.authorName)}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-foreground">
              {post.authorName}
            </span>
            <span className="text-xs text-muted-foreground">
              {formatTimestamp(post.timestamp)}
            </span>
          </div>
          <p className="text-sm text-foreground mt-1 leading-relaxed whitespace-pre-wrap">
            {post.text}
          </p>
        </div>
      </div>

      {/* Attached image */}
      {hasImage && (
        <div className="px-4 pb-3">
          <img
            src={(post.blobId as ExternalBlob).getDirectURL()}
            alt="Post attachment"
            className="rounded-lg max-h-64 object-cover w-full"
            loading="lazy"
          />
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-1 px-4 pb-3 border-t border-border pt-3">
        <button
          type="button"
          data-ocid="community.like_button"
          onClick={handleLike}
          disabled={toggleLike.isPending}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
            isLiked
              ? "bg-red-50 text-red-500"
              : "bg-secondary text-muted-foreground hover:bg-red-50 hover:text-red-500"
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isLiked ? "fill-current" : ""}`} />
          {post.likers.length}
        </button>
        <button
          type="button"
          data-ocid="community.comment_button"
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-secondary text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          {post.comments.length}
        </button>
      </div>

      {/* Comments section */}
      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="border-t border-border px-4 py-3 space-y-3 bg-background">
              {post.comments.length > 0 && (
                <div className="space-y-2">
                  {post.comments.map((comment) => (
                    <div key={comment.id} className="flex gap-2">
                      <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center shrink-0">
                        <span className="text-[9px] font-bold text-muted-foreground">
                          {getInitials(comment.authorName)}
                        </span>
                      </div>
                      <div className="bg-card rounded-lg px-3 py-2 flex-1">
                        <span className="text-xs font-semibold text-foreground">
                          {comment.authorName}{" "}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatTimestamp(comment.timestamp)}
                        </span>
                        <p className="text-xs text-foreground mt-0.5">
                          {comment.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <Textarea
                  placeholder="Write a comment…"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="resize-none text-xs min-h-[36px] h-9 py-2"
                  data-ocid="community.comment.textarea"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleComment();
                    }
                  }}
                />
                <Button
                  size="sm"
                  className="h-9 w-9 p-0 shrink-0"
                  disabled={!commentText.trim() || submittingComment}
                  onClick={handleComment}
                  data-ocid="community.comment.submit_button"
                >
                  {submittingComment ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CommunityPage({ profile }: Props) {
  const { data: posts, isLoading, isError } = useGetAllPosts();
  const createPost = useCreatePost();
  const { identity } = useInternetIdentity();

  const [postText, setPostText] = useState("");
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [isPosting, setIsPosting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const myPrincipal = identity?.getPrincipal().toString() ?? "";

  const handlePost = async () => {
    if (!postText.trim()) return;
    setIsPosting(true);
    let blobId: ExternalBlob | null = null;
    try {
      if (attachedFile) {
        setUploadProgress(0);
        const bytes = new Uint8Array(await attachedFile.arrayBuffer());
        blobId = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) =>
          setUploadProgress(pct),
        );
      }
      await createPost.mutateAsync({
        text: postText.trim(),
        blobId,
        postId: crypto.randomUUID(),
      });
      setPostText("");
      setAttachedFile(null);
      toast.success("Post published!");
    } catch {
      toast.error("Failed to publish post.");
    } finally {
      setIsPosting(false);
      setUploadProgress(null);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground">Community</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Share knowledge with your classmates
        </p>
      </div>

      {/* Post composer */}
      <div
        className="bg-card border border-border rounded-xl p-4 shadow-card"
        data-ocid="community.modal"
      >
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
            <span className="text-xs font-bold text-primary">
              {getInitials(profile.name)}
            </span>
          </div>
          <div className="flex-1 space-y-3">
            <Textarea
              placeholder="Share something with your classmates…"
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              className="resize-none min-h-[80px] text-sm"
              data-ocid="community.post.textarea"
            />
            {attachedFile && (
              <div className="flex items-center gap-2 bg-secondary rounded-lg px-3 py-2 text-xs text-foreground">
                <Paperclip className="w-3.5 h-3.5 text-primary" />
                <span className="truncate">{attachedFile.name}</span>
                <button
                  type="button"
                  className="ml-auto text-muted-foreground hover:text-destructive"
                  onClick={() => setAttachedFile(null)}
                >
                  ×
                </button>
              </div>
            )}
            {uploadProgress !== null && (
              <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            )}
            <div className="flex items-center justify-between">
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  className="hidden"
                  onChange={(e) => setAttachedFile(e.target.files?.[0] ?? null)}
                />
                <span
                  className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
                  data-ocid="community.post.upload_button"
                >
                  <Paperclip className="w-3.5 h-3.5" />
                  Attach file
                </span>
              </label>
              <Button
                size="sm"
                onClick={handlePost}
                disabled={!postText.trim() || isPosting}
                className="rounded-full px-5"
                data-ocid="community.post.submit_button"
              >
                {isPosting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                    Posting…
                  </>
                ) : (
                  "Post"
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Feed */}
      {isLoading ? (
        <div className="space-y-4" data-ocid="community.loading_state">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : isError ? (
        <div
          className="bg-card border border-destructive/30 rounded-xl p-6 text-center"
          data-ocid="community.error_state"
        >
          <p className="text-sm text-destructive">
            Failed to load posts. Please refresh.
          </p>
        </div>
      ) : !posts || posts.length === 0 ? (
        <div
          className="bg-card border border-border rounded-xl p-10 text-center"
          data-ocid="community.empty_state"
        >
          <Users className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
          <p className="font-medium text-foreground">No posts yet</p>
          <p className="text-sm text-muted-foreground mt-1">
            Be the first to share something!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {posts.map((post, i) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                data-ocid={`community.post.item.${i + 1}`}
              >
                <PostCard
                  post={post}
                  myPrincipal={myPrincipal}
                  authorName={profile.name}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
