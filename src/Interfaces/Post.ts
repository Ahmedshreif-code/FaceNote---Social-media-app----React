import type { Comments } from "./Comment";
import type { PostUser } from "./PostUser";
import type { SharedPost } from "./SharedPost";

export interface Post {
  body: string;
  bookmarked: boolean;
  commentsCount: number;
  createdAt: string;
  id: string;
  image?: string;
  isShare: boolean;
  likes: string[];
  likesCount: number;
  privacy: "public" | "private";
  sharedPost: SharedPost | null;
  sharesCount: number;
  topComment: Comments | null;
  user: PostUser;
  _id: string;
}




